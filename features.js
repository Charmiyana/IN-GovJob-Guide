// InGov Job Guide — New Features (Calendar, Bookmarks, Compare, Analytics, Assistant, Roadmap)

// ===== BOOKMARKS =====
function toggleBookmark(id){
  const idx=bookmarks.indexOf(id);
  if(idx>-1)bookmarks.splice(idx,1);else bookmarks.push(id);
  localStorage.setItem('ingov_bookmarks',JSON.stringify(bookmarks));
  updateSavedCount();
  // Re-render current view
  if(currentPage==='home')renderTrendingJobs();
  if(currentPage==='jobs'&&lastResults.length)renderResults(lastResults);
  if(currentPage==='saved')renderSavedJobs();
}
function renderSavedJobs(){
  const grid=document.getElementById('saved-grid');
  if(!bookmarks.length){grid.innerHTML='<div class="empty-state"><div class="empty-state-icon">☆</div><div class="empty-state-text">No saved jobs yet. Browse jobs and click the star to save them.</div></div>';return}
  const jobs=bookmarks.map(id=>JOBS_DATA.find(j=>j.id===id)).filter(Boolean);
  grid.innerHTML=jobs.map(j=>createJobCard(j,false)).join('');
}
function clearAllBookmarks(){
  if(!bookmarks.length)return;
  if(!confirm('Remove all saved jobs?'))return;
  bookmarks=[];localStorage.setItem('ingov_bookmarks','[]');updateSavedCount();renderSavedJobs();
}

// ===== COMPARE JOBS =====
function addToCompare(id){
  id=Number(id);if(compareList.includes(id))return;
  if(compareList.length>=3){alert('Maximum 3 jobs can be compared. Remove one first.');return}
  compareList.push(id);localStorage.setItem('ingov_compare',JSON.stringify(compareList));
  renderCompareSlots();renderCompareTable();
}
function addSelectedToCompare(){
  const v=document.getElementById('compare-select').value;
  if(!v)return;addToCompare(Number(v));document.getElementById('compare-select').value='';
}
function removeFromCompare(id){
  compareList=compareList.filter(x=>x!==id);localStorage.setItem('ingov_compare',JSON.stringify(compareList));
  renderCompareSlots();renderCompareTable();
}
function clearCompare(){
  compareList=[];localStorage.setItem('ingov_compare','[]');renderCompareSlots();renderCompareTable();
}
function renderCompareSlots(){
  const el=document.getElementById('compare-slots');
  let html='';
  for(let i=0;i<3;i++){
    if(compareList[i]){
      const j=JOBS_DATA.find(x=>x.id===compareList[i]);
      html+=`<div class="compare-slot"><span class="job-icon">${j.icon}</span><span class="slot-name">${j.name}</span><span class="slot-remove" onclick="removeFromCompare(${j.id})">✕ Remove</span></div>`;
    }else{html+=`<div class="compare-slot empty">Empty Slot</div>`}
  }
  el.innerHTML=html;
}
function renderCompareTable(){
  const tbody=document.getElementById('compare-table-body');
  const table=document.getElementById('compare-table');
  const actions=document.getElementById('compare-actions');
  if(compareList.length<2){table.style.display='none';actions.style.display='none';return}
  table.style.display='table';actions.style.display='flex';
  const jobs=compareList.map(id=>JOBS_DATA.find(j=>j.id===id)).filter(Boolean);
  // Update header
  const thead=table.querySelector('thead tr');
  thead.innerHTML='<th>Attribute</th>'+jobs.map(j=>`<th>${j.icon} ${j.name}</th>`).join('');
  const rows=[
    ['Organization',j=>j.org],['Qualification',j=>j.qual.join(', ').toUpperCase()],
    ['Age Limit',j=>`${j.ageMin}–${j.ageMax} yrs`],['Salary',j=>j.salary],
    ['Application Fee',j=>`Gen: ₹${j.fee.gen}, SC/ST: ₹${j.fee.sc}`],
    ['Selection Process',j=>j.process.join(' → ')],['Exam Pattern',j=>j.pattern],
    ['Vacancies',j=>j.vacancies.total>0?j.vacancies.total.toLocaleString():'Varies'],
    ['Career Growth',j=>j.growth],['Job Security',j=>j.security],
    ['Location',j=>j.location],['Status',j=>`${j.status} (${j.month})`]
  ];
  tbody.innerHTML=rows.map(([label,fn])=>`<tr><th>${label}</th>${jobs.map(j=>`<td>${fn(j)}</td>`).join('')}</tr>`).join('');
}
function exportComparison(){
  if(compareList.length<2)return;
  const jobs=compareList.map(id=>JOBS_DATA.find(j=>j.id===id)).filter(Boolean);
  const headers=['Attribute',...jobs.map(j=>j.name)];
  const rows=[
    ['Organization',...jobs.map(j=>j.org)],['Qualification',...jobs.map(j=>j.qual.join(', '))],
    ['Age Limit',...jobs.map(j=>`${j.ageMin}-${j.ageMax}`)],['Salary',...jobs.map(j=>j.salary)],
    ['Vacancies',...jobs.map(j=>j.vacancies.total)],['Location',...jobs.map(j=>j.location)]
  ];
  let csv=headers.join(',')+'\n'+rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
  const blob=new Blob([csv],{type:'text/csv'});const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='job_comparison.csv';a.click();
}
function printComparison(){window.print()}

// ===== EXAM CALENDAR =====
let calMonth=new Date().getMonth(),calYear=2026;
const MONTH_NAMES=["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTH_SHORT=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function renderCalendar(){
  document.getElementById('calendar-month-label').textContent=MONTH_NAMES[calMonth];
  document.getElementById('calendar-year-label').textContent=calYear;
  const grid=document.getElementById('calendar-grid');
  const firstDay=new Date(calYear,calMonth,1).getDay();
  const daysInMonth=new Date(calYear,calMonth+1,0).getDate();
  const today=new Date();
  const events=getEventsForMonth(calMonth,calYear);
  const eventDays=new Set();
  events.forEach(e=>{Object.values(e.dates).forEach(d=>{const parts=d.split(' ');const mi=MONTH_SHORT.indexOf(parts[0]);if(mi===calMonth)eventDays.add(15)})});// approximate
  let html='';
  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(d=>html+=`<div class="calendar-day-header">${d}</div>`);
  // Previous month padding
  const prevDays=new Date(calYear,calMonth,0).getDate();
  for(let i=firstDay-1;i>=0;i--)html+=`<div class="calendar-day other-month">${prevDays-i}</div>`;
  // Current month
  for(let d=1;d<=daysInMonth;d++){
    const isToday=d===today.getDate()&&calMonth===today.getMonth()&&calYear===today.getFullYear();
    const hasEvent=events.some(e=>Object.values(e.dates).some(dt=>{const p=dt.split(' ');return MONTH_SHORT.indexOf(p[0])===calMonth&&parseInt(p[1])===calYear}));
    html+=`<div class="calendar-day${isToday?' today':''}${hasEvent?' has-event':''}">${d}</div>`;
  }
  // Next month padding
  const totalCells=firstDay+daysInMonth;const remaining=7-(totalCells%7);
  if(remaining<7)for(let i=1;i<=remaining;i++)html+=`<div class="calendar-day other-month">${i}</div>`;
  grid.innerHTML=html;
  renderCalendarEvents(events);
}
function prevMonth(){calMonth--;if(calMonth<0){calMonth=11;calYear--}renderCalendar()}
function nextMonth(){calMonth++;if(calMonth>11){calMonth=0;calYear++}renderCalendar()}
function getEventsForMonth(month,year){
  return EXAM_CALENDAR.filter(e=>Object.values(e.dates).some(d=>{const p=d.split(' ');return MONTH_SHORT.indexOf(p[0])===month&&parseInt(p[1])===year}));
}
function renderCalendarEvents(events){
  const el=document.getElementById('calendar-event-list');
  if(!events.length){el.innerHTML='<div class="empty-state"><div class="empty-state-text">No events this month.</div></div>';return}
  el.innerHTML=events.map(e=>`<div class="calendar-event"><div><div class="calendar-event-title">${e.jobName} — ${e.org}</div><div class="calendar-event-dates">
    <span class="calendar-event-date"><strong>Notification:</strong> ${e.dates.notification}</span>
    <span class="calendar-event-date"><strong>Apply Start:</strong> ${e.dates.applicationStart}</span>
    <span class="calendar-event-date"><strong>Last Date:</strong> ${e.dates.lastDate}</span>
    <span class="calendar-event-date"><strong>Exam:</strong> ${e.dates.examDate}</span>
    <span class="calendar-event-date"><strong>Result:</strong> ${e.dates.result}</span>
  </div></div><span class="badge ${e.status==='Ongoing'?'badge-active':'badge-upcoming'}">${e.status}</span></div>`).join('');
}

// ===== CUTOFF ANALYTICS =====
function selectAnalyticsJob(jobId){
  if(!jobId){document.getElementById('analytics-content').innerHTML='<div class="empty-state"><div class="empty-state-text">Select an exam to view analytics.</div></div>';return}
  jobId=Number(jobId);
  document.getElementById('analytics-job-select').value=jobId;
  renderAnalytics(jobId);
}
function renderAnalytics(jobId){
  const data=CUTOFF_DATA[jobId];const job=JOBS_DATA.find(j=>j.id===jobId);
  if(!data||!job){document.getElementById('analytics-content').innerHTML='<div class="empty-state"><div class="empty-state-text">No analytics data available for this exam.</div></div>';return}
  const container=document.getElementById('analytics-content');
  const maxVal=Math.max(...data.years.flatMap(y=>[y.general,y.obc,y.sc,y.st]));
  // Stats
  const latest=data.years[data.years.length-1];
  let html=`<div class="analytics-grid">
    <div class="analytics-stat"><div class="analytics-stat-value">${data.difficulty}</div><div class="analytics-stat-label">Difficulty Level</div></div>
    <div class="analytics-stat"><div class="analytics-stat-value">${data.selectionRatio}</div><div class="analytics-stat-label">Selection Ratio</div></div>
    <div class="analytics-stat"><div class="analytics-stat-value" style="text-transform:capitalize">${data.trend}</div><div class="analytics-stat-label">Cutoff Trend</div></div>
  </div>`;
  // Cutoff chart by year
  html+=`<div class="chart-container"><div class="chart-title">Previous Year Cutoffs — ${job.name}</div><div class="bar-chart">`;
  data.years.forEach(y=>{
    html+=`<div style="font-weight:600;font-size:.85rem;margin-top:.5rem;color:var(--primary)">${y.year}</div>`;
    [['General',y.general,'general'],['OBC',y.obc,'obc'],['SC',y.sc,'sc'],['ST',y.st,'st']].forEach(([cat,val,cls])=>{
      const pct=Math.round((val/maxVal)*100);
      html+=`<div class="bar-row"><span class="bar-label">${cat}</span><div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div><span class="bar-value">${val}</span></div>`;
    });
  });
  html+=`</div><div class="chart-legend">
    <span class="legend-item"><span class="legend-dot" style="background:var(--accent)"></span>General</span>
    <span class="legend-item"><span class="legend-dot" style="background:var(--success)"></span>OBC</span>
    <span class="legend-item"><span class="legend-dot" style="background:var(--warning)"></span>SC</span>
    <span class="legend-item"><span class="legend-dot" style="background:#8b5cf6"></span>ST</span>
  </div></div>`;
  // Vacancy stats
  if(job.vacancies.total>0){
    html+=`<div class="chart-container"><div class="chart-title">Vacancy Distribution</div><div class="bar-chart">`;
    const vMax=Math.max(job.vacancies.gen,job.vacancies.obc,job.vacancies.sc,job.vacancies.st,job.vacancies.ews);
    [['General',job.vacancies.gen,'general'],['OBC',job.vacancies.obc,'obc'],['SC',job.vacancies.sc,'sc'],['ST',job.vacancies.st,'st'],['EWS',job.vacancies.ews,'general']].forEach(([cat,val,cls])=>{
      const pct=Math.round((val/vMax)*100);
      html+=`<div class="bar-row"><span class="bar-label">${cat}</span><div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div><span class="bar-value">${val.toLocaleString()}</span></div>`;
    });
    html+=`</div></div>`;
  }
  // Insights
  html+=`<h2 class="section-title" style="margin-top:1.5rem">Key Insights</h2>`;
  const trendText=data.trend==='increasing'?'Competition is increasing year over year. Cutoffs have been rising steadily, indicating more candidates are applying.':data.trend==='decreasing'?'Competition is decreasing. This may be a good time to apply as cutoffs are becoming more achievable.':'Competition remains stable. Cutoffs have been consistent across recent years.';
  html+=`<div class="insight-card"><h4>Competition Trend</h4><p>${trendText}</p></div>`;
  html+=`<div class="insight-card"><h4>Selection Ratio</h4><p>For every ${data.selectionRatio.split(':')[1]} candidates, approximately 1 is selected. ${data.difficulty==='Very High'?'This is one of the most competitive exams in India.':data.difficulty==='High'?'Focused and consistent preparation is essential.':'With proper preparation, this exam is quite achievable.'}</p></div>`;
  const diff=latest.general-data.years[0].general;
  html+=`<div class="insight-card"><h4>Expected Cutoff Estimate</h4><p>Based on the trend, expected General category cutoff for next year: approximately ${latest.general+Math.round(diff/data.years.length)} marks. OBC: ~${latest.obc+Math.round(diff/data.years.length)}, SC: ~${latest.sc+Math.round(diff/data.years.length)}, ST: ~${latest.st+Math.round(diff/data.years.length)}.</p></div>`;
  container.innerHTML=html;
}

// ===== AI ASSISTANT =====
function toggleAssistant(){document.getElementById('assistant-window').classList.toggle('open')}
function addAssistantMessage(type,text){
  const c=document.getElementById('assistant-messages'),m=document.createElement('div');
  m.className=`assistant-msg ${type}`;m.textContent=text;c.appendChild(m);c.scrollTop=c.scrollHeight;
}
function sendAssistant(){
  const input=document.getElementById('assistant-input'),text=input.value.trim();
  if(!text)return;addAssistantMessage('user',text);input.value='';
  setTimeout(()=>addAssistantMessage('bot',processAssistant(text)),300);
}
function processAssistant(text){
  const lower=text.toLowerCase();
  // Check specific job names
  const jobMatch=JOBS_DATA.find(j=>lower.includes(j.name.toLowerCase()));
  if(jobMatch)return`${jobMatch.name} (${jobMatch.full})\n\nOrganization: ${jobMatch.org}\nQualification: ${jobMatch.qual.join(', ').toUpperCase()}\nAge: ${jobMatch.ageMin}–${jobMatch.ageMax} years\nSalary: ${jobMatch.salary}\nStatus: ${jobMatch.status} (${jobMatch.month})\n\nTip: ${jobMatch.tips}\n\nOfficial site: ${jobMatch.link}`;
  // Check intents
  for(const intent of ASSISTANT_INTENTS){
    if(intent.patterns&&intent.patterns.some(p=>lower.includes(p))){
      if(intent.action==='filter'){
        const qual=intent.filterParams.qualification;
        const jobs=JOBS_DATA.filter(j=>j.qual.includes(qual));
        let r=`Jobs for ${qual.toUpperCase()} pass:\n\n`;
        jobs.forEach(j=>{r+=`• ${j.name} — ${j.salary}\n  Age: ${j.ageMin}-${j.ageMax} | ${j.status}\n\n`});
        r+=`${jobs.length} jobs found. Use the Smart Job Finder for detailed filtering.`;return r;
      }
      return intent.response;
    }
  }
  return"I can help with:\n• Qualification-based job search\n• Specific exam details (e.g., SSC CGL)\n• Category info (banking, railway, defence)\n• Preparation strategies\n• Salary information\n• Age limit rules\n\nPlease try rephrasing your question.";
}

// ===== ROADMAP =====
function renderRoadmap(qualification,stream){
  const timeline=document.getElementById('roadmap-timeline');
  let key=qualification;
  if(qualification==='12th'||qualification==='inter'){
    key=stream==='mpc'?'inter_mpc':stream==='bipc'?'inter_bipc':(stream==='mec'||stream==='cec')?'inter_mec':'inter_mpc';
  }
  const roadmap=ROADMAP_TEMPLATES[key]||ROADMAP_TEMPLATES['degree'];
  timeline.innerHTML=roadmap.map(s=>`<div class="roadmap-step"><div class="roadmap-step-header"><span class="roadmap-step-title">${s.icon} Step ${s.step}: ${s.title}</span><span class="roadmap-step-age">Age ${s.age}</span></div><div class="roadmap-step-action">${s.action}</div></div>`).join('');
}
function renderNextStep(results,qualification,age){
  const t=document.getElementById('next-step-text'),h=document.getElementById('next-step-highlight');
  const high=results.filter(r=>r.confidence==='high');
  let advice='',highlight='';
  if(qualification==='10th'){
    advice=!age||age<18?'Focus on completing 12th to unlock more opportunities. Prepare for Railway Group D meanwhile.':'Apply for SSC MTS and Railway Group D immediately. Consider completing 12th for better options.';
    highlight=!age||age<18?'Complete 12th + Prepare Railway Group D':'Apply SSC MTS & Railway Group D Now';
  }else if(qualification==='12th'||qualification==='inter'){
    advice=age&&age<=19.5?'Apply for NDA immediately if eligible. The age window is very narrow. Also prepare for SSC CHSL.':'Start preparing for SSC CHSL and Railway NTPC. Consider pursuing a degree for higher-paying jobs.';
    highlight=age&&age<=19.5?'Apply NDA Now + Prepare SSC CHSL':'SSC CHSL + Railway NTPC + Pursue Degree';
  }else if(qualification==='b.tech'){
    advice='B.Tech opens the most doors. Apply for SSC JE and Railway JE. Write GATE for PSU jobs. SSC CGL is also excellent.';
    highlight='SSC JE + GATE for PSUs + SSC CGL';
  }else if(high.length>0){
    advice=`You have ${high.length} eligible jobs. Focus on ${high[0].name} first — it matches your profile well.`;
    highlight=`Start preparing for ${high[0].name}`;
  }else{
    advice='Start with SSC CGL and Banking exams. Read newspapers daily for Current Affairs preparation.';
    highlight='SSC CGL + Banking + Daily Newspaper';
  }
  t.textContent=advice;h.textContent=highlight;
}
