'use strict';
const EX = {
bench:['Dumbbell bench press','Dumbbells + bench','8–12','Lie on a flat bench, feet planted. Lower dumbbells under control near chest, then press up.','Avoid flared elbows and bouncing.'],
incline:['Incline dumbbell press','Adjustable bench + dumbbells','8–12','Set bench to about 15–30 degrees. Lower weights toward upper chest and press smoothly.','Avoid arching excessively.'],
pulldown:['Cable lat pulldown','High cable pulley','8–12','Pull handles toward upper chest with elbows moving down. Let arms extend slowly.','Do not pull behind your neck.'],
row:['Seated cable row','Cable station','10–12','Keep torso upright, pull handle to lower ribs, then extend slowly.','Avoid swinging your body.'],
lateral:['Dumbbell lateral raise','Dumbbells','12–20','Raise arms out to sides with soft elbows to shoulder level, then lower slowly.','Avoid shrugging and swinging.'],
pushdown:['Cable triceps pushdown','High cable pulley','10–15','Keep elbows beside ribs and extend arms downward. Return slowly.','Avoid moving upper arms or rocking.'],
goblet:['Goblet squat','Dumbbell','8–12','Hold one dumbbell near your chest, squat with heels grounded, then stand tall.','Do not force a painful depth.'],
rdl:['Dumbbell Romanian deadlift','Dumbbells','8–12','Slightly bend knees, push hips back with weights near legs, then stand by extending hips.','Do not round your back.'],
reverse:['Reverse dumbbell lunge','Dumbbells','8–10 per leg','Step backward under control, bend both knees, and return through front foot.','Do not collapse front knee inward.'],
calf:['Standing calf raise','Bodyweight or dumbbells','12–20','Rise onto balls of feet, hold briefly, and lower slowly.','Do not bounce.'],
deadbug:['Dead bug','Mat','10 per side','On your back, brace and extend opposite arm and leg while keeping lower back stable.','Shorten movement if back lifts.'],
onearm:['One-arm dumbbell row','Bench + dumbbell','8–12 per side','Support one hand on bench, pull dumbbell to hip, lower smoothly.','Do not twist your torso.'],
fly:['Cable chest fly','Cable station','12–15','With soft elbows, bring handles together in front of chest, then return slowly.','Avoid overstretching shoulders.'],
hammer:['Hammer curl','Dumbbells','10–15','Curl with palms facing inward, elbows near sides, and lower slowly.','Avoid swinging.'],
rear:['Cable rear-delt fly','Cable or dumbbells','12–20','With light weight, open arms outward and slightly back at shoulder height.','Avoid shrugging.'],
bridge:['Dumbbell glute bridge','Dumbbell + mat','10–15','Lie with knees bent, weight secured on hips. Press through heels to raise hips.','Do not overarch back.'],
split:['Supported split squat','Bodyweight or dumbbells','8–10 per leg','Stagger feet, hold a support, lower by bending both knees, then rise.','Keep movement stable before adding weight.'],
shoulder:['Seated dumbbell shoulder press','Dumbbells + bench','8–12','With back supported, press weights from shoulders up and lower under control.','Avoid arching lower back.'],
curl:['Dumbbell biceps curl','Dumbbells','10–15','Curl weights while keeping elbows near your sides. Lower deliberately.','Avoid swinging.'],
crunch:['Cable crunch','High cable + rope','10–15','Kneel and curl your ribs toward pelvis, keeping hips mostly fixed.','Do not pull with arms alone.'],
reversecrunch:['Reverse crunch','Mat','12–15','On back, gently curl pelvis off floor toward ribs and lower slowly.','Avoid swinging legs.'],
sideplank:['Side plank','Mat','20–40 sec per side','Elbow under shoulder, raise hips and hold torso in a straight line.','Avoid sagging.']
};
const W=[
{name:'Rest day',sub:'Recover and refuel',items:[]},
{name:'Upper A',sub:'Chest · Back · Triceps + Abs',items:[['bench',3],['pulldown',3],['incline',2],['row',2],['lateral',2],['pushdown',2],['crunch',2,'abs'],['reversecrunch',2,'abs']]},
{name:'Lower A',sub:'Quads · Legs',items:[['goblet',3],['rdl',3],['reverse',2],['calf',3],['deadbug',2]]},
{name:'Upper B',sub:'Back · Chest · Biceps + Abs',items:[['pulldown',3],['onearm',3],['bench',2],['fly',2],['hammer',2],['rear',2],['deadbug',2,'abs'],['sideplank',2,'abs']]},
{name:'Lower B',sub:'Glutes · Hamstrings',items:[['rdl',3],['goblet',3],['bridge',3],['split',2],['calf',3]]},
{name:'Shoulders + Arms',sub:'Delts · Biceps · Triceps + Abs',items:[['shoulder',3],['lateral',3],['rear',2],['curl',3],['pushdown',3],['reversecrunch',2,'abs'],['crunch',2,'abs']]},
{name:'Rest day',sub:'Recover and prepare',items:[]}
];
const KEY='forge-fit-v1';
const localKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const dateFrom=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(k,n)=>{const d=dateFrom(k);d.setDate(d.getDate()+n);return localKey(d)};
const dayIndex=k=>(dateFrom(k).getDay()+6)%7;
const monday=k=>addDays(k,-dayIndex(k));
const formatDate=k=>dateFrom(k).toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DEFAULT_WORKOUTS=W.map(w=>w.items);
const fresh=()=>({
 sessions:{}, settings:{beginner:true,restSeconds:90,startDate:localKey(new Date()),weightUnit:'lb'},
 activeWorkouts:{}, flow:{}, workouts:{}
});
const isRecord=value=>value!==null && typeof value==='object' && !Array.isArray(value);
function readData(data){
 if(!isRecord(data?.sessions)||!isRecord(data.settings))throw Error('Invalid Forge Fit data');
 const defaults=fresh();
 const result={...defaults,...data,settings:{...defaults.settings,...data.settings}};
 const validSets=rows=>Array.isArray(rows)&&rows.every(row=>row==null||isRecord(row));
 const validItem=it=>Array.isArray(it)&&typeof it[0]==='string'&&Object.prototype.hasOwnProperty.call(EX,it[0])&&Number.isInteger(it[1])&&it[1]>0&&it[1]<=8&&
  (it[3]==null||typeof it[3]==='string'&&!(it[3] in Object.prototype));
 if(!isRecord(result.workouts)||!isRecord(result.activeWorkouts)||!isRecord(result.flow)||
    !Number.isFinite(result.settings.restSeconds)||!Object.values(result.flow).every(isRecord)||
    !Object.values(result.workouts).every(items=>Array.isArray(items)&&items.every(validItem))||
    !Object.entries(result.sessions).every(([date,log])=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&isRecord(log)&&Object.values(log).every(validSets))){
  throw Error('Invalid Forge Fit workout data');
 }
 return result;
}
function applyPlan(){
 W.forEach((w,i)=>{w.items=db.workouts[i]??DEFAULT_WORKOUTS[i]});
}
let db,storageReadable=true;
try{
 const raw=localStorage.getItem(KEY);
 db=raw===null?fresh():readData(JSON.parse(raw));
}catch{
 db=fresh();
 storageReadable=false;
}
applyPlan();
let tab='today',selectedDate=localKey(new Date()),editing=false,focusTick=null;
function save(){
 if(!storageReadable)return;
 try{
  localStorage.setItem(KEY,JSON.stringify(db));
 }catch{
  showWarning('Could not save on this device. Export a backup in Settings before closing.');
 }
}
function showWarning(message){
 const banner=document.getElementById('storageWarning');
 banner.hidden=!message;
 banner.textContent=message;
}
const count=it=>db.settings.beginner?Math.min(2,it[1]):it[1];
const uid=(it,i)=>it[3]||i+'-'+it[0];
const sets=(date,id)=>db.sessions[date]?.[id]||[];
const done=(date,id,it)=>Array.from({length:count(it)},(_,i)=>!!sets(date,id)[i]?.done).every(Boolean);
function progress(date){const items=W[dayIndex(date)].items;let completed=items.filter((it,i)=>done(date,uid(it,i),it)).length;return {completed,total:items.length,pct:items.length?Math.round(completed/items.length*100):0}}
function previous(id){for(const k of Object.keys(db.sessions).sort().reverse())for(const [ref,arr] of Object.entries(db.sessions[k]))if(ref.endsWith('-'+id)){const result=[...arr].reverse().find(v=>v?.weight||v?.reps);if(result)return result;}return {}}
const view=document.getElementById('view');
function render(){
 clearInterval(focusTick);
 document.querySelectorAll('.bottomnav [data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));
 view.innerHTML=tab==='today'?todayHTML():tab==='plan'?planHTML():tab==='history'?historyHTML():settingsHTML();
 if(document.getElementById('focusRestClock'))beginFocusTick();
}
function todayHTML(){
 const k=selectedDate,w=W[dayIndex(k)];
 if(!w.items.length && !DEFAULT_WORKOUTS[dayIndex(k)].length){
  return '<div class="eyebrow">REST & RECOVERY · '+formatDate(k)+'</div><div class="rest-hero"><span class="rest-symbol">☾</span><h1>Recovery day.</h1><p>Rest, refuel and be ready for your next session.</p></div>'+dayStrip(k);
 }
 return w.items.length&&db.activeWorkouts[k]?focusHTML(k,w):overviewHTML(k,w,progress(k));
}
function openScreen(nextTab,date=selectedDate){
 tab=nextTab;
 selectedDate=date;
 editing=false;
 render();
 window.scrollTo(0,0);
}
function loggedSets(k){
 return Object.values(db.sessions[k]||{}).reduce((sum,rows)=>sum+rows.filter(row=>row?.done).length,0);
}

function dayStrip(k){
 const now=localKey(new Date());return '<div class="daystrip">'+['M','T','W','T','F','S','S'].map((label,i)=>{const date=addDays(monday(k),i);return '<button class="daybutton '+(date===k?'active ':'')+(date===now?'todaymark':'')+'" data-day="'+date+'">'+label+'<strong>'+dateFrom(date).getDate()+'</strong></button>'}).join('')+'</div>';
}
function editListHTML(w){
 const rows=w.items.map((it,i)=>'<div class="edit-row"><div class="edit-info"><strong>'+esc(EX[it[0]][0])+'</strong><small>'+esc(EX[it[0]][2])+(it[2]==='abs'?' · ABS':'')+'</small></div><label class="set-label">Sets <input data-editsets="'+i+'" type="number" min="1" max="8" value="'+it[1]+'" inputmode="numeric"></label><button class="edit-remove" data-remove="'+i+'" aria-label="Remove '+esc(EX[it[0]][0])+'">×</button></div>').join('');
 const choices=Object.keys(EX).map(id=>'<option value="'+id+'">'+esc(EX[id][0])+'</option>').join('');
 return '<div class="edit-panel"><div class="rowflex"><strong>Edit '+esc(w.name)+'</strong><button class="btn small secondary" data-editmode="close">Done</button></div><p class="tiny muted">Changes apply to this weekday going forward. Your saved workout logs remain on your phone.</p>'+rows+'<div class="add-row"><select id="addExercise" aria-label="Choose exercise">'+choices+'</select><button class="btn small" data-addexercise="1">+ Add</button></div><button class="btn small secondary" data-resetplan="1">Restore original day</button></div>';
}
function overviewHTML(k,w,p){
 const complete=p.total&&p.completed===p.total;
 const names=w.items.map((it,i)=>'<div class="preview-row"><span class="preview-dot '+(done(k,uid(it,i),it)?'dot-done':'')+'"></span><span>'+esc(EX[it[0]][0])+'</span><span class="preview-meta">'+count(it)+' sets'+(it[2]==='abs'?' · Abs':'')+'</span></div>').join('');
 const logged=loggedSets(k);
 const title=complete?'Review workout':logged?'Resume workout':'Start workout';
 return '<div class="eyebrow">YOUR TRAINING · '+formatDate(k)+'</div><div class="overview-hero"><div class="overview-kicker">WORKOUT OVERVIEW</div><h1>'+esc(w.name)+'</h1><p>'+esc(w.sub)+'</p><div class="overview-metrics"><span>◷ UP TO 60 MIN</span><span>▣ '+w.items.length+' EXERCISES</span></div><button class="btn primary-action" data-startworkout="1" '+(w.items.length?'':'disabled')+'>'+title+' <span>→</span></button>'+(logged?'<div class="resume-note">'+logged+' set'+(logged===1?'':'s')+' logged · saved on this device</div>':'')+'</div>'+dayStrip(k)+'<div class="sectionrow"><h2>Your workout</h2><button class="btn small secondary" data-editmode="open">✎ Edit workout</button></div>'+(editing?editListHTML(w):'<div class="preview-card">'+names+'</div>')+'<p class="tiny muted overview-footnote">Edit exercises and set counts here. Tracking starts when you open the workout.</p>'+(logged?'<button class="btn small secondary" data-action="resetday">Reset day</button>':'');
}
// Keep the chosen exercise through rest and reload. Wrap around to skipped sets.
function focusPosition(k,w){
 const f=db.flow[k]||{};
 const start=Number.isInteger(f.index)&&w.items[f.index]?f.index:0;
 for(let offset=0;offset<w.items.length;offset++){
  const i=(start+offset)%w.items.length,it=w.items[i],rows=sets(k,uid(it,i));
  if(!offset&&Number.isInteger(f.set)&&f.set>=0&&f.set<count(it)&&!rows[f.set]?.done)return {i,j:f.set};
  for(let j=0;j<count(it);j++)if(!rows[j]?.done)return {i,j};
 }
 return {i:-1,j:0};
}

function setStage(k,w,pos,lastSet){
 const it=w.items[pos.i],id=it[0],key=uid(it,pos.i);
 const [name,,range,cue]=EX[id],entry=sets(k,key)[pos.j]||{};
 const timed=id==='sideplank';
 const target=timed?range:range.replace(/^(\S+)/,'$1 reps');
 const attrs=`data-ex="${esc(key)}" data-index="${pos.j}"`;
 return `<section class="session-stage">
  <div class="session-body">
   <div class="session-exercise-meta">
    <span>EXERCISE ${pos.i+1} / ${w.items.length}</span>
    <span class="session-set-chip">SET ${pos.j+1} OF ${count(it)}</span>
   </div>
   <h1 class="session-exercise-title">${esc(name)}</h1>
   <div class="session-illustration">${diagram(id)}</div>
   <div class="session-cue">${esc(cue)}</div>
   <div class="session-info-row">
    <span>${esc(target)}</span>
    <button data-guide="${id}">Technique + demo ↗</button>
   </div>
   <div class="session-inputs">
    <label>WEIGHT (${esc(db.settings.weightUnit)})
     <input type="number" min="0" step=".5" inputmode="decimal" data-field="weight" ${attrs}
       placeholder="${esc(previous(id).weight||'0')}" value="${esc(entry.weight??'')}">
    </label>
    <label>${timed?'SECONDS':'REPS'}
     <input type="number" min="0" inputmode="numeric" data-field="reps" ${attrs}
       placeholder="${esc(range.split(' ')[0])}" value="${esc(entry.reps??'')}">
    </label>
   </div>
  </div>
  <div class="session-actions">
   <button class="btn primary-action" data-focusrest="1">${lastSet?'Complete final set':'Finish set & rest'} <span>→</span></button>
   ${lastSet?'':'<button class="skip-rest-link" data-focusadvance="1">Finish set without timer</button>'}
  </div>
 </section>`;
}

function restStage(it,j){
 return `<section class="session-stage rest-stage">
  <div class="session-body">
   <div class="focus-eyebrow">RESTING</div>
   <h1>Recover.</h1>
   <div class="huge-clock" id="focusRestClock">--:--</div>
   <p class="next-up">NEXT: ${esc(EX[it[0]][0])} · Set ${j+1}/${count(it)}</p>
   <p class="rest-guidance">Slow your breathing. Get ready for the next set.</p>
  </div>
  <div class="session-actions">
   <div class="timer-adjust">
    <button data-restadjust="-15">−15s</button>
    <button data-restadjust="15">+15s</button>
   </div>
   <button class="btn primary-action" data-skiprest="1">Skip rest <span>→</span></button>
  </div>
 </section>`;
}

function focusHTML(k,w){
 const pos=focusPosition(k,w);
 let total=0,completed=0;
 const list=w.items.map((it,i)=>{
  const n=count(it),logged=sets(k,uid(it,i)).slice(0,n).filter(row=>row?.done).length;
  total+=n;
  completed+=logged;
  return `<button class="focus-list-row ${pos.i===i?'focused':''}" data-focusjump="${i}">
   <span class="focus-number">${logged===n?'✓':i+1}</span>
   <span class="focus-list-title">${esc(EX[it[0]][0])}<small>${it[2]==='abs'?'ABS · ':''}${logged} / ${n} sets</small></span>
   <span class="focus-list-arrow">${logged===n?'View':'→'}</span>
  </button>`;
 }).join('');
 const pct=Math.round(100*completed/total);
 let stage;
 if(pos.i<0){
  stage=`<section class="session-stage complete-stage">
   <div class="session-body">
    <div class="focus-eyebrow">SESSION COMPLETE</div>
    <h1>Workout finished.</h1>
    <div class="complete-icon">✓</div>
    <p>All sets finished.</p>
   </div>
   <div class="session-actions">
    <button class="btn primary-action" data-finishworkout="1">Back to overview <span>→</span></button>
   </div>
  </section>`;
 }else if(db.flow[k]?.restUntil>Date.now()){
  stage=restStage(w.items[pos.i],pos.j);
 }else{
  stage=setStage(k,w,pos,completed+1===total);
 }
 return `<div class="session-shell">
  <section class="session-top">
   <div class="session-heading">
    <button class="back-button" data-finishworkout="1">← Exit</button>
    <span class="session-center">${esc(w.name.toUpperCase())}</span>
    <button class="session-list-link" data-jumplist="1">List ↓</button>
   </div>
   <div class="session-progress-line"><div style="width:${pct}%"></div></div>
   <div class="session-progress-meta"><span>${completed} / ${total} sets</span><span>${pct}%</span></div>
  </section>
  ${stage}
  <section id="workoutList" class="session-list-section">
   <div class="sectionrow"><h2>Full workout</h2><span class="pill">TAP TO JUMP</span></div>
   <div class="focus-list">${list}</div>
   <button class="btn secondary finish-button" data-finishworkout="1">Save & exit workout</button>
  </section>
 </div>`;
}

function editDayItems(fn){
 const day=dayIndex(selectedDate),items=W[day].items.map((it,i)=>[it[0],it[1],it[2],uid(it,i)]);
 fn(items);
 W[day].items=items;db.workouts[day]=items;save();render();
}
function finishRest(){
 const f=db.flow[selectedDate];
 if(!f)return;
 f.restUntil=0;
 save();
 render();
 window.scrollTo(0,0);
}
function finishSet(withTimer){
 const k=selectedDate,w=W[dayIndex(k)],pos=focusPosition(k,w);
 if(pos.i<0)return;
 setEntry(k,uid(w.items[pos.i],pos.i),pos.j).done=true;
 const next=focusPosition(k,w);
 db.flow[k]={
  index:next.i,set:next.j,
  restUntil:next.i>=0&&withTimer?Date.now()+db.settings.restSeconds*1000:0
 };
 save();
 render();
 window.scrollTo(0,0);
}
function beginFocusTick(){
 const clock=document.getElementById('focusRestClock');
 function tick(){
  const left=Math.ceil((db.flow[selectedDate].restUntil-Date.now())/1000);
  if(left<=0)return finishRest();
  clock.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
 }
 clearInterval(focusTick);
 focusTick=setInterval(tick,500);
 tick();
}
function jumpToExercise(i){
 const it=W[dayIndex(selectedDate)].items[i];
 if(!it)return;
 const rows=sets(selectedDate,uid(it,i));
 if(done(selectedDate,uid(it,i),it)){
  const logs=rows.slice(0,count(it)).map((row,j)=>{
   const weight=row.weight!=null&&row.weight!==''?esc(row.weight)+' '+esc(db.settings.weightUnit):'';
   const reps=row.reps!=null&&row.reps!==''?esc(row.reps)+(it[0]==='sideplank'?' sec':' reps'):'';
   return '<p>Set '+(j+1)+' · '+([weight,reps].filter(Boolean).join(' × ')||'Complete')+'</p>';
  });
  return dialog('<div class="eyebrow">COMPLETED</div><h2>'+esc(EX[it[0]][0])+'</h2>'+logs.join(''));
 }
 db.flow[selectedDate]={index:i,set:0,restUntil:0};
 save();
 openScreen('today');
}

function planHTML(){return '<div class="eyebrow">YOUR TRAINING SPLIT</div><h1>The weekly plan</h1><p class="muted">Five days, Monday and Sunday off. Abs Tuesday, Thursday and Saturday. Workouts max 60 minutes.</p>'+W.map((w,i)=>'<div class="workoutsummary"><div><div class="subheading">'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]+'</div><h3>'+esc(w.name)+'</h3><p>'+esc(w.sub)+' · '+w.items.length+' exercises</p></div><button class="btn small secondary" data-plan-day="'+i+'">Open</button></div>').join('')+'<div class="hint">Beginner mode uses two sets for each exercise. Increase only when comfortable and recovering well.</div>'}
function historyHTML(){
 const dates=Object.keys(db.sessions).sort().reverse().filter(k=>loggedSets(k)>0);
 const complete=dates.filter(k=>{const p=progress(k);return p.total>0&&p.completed===p.total}).length;
 const countSets=dates.reduce((n,k)=>n+loggedSets(k),0);
 return '<div class="eyebrow">TRACK YOUR WORK</div><h1>Workout history</h1><div class="statgrid"><div class="stat"><strong>'+dates.length+'</strong><span>Logged sessions</span></div><div class="stat"><strong>'+complete+'</strong><span>Fully completed</span></div><div class="stat"><strong>'+countSets+'</strong><span>Total sets</span></div></div>'+(dates.length?dates.map(k=>{const p=progress(k);return '<div class="card cardpad"><div class="rowflex between"><div><strong>'+formatDate(k)+'</strong><div class="muted tiny">'+esc(W[dayIndex(k)].name)+' · '+loggedSets(k)+' set'+(loggedSets(k)===1?'':'s')+' logged</div></div><button class="btn small secondary" data-history="'+esc(k)+'">View</button></div><div class="historybar"><span style="width:'+p.pct+'%"></span></div></div>'}).join(''):'<div class="empty">Finish a set to start your history.</div>')+'<div class="hint">Data is saved on this device only. Export periodic backups in Settings.</div>';}
function settingsHTML(){return '<div class="eyebrow">MAKE IT YOURS</div><h1>Settings</h1><div class="card"><div class="settingrow"><strong>Beginner mode</strong><p>Two sets per exercise until you are ready for full sets.</p><label><input class="toggle" type="checkbox" id="beginner" '+(db.settings.beginner?'checked':'')+'> '+(db.settings.beginner?'On':'Off')+'</label></div><div class="settingrow"><strong>Rest timer</strong><p>Suggested: 90 seconds, up to 120 seconds for compound lifts.</p><input id="restSeconds" type="number" min="30" max="300" step="15" value="'+esc(db.settings.restSeconds)+'"> seconds</div><div class="settingrow"><strong>Weight units</strong><p>Changes labels only, not historical values.</p><button class="btn small '+(db.settings.weightUnit==='lb'?'':'secondary')+'" data-unit="lb">lb</button> <button class="btn small '+(db.settings.weightUnit==='kg'?'':'secondary')+'" data-unit="kg">kg</button></div><div class="settingrow"><strong>Backup workout history</strong><p>Save to iCloud Drive; imports replace your existing data.</p><button class="btn small" data-action="export">Export backup</button> <button class="btn small secondary" data-action="import">Import backup</button></div><div class="settingrow"><strong>Clear workout history</strong><p class="warning">Deletes saved data on this device.</p><button class="btn small outline" data-action="clear">Erase local data</button></div></div><div class="footnote">Forge Fit v1.4 · Local-first workout tracking</div>';}
function setEntry(k,id,n){
 db.sessions[k]??={};
 db.sessions[k][id]??=[];
 return db.sessions[k][id][n]??={};
}
function dialog(html){document.getElementById('modalContent').innerHTML=html;document.getElementById('modal').classList.remove('hidden')}
function closeDialog(){document.getElementById('modal').classList.add('hidden')}
function guide(id){const x=EX[id],url='https://www.youtube.com/results?search_query='+encodeURIComponent(x[0]+' proper form tutorial');dialog('<div class="eyebrow">EXERCISE GUIDE</div><h2>'+esc(x[0])+'</h2><span class="badge">'+esc(x[1])+'</span><div class="hr"></div><div class="subheading">How to perform</div><p>'+esc(x[3])+'</p><div class="subheading">Common mistake</div><p>'+esc(x[4])+'</p><div class="hint">Start light, maintain good form, and stop movements that cause pain.</div><a class="btn" href="'+url+'" target="_blank" rel="noopener noreferrer">Watch demonstration videos ↗</a>')}

function exportBackup(){const b=new Blob([JSON.stringify({app:'ForgeFit',version:1,exported:new Date().toISOString(),data:db},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='forge-fit-backup-'+localKey(new Date())+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function replaceData(data){
 // Only switch away from the current log after the replacement has been saved.
 localStorage.setItem(KEY,JSON.stringify(data));
 storageReadable=true;
 showWarning('');
 db=data;
 applyPlan();
 openScreen('history');
}
function handleAction(key){
 if(key==='export')exportBackup();
 if(key==='import')document.getElementById('importFile').click();
 if(key==='clear'&&confirm('Erase all saved workouts and settings on this device?')){
  try{replaceData(fresh())}catch{alert('Could not clear local data.')}
 }
 if(key==='resetday'&&confirm('Uncheck all sets for this day? Weights and reps remain saved.')){
  Object.values(db.sessions[selectedDate]||{}).forEach(arr=>arr.forEach(r=>{if(r)r.done=false}));
  delete db.flow[selectedDate];
  save();
  openScreen('today');
 }
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,[data-close]');
 if(!t)return;
 const d=t.dataset;
 if(d.tab)openScreen(d.tab,d.tab==='today'?localKey(new Date()):selectedDate);
 else if(d.close)closeDialog();
 else if(d.startworkout||d.finishworkout){
  db.activeWorkouts[selectedDate]=!!d.startworkout;
  save();
  openScreen('today');
 }else if(d.editmode){
  editing=d.editmode==='open';
  render();
 }else if(d.remove!==undefined){
  editDayItems(items=>items.splice(Number(d.remove),1));
 }else if(d.addexercise){
  const id=document.getElementById('addExercise')?.value;
  if(EX[id])editDayItems(items=>items.push([id,2,['crunch','reversecrunch','sideplank'].includes(id)?'abs':undefined,'custom-'+Date.now()+'-'+Math.random().toString(36).slice(2)]));
 }else if(d.resetplan){
  if(confirm('Restore the original exercises for this day?')){
   delete db.workouts[dayIndex(selectedDate)];
   applyPlan();
   save();
   render();
  }
 }else if(d.jumplist)document.getElementById('workoutList')?.scrollIntoView({behavior:'smooth'});
 else if(d.restadjust){
  const f=db.flow[selectedDate];
  if(f?.restUntil){
   f.restUntil=Math.max(Date.now(),f.restUntil+Number(d.restadjust)*1000);
   save();
   beginFocusTick();
  }
 }else if(d.focusrest||d.focusadvance)finishSet(!!d.focusrest);
 else if(d.skiprest)finishRest();
 else if(d.focusjump!==undefined)jumpToExercise(Number(d.focusjump));
 else if(d.day||d.history)openScreen('today',d.day||d.history);
 else if(d.planDay!==undefined)openScreen('today',addDays(monday(localKey(new Date())),Number(d.planDay)));
 else if(d.guide)guide(d.guide);
 else if(d.action)handleAction(d.action);
 else if(d.unit){db.settings.weightUnit=d.unit;save();render()}
});
document.addEventListener('input',e=>{
 const t=e.target,{field,ex,index}=t.dataset;
 if(!field||t.validity.badInput)return;
 setEntry(selectedDate,ex,Number(index))[field]=t.value===''?'':Math.max(0,t.valueAsNumber);
 save();
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.dataset.field){
  t.value=sets(selectedDate,t.dataset.ex)[Number(t.dataset.index)]?.[t.dataset.field]??'';
 }else if(t.dataset.editsets!==undefined){
  const n=Number(t.dataset.editsets),v=Math.max(1,Math.min(8,Math.round(Number(t.value))||2));
  editDayItems(items=>{if(items[n])items[n][1]=v});
 }else if(t.id==='beginner'){
  db.settings.beginner=t.checked;
  save();
  render();
 }else if(t.id==='restSeconds'){
  db.settings.restSeconds=Math.min(300,Math.max(30,Math.round(Number(t.value))||90));
  t.value=db.settings.restSeconds;
  save();
 }
});
document.getElementById('infoButton').onclick=()=>dialog('<div class="eyebrow">FORGE FIT</div><h2>Your 5-day training tracker</h2><p>Choose a day and start your workout. Enter weight and reps, then finish the set with or without a rest timer. Use List to jump to another exercise or review finished sets.</p><p>Your workouts save on this device. Export a backup in Settings before switching devices.</p>');
document.getElementById('importFile').onchange=async e=>{
 const file=e.target.files[0];
 if(!file)return;
 e.target.value='';
 try{
  const backup=JSON.parse(await file.text());
  if(backup.app!=='ForgeFit')throw Error('Invalid Forge Fit backup');
  const data=readData(backup.data);
  if(confirm('Replace all local workouts with this backup?')){
   replaceData(data);
   alert('Backup imported');
  }
 }catch(err){alert(err.message)}
};
if(!storageReadable)showWarning('Saved data could not be read. Saving is paused to protect it. Restore a backup in Settings.');
render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Offline mode unavailable'));
}
