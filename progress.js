'use strict';

const todayKey=()=>localKey(new Date());
let progressDate=null;
let managingGoals=false;
let selectedExercise='';

function workoutMeter({completed,total,pct},previousPct=pct){
 const advanced=previousPct<pct;
 const state=advanced?' just-advanced':'';
 return `<div class="workout-meter${state}" style="--start:${previousPct}%;--finish:${pct}%">
  <div class="session-progress-line" role="progressbar" aria-label="Workout sets" aria-valuenow="${pct}" aria-valuetext="${completed} of ${total} sets">
   <div class="meter-fill"></div>
  </div>
  <div class="session-progress-meta"><span>${completed} / ${total} sets</span><span>${pct===100?'✓ ':''}${pct}%</span></div>
 </div>`;
}

function validGoal(goal){
 return isRecord(goal)&&typeof goal.name==='string'&&typeof goal.start==='string'&&
  (!goal.end||typeof goal.end==='string')&&Array.isArray(goal.days)&&goal.days.every(k=>typeof k==='string');
}
function activeOn(goal,k){
 return goal.start<=k&&(!goal.end||k<goal.end);
}
function weekChart(k){
 const start=monday(k),today=todayKey();
 const dates=Array.from({length:7},(_,i)=>addDays(start,i));
 const values=dates.map(loggedSets);
 const peak=Math.max(1,...values);
 const label=day=>dateFrom(day).toLocaleDateString('en-US',{month:'short',day:'numeric'});
 const bars=dates.map((date,i)=>{
  const height=100*values[i]/peak;
  return `<button class="week-day" data-progress-date="${date}" aria-pressed="${date===k}"
    aria-label="${formatDate(date)}, ${values[i]} set${values[i]===1?'':'s'}">
    <strong>${values[i]||'–'}</strong>
    <span class="day-track"><span style="height:${height}%"></span></span>
    <span>${'MTWTFSS'[i]}</span><b>${dateFrom(date).getDate()}</b>
   </button>`;
 }).join('');
 const total=values.reduce((a,b)=>a+b,0);
 const days=values.filter(Boolean).length;
 return `<section class="week-card card">
  <div class="rowflex week-heading">
   <button class="week-arrow" data-progress-date="${addDays(k,-7)}" aria-label="Previous week">‹</button>
   <strong>${label(start)} – ${label(dates[6])}</strong>
   <button class="week-arrow" data-progress-date="${addDays(k,7)}" aria-label="Next week"
    ${start>=monday(today)?'disabled':''}>›</button>
  </div>
  <div class="weekly-bars">${bars}</div>
  <div class="week-summary"><span><b>${total}</b> set${total===1?'':'s'} logged</span><span><b>${days}</b> training day${days===1?'':'s'}</span></div>
 </section>`;
}

// Older custom exercises used opaque IDs. Match those through their saved plan.
function exerciseHistory(through){
 const series=new Map();
 for(const k of Object.keys(db.sessions).sort().reverse()){
  if(k>through)continue;
  const ids=new Map(workoutFor(k).items.map((it,i)=>[uid(it,i),it[0]]));
  for(const [ref,rows] of Object.entries(db.sessions[k])){
   const id=ids.get(ref)||ref.split('-').pop();
   if(!Object.prototype.hasOwnProperty.call(EX,id))continue;
   const logged=rows.filter(r=>r?.done);
   if(!logged.length)continue;
   if(!series.has(id))series.set(id,new Map());
   const days=series.get(id);
   if(days.size<5||days.has(k))days.set(k,[...(days.get(k)||[]),...logged]);
  }
 }
 if(!series.size)return '';
 const id=series.has(selectedExercise)?selectedExercise:series.keys().next().value;
 const options=[...series.keys()].map(key=>
  `<option value="${key}" ${id===key?'selected':''}>${esc(EX[key][0])}</option>`
 ).join('');
 const history=[...series.get(id)].map(([k,rows])=>{
  const results=rows.some(r=>r.weight||r.reps)
   ?rows.map(r=>setDescription(r,id)).join(' · ')
   :rows.length+(rows.length===1?' set':' sets');
  return `<div class="lift-log"><time datetime="${k}">${dateFrom(k).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</time><span>${results}</span></div>`;
 }).join('');
 return `<div class="sectionrow"><h2>Exercise progress</h2><span class="tiny muted">Last 5 sessions</span></div>
  <section class="card lift-card">
   <select id="liftSelect" aria-label="Exercise history">${options}</select>
   ${history}
  </section>`;
}
function progressHTML(){
 const k=progressDate,today=todayKey(),current=k===today,future=k>today;
 const w=W[dayIndex(k)],p=progress(k);
 const training=p.total>0,finished=training&&p.completed===p.total;
 const goals=db.goals.filter(goal=>activeOn(goal,k));
 const achieved=goals.filter(goal=>goal.days.includes(k)).length+Number(finished);
 const total=goals.length+Number(training);
 const pct=total?Math.round(100*achieved/total):0;
 const rows=goals.map(goal=>{
  const checked=goal.days.includes(k),i=db.goals.indexOf(goal);
  return `<div class="goal-row">
   <button class="goal-check" data-goal="${i}" aria-pressed="${checked}" ${future?'disabled':''}>
    <span class="goal-mark">${checked?'✓':''}</span><span>${esc(goal.name)}</span>
   </button>
   ${managingGoals?`<button class="text-action danger" data-retire="${i}" aria-label="Remove ${esc(goal.name)}">Remove</button>`:''}
  </div>`;
 }).join('');
 return `<div class="rowflex progress-heading">
   <h1>Progress</h1>${current?'':`<button class="text-action" data-progress-date="${today}">Back to today</button>`}
  </div>
  <section class="daily-summary card">
   <div class="goal-ring" style="--percent:${pct}%"><strong>${total?pct+'%':'☾'}</strong></div>
   <div><div class="eyebrow">${current?'TODAY':dateFrom(k).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})}</div>
    <h2>${total?achieved+' of '+total+(total===1?' goal':' goals'):'Recovery day'}</h2>
    <span class="tiny muted">${total&&achieved===total?'All goals complete':training?esc(w.name):'No workout scheduled'}</span>
   </div>
  </section>
  <div class="sectionrow"><h2>Daily goals</h2>
   ${current&&goals.length?'<button class="text-action" data-manage="1">'+(managingGoals?'Done':'Manage')+'</button>':''}
  </div>
  <section class="card goals-card">
   ${training?`<button class="goal-check workout-goal" data-day="${k}">
     <span class="goal-mark">${finished?'✓':''}</span>
     <span>Finish ${esc(w.name)}<small>${p.completed} of ${p.total} sets</small>
      <span class="goal-track"><span style="width:${p.pct}%"></span></span></span><b>›</b>
    </button>`:''}
   ${rows}
   ${!current&&!total?'<p class="tiny muted">No goals scheduled for this day.</p>':''}
   ${current?`<form id="goalForm">
     <input type="text" name="goal" maxlength="48" required placeholder="Add a daily goal" aria-label="New daily goal" autocomplete="off">
     <button class="btn" type="submit">Add</button>
    </form>`:''}
  </section>
  ${current&&!goals.length?'<p class="tiny muted">Add a habit like stretching or taking a walk. Your checklist resets each day.</p>':''}
  <div class="sectionrow"><h2>Weekly activity</h2><span class="tiny muted">Completed sets</span></div>
  ${weekChart(k)}
  ${exerciseHistory(k)}`;
}

function handleGoalAction(d){
 if(d.progressDate){
  progressDate=d.progressDate;
  managingGoals=false;
 }else if(d.manage){
  managingGoals=!managingGoals;
 }else if(d.goal!==undefined){
  const goal=db.goals[Number(d.goal)];
  if(!goal||!activeOn(goal,progressDate)||progressDate>todayKey())return;
  const index=goal.days.indexOf(progressDate);
  if(index===-1)goal.days.push(progressDate);
  else goal.days.splice(index,1);
  save();
 }else if(d.retire!==undefined){
  const goal=db.goals[Number(d.retire)];
  if(!goal||!confirm('Remove this goal from today onward? Previous days will stay in Progress.'))return;
  goal.end=todayKey();
  managingGoals=false;
  save();
 }
 render();
}
document.addEventListener('change',e=>{
 if(e.target.id!=='liftSelect')return;
 selectedExercise=e.target.value;
 render();
});

// Follow the local calendar when the app resumes after midnight.
let displayedToday=null;
function refreshGoalDate(){
 const now=todayKey();
 if(tab==='progress'&&progressDate===displayedToday&&displayedToday!==now){
  openScreen('progress');
 }
 displayedToday=now;
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)refreshGoalDate();
});
function scheduleGoalRefresh(){
 const midnight=new Date();
 midnight.setHours(24,0,0,0);
 setTimeout(()=>{
  refreshGoalDate();
  scheduleGoalRefresh();
 },midnight.getTime()-Date.now());
}
scheduleGoalRefresh();
document.addEventListener('submit',e=>{
 if(e.target.id!=='goalForm')return;
 e.preventDefault();
 const input=e.target.elements.goal,name=input.value.trim(),start=todayKey();
 if(!name||db.goals.some(goal=>activeOn(goal,start)&&goal.name.toLowerCase()===name.toLowerCase())){
  input.setCustomValidity(name?'You already have this goal.':'Enter a goal.');
  input.reportValidity();
  input.oninput=()=>input.setCustomValidity('');
  return;
 }
 db.goals.push({name,start,days:[]});
 progressDate=start;
 managingGoals=false;
 save();
 render();
});
