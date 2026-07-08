# InGov Job Scraper

Robust Node.js web scraper for government job portals using **Puppeteer** and **Cheerio**.

## Setup

```bash
cd scraper
npm install
```

> Puppeteer will automatically download Chromium (~170MB) on first install.

## Usage

```bash
# Default: scrape Sarkari Result (10 pages, headless)
npm run scrape

# Headless mode (no browser window)
npm run scrape:headless

# Test mode (1 page, fast delays — for testing selectors)
npm run scrape:test

# Custom URL
node scraper.js --url "https://www.freejobalert.com/latest-notifications/"

# Limit pages
node scraper.js --pages 3

# Custom output file
node scraper.js --output "../data/scraped_jobs.json"
```

## Output Format

The scraper exports a JSON file (`scraped_jobs.json`) structured for easy React import:

```json
{
  "metadata": {
    "scrapedAt": "2026-07-08T12:00:00.000Z",
    "source": "https://www.sarkariresult.com/latestjob.php",
    "totalJobs": 42,
    "pagesScraped": 3,
    "errors": 0
  },
  "jobs": [
    {
      "id": "scraped_1",
      "name": "SSC CGL 2026",
      "org": "Staff Selection Commission",
      "status": "Active",
      "vacancies": { "total": 8000, "details": "8000 Posts" },
      "eligibility": { "education": "Any Degree", "age": "18-32 years" },
      "dates": {
        "applicationStart": "01 Mar 2026",
        "applicationEnd": "31 Mar 2026",
        "examDate": "Jun 2026"
      },
      "links": {
        "detail": "https://...",
        "apply": "https://...",
        "official": "https://..."
      }
    }
  ]
}
```

## Importing in React

```javascript
import scrapedData from './scraped_jobs.json';

function JobList() {
  return (
    <ul>
      {scrapedData.jobs.map(job => (
        <li key={job.id}>
          <h3>{job.name}</h3>
          <p>{job.org} — {job.vacancies.details}</p>
          <p>Last Date: {job.dates.applicationEnd}</p>
        </li>
      ))}
    </ul>
  );
}
```

## Customizing Selectors

Every government portal has different HTML. Edit the `CONFIG.selectors` and `CONFIG.detailSelectors` objects in `scraper.js` to match your target:

```javascript
selectors: {
  jobListSelector: "table.jobs tr",    // Container for each job
  title: ".job-title, h3 a",           // Job title
  department: ".dept",                  // Department name
  vacancies: ".posts",                  // Vacancy count
  nextButton: "a.next-page",           // Pagination button
}
```

## Anti-Blocking Features

- **Randomized delays** (2–5s between requests)
- **Standard user-agent** string (Chrome on Windows)
- **Resource blocking** (images, CSS, fonts not loaded)
- **Network-idle waiting** (waits for page to fully load)

## Error Handling

- Individual job extraction failures are logged but don't crash the script
- Navigation errors are caught and retried where possible
- Partial results are saved even if the script encounters a fatal error
- All errors are logged with timestamps in the console output
