// InGov Job Guide — Core Application Logic
let currentPage='home',lastFilterParams=null,lastResults=[],previousPage='jobs';
let bookmarks=JSON.parse(localStorage.getItem('ingov_bookmarks')||'[]');
let compareList=JSON.parse(localStorage.getItem('ingov_compare')||'[]');

document.addEventListener('DOMContentLoaded',()=>{
  populateFilters();
  renderTrendingJobs();
  renderStudyMaterials();
  renderPlatforms();
  renderNotifications();
  updateSavedCount();
  populateCompareSelect();
  populateAnalyticsSelect();
  addAssistantMessage('bot',"Welcome to InGov Job Guide Career Assistant.\n\nI can help you with:\n• Finding eligible jobs by qualification\n• Exam details and preparation tips\n• Salary and career information\n\nTry: \"Jobs for B.Tech\" or \"Tell me about SSC CGL\"");
  document.addEventListener('click',e=>{if(!e.target.closest('.search-bar'))document.getElementById('search-dropdown').classList.remove('open')});
});

// Navigation
function navigateTo(page){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(n=>n.classList.remove('active'));
  const el=document.getElementById('page-'+page);
  if(el)el.classList.add('active');
  currentPage=page;
  const nav=document.querySelector(`.nav-link[data-page="${page}"]`);
  if(nav)nav.classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
  document.getElementById('nav-links').classList.remove('open');
  if(page==='saved')renderSavedJobs();
  if(page==='compare'){renderCompareSlots();renderCompareTable();}
  if(page==='calendar')renderCalendar();
}
function goBackFromDetail(){navigateTo(previousPage)}
function toggleNav(){document.getElementById('nav-links').classList.toggle('open')}

// Populate Filters
function populateFilters(){
  const q=document.getElementById('f-qualification');
  QUALIFICATIONS.forEach(x=>{const o=document.createElement('option');o.value=x.value;o.textContent=x.label;q.appendChild(o)});
  const c=document.getElementById('f-category');
  CATEGORIES.forEach(x=>{const o=document.createElement('option');o.value=x.value;o.textContent=x.label;c.appendChild(o)});
  const g=document.getElementById('f-gender');
  GENDERS.forEach(x=>{const o=document.createElement('option');o.value=x.value;o.textContent=x.label;g.appendChild(o)});
}
function onQualificationChange(){
  const v=document.getElementById('f-qualification').value,sg=document.getElementById('stream-group'),ss=document.getElementById('f-stream');
  if(v==='12th'&&STREAMS['12th']){sg.style.display='flex';ss.innerHTML='<option value="">— Select —</option>';
    STREAMS['12th'].forEach(s=>{const o=document.createElement('option');o.value=s.value;o.textContent=s.label;ss.appendChild(o)});
  }else{sg.style.display='none';ss.innerHTML='<option value="">— Select —</option>'}
}

// Find Jobs
function findJobs(){
  const qualification=document.getElementById('f-qualification').value;
  const stream=document.getElementById('f-stream').value;
  const age=parseFloat(document.getElementById('f-age').value);
  const category=document.getElementById('f-category').value;
  const gender=document.getElementById('f-gender').value;
  if(!qualification){alert('Please select your qualification.');return}
  lastFilterParams={qualification,stream,age,category,gender};
  const results=[];
  JOBS_DATA.forEach(job=>{const c=getConfidence(job,qualification,stream,age,category,gender);if(c!=='none')results.push({...job,confidence:c})});
  const order={high:0,possible:1,low:2};
  results.sort((a,b)=>order[a.confidence]-order[b.confidence]);
  lastResults=results;
  renderResults(results);
  renderRoadmap(qualification,stream,age);
  renderNextStep(results,qualification,age);
  navigateTo('jobs');
}

// Confidence Calculator
function getConfidence(job,qualification,stream,age,category,gender){
  const qualMatch=job.qual.includes(qualification)||(qualification==='12th'&&job.qual.includes('inter'))||(qualification==='inter'&&job.qual.includes('12th'));
  const userLevel=getQualLevel(qualification);
  const canApplyLower=job.qual.some(jq=>getQualLevel(jq)<=userLevel);
  if(!qualMatch&&!canApplyLower)return'none';
  let streamOk=true;
  if(stream&&!job.streams.includes('all')&&!job.streams.includes(stream))streamOk=false;
  let genderOk=true;
  if(gender&&!job.gender.includes(gender))genderOk=false;
  if(!genderOk)return'none';
  const relaxation=(category&&job.catRelax[category]!==undefined)?job.catRelax[category]:0;
  const effectiveMax=job.ageMax+relaxation;
  let ageOk=true,ageBorder=false;
  if(age){if(age<job.ageMin||age>effectiveMax)ageOk=false;if(age>=effectiveMax-1&&age<=effectiveMax)ageBorder=true}
  if(qualMatch&&streamOk&&ageOk&&!ageBorder)return'high';
  if(qualMatch&&streamOk&&ageBorder)return'possible';
  if(qualMatch&&!streamOk)return'possible';
  if(!qualMatch&&canApplyLower&&ageOk)return'possible';
  if(!ageOk)return'low';
  return'possible';
}
function getQualLevel(q){return{10:1,'10th':1,'12th':2,inter:2,diploma:2,degree:3,'b.com':3,bba:3,'b.sc':3,'b.tech':4,mba:5}[q]||3}

// Render Results
function renderResults(results){
  const grid=document.getElementById('results-grid'),cnt=document.getElementById('results-count'),sum=document.getElementById('filter-summary');
  const p=lastFilterParams;
  let tags=`<span class="filter-summary-label">Results for:</span>`;
  if(p.qualification)tags+=`<span class="filter-tag">${p.qualification.toUpperCase()}</span>`;
  if(p.stream)tags+=`<span class="filter-tag">${p.stream.toUpperCase()}</span>`;
  if(p.age)tags+=`<span class="filter-tag">Age: ${p.age}</span>`;
  if(p.category)tags+=`<span class="filter-tag">${p.category}</span>`;
  if(p.gender)tags+=`<span class="filter-tag">${p.gender}</span>`;
  tags+=`<button class="btn btn-outline btn-sm" onclick="navigateTo('home')" style="margin-left:auto">Modify Filters</button>`;
  sum.innerHTML=tags;
  const h=results.filter(r=>r.confidence==='high').length,po=results.filter(r=>r.confidence==='possible').length;
  cnt.textContent=`${h} eligible, ${po} possible`;
  if(!results.length){grid.innerHTML='<div class="empty-state"><div class="empty-state-icon">🔍</div><div class="empty-state-text">No matching jobs found. Try adjusting your filters.</div></div>';return}
  grid.innerHTML=results.map(j=>createJobCard(j,true)).join('');
}

// Job Card
function createJobCard(job,showConf){
  const sc=job.status==='Active'?'badge-active':job.status==='Upcoming'?'badge-upcoming':'badge-closed';
  const conf=showConf&&job.confidence?getConfBadge(job.confidence):'';
  const bm=isBookmarked(job.id);
  return`<div class="job-card" onclick="showJobDetail(${job.id})">
    <div class="job-card-header"><span class="job-icon">${job.icon}</span><div style="display:flex;gap:.3rem;align-items:center">${conf}<span class="badge ${sc}">${job.status}</span></div></div>
    <div class="job-name">${job.name}</div><div class="job-org">${job.full}</div>
    <div class="job-meta"><span class="job-meta-item">🎓 ${job.qual.join(', ').toUpperCase()}</span><span class="job-meta-item">📅 ${job.ageMin}–${job.ageMax} yrs</span></div>
    <div class="job-salary">${job.salary}</div>
    <div class="job-footer"><span class="job-month">${job.month}</span><button class="bookmark-btn ${bm?'active':''}" onclick="event.stopPropagation();toggleBookmark(${job.id})" title="${bm?'Unsave':'Save'}">${bm?'★':'☆'}</button></div>
  </div>`;
}
function getConfBadge(l){
  if(l==='high')return'<span class="badge badge-eligible">Eligible</span>';
  if(l==='possible')return'<span class="badge badge-possible">Possible</span>';
  return'<span class="badge badge-ineligible">Check</span>';
}

// Trending Jobs
function renderTrendingJobs(){
  const grid=document.getElementById('trending-grid');
  const active=JOBS_DATA.filter(j=>j.status==='Active');
  document.getElementById('active-count').textContent=`${active.length} active`;
  grid.innerHTML=active.slice(0,6).map(j=>createJobCard(j,false)).join('');
}

// Notifications
function renderNotifications(){
  const list=document.getElementById('notification-list');
  const upcoming=EXAM_CALENDAR.filter(e=>e.status==='Upcoming'||e.status==='Ongoing').slice(0,4);
  list.innerHTML=upcoming.map(e=>`<div class="notification-card"><div><div class="notif-title">${e.jobName} — ${e.org}</div><div class="notif-date">Application: ${e.dates.applicationStart} | Last Date: ${e.dates.lastDate} | Exam: ${e.dates.examDate}</div></div><span class="badge ${e.status==='Ongoing'?'badge-active':'badge-upcoming'}">${e.status}</span></div>`).join('');
}

// Job Detail
function showJobDetail(id){
  const job=JOBS_DATA.find(j=>j.id===id);if(!job)return;
  previousPage=currentPage;
  const sc=job.status==='Active'?'badge-active':job.status==='Upcoming'?'badge-upcoming':'badge-closed';
  const bm=isBookmarked(job.id);
  const card=document.getElementById('detail-card');
  card.innerHTML=`
    <div class="detail-header">
      <div class="detail-icon">${job.icon}</div>
      <div class="detail-title-group"><div class="detail-title">${job.name}</div><div class="detail-org">${job.full} — ${job.org}</div></div>
      <span class="badge ${sc}" style="padding:.35rem .8rem">${job.status} • ${job.month}</span>
    </div>
    <div class="detail-grid">
      <div class="detail-item"><div class="detail-item-label">Qualification</div><div class="detail-item-value">${job.qual.join(', ').toUpperCase()}</div></div>
      <div class="detail-item"><div class="detail-item-label">Age Limit</div><div class="detail-item-value">${job.ageMin} – ${job.ageMax} years</div></div>
      <div class="detail-item"><div class="detail-item-label">Salary</div><div class="detail-item-value" style="color:var(--accent)">${job.salary}</div></div>
      <div class="detail-item"><div class="detail-item-label">Pay Grade</div><div class="detail-item-value">${job.grade}</div></div>
      <div class="detail-item"><div class="detail-item-label">Vacancies</div><div class="detail-item-value">${job.vacancies.total>0?job.vacancies.total.toLocaleString():'Varies'}</div></div>
      <div class="detail-item"><div class="detail-item-label">Location</div><div class="detail-item-value">${job.location}</div></div>
      <div class="detail-item"><div class="detail-item-label">Job Security</div><div class="detail-item-value">${job.security}</div></div>
      <div class="detail-item"><div class="detail-item-label">Application Fee</div><div class="detail-item-value">Gen: ₹${job.fee.gen} | SC/ST: ₹${job.fee.sc}</div></div>
    </div>
    <div class="detail-section"><div class="detail-section-title">Description</div><p style="font-size:.9rem;color:var(--text-sec)">${job.desc}</p></div>
    ${job.physical?`<div class="detail-section" style="border-left:3px solid var(--warning)"><div class="detail-section-title">Physical Requirements</div><p style="font-size:.9rem;color:var(--warning)">${job.physical}</p></div>`:''}
    <div class="detail-section"><div class="detail-section-title">Selection Process</div><ul class="detail-list">${job.process.map((s,i)=>`<li>Step ${i+1}: ${s}</li>`).join('')}</ul></div>
    <div class="detail-section"><div class="detail-section-title">Exam Pattern</div><p style="font-size:.9rem;color:var(--text-sec)">${job.pattern}</p></div>
    <div class="detail-section"><div class="detail-section-title">Syllabus</div><ul class="detail-list">${job.syllabus.map(s=>`<li>${s}</li>`).join('')}</ul></div>
    <div class="detail-section"><div class="detail-section-title">Career Growth</div><p style="font-size:.9rem;color:var(--text-sec)">${job.growth}</p></div>
    <div class="detail-section"><div class="detail-section-title">Age Relaxation by Category</div><div style="display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.4rem">${Object.entries(job.catRelax).map(([c,y])=>`<span class="job-meta-item">${c}: +${y} yrs</span>`).join('')}</div></div>
    <div class="detail-tip"><strong>Preparation Tip:</strong> ${job.tips}</div>
    <div style="display:flex;gap:.75rem;flex-wrap:wrap;align-items:center">
      <a href="${job.link}" target="_blank" rel="noopener" class="btn-apply">Visit Official Website →</a>
      <button class="btn ${bm?'btn-danger':'btn-outline'}" onclick="toggleBookmark(${job.id});showJobDetail(${job.id})">${bm?'★ Saved':'☆ Save Job'}</button>
      <button class="btn btn-outline" onclick="addToCompare(${job.id});navigateTo('compare')">Compare</button>
      ${CUTOFF_DATA[job.id]?`<button class="btn btn-outline" onclick="selectAnalyticsJob(${job.id});navigateTo('analytics')">View Analytics</button>`:''}
    </div>`;
  navigateTo('detail');
}

// Search
function globalSearch(){
  const q=document.getElementById('global-search').value.trim().toLowerCase();
  const dd=document.getElementById('search-dropdown');
  if(q.length<2){dd.classList.remove('open');return}
  const matches=JOBS_DATA.filter(j=>j.name.toLowerCase().includes(q)||j.full.toLowerCase().includes(q)||j.org.toLowerCase().includes(q)).slice(0,8);
  if(!matches.length){dd.classList.remove('open');return}
  dd.innerHTML=matches.map(j=>`<div class="search-result-item" onclick="showJobDetail(${j.id})">${j.icon} <strong>${j.name}</strong> — ${j.org} <span style="margin-left:auto;color:var(--text-muted);font-size:.75rem">${j.salary}</span></div>`).join('');
  dd.classList.add('open');
}

// Quick Filter
function quickFilter(qual){
  document.getElementById('f-qualification').value=qual;
  onQualificationChange();
  findJobs();
}

// Study Materials
function renderStudyMaterials(){
  document.getElementById('materials-grid').innerHTML=Object.entries(STUDY_MATERIALS).map(([name,d])=>`
    <div class="material-card"><div class="material-icon">${d.icon}</div><div class="material-name">${name}</div>
    <div class="material-topics">${d.topics.map(t=>`<span class="topic-tag">${t}</span>`).join('')}</div>
    <ul class="resource-list">${d.resources.map(r=>`<li class="resource-item"><span class="resource-type ${r.type}">${r.type}</span><a href="${r.link}" target="_blank" rel="noopener" class="resource-link">${r.name}</a></li>`).join('')}</ul></div>`).join('');
}
function renderPlatforms(){
  document.getElementById('platforms-grid').innerHTML=PLATFORMS.map(p=>`<a href="${p.link}" target="_blank" rel="noopener" class="platform-card"><span class="platform-icon">${p.icon}</span><div><div class="platform-name">${p.name}</div><div class="platform-desc">${p.description}</div></div></a>`).join('');
}

// Saved Count
function updateSavedCount(){
  const el=document.getElementById('saved-count-badge');
  if(bookmarks.length>0){el.textContent=bookmarks.length;el.classList.remove('hidden')}else{el.classList.add('hidden')}
}
function isBookmarked(id){return bookmarks.includes(id)}

// Populate dropdowns for compare/analytics
function populateCompareSelect(){
  const s=document.getElementById('compare-select');
  s.innerHTML='<option value="">— Select Job —</option>';
  JOBS_DATA.forEach(j=>{const o=document.createElement('option');o.value=j.id;o.textContent=`${j.name} — ${j.org}`;s.appendChild(o)});
}
function populateAnalyticsSelect(){
  const s=document.getElementById('analytics-job-select');
  s.innerHTML='<option value="">— Select Exam —</option>';
  Object.keys(CUTOFF_DATA).forEach(id=>{const j=JOBS_DATA.find(x=>x.id==id);if(j){const o=document.createElement('option');o.value=j.id;o.textContent=`${j.name} — ${j.org}`;s.appendChild(o)}});
}
