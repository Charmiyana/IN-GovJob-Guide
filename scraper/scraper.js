/**
 * ============================================================================
 *  InGov Job Scraper — Government Job Portal Web Scraper
 * ============================================================================
 *
 *  Extracts job listings from government recruitment portals using:
 *    - Puppeteer  → browser automation, pagination, network-idle waits
 *    - Cheerio    → fast HTML parsing and CSS selector extraction
 *
 *  Output: structured JSON file ready for React import
 *
 *  Usage:
 *    node scraper.js                     # Run with default config
 *    node scraper.js --headless          # Run headless (no browser UI)
 *    node scraper.js --test              # Run against a local test page
 *    node scraper.js --url <URL>         # Scrape a custom URL
 *    node scraper.js --pages 5           # Limit to 5 pages
 *
 * ============================================================================
 */

const puppeteer = require("puppeteer");
const cheerio = require("cheerio");
const fs = require("fs");
const path = require("path");

// ─── CONFIGURATION ──────────────────────────────────────────────────────────

const CONFIG = {
  // Target URL (default: Sarkari Result latest jobs page)
  targetUrl: "https://www.sarkariresult.com/latestjob.php",

  // Maximum number of pages to scrape (set 0 for unlimited)
  maxPages: 10,

  // Delay range between requests (milliseconds) — anti-blocking
  delayMin: 2000,
  delayMax: 5000,

  // Browser settings
  headless: true,
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",

  // Navigation timeout (ms)
  navigationTimeout: 30000,

  // Output file path (relative to this script)
  outputFile: path.join(__dirname, "..", "scraped_jobs.json"),

  // ─── CSS SELECTORS ─────────────────────────────────────────────────
  // Customize these to match the target portal's HTML structure.
  // The scraper uses a two-level approach:
  //   1. `jobListSelector` finds each job container on the listing page
  //   2. Individual selectors extract fields from each container
  //
  // For portals with different structures, override these selectors.

  selectors: {
    // Container for each job listing on the listing page
    jobListSelector: "table.job-list tr, .post-box, .job-item, li.listing",

    // Fields within each job container
    title: "a, .post-title, .job-title, h2, h3",
    link: "a",
    department: ".dept, .department, .org, td:nth-child(2)",
    vacancies: ".vacancy, .posts, td:nth-child(3)",
    eligibility: ".eligibility, .qualification, td:nth-child(4)",
    lastDate: ".last-date, .date, td:nth-child(5)",

    // Pagination
    nextButton: 'a:has-text("Next"), a.next, .pagination a:last-child, a[title="Next"]',
  },

  // ─── DETAIL PAGE SELECTORS ──────────────────────────────────────────
  // If the listing page has links to individual job detail pages,
  // these selectors extract full information from each detail page.

  detailSelectors: {
    title: "h1, .entry-title, .post-title, .job-heading",
    department:
      'td:contains("Department") + td, td:contains("Organization") + td, .dept-name',
    vacancies:
      'td:contains("Vacancy") + td, td:contains("Total Post") + td, td:contains("Posts") + td',
    education:
      'td:contains("Qualification") + td, td:contains("Education") + td, td:contains("Eligibility") + td',
    ageLimit:
      'td:contains("Age Limit") + td, td:contains("Age") + td',
    applicationStart:
      'td:contains("Apply Start") + td, td:contains("Start Date") + td, td:contains("Application Begin") + td',
    applicationEnd:
      'td:contains("Last Date") + td, td:contains("Apply Last") + td, td:contains("Closing Date") + td',
    applicationLink:
      'a[href*="apply"], a:contains("Apply Online"), .apply-link a',
    officialLink:
      'a[href*="notification"], a:contains("Official"), .official-link a',
  },
};

// ─── UTILITY FUNCTIONS ──────────────────────────────────────────────────────

/**
 * Random delay between min and max milliseconds (anti-blocking)
 */
function randomDelay(min = CONFIG.delayMin, max = CONFIG.delayMax) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  console.log(`   ⏳ Waiting ${(ms / 1000).toFixed(1)}s...`);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Clean extracted text — remove extra whitespace, newlines, special chars
 */
function cleanText(text) {
  if (!text) return "";
  return text
    .replace(/[\r\n\t]+/g, " ") // Replace newlines/tabs with space
    .replace(/\s{2,}/g, " ") // Collapse multiple spaces
    .replace(/^\s+|\s+$/g, "") // Trim
    .replace(/[^\x20-\x7E\u0900-\u097F\u00A0-\u00FF₹]/g, "") // Keep ASCII, Hindi, common symbols
    .trim();
}

/**
 * Extract text from a Cheerio element using multiple fallback selectors
 */
function extractField($, container, selectors) {
  const selectorList = selectors.split(",").map((s) => s.trim());
  for (const sel of selectorList) {
    try {
      const el = container.find(sel).first();
      if (el.length > 0) {
        const text = cleanText(el.text());
        if (text.length > 0) return text;
      }
    } catch {
      // Selector not valid for this page — skip
    }
  }
  return "";
}

/**
 * Extract href from a Cheerio element
 */
function extractLink($, container, selector) {
  const selectorList = selector.split(",").map((s) => s.trim());
  for (const sel of selectorList) {
    try {
      const el = container.find(sel).first();
      if (el.length > 0) {
        const href = el.attr("href");
        if (href && href !== "#") return href;
      }
    } catch {
      // Skip invalid selectors
    }
  }
  return "";
}

/**
 * Parse CLI arguments
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--headless") flags.headless = true;
    if (args[i] === "--test") flags.test = true;
    if (args[i] === "--url" && args[i + 1]) flags.url = args[++i];
    if (args[i] === "--pages" && args[i + 1]) flags.maxPages = parseInt(args[++i]);
    if (args[i] === "--output" && args[i + 1]) flags.output = args[++i];
  }
  return flags;
}

/**
 * Timestamp for logging
 */
function timestamp() {
  return new Date().toISOString().replace("T", " ").substring(0, 19);
}

// ─── CORE SCRAPER CLASS ─────────────────────────────────────────────────────

class GovJobScraper {
  constructor(config = CONFIG) {
    this.config = config;
    this.browser = null;
    this.page = null;
    this.jobs = [];
    this.errors = [];
    this.pageCount = 0;
  }

  /**
   * Launch Puppeteer browser with anti-detection settings
   */
  async launch() {
    console.log(`\n🚀 [${timestamp()}] Launching browser...`);

    this.browser = await puppeteer.launch({
      headless: this.config.headless ? "new" : false,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--disable-gpu",
        "--window-size=1920,1080",
      ],
    });

    this.page = await this.browser.newPage();

    // Set user agent (anti-blocking)
    await this.page.setUserAgent(this.config.userAgent);

    // Set viewport
    await this.page.setViewport({ width: 1920, height: 1080 });

    // Set navigation timeout
    this.page.setDefaultNavigationTimeout(this.config.navigationTimeout);

    // Block unnecessary resources for speed
    await this.page.setRequestInterception(true);
    this.page.on("request", (req) => {
      const type = req.resourceType();
      if (["image", "stylesheet", "font", "media"].includes(type)) {
        req.abort();
      } else {
        req.continue();
      }
    });

    console.log(`✅ Browser launched (headless: ${this.config.headless})`);
  }

  /**
   * Navigate to URL and wait for network idle
   */
  async navigateTo(url) {
    console.log(`\n🌐 [${timestamp()}] Navigating to: ${url}`);
    try {
      await this.page.goto(url, {
        waitUntil: "networkidle2", // Wait until ≤2 network connections for 500ms
        timeout: this.config.navigationTimeout,
      });
      console.log(`   ✅ Page loaded successfully`);
      return true;
    } catch (err) {
      console.error(`   ❌ Navigation failed: ${err.message}`);
      this.errors.push({ type: "navigation", url, error: err.message });
      return false;
    }
  }

  /**
   * Extract job listings from the current page HTML
   */
  async extractJobsFromPage() {
    const html = await this.page.content();
    const $ = cheerio.load(html);
    const { selectors } = this.config;
    const jobElements = $(selectors.jobListSelector);

    console.log(`   📋 Found ${jobElements.length} potential job elements`);

    const pageJobs = [];

    jobElements.each((index, element) => {
      try {
        const container = $(element);

        // Extract basic fields
        const title = extractField($, container, selectors.title);
        const link = extractLink($, container, selectors.link);
        const department = extractField($, container, selectors.department);
        const vacancies = extractField($, container, selectors.vacancies);
        const eligibility = extractField($, container, selectors.eligibility);
        const lastDate = extractField($, container, selectors.lastDate);

        // Skip if no title found (likely a header row or empty element)
        if (!title || title.length < 3) return;

        // Skip common non-job rows
        const lowerTitle = title.toLowerCase();
        if (
          lowerTitle.includes("advertisement") ||
          lowerTitle.includes("disclaimer") ||
          lowerTitle.includes("copyright")
        )
          return;

        const job = {
          id: `scraped_${Date.now()}_${index}`,
          title: title,
          department: department || "Not specified",
          vacancies: vacancies || "See notification",
          eligibility: {
            education: eligibility || "See notification",
            age: "", // Will be filled from detail page
          },
          dates: {
            applicationStart: "",
            applicationEnd: lastDate || "",
            examDate: "",
          },
          link: link
            ? link.startsWith("http")
              ? link
              : new URL(link, this.config.targetUrl).href
            : "",
          status: lastDate ? "Active" : "Check Portal",
          scrapedAt: new Date().toISOString(),
          source: this.config.targetUrl,
        };

        pageJobs.push(job);
        console.log(`   ✅ [${index + 1}] ${title.substring(0, 60)}...`);
      } catch (err) {
        console.error(
          `   ⚠️  Error extracting job #${index + 1}: ${err.message}`
        );
        this.errors.push({
          type: "extraction",
          page: this.pageCount,
          index,
          error: err.message,
        });
        // Continue to next job — don't crash
      }
    });

    return pageJobs;
  }

  /**
   * Scrape full details from an individual job's detail page
   */
  async scrapeDetailPage(job) {
    if (!job.link) return job;

    try {
      console.log(`   🔍 Fetching detail: ${job.title.substring(0, 50)}...`);
      await randomDelay(1500, 3000);

      const success = await this.navigateTo(job.link);
      if (!success) return job;

      const html = await this.page.content();
      const $ = cheerio.load(html);
      const { detailSelectors } = this.config;

      // Extract detailed fields with fallbacks
      const detail = {
        department: this.extractDetailField($, detailSelectors.department),
        vacancies: this.extractDetailField($, detailSelectors.vacancies),
        education: this.extractDetailField($, detailSelectors.education),
        ageLimit: this.extractDetailField($, detailSelectors.ageLimit),
        applicationStart: this.extractDetailField($, detailSelectors.applicationStart),
        applicationEnd: this.extractDetailField($, detailSelectors.applicationEnd),
      };

      // Merge details into job object (only if we found something)
      if (detail.department) job.department = detail.department;
      if (detail.vacancies) job.vacancies = detail.vacancies;
      if (detail.education) job.eligibility.education = detail.education;
      if (detail.ageLimit) job.eligibility.age = detail.ageLimit;
      if (detail.applicationStart)
        job.dates.applicationStart = detail.applicationStart;
      if (detail.applicationEnd)
        job.dates.applicationEnd = detail.applicationEnd;

      // Extract apply link
      const applyHref = this.extractDetailLink($, detailSelectors.applicationLink);
      if (applyHref) job.applyLink = applyHref;

      const officialHref = this.extractDetailLink($, detailSelectors.officialLink);
      if (officialHref) job.officialLink = officialHref;

      console.log(`   ✅ Detail extracted for: ${job.title.substring(0, 40)}`);
    } catch (err) {
      console.error(`   ⚠️  Detail page error: ${err.message}`);
      this.errors.push({
        type: "detail",
        job: job.title,
        error: err.message,
      });
    }

    return job;
  }

  /**
   * Extract a field from detail page using multiple comma-separated selectors
   */
  extractDetailField($, selectors) {
    if (!selectors) return "";
    const selectorList = selectors.split(",").map((s) => s.trim());
    for (const sel of selectorList) {
      try {
        const el = $(sel).first();
        if (el.length > 0) {
          const text = cleanText(el.text());
          if (text.length > 0) return text;
        }
      } catch {
        // Skip
      }
    }
    return "";
  }

  /**
   * Extract a link from detail page
   */
  extractDetailLink($, selectors) {
    if (!selectors) return "";
    const selectorList = selectors.split(",").map((s) => s.trim());
    for (const sel of selectorList) {
      try {
        const el = $(sel).first();
        if (el.length > 0) {
          const href = el.attr("href");
          if (href && href !== "#") return href;
        }
      } catch {
        // Skip
      }
    }
    return "";
  }

  /**
   * Handle pagination — click "Next" and wait for new content
   */
  async goToNextPage() {
    const { nextButton } = this.config.selectors;
    const selectorList = nextButton.split(",").map((s) => s.trim());

    for (const sel of selectorList) {
      try {
        const nextBtn = await this.page.$(sel);
        if (nextBtn) {
          const isDisabled = await this.page.evaluate(
            (el) =>
              el.classList.contains("disabled") ||
              el.hasAttribute("disabled") ||
              el.getAttribute("aria-disabled") === "true",
            nextBtn
          );

          if (isDisabled) {
            console.log(`   📄 No more pages (button disabled)`);
            return false;
          }

          console.log(`\n📄 Navigating to next page...`);
          await randomDelay(); // Anti-blocking delay

          await Promise.all([
            this.page.waitForNavigation({
              waitUntil: "networkidle2",
              timeout: this.config.navigationTimeout,
            }),
            nextBtn.click(),
          ]);

          this.pageCount++;
          console.log(`   ✅ Page ${this.pageCount + 1} loaded`);
          return true;
        }
      } catch (err) {
        // This selector didn't work, try next one
        continue;
      }
    }

    console.log(`   📄 No more pages (Next button not found)`);
    return false;
  }

  /**
   * Main scraping loop
   */
  async scrape() {
    console.log("═".repeat(60));
    console.log("  InGov Job Scraper — Government Job Portal Scraper");
    console.log("═".repeat(60));
    console.log(`  Target:    ${this.config.targetUrl}`);
    console.log(`  Max Pages: ${this.config.maxPages || "Unlimited"}`);
    console.log(`  Delay:     ${this.config.delayMin}–${this.config.delayMax}ms`);
    console.log(`  Output:    ${this.config.outputFile}`);
    console.log("═".repeat(60));

    await this.launch();

    try {
      // Navigate to the target URL
      const success = await this.navigateTo(this.config.targetUrl);
      if (!success) throw new Error("Failed to load target URL");

      // Scrape pages with pagination
      let hasNextPage = true;

      while (hasNextPage) {
        this.pageCount++;
        console.log(`\n${"─".repeat(40)}`);
        console.log(`📖 Scraping Page ${this.pageCount}`);
        console.log(`${"─".repeat(40)}`);

        // Extract jobs from current page
        const pageJobs = await this.extractJobsFromPage();
        this.jobs.push(...pageJobs);

        console.log(
          `\n   📊 Page ${this.pageCount}: ${pageJobs.length} jobs extracted (Total: ${this.jobs.length})`
        );

        // Check page limit
        if (this.config.maxPages > 0 && this.pageCount >= this.config.maxPages) {
          console.log(`\n   🛑 Reached page limit (${this.config.maxPages})`);
          break;
        }

        // Anti-blocking delay before pagination
        await randomDelay();

        // Try to go to next page
        hasNextPage = await this.goToNextPage();
      }

      // Optional: scrape detail pages for each job
      console.log(`\n${"═".repeat(60)}`);
      console.log(`📑 Scraping detail pages for ${this.jobs.length} jobs...`);
      console.log(`${"═".repeat(60)}`);

      for (let i = 0; i < this.jobs.length; i++) {
        try {
          this.jobs[i] = await this.scrapeDetailPage(this.jobs[i]);
        } catch (err) {
          console.error(`   ⚠️  Skipping detail for job #${i + 1}: ${err.message}`);
          this.errors.push({
            type: "detail_loop",
            index: i,
            error: err.message,
          });
        }
      }
    } catch (err) {
      console.error(`\n💥 Fatal error: ${err.message}`);
      this.errors.push({ type: "fatal", error: err.message });
    } finally {
      await this.close();
    }

    return this.jobs;
  }

  /**
   * Close browser
   */
  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log(`\n🔒 Browser closed`);
    }
  }

  /**
   * Export results to JSON
   */
  exportToJSON() {
    // Remove duplicates by title
    const seen = new Set();
    const unique = this.jobs.filter((job) => {
      const key = job.title.toLowerCase().trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Build output object matching React import format
    const output = {
      metadata: {
        scrapedAt: new Date().toISOString(),
        source: this.config.targetUrl,
        totalJobs: unique.length,
        pagesScraped: this.pageCount,
        errors: this.errors.length,
      },
      jobs: unique.map((job, index) => ({
        id: `scraped_${index + 1}`,
        name: job.title,
        full: job.title,
        org: job.department,
        status: job.status,
        salary: "See notification",
        vacancies: {
          total: parseVacancies(job.vacancies),
          details: job.vacancies,
        },
        eligibility: {
          education: job.eligibility.education,
          age: job.eligibility.age,
        },
        dates: {
          applicationStart: job.dates.applicationStart,
          applicationEnd: job.dates.applicationEnd,
          examDate: job.dates.examDate,
        },
        links: {
          detail: job.link,
          apply: job.applyLink || "",
          official: job.officialLink || "",
        },
        scrapedAt: job.scrapedAt,
      })),
    };

    // Write to file
    const outputPath = this.config.outputFile;
    fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), "utf-8");
    console.log(`\n💾 Exported ${unique.length} jobs to: ${outputPath}`);

    // Print summary
    console.log(`\n${"═".repeat(60)}`);
    console.log(`  SCRAPING COMPLETE`);
    console.log(`${"═".repeat(60)}`);
    console.log(`  Jobs found:    ${unique.length}`);
    console.log(`  Pages scraped: ${this.pageCount}`);
    console.log(`  Errors:        ${this.errors.length}`);
    console.log(`  Output:        ${outputPath}`);
    console.log(`${"═".repeat(60)}\n`);

    // Log errors if any
    if (this.errors.length > 0) {
      console.log(`\n⚠️  Error Log:`);
      this.errors.forEach((e, i) =>
        console.log(`   ${i + 1}. [${e.type}] ${e.error}`)
      );
    }

    return output;
  }
}

/**
 * Parse vacancy count from text like "1234 Posts" → 1234
 */
function parseVacancies(text) {
  if (!text) return 0;
  const match = text.match(/(\d[\d,]*)/);
  if (match) return parseInt(match[1].replace(/,/g, ""));
  return 0;
}

// ─── MAIN EXECUTION ─────────────────────────────────────────────────────────

async function main() {
  const flags = parseArgs();

  // Apply CLI overrides
  if (flags.headless !== undefined) CONFIG.headless = flags.headless;
  if (flags.url) CONFIG.targetUrl = flags.url;
  if (flags.maxPages) CONFIG.maxPages = flags.maxPages;
  if (flags.output) CONFIG.outputFile = flags.output;

  // Test mode — scrape with lower limits
  if (flags.test) {
    CONFIG.maxPages = 1;
    CONFIG.delayMin = 500;
    CONFIG.delayMax = 1000;
    console.log("🧪 Running in TEST mode (1 page, fast delays)");
  }

  const scraper = new GovJobScraper(CONFIG);

  try {
    await scraper.scrape();
    scraper.exportToJSON();
  } catch (err) {
    console.error(`\n💥 Unhandled error: ${err.message}`);
    console.error(err.stack);

    // Still try to export whatever we collected
    if (scraper.jobs.length > 0) {
      console.log(`\n🔄 Attempting to export ${scraper.jobs.length} collected jobs...`);
      scraper.exportToJSON();
    }

    process.exit(1);
  }
}

main();
