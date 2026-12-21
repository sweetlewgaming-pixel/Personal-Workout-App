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
const fresh=()=>({sessions:{},settings:{beginner:true,restSeconds:90,startDate:localKey(new Date()),weightUnit:'lb'}});
let db;try{db=JSON.parse(localStorage.getItem(KEY));if(!db?.sessions||!db?.settings)db=fresh()}catch{db=fresh()}
const DEFAULT_WORKOUTS=W.map(w=>JSON.parse(JSON.stringify(w.items)));
db.activeWorkouts ??= {}; db.flow ??= {}; db.workouts ??= {}; for(const day of Object.keys(db.workouts))if(W[Number(day)]?.items)W[Number(day)].items=db.workouts[day]; 
let tab='today',selectedDate=localKey(new Date()),expanded='',timerEnd=0,timerInterval=null,celebrate=false;
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
const count=it=>db.settings.beginner?Math.min(2,it[1]):it[1];
const uid=(it,i)=>it[3]||i+'-'+it[0];
const sets=(date,id)=>db.sessions[date]?.[id]||[];
const done=(date,id,it)=>Array.from({length:count(it)},(_,i)=>!!sets(date,id)[i]?.done).every(Boolean);
function progress(date){const items=W[dayIndex(date)].items;let completed=items.filter((it,i)=>done(date,uid(it,i),it)).length;return {completed,total:items.length,pct:items.length?Math.round(completed/items.length*100):0}}
function previous(id){for(const k of Object.keys(db.sessions).sort().reverse())for(const [ref,arr] of Object.entries(db.sessions[k]))if(ref.endsWith('-'+id)){const result=[...arr].reverse().find(v=>v?.weight||v?.reps);if(result)return result;}return {}}
const view=document.getElementById('view');
function render(){document.querySelectorAll('.bottomnav [data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));view.innerHTML=tab==='today'?todayHTML():tab==='plan'?planHTML():tab==='history'?historyHTML():settingsHTML();}
function exerciseHTML(it,i){
 const id=it[0],key=uid(it,i),ex=EX[id],n=count(it),open=expanded===selectedDate+'-'+key,complete=done(selectedDate,key,it),last=previous(id);
 const rows=Array.from({length:n},(_,j)=>{const r=sets(selectedDate,key)[j]||{};return '<div class="setrow"><span>'+(j+1)+'</span><input aria-label="Set '+(j+1)+' weight" type="number" min="0" step=".5" inputmode="decimal" placeholder="'+esc(last.weight||'—')+'" value="'+esc(r.weight??'')+'" data-field="weight" data-ex="'+key+'" data-index="'+j+'"><input aria-label="Set '+(j+1)+' repetitions" type="number" min="0" inputmode="numeric" placeholder="reps" value="'+esc(r.reps??'')+'" data-field="reps" data-ex="'+key+'" data-index="'+j+'"><button class="setcheck '+(r.done?'checked':'')+'" data-check="'+key+'" data-index="'+j+'">'+(r.done?'✓':'○')+'</button></div>'}).join('');
 return '<article class="card exercisecard '+(complete?'exercise-finished':'')+'"><div class="exercisehead"><button class="excheck '+(complete?'checked':'')+'" data-complete="'+key+'" aria-label="'+(complete?'Uncheck':'Complete')+' '+esc(ex[0])+'">'+(complete?'✓':'')+'</button><button class="exopen" data-open="'+key+'" aria-expanded="'+open+'"><span class="exdetails"><strong>'+esc(ex[0])+'</strong><small>'+n+' sets · '+esc(ex[2])+(last.weight?' · Last '+esc(last.weight)+' '+esc(db.settings.weightUnit):'')+'</small></span><span class="chevron '+(open?'rotated':'')+'">⌄</span></button></div>'+(open?'<div class="exercisebody"><div class="sethead"><span>SET</span><span>WEIGHT ('+esc(db.settings.weightUnit)+')</span><span>REPS</span><span>DONE</span></div>'+rows+'<div class="rowactions"><button class="linkbutton" data-guide="'+id+'">How to do it + video ↗</button><button class="btn small secondary" data-timerstart="'+db.settings.restSeconds+'">Rest '+db.settings.restSeconds+'s</button></div></div>':'')+'</article>';
}

const diagramTypes={
 bench:'press',incline:'press',shoulder:'overhead',pulldown:'pull',row:'row',onearm:'row',lateral:'raise',rear:'raise',fly:'fly',
 pushdown:'push',curl:'curl',hammer:'curl',goblet:'squat',split:'squat',reverse:'lunge',rdl:'hinge',bridge:'bridge',
 calf:'calf',deadbug:'floor',reversecrunch:'floor',crunch:'crunch',sideplank:'plank'
};

function detailedBenchDiagram(id){
 const incline=id==='incline';
 const body=(ox,extended)=>'<g transform="translate('+ox+' 0)">'+
 '<ellipse cx="107" cy="204" rx="93" ry="9" fill="#050607" opacity=".55"/>'+
 '<path d="'+(incline?'M23 178 L112 119 L161 147':'M23 159 H163')+'" stroke="#565b64" stroke-width="13" stroke-linecap="round"/>'+
 '<path d="M36 163 L28 208 M148 166 L158 208" stroke="#43474f" stroke-width="8" stroke-linecap="round"/>'+
 // shoes/legs with rounded shaded body
 '<path d="M136 142 Q154 142 165 153 L170 177 Q173 187 184 188 L211 188" stroke="#bc8f72" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
 '<path d="M136 148 Q142 170 152 178 L164 194 L196 194" stroke="#2f3239" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
 '<path d="M185 188 L212 188" stroke="#d1d4d8" stroke-width="12" stroke-linecap="round"/>'+
 '<path d="M184 195 L211 195" stroke="#70747d" stroke-width="5" stroke-linecap="round"/>'+
 // torso and shorts
 '<path d="'+(incline?'M61 148 Q78 129 93 119 Q108 113 130 133 L152 151 L140 167 L90 165 Z':'M57 144 Q70 125 98 132 L150 140 L143 162 L81 163 Z')+'" fill="#3d424a" stroke="#737a83" stroke-width="2"/>'+
 '<path d="M135 143 L155 151 L152 174 L134 171 Z" fill="#24272e"/>'+
 '<path d="M59 146 Q72 142 79 146" stroke="#a0a9b3" stroke-width="2" opacity=".6" fill="none"/>'+
 // head hair and neck
 '<path d="M49 141 L61 147" stroke="#c19a7a" stroke-width="11" stroke-linecap="round"/>'+
 '<circle cx="37" cy="133" r="16" fill="#c79d7e" stroke="#e0b394" stroke-width="1"/>'+
 '<path d="M22 132 Q20 116 33 117 Q47 114 53 127 L47 128 Q36 123 22 132" fill="#282c31"/>'+
 '<path d="M43 136 L48 138" stroke="#543e35" stroke-width="1.8" stroke-linecap="round"/>'+
 // near arm and dumbbell
 (extended?
 '<path d="M91 137 Q100 112 111 81 Q117 63 122 45" stroke="#c79877" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
 '<path d="M92 137 Q102 114 109 85" stroke="#e4b18c" stroke-width="5" stroke-linecap="round" fill="none"/>'+
 '<path d="M82 135 Q86 112 95 80 Q99 61 102 42" stroke="#ad7e61" stroke-width="11" stroke-linecap="round" fill="none"/>'+
 '<g transform="translate(121 34)"><rect x="-26" y="-7" width="52" height="14" rx="4" fill="#8c939a"/><rect x="-24" y="-16" width="17" height="32" rx="4" fill="#25282d" stroke="#747a83"/><rect x="11" y="-16" width="17" height="32" rx="4" fill="#25282d" stroke="#747a83"/></g>':
 '<path d="M95 138 Q110 126 116 112 Q125 102 135 109" stroke="#c79877" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
 '<path d="M84 137 Q95 119 102 108 Q108 101 115 109" stroke="#e2b18e" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
 '<g transform="translate(134 104)"><rect x="-26" y="-7" width="52" height="14" rx="4" fill="#868d96"/><rect x="-24" y="-16" width="17" height="32" rx="4" fill="#22262b" stroke="#767e88"/><rect x="11" y="-16" width="17" height="32" rx="4" fill="#22262b" stroke="#767e88"/></g>')+
 '</g>';
 return '<div class="movement-diagram realistic-diagram"><svg viewBox="0 0 560 240" role="img" aria-label="Illustrated start and finish positions for '+esc(EX[id][0])+'" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="figBg" x2="0" y2="1"><stop stop-color="#191d22"/><stop offset="1" stop-color="#0d1014"/></linearGradient></defs><rect width="560" height="240" rx="12" fill="url(#figBg)"/>'+body(6,false)+body(286,true)+'<path d="M254 113 H283 M274 106 L283 113 L274 120" stroke="#d5ff56" stroke-width="4" stroke-linecap="round" fill="none"/><text x="118" y="229" text-anchor="middle" fill="#c1c4c9" font-weight="700" font-size="12">LOWER</text><text x="398" y="229" text-anchor="middle" fill="#d5ff56" font-weight="700" font-size="12">PRESS</text></svg></div>';
}


function detailedFigureDiagram(id){
 const kind=diagramTypes[id]||'stand';
 const floor=['floor','bridge','plank','crunch'].includes(kind);
 const standing=(offset,end)=>{
 const dx=offset,down=end&&['squat','lunge'].includes(kind)?22:0,lean=end&&['hinge','row'].includes(kind)?31:0;
 const cx=112+lean,cy=72+down;
 const arm=(()=>{
  if(kind==='pull')return end?[[cx-21,cy+30,cx-45,cy+42],[cx+21,cy+30,cx+45,cy+42]]:[[cx-21,cy+28,cx-40,20],[cx+21,cy+28,cx+40,20]];
  if(kind==='overhead')return end?[[cx-23,cy+30,cx-28,19],[cx+23,cy+30,cx+28,19]]:[[cx-23,cy+30,cx-40,cy+32],[cx+23,cy+30,cx+40,cy+32]];
  if(kind==='raise'||kind==='fly')return end?[[cx-23,cy+32,cx-81,cy+36],[cx+23,cy+32,cx+81,cy+36]]:[[cx-23,cy+32,cx-30,cy+91],[cx+23,cy+32,cx+30,cy+91]];
  if(kind==='curl')return end?[[cx-23,cy+32,cx-41,cy+36],[cx+23,cy+32,cx+41,cy+36]]:[[cx-23,cy+32,cx-33,cy+99],[cx+23,cy+32,cx+33,cy+99]];
  if(kind==='push')return end?[[cx-23,cy+32,cx-42,cy+105],[cx+23,cy+32,cx+42,cy+105]]:[[cx-23,cy+32,cx-40,cy+65],[cx+23,cy+32,cx+40,cy+65]];
  if(kind==='row')return end?[[cx-23,cy+34,cx-46,cy+57],[cx+23,cy+34,cx+46,cy+57]]:[[cx-23,cy+34,cx-79,cy+80],[cx+23,cy+34,cx+79,cy+80]];
  return [[cx-23,cy+34,cx-39,cy+91],[cx+23,cy+34,cx+39,cy+91]];
 })();
 const pipe=(coords,color,width)=>'<path d="M'+coords.slice(0,2).join(' ')+' L'+coords.slice(2).join(' ')+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" fill="none"/>';
 const dumbbell=(x,y)=>'<rect x="'+(x-12)+'" y="'+(y-5)+'" width="24" height="10" rx="3" fill="#8b919a"/><rect x="'+(x-12)+'" y="'+(y-10)+'" width="7" height="20" rx="2" fill="#30353d" stroke="#737b84"/><rect x="'+(x+5)+'" y="'+(y-10)+'" width="7" height="20" rx="2" fill="#30353d" stroke="#737b84"/>';
 let legs='';
 if(kind==='squat'||kind==='lunge'){
  legs='<path d="M'+(cx-16)+' '+(cy+106)+' L'+(cx-40)+' '+(end?183:165)+' L'+(cx-45)+' 208 M'+(cx+16)+' '+(cy+106)+' L'+(cx+42)+' '+(end?183:165)+' L'+(cx+46)+' 208" stroke="#393f49" stroke-width="21" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
 }else{
  legs='<path d="M'+(cx-15)+' '+(cy+106)+' L'+(cx-25)+' 205 M'+(cx+15)+' '+(cy+106)+' L'+(cx+25)+' 205" stroke="#393f49" stroke-width="21" stroke-linecap="round" fill="none"/>';
 }
 return '<g transform="translate('+dx+' 0)">'+
 '<ellipse cx="112" cy="218" rx="83" ry="5" fill="#050607" opacity=".45"/>'+
 legs+
 '<path d="M'+(cx-29)+' 204 l-10 6 h31 M'+(cx+21)+' 204 l-7 6 h33" fill="#afb5bd" stroke="#444a52" stroke-width="2"/>'+
 '<path d="M'+(cx-19)+' '+(cy+92)+' L'+(cx+19)+' '+(cy+92)+' L'+(cx+24)+' '+(cy+120)+' L'+(cx-25)+' '+(cy+120)+' Z" fill="#252a32"/>'+
 '<path d="M'+(cx-24)+' '+(cy+19)+' Q'+cx+' '+(cy+13)+' '+(cx+24)+' '+(cy+19)+' L'+(cx+25)+' '+(cy+88)+' Q'+cx+' '+(cy+104)+' '+(cx-25)+' '+(cy+88)+' Z" fill="#555d67" stroke="#8d98a3" stroke-width="2"/>'+
 '<path d="M'+(cx-17)+' '+(cy+29)+' Q'+cx+' '+(cy+43)+' '+(cx+17)+' '+(cy+29)+'" stroke="#848e98" stroke-width="2" fill="none"/>'+
 '<rect x="'+(cx-7)+'" y="'+(cy+5)+'" width="14" height="21" rx="6" fill="#c19a7d"/>'+
 '<ellipse cx="'+cx+'" cy="'+(cy-10)+'" rx="17" ry="20" fill="#cba184"/>'+
 '<path d="M'+(cx-17)+' '+(cy-13)+' Q'+(cx-23)+' '+(cy-37)+' '+cx+' '+(cy-33)+' Q'+(cx+24)+' '+(cy-36)+' '+(cx+17)+' '+(cy-9)+' Q'+(cx+5)+' '+(cy-22)+' '+(cx-17)+' '+(cy-13)+'" fill="#24272c"/>'+
 arm.map((a,i)=>pipe(a,i===1?'#ca9c7b':'#bd8e6b',16)+pipe([a[0],a[1],(a[0]+a[2])/2,(a[1]+a[3])/2],'#e0b38e',4)+( ['curl','raise','fly','overhead','row'].includes(kind)?dumbbell(a[2],a[3]):'')).join('')+
 (kind==='pull'?'<path d="M'+(cx-72)+' 17 H'+(cx+72)+'" stroke="#848b93" stroke-width="6" stroke-linecap="round"/>':'')+
 '</g>';
 };
 const horizontal=(offset,end)=>{
 let base='<g transform="translate('+offset+' 0)"><ellipse cx="112" cy="215" rx="88" ry="5" fill="#000" opacity=".35"/><rect x="24" y="170" width="170" height="12" rx="5" fill="#555d67"/><path d="M40 182 L33 210 M176 182 L181 210" stroke="#444a52" stroke-width="8"/><ellipse cx="55" cy="152" rx="15" ry="17" fill="#cba184"/><path d="M42 150 Q38 135 54 137 Q65 135 69 146" fill="#292d32"/><path d="M70 150 L155 149 L165 174 L81 174 Z" fill="#525963" stroke="#9099a5" stroke-width="2"/><path d="M151 165 L172 179 L189 199" stroke="#343942" stroke-width="19" stroke-linecap="round" fill="none"/><path d="M168 161 L193 174 L206 198" stroke="#454b55" stroke-width="18" stroke-linecap="round" fill="none"/>';
 if(kind==='floor'||kind==='bridge')base+='<path d="'+(end?'M100 150 L133 113 L166 151':'M100 150 L135 150 L166 151')+'" stroke="#cba184" stroke-width="15" stroke-linecap="round" fill="none"/>';
 else if(kind==='plank')base+='<path d="'+(end?'M81 162 L178 145':'M81 162 L178 167')+'" stroke="#d5ff56" stroke-width="8" stroke-linecap="round"/>';
 else base+='<path d="'+(end?'M82 151 L105 117':'M82 151 L110 142')+'" stroke="#cba184" stroke-width="15" stroke-linecap="round"/>';
 return base+'</g>';
 };
 const figure=floor?horizontal:standing;
 return '<div class="movement-diagram realistic-diagram"><svg viewBox="0 0 560 240" role="img" aria-label="Illustrated movement phases for '+esc(EX[id][0])+'" xmlns="http://www.w3.org/2000/svg"><rect width="560" height="240" rx="12" fill="#111418"/><path d="M280 16 V220" stroke="#30343b" stroke-width="2" stroke-dasharray="4 7"/>'+figure(5,false)+figure(286,true)+'<path d="M262 114 H292 M283 105 L293 114 L283 123" stroke="#d5ff56" stroke-width="4" stroke-linecap="round" fill="none"/><text x="123" y="235" text-anchor="middle" fill="#b7bec7" font-size="11" font-weight="800">START</text><text x="403" y="235" text-anchor="middle" fill="#d5ff56" font-size="11" font-weight="800">FINISH</text></svg></div>';
}

function diagram(id){
 if(id==='bench'||id==='incline')return detailedBenchDiagram(id);
 return detailedFigureDiagram(id);
 const type=diagramTypes[id]||'stand';
 const line=(x1,y1,x2,y2,c='#c5ccd5',w=7)=>'<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
 const path=(d,c='#c5ccd5',w=7)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
 const head=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="14" fill="#9da6b2"/>';
 const weight=(x,y)=>'<rect x="'+(x-9)+'" y="'+(y-5)+'" width="18" height="10" rx="3" fill="#d5ff56"/>';
 const arrow='<path d="M 185 135 L 218 135 M 210 126 L 219 135 L 210 144" fill="none" stroke="#d5ff56" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
 function figure(cx,after){
  const green='#d5ff56',grey='#c5ccd5';let s='';
  if(['press','floor','bridge','plank'].includes(type)){
   s+=line(cx-65,188,cx+64,188,'#525860',5);
   s+=head(cx-54,164);s+=line(cx-38,170,cx+26,170);
   if(type==='press'){s+=line(cx-5,169,cx+(after?9:-6),after?95:126,green);s+=weight(cx+(after?9:-6),after?95:126);s+=line(cx+26,170,cx+52,195)+line(cx+52,195,cx+67,179);}
   if(type==='floor'){s+=line(cx-6,170,cx+(after?16:41),after?121:160,green)+line(cx+(after?16:41),after?121:160,cx+59,after?110:142,green);}
   if(type==='bridge'){s+=path(after?('M '+(cx-38)+' 170 L '+cx+' 130 L '+(cx+30)+' 170'):('M '+(cx-38)+' 170 L '+cx+' 169 L '+(cx+30)+' 170'),green)+line(cx+30,170,cx+58,193);}
   if(type==='plank'){s+=line(cx-45,181,cx+55,after?150:177,green)+line(cx+55,after?150:177,cx+63,187);}
  }else{
   const y=after&&['squat','lunge'].includes(type)?103:76;
   s+=head(cx,y);s+=line(cx,y+15,cx,y+89);
   if(type==='squat'||type==='lunge'){s+=line(cx,y+89,cx-26,after?194:194)+line(cx,y+89,cx+26,after?194:194);s+=line(cx,y+40,cx+27,y+47,green)+weight(cx+28,y+47);}
   else if(type==='hinge'){s+=path(after?('M '+cx+' 91 L '+(cx+46)+' 136 L '+(cx+44)+' 179'):('M '+cx+' 91 L '+cx+' 165'),green)+line(cx,165,cx-17,195)+line(cx,165,cx+23,195)+weight(cx+44,179);}
   else {s+=line(cx,y+89,cx-24,195)+line(cx,y+89,cx+24,195);
    if(type==='curl'){s+=line(cx,y+38,cx+25,after?y+19:y+83,green)+weight(cx+25,after?y+19:y+83);}
    else if(type==='overhead'){s+=line(cx,y+38,cx+31,after?y-18:y+29,green)+weight(cx+31,after?y-18:y+29);}
    else if(type==='raise'||type==='fly'){s+=line(cx,y+36,cx+(after?61:19),after?y+36:y+84,green)+weight(cx+(after?61:19),after?y+36:y+84);}
    else if(type==='pull'){s+=line(cx,y+35,cx+33,after?y+9:y-50,green)+line(cx+33,after?y+9:y-50,cx+57,after?y+9:y-50,green);}
    else if(type==='row'){s+=line(cx,y+37,cx+(after?30:56),after?y+30:y+82,green)+weight(cx+(after?30:56),after?y+30:y+82);}
    else if(type==='push'){s+=line(cx,y+40,cx+29,after?y+86:y+38,green)+weight(cx+29,after?y+86:y+38);}
    else if(type==='calf'){s+=line(cx-24,195,cx-24,after?182:195,green)+line(cx+24,195,cx+24,after?182:195,green);}
    else if(type==='crunch'){s+=path(after?('M '+cx+' 91 Q '+(cx+44)+' 119 '+(cx+16)+' 150'):('M '+cx+' 91 L '+cx+' 165'),green);}
    else s+=line(cx,y+40,cx+25,y+75,green);
   }
  }
  return s;
 }
 const svg='<svg viewBox="0 0 400 252" role="img" aria-label="Simplified start and finish positions for '+esc(EX[id][0])+'" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="398" height="250" rx="16" fill="#101317" stroke="#30343c"/><path d="M200 25 V226" stroke="#30343c" stroke-dasharray="4 8"/>'+figure(96,false)+arrow+figure(294,true)+'<text x="96" y="235" text-anchor="middle" font-size="12" font-weight="800" fill="#8b929d">START</text><text x="294" y="235" text-anchor="middle" font-size="12" font-weight="800" fill="#d5ff56">FINISH</text></svg>';
 return '<div class="movement-diagram">'+svg+'</div><div class="diagram-disclaimer">Simplified movement cue · see instructions for correct form</div>';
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
 const title=complete?'Review workout':p.completed?'Resume workout':'Start workout';
 return '<div class="eyebrow">YOUR TRAINING · '+formatDate(k)+'</div><div class="overview-hero"><div class="overview-kicker">WORKOUT OVERVIEW</div><h1>'+esc(w.name)+'</h1><p>'+esc(w.sub)+'</p><div class="overview-metrics"><span>◷ UP TO 60 MIN</span><span>▣ '+w.items.length+' EXERCISES</span></div><button class="btn primary-action" data-startworkout="1">'+title+' <span>→</span></button>'+(p.completed?'<div class="resume-note">'+p.completed+' of '+p.total+' completed · saved on this device</div>':'')+'</div>'+dayStrip(k)+'<div class="sectionrow"><h2>Your workout</h2><button class="btn small secondary" data-editmode="open">✎ Edit workout</button></div>'+(editing?editListHTML(w):'<div class="preview-card">'+names+'</div>')+'<p class="tiny muted overview-footnote">Edit exercises and set counts here. Tracking starts only when you tap Start workout.</p>';
}
function focusPosition(k,w){
 const f=db.flow[k]||{};
 const valid=Number.isInteger(f.index)&&f.index>=0&&f.index<w.items.length;
 if(valid&&!(f.restUntil>0)) {
  const i=f.index,j=Math.max(0,Math.min(count(w.items[i])-1,f.set||0));
  if(!sets(k,uid(w.items[i],i))[j]?.done)return {i,j};
 }
 for(let i=0;i<w.items.length;i++)for(let j=0;j<count(w.items[i]);j++)if(!sets(k,uid(w.items[i],i))[j]?.done)return {i,j};
 return {i:-1,j:0};
}

function focusHTML(k,w,p){
 const pos=focusPosition(k,w),flow=db.flow[k]||{},resting=flow.restUntil>Date.now();
 const totalSets=w.items.reduce((n,it)=>n+count(it),0);
 const completedSets=w.items.reduce((n,it,i)=>n+Array.from({length:count(it)},(_,j)=>!!sets(k,uid(it,i))[j]?.done).filter(Boolean).length,0);
 const pct=totalSets?Math.round(100*completedSets/totalSets):0;
 const top='<section class="session-top"><div class="session-heading"><button class="back-button" data-finishworkout="1">← Exit</button><span class="session-center">TODAY’S WORKOUT</span><button class="session-list-link" data-jumplist="1">List ↓</button></div><div class="session-progress-line"><div style="width:'+pct+'%"></div></div><div class="session-progress-meta"><span>'+completedSets+' / '+totalSets+' sets</span><span>'+pct+'%</span></div></section>';
 let focus='';
 if(p.total&&p.completed===p.total){
 focus='<section class="session-stage complete-stage"><div class="session-body"><div class="focus-eyebrow">SESSION COMPLETE</div><h1>Workout finished.</h1><div class="complete-icon">✓</div><p>All sets finished — including abs.</p></div><div class="session-actions"><button class="btn primary-action" data-finishworkout="1">Back to overview →</button></div></section>';
 }else if(resting){
 const next=focusPosition(k,w),it=next.i>=0?w.items[next.i]:null;
 focus='<section class="session-stage rest-stage"><div class="session-body"><div class="focus-eyebrow">RESTING · NEXT SET READY</div><h1>Recover.</h1><div class="huge-clock" id="focusRestClock">--:--</div><p class="next-up">NEXT: '+(it?esc(EX[it[0]][0])+' · Set '+(next.j+1)+'/'+count(it):'Workout complete')+'</p><p class="rest-guidance">Slow your breathing. Get ready for the next set.</p></div><div class="session-actions"><div class="timer-adjust"><button data-restadjust="-15">−15s</button><button data-restadjust="15">+15s</button></div><button class="btn primary-action" data-skiprest="1">Skip rest →</button></div></section>';
 }else if(pos.i>=0){
 const it=w.items[pos.i],id=it[0],ex=EX[id],key=uid(it,pos.i),entry=sets(k,key)[pos.j]||{},last=previous(id);
 const lastSet=pos.i===w.items.length-1&&pos.j===count(it)-1;
 focus='<section class="session-stage"><div class="session-body"><div class="session-exercise-meta"><span>EXERCISE '+(pos.i+1)+' / '+w.items.length+'</span><span class="session-set-chip">SET '+(pos.j+1)+' OF '+count(it)+'</span></div><h1 class="session-exercise-title">'+esc(ex[0])+'</h1><div class="session-illustration">'+diagram(id)+'</div><div class="session-cue">'+esc(ex[3])+'</div><div class="session-info-row"><span>'+esc(ex[2])+' reps</span><button data-guide="'+id+'">Technique + demo ↗</button></div><div class="session-inputs"><label>WEIGHT ('+esc(db.settings.weightUnit)+')<input type="number" min="0" step=".5" inputmode="decimal" data-field="weight" data-ex="'+key+'" data-index="'+pos.j+'" placeholder="'+esc(last.weight||'0')+'" value="'+esc(entry.weight??'')+'"></label><label>REPS <input type="number" min="0" inputmode="numeric" data-field="reps" data-ex="'+key+'" data-index="'+pos.j+'" placeholder="'+esc(ex[2])+'" value="'+esc(entry.reps??'')+'"></label></div></div><div class="session-actions"><button class="btn primary-action" data-focusrest="1">'+(lastSet?'Complete final set':'Finish set & Rest')+' →</button><button class="skip-rest-link" data-focusadvance="1">Finish set without timer</button></div></section>';
 }
 const list=w.items.map((it,i)=>{const n=count(it),nDone=Array.from({length:n},(_,j)=>!!sets(k,uid(it,i))[j]?.done).filter(Boolean).length;return '<button class="focus-list-row '+(pos.i===i?'focused':'')+'" data-focusjump="'+i+'"><span class="focus-number">'+(nDone===n?'✓':i+1)+'</span><span class="focus-list-title">'+esc(EX[it[0]][0])+'<small>'+(it[2]==='abs'?'ABS · ':'')+nDone+' / '+n+' sets</small></span><span class="focus-list-arrow">→</span></button>'}).join('');
 return '<div class="session-shell">'+top+focus+'<section id="workoutList" class="session-list-section"><div class="sectionrow"><h2>Full workout</h2><span class="pill">TAP TO JUMP</span></div><div class="focus-list">'+list+'</div><button class="btn secondary finish-button" data-finishworkout="1">Save & exit workout</button></section></div>';
}
function todayHTML(){
 const k=selectedDate,w=W[dayIndex(k)],p=progress(k),active=!!db.activeWorkouts[k];
 if(!w.items.length)return '<div class="eyebrow">REST & RECOVERY · '+formatDate(k)+'</div><div class="rest-hero"><span class="rest-symbol">☾</span><h1>Recovery day.</h1><p>Rest, refuel and be ready for your next session.</p></div>'+dayStrip(k);
 return active?focusHTML(k,w,p):overviewHTML(k,w,p);
}
function editDayItems(fn){
 const day=dayIndex(selectedDate),items=W[day].items.map((it,i)=>[it[0],it[1],it[2],uid(it,i)]);
 fn(items);
 W[day].items=items;db.workouts[day]=items;save();render();
}
function finishRest(){
 clearInterval(focusTick);
 const f=db.flow[selectedDate];if(!f)return;
 f.restUntil=0;
 const w=W[dayIndex(selectedDate)],pos=focusPosition(selectedDate,w);
 f.index=pos.i;f.set=pos.j;save();render();
}
function startFocusRest(withTimer=true){
 const w=W[dayIndex(selectedDate)],pos=focusPosition(selectedDate,w);
 if(pos.i<0)return;
 const it=w.items[pos.i],ref=uid(it,pos.i);
 modify(selectedDate,ref,pos.j,r=>r.done=true);
 const next=focusPosition(selectedDate,w);
 db.flow[selectedDate]={index:next.i,set:next.j,restUntil:next.i<0||!withTimer?0:Date.now()+db.settings.restSeconds*1000};
 save();render();
 if(next.i>=0&&withTimer)beginFocusTick();
}
let editing=false,focusTick=null;
function beginFocusTick(){
 clearInterval(focusTick);
 function run(){
  const f=db.flow[selectedDate];if(!f?.restUntil){clearInterval(focusTick);return}
  const left=Math.max(0,Math.ceil((f.restUntil-Date.now())/1000));
  const clock=document.getElementById('focusRestClock');
  if(clock)clock.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
  if(!left)finishRest();
 }
 run();focusTick=setInterval(run,500);
}
function planHTML(){return '<div class="eyebrow">YOUR TRAINING SPLIT</div><h1>The weekly plan</h1><p class="muted">Five days, Monday and Sunday off. Abs Tuesday, Thursday and Saturday. Workouts max 60 minutes.</p>'+W.map((w,i)=>'<div class="workoutsummary"><div><div class="subheading">'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]+'</div><h3>'+esc(w.name)+'</h3><p>'+esc(w.sub)+' · '+w.items.length+' exercises</p></div><button class="btn small secondary" data-plan-day="'+i+'">Open</button></div>').join('')+'<div class="hint">Beginner mode uses two sets for each exercise. Increase only when comfortable and recovering well.</div>'}
function historyHTML(){const dates=Object.keys(db.sessions).sort().reverse().filter(k=>progress(k).completed>0);const complete=dates.filter(k=>{const p=progress(k);return p.completed===p.total}).length;const countSets=dates.reduce((n,k)=>n+Object.values(db.sessions[k]).reduce((a,arr)=>a+arr.filter(x=>x?.done).length,0),0);return '<div class="eyebrow">TRACK YOUR WORK</div><h1>Workout history</h1><div class="statgrid"><div class="stat"><strong>'+dates.length+'</strong><span>Logged sessions</span></div><div class="stat"><strong>'+complete+'</strong><span>Fully completed</span></div><div class="stat"><strong>'+countSets+'</strong><span>Total sets</span></div></div>'+(dates.length?dates.map(k=>{const p=progress(k);return '<div class="card cardpad"><div class="rowflex between"><div><strong>'+formatDate(k)+'</strong><div class="muted tiny">'+esc(W[dayIndex(k)].name)+' · '+p.completed+'/'+p.total+'</div></div><button class="btn small secondary" data-history="'+k+'">View</button></div><div class="historybar"><span style="width:'+p.pct+'%"></span></div></div>'}).join(''):'<div class="empty">Complete an exercise to start your history.</div>')+'<div class="hint">Data is saved on this device only. Export periodic backups in Settings.</div>';}
function settingsHTML(){return '<div class="eyebrow">MAKE IT YOURS</div><h1>Settings</h1><div class="card"><div class="settingrow"><strong>Beginner mode</strong><p>Two sets per exercise until you are ready for full sets.</p><label><input class="toggle" type="checkbox" id="beginner" '+(db.settings.beginner?'checked':'')+'> '+(db.settings.beginner?'On':'Off')+'</label></div><div class="settingrow"><strong>Rest timer</strong><p>Suggested: 90 seconds, up to 120 seconds for compound lifts.</p><input id="restSeconds" type="number" min="30" max="300" step="15" value="'+db.settings.restSeconds+'"> seconds</div><div class="settingrow"><strong>Weight units</strong><p>Changes labels only, not historical values.</p><button class="btn small '+(db.settings.weightUnit==='lb'?'':'secondary')+'" data-unit="lb">lb</button> <button class="btn small '+(db.settings.weightUnit==='kg'?'':'secondary')+'" data-unit="kg">kg</button></div><div class="settingrow"><strong>Backup workout history</strong><p>Save to iCloud Drive; imports replace your existing data.</p><button class="btn small" data-action="export">Export backup</button> <button class="btn small secondary" data-action="import">Import backup</button></div><div class="settingrow"><strong>Clear workout history</strong><p class="warning">Deletes saved data on this device.</p><button class="btn small outline" data-action="clear">Erase local data</button></div></div><div class="footnote">Forge Fit v1.4 · Local-first workout tracking</div>';}
function modify(k,id,n,fn){db.sessions[k]??={};db.sessions[k][id]??=[];db.sessions[k][id][n]??={};fn(db.sessions[k][id][n]);save()}
function toggleExercise(id){const it=W[dayIndex(selectedDate)].items.find((x,i)=>uid(x,i)===id);if(!it)return;const check=!done(selectedDate,id,it);for(let n=0;n<count(it);n++)modify(selectedDate,id,n,r=>r.done=check);celebrate=check;render()}
function toggleSet(id,n){modify(selectedDate,id,n,r=>r.done=!r.done);if(sets(selectedDate,id)[n].done&&!db.activeWorkouts[selectedDate])startTimer(db.settings.restSeconds);render()}
function dialog(html){document.getElementById('modalContent').innerHTML=html;document.getElementById('modal').classList.remove('hidden')}
function closeDialog(){document.getElementById('modal').classList.add('hidden')}
function guide(id){const x=EX[id],url='https://www.youtube.com/results?search_query='+encodeURIComponent(x[0]+' proper form tutorial');dialog('<div class="eyebrow">EXERCISE GUIDE</div><h2>'+esc(x[0])+'</h2><span class="badge">'+esc(x[1])+'</span><div class="hr"></div><div class="subheading">How to perform</div><p>'+esc(x[3])+'</p><div class="subheading">Common mistake</div><p>'+esc(x[4])+'</p><div class="hint">Start light, maintain good form, and stop movements that cause pain.</div><a class="btn" href="'+url+'" target="_blank" rel="noopener noreferrer">Watch demonstration videos ↗</a>')}
function startTimer(sec){clearInterval(timerInterval);timerEnd=Date.now()+sec*1000;document.getElementById('timer').classList.remove('hidden');tick();timerInterval=setInterval(tick,500)}
function tick(){const sec=Math.max(0,Math.ceil((timerEnd-Date.now())/1000));document.getElementById('timerText').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');if(!sec)clearInterval(timerInterval)}
function exportBackup(){const b=new Blob([JSON.stringify({app:'ForgeFit',version:1,exported:new Date().toISOString(),data:db},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='forge-fit-backup-'+localKey(new Date())+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function handleAction(key){if(key==='export')exportBackup();if(key==='import')document.getElementById('importFile').click();if(key==='clear'&&confirm('Erase all saved workouts on this device?')){db=fresh();W.forEach((w,i)=>{w.items=JSON.parse(JSON.stringify(DEFAULT_WORKOUTS[i]))});save();render()}if(key==='resetday'&&confirm('Uncheck all sets for this day? Weights and reps remain saved.')){Object.values(db.sessions[selectedDate]||{}).forEach(arr=>arr.forEach(r=>{if(r)r.done=false}));delete db.flow[selectedDate];save();render()}}
document.addEventListener('click',e=>{const t=e.target.closest('button,[data-close]');if(!t)return;const d=t.dataset;if(d.tab){tab=d.tab;expanded='';render()}else if(d.close)closeDialog();else if(d.startworkout){db.activeWorkouts[selectedDate]=true;save();expanded='';render();beginFocusTick()}else if(d.finishworkout){db.activeWorkouts[selectedDate]=false;clearInterval(focusTick);save();expanded='';render()}else if(d.editmode){editing=d.editmode==='open';render()}else if(d.remove!==undefined){editDayItems(items=>items.splice(Number(d.remove),1))}else if(d.addexercise){const id=document.getElementById('addExercise')?.value;if(EX[id])editDayItems(items=>items.push([id,2,['crunch','reversecrunch','sideplank'].includes(id)?'abs':undefined,'custom-'+Date.now()+'-'+Math.random().toString(36).slice(2)]))}else if(d.resetplan){if(confirm('Restore the original exercises for this day?')){const day=dayIndex(selectedDate);delete db.workouts[day];W[day].items=JSON.parse(JSON.stringify(DEFAULT_WORKOUTS[day]));save();render()}}else if(d.jumplist){document.getElementById('workoutList')?.scrollIntoView({behavior:'smooth'})}else if(d.restadjust){const f=db.flow[selectedDate];if(f?.restUntil){f.restUntil=Math.max(Date.now(),f.restUntil+Number(d.restadjust)*1000);save();beginFocusTick()}}else if(d.focusrest){startFocusRest(true)}else if(d.focusadvance){startFocusRest(false)}else if(d.skiprest){finishRest()}else if(d.focusjump!==undefined){const i=Number(d.focusjump),w=W[dayIndex(selectedDate)];if(w.items[i]){const n=count(w.items[i]),j=Array.from({length:n},(_,v)=>v).find(j=>!sets(selectedDate,uid(w.items[i],i))[j]?.done)??0;db.flow[selectedDate]={index:i,set:j,restUntil:0};save();render();window.scrollTo({top:0,behavior:'smooth'})}}else if(d.tabjump){tab=d.tabjump;render()}else if(d.day){selectedDate=d.day;expanded='';render();if(db.flow[selectedDate]?.restUntil)beginFocusTick()}else if(d.planDay!==undefined){selectedDate=addDays(monday(localKey(new Date())),Number(d.planDay));tab='today';expanded='';render();if(db.flow[selectedDate]?.restUntil)beginFocusTick()}else if(d.history){selectedDate=d.history;tab='today';render();if(db.flow[selectedDate]?.restUntil)beginFocusTick()}else if(d.open){expanded=expanded===selectedDate+'-'+d.open?'':selectedDate+'-'+d.open;render()}else if(d.complete)toggleExercise(d.complete);else if(d.check)toggleSet(d.check,Number(d.index));else if(d.guide)guide(d.guide);else if(d.timerstart)startTimer(Number(d.timerstart));else if(d.action)handleAction(d.action);else if(d.unit){db.settings.weightUnit=d.unit;save();render()}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.field){modify(selectedDate,t.dataset.ex,Number(t.dataset.index),r=>r[t.dataset.field]=t.value===''?'':Math.max(0,Number(t.value)))}else if(t.dataset.editsets!==undefined){const n=Number(t.dataset.editsets),v=Math.max(1,Math.min(8,Number(t.value)||2));editDayItems(items=>{if(items[n])items[n][1]=v})}else if(t.id==='beginner'){db.settings.beginner=t.checked;save();render()}else if(t.id==='restSeconds'){db.settings.restSeconds=Math.min(300,Math.max(30,Number(t.value)||90));save();render()}});
document.getElementById('infoButton').onclick=()=>dialog('<div class="eyebrow">FORGE FIT</div><h2>Your 5-day training tracker</h2><p>Tap an exercise circle to complete it; expand with the arrow to log weights and reps, or see tutorials. Everything saves on this device.</p><p>Monday and Sunday are rest days. Abs on Tuesday, Thursday and Saturday. Keep workouts to 60 minutes.</p>');
document.getElementById('timerClose').onclick=()=>{clearInterval(timerInterval);document.getElementById('timer').classList.add('hidden')};
document.getElementById('timerMinus').onclick=()=>{timerEnd-=15000;tick()};
document.getElementById('timerPlus').onclick=()=>{timerEnd+=15000;tick()};
document.getElementById('importFile').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(s=>{const b=JSON.parse(s);if(b.app!=='ForgeFit'||!b.data?.sessions||!b.data?.settings)throw Error('Invalid Forge Fit backup');if(!confirm('Replace all local workouts with this backup?'))return;db=b.data;db.workouts??={};db.flow??={};db.activeWorkouts??={};W.forEach((w,i)=>w.items=db.workouts[i]||JSON.parse(JSON.stringify(DEFAULT_WORKOUTS[i])));save();tab='history';render();alert('Backup imported')}).catch(err=>alert(err.message));e.target.value=''};
render();if(db.flow[selectedDate]?.restUntil)beginFocusTick();if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
