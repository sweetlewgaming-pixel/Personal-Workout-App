'use strict';

// Captions describe the two pictured positions. Arrows use the pose's coordinates.
const movementCues={
 bench:['At chest','Press up','M129 135 L129 79'],
 incline:['Upper chest','Press up','M128 105 L128 48'],
 pulldown:['Arms high','Pull down','M155 34 Q158 72 142 98'],
 row:['Reach forward','Pull to ribs','M151 117 L98 125'],
 lateral:['At sides','Raise outward','M53 145 Q22 127 25 96 M187 145 Q218 127 215 96'],
 pushdown:['Elbows bent','Press down','M160 94 Q158 132 141 148'],
 goblet:['Stand tall','Squat down','M56 114 L56 168'],
 rdl:['Stand tall','Hips back','M107 108 Q80 100 51 129'],
 reverse:['Feet together','Step back','M104 177 L51 185'],
 calf:['Heels down','Heels up','M78 218 L78 182'],
 deadbug:['Knees bent','Opposite reach','M31 121 L10 146 M185 158 L216 173'],
 onearm:['Arm lowered','Pull to hip','M136 166 Q138 143 125 128'],
 fly:['Arms open','Hands together','M39 57 Q66 42 91 55 M201 57 Q174 42 149 55'],
 hammer:['Palms inward','Curl up','M148 141 Q181 105 155 78'],
 rear:['Hands in front','Open wide','M92 48 Q63 39 38 55 M148 48 Q177 39 202 55'],
 bridge:['Hips down','Lift hips','M124 150 L124 117'],
 split:['Stagger feet','Lower down','M58 111 L58 163'],
 shoulder:['Shoulder level','Press up','M59 81 L59 24 M181 81 L181 24'],
 curl:['Palms forward','Curl up','M151 141 Q184 105 159 78'],
 crunch:['Kneel upright','Curl down','M144 84 Q183 105 182 136'],
 reversecrunch:['Hips down','Curl hips up','M160 206 Q174 180 154 158'],
 sideplank:['Hip lowered','Lift and hold','M125 163 L125 128']
};

function showMovement(id,end){
 const [name,equipment,,cue]=EX[id];
 const [start,finish]=movementCues[id];
 const phase=(label,active,key)=>`<button aria-pressed="${active}" data-enlarge="${id}" data-phase="${key}">${label}</button>`;
 dialog(`<div class="movement-detail">
  <div class="eyebrow">MOVEMENT GUIDE</div>
  <h2>${esc(name)}</h2>
  <p class="gear-label">${esc(equipment)}</p>
  <div class="phase-switch">
   ${phase('1 · Start',!end,'start')}
   ${phase(id==='sideplank'?'2 · Hold':'2 · Finish',end,'finish')}
  </div>
  ${diagram(id,end?'finish':'start')}
  <strong>${end?finish:start}</strong><p>${esc(cue)}</p>
 </div>`);
 document.querySelector('.sheet').scrollTop=0;
}


// Each pose uses a 240 × 240 canvas. Body parts are drawn in local coordinates
// along the line between two joints, so the same contours work at any angle.
function diagram(id,phase) {
  const prefix=phase?'detail-':'session-';
  const path = (d, fill, stroke='none', width=1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const line = (a,b,color,width) => path(`M${a} L${b}`, 'none', color, width);
  const circle = ([x,y], r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const at = ([x,y], body, angle=0, scale=1) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;
  const angle = ([x,y],[u,v]) => Math.atan2(x-u,v-y)*180/Math.PI;
  const skin='url(#'+prefix+'skin)', cloth='url(#'+prefix+'cloth)', lime='#d5ff56';
  const gradients = [
    ['skin','#956047','#e2ae88','#b67b5a'],
    ['cloth','#303947','#636f80','#35404c'],
  ].map(([name,a,b,c])=>`<linearGradient id="${prefix}${name}"><stop stop-color="${a}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('');
  function segment(a,b,shape,width=1) {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    return at(a,`<g transform="scale(${width} ${length/40})">${shape}</g>`,angle(a,b));
  }
  function arm([shoulder,elbow,hand]) {
    return segment(shoulder,elbow,
      path('M-9 4 Q-10 -8 0 -9 Q11 -9 10 8 L9 14 Q10 21 6 30 L5 41 Q0 46 -6 41 L-9 21Z',skin)+
      path('M3 -4 Q11 2 6 12 M6 17 Q7 24 3 29','none','#f4c5a1',1.4))+
      segment(elbow,hand,path('M-6 0 Q-4 -6 5 -3 Q10 6 6 18 L4 40 H-4 L-6 24 Q-10 12 -6 0',skin))+
      circle(hand,6,'#ce936d');
  }
  function leg([hip,knee,ankle],shoeAngle=0) {
    return segment(hip,knee,
      path('M-13 -4 Q0 -11 12 -4 Q15 10 10 26 L8 40 Q0 48 -8 40 L-11 21Z',skin)+
      path('M-13 -9 Q2 -15 14 -7 L14 29 Q1 33 -12 29Z','#252c37')+
      path('M-9 -3 L-8 23','none','#596474',2))+
      segment(knee,ankle,path('M-8 0 Q-3 -7 7 -1 L7 17 L4 40 H-4 L-6 27 Q-12 15 -8 0',skin)+
        path('M-6 28 H5 L5 40 H-5Z','#dbdee2'))+
      at(ankle,path('M-6 -3 Q-1 0 5 -4 L12 2 Q23 4 20 9 H-7Z','#aeb6c1')+
        path('M-6 9 H20','none','#f1f3f4',2)+path('M0 2 L7 4 L12 2','none','#343b45',2),shoeAngle);
  }
  function torso(shoulder,hip,front) {
    const head=path('M-6 6 L-7 -19 H7 L8 6Z',skin)+
      path('M-12 -26 Q-13 -40 2 -39 Q13 -38 12 -27 L15 -21 L12 -20 Q12 -11 8 -11 L-2 -12 L-10 -20Z',skin)+
      path('M-11 -20 Q-19 -32 -10 -39 Q-3 -45 8 -42 L15 -40 L11 -33 L2 -32 L-2 -24 L-6 -26 L-7 -20Z','#19191d','#594439',.8)+
      path('M-6 -25 Q-10 -27 -6 -21 M7 -27 L11 -27','none','#694332',1.5);
    const face=front||id==='sideplank'
      ?path('M-7 5 V-19 H7 V5Z',skin)+
       path('M-12 -29 Q0 -47 12 -29 L10 -19 Q6 -11 0 -10 Q-6 -11 -10 -19Z',skin)+
       path('M-12 -23 Q-18 -42 -3 -41 L10 -42 Q16 -38 12 -23 L8 -31 H-8Z','#201c1c')+
       path('M-7 -25 L-3 -24 M3 -24 L7 -25 M-3 -16 H3','none','#694332',1.4)
      :head;
    return at(shoulder,face,angle(shoulder,hip))+
      segment(shoulder,hip,path('M-14 -2 Q-9 -6 -5 -5 Q3 0 8 -5 Q20 1 18 11 L12 27 L14 41 Q0 46 -13 40 L-12 24 Q-18 11 -14 -2Z',cloth)+
        path('M-12 13 Q-2 22 12 13 L-5 23 L9 25 L-8 31 L7 33 L-12 37Z','#303a47')+
        path('M-12 37 Q-2 39 13 37','none',lime,1.8)+
        path('M-6 -4 Q1 1 8 -4','none','#9ca6b0',1.5),front?1.36:1);
  }
  function weight(point,side=false) {
    // Show a bevel and a small amount of shaft even in an end-on view.
    const endCap=path('M-5 -12 H5 L11 -6 V6 L5 12 H-5 L-11 6 V-6Z','#212733','#bdc7d0',1.5)+
      circle([0,0],7,'#414a56')+circle([0,0],3.5,'#cbd4d9')+circle([0,0],1.7,'#222932');
    if(side)return at(point,at([-5,-2],endCap)+at([2,0],endCap));
    const block=path('M-6 -9 L-3 -13 H4 L7 -9 V9 L4 13 H-3 L-6 9Z','#2a303a','#b2bdca',1.3)+
      path('M-3 -11 V10 M4 -10 V9','none','#586372',2)+line([-4,-6],[5,-6],lime,1.4);
    return at(point,line([-15,0],[15,0],'#bac6d1',6)+
      at([-13,0],block)+at([13,0],block)+
      path('M-5 -4 Q0 -8 5 -4 V4 Q1 7 -5 4Z','#d79e78')+
      path('M-2 -3 V2 M2 -3 V2','none','#a96d4e',1));
  }
  function bench(a,b) {
    const x=a[0]+10,y=b[0]-8;
    const frame=line([x,217],[y,217],'#596574',6)+
      line([x,218],[x+7,a[1]+7],'#808c98',6)+line([y,218],[y-7,b[1]+6],'#808c98',6)+
      line([x,218],[y-7,b[1]+6],'#4d5665',5);
    const bases=[x,y].map(u=>line([u-10,221],[u+10,221],'#222a34',8)+
      line([u-9,219],[u+9,219],'#a5adbb',2)+circle([u,216],2.5,'#ced7dd')).join('');
    return frame+bases+line(a,b,'#919ba8',15)+line(a,b,'#252c37',12)+
      line([a[0],a[1]-3],[b[0],b[1]-3],'#536171',3)+circle([y,b[1]+5],3,lime);
  }
  function cable(origin,hand,stackX=origin[0]) {
    const y=origin[1];
    const pulley=circle(origin,10,'#8d98a6')+circle(origin,7,'#202934')+circle(origin,3,'#bbc5cd');
    const top=Math.min(50,y);
    const tower=line([stackX,218],[stackX,top],'#4e5b6b',13)+
      line([stackX-4,216],[stackX-4,top],'#8794a1',2)+
      line([stackX,top],origin,'#768190',7)+line([stackX-9,221],[stackX+9,221],'#687382',6);
    const stack=Array.from({length:7},(_,i)=>at([stackX,209-8*i],
      path('M-10 -3 H10 V3 H-10Z','#384454','#83909b',1)+circle([0,0],1.7,i===4?lime:'#11171e')
    )).join('');
    const attachment=at(hand,path('M-8 -8 L0 -17 L8 -8 V1 H-8Z','none','#c9d2d9',2)+
      line([-8,1],[8,1],'#b4bdc7',5),angle(origin,hand));
    return tower+stack+line(origin,hand,'#c4cdd7',2)+pulley+attachment;
  }
  function movementArrow(){
    return movementCues[id][2].split(' M').map((d,i)=>
      `<path d="${i?'M':''}${d}" fill="none" stroke="${lime}" stroke-width="4" stroke-linecap="round" marker-end="url(#${prefix}arrow)"/>`
    ).join('');
  }

  function pose(end) {
    let floor='<ellipse cx="120" cy="224" rx="105" ry="5" fill="#07090b"/>';
    if(['bridge','deadbug','sideplank','reversecrunch','crunch'].includes(id)){
      floor+=path('M7 219 H230 L238 228 H1Z','#475360')+line([4,228],[235,228],'#8e9ca6',2);
    }
    let equipment='',gear='',rear='',front=false;
    let hip=[110,128],shoulder=[110,65],knee=[112,172],foot=[110,213],shoe=0;
    let elbow=[115,100],hand=[118,135];
    switch(id) {
      case 'bench':
      case 'incline': {
        const incline=id==='incline';
        hip=[135,156]; shoulder=incline?[76,126]:[70,156];
        equipment=bench(incline?[26,119]:[26,173],[132,173])+line([132,173],[155,173],'#59606c',12);
        knee=[177,164];foot=[184,213];
        const [x,y]=shoulder;
        elbow=end?[x+3,y-37]:[x+14,y+3];
        hand=end?[x+6,y-74]:[x+14,y-32];
        rear=arm([[x,y-4],[elbow[0]-18,elbow[1]-6],[hand[0]-18,hand[1]-6]])+weight([hand[0]-18,hand[1]-6],true);
        gear=weight(hand,true);
        break;
      }
      case 'pulldown':
        hip=[103,139];shoulder=[99,79];knee=[148,143];foot=[150,213];
        equipment=bench([76,155],[135,155]);
        elbow=end?[89,115]:[111,45];hand=end?[125,82]:[127,27];
        equipment+=cable([130,12],hand,195)+line([145,134],[195,134],'#758292',6)+
          line([130,133],[150,133],'#424c59',14);
        gear=line([hand[0]-12,hand[1]],[hand[0]+12,hand[1]],'#cbd3d8',5)+circle(hand,6,'#ce936d');
        break;
      case 'row':
        hip=[70,166];shoulder=[70,104];knee=[117,151];foot=[162,181];
        elbow=end?[48,135]:[104,114];hand=end?[84,141]:[141,124];
        equipment=bench([50,182],[110,182])+cable([212,144],hand,220)+line([180,164],[169,202],'#747e8a',7);
        break;
      case 'onearm':
        hip=[80,125];shoulder=[139,103];knee=[72,169];foot=[69,213];
        equipment=bench([89,178],[191,178]);
        rear=arm([shoulder,[155,136],[167,171]])+leg([hip,[116,164],[75,164]],90);
        elbow=end?[101,94]:[137,139];hand=end?[110,130]:[133,175];
        gear=weight(hand,true);
        break;
      case 'pushdown':
        elbow=[115,102];hand=end?[123,138]:[150,95];
        equipment=cable([176,16],hand,212);
        gear=line([hand[0]-12,hand[1]],[hand[0]+12,hand[1]],'#b9c1ce',5)+circle(hand,6,'#ce936d');
        break;
      case 'goblet':
        if(end){hip=[86,166];shoulder=[109,108];knee=[135,167]}
        elbow=[shoulder[0]+11,shoulder[1]+34];hand=[shoulder[0]+24,shoulder[1]+6];
        gear=at(hand,weight([0,0]),90);
        break;
      case 'rdl':
        if(end){
          hip=[78,132];shoulder=[133,102];knee=[111,167];elbow=[132,139];hand=[129,175];
        }
        gear=weight(hand,true);
        break;
      case 'reverse':
      case 'split': {
        const stepping=end||id==='split';
        hip=end?[115,165]:[115,128];shoulder=[115,hip[1]-63];
        knee=end?[161,166]:[stepping?141:118,170];foot=[stepping?156:119,213];
        const backKnee=end?[93,206]:[stepping?88:104,171];
        rear=leg([hip,backKnee,[stepping?49:100,stepping?202:213]],stepping?37:0);
        elbow=[106,shoulder[1]+36];hand=[107,elbow[1]+36];
        if(id==='split'){
          equipment=line([182,86],[182,223],'#798897',9)+line([164,222],[202,222],'#56606b',7)+
            line([182,91],[182,129],'#39444f',11);
          rear+=arm([shoulder,[148,shoulder[1]+14],[181,111]]);
        }else gear=weight(hand,true);
        break;
      }
      case 'calf':
        if(end){hip=[110,116];shoulder=[110,53];knee=[112,160];foot=[110,201];shoe=36;elbow=[115,88];hand=[118,123]}
        gear=weight(hand,true);
        break;
      case 'curl':
      case 'hammer':
        elbow=[117,102];hand=end?[137,72]:[126,137];
        gear=weight(hand,id==='hammer');
        break;
      case 'fly':
      case 'rear':
      case 'lateral':
      case 'shoulder': {
        front=true;
        hip=[120,128];shoulder=[120,65];knee=[139,171];foot=[144,213];
        const open=id==='fly'?!end:end;
        elbow=open?[178,68]:[151,100];hand=open?[212,77]:[156,135];
        if(id==='shoulder'){
          hip=[120,146];shoulder=[120,85];
          elbow=end?[149,50]:[179,86];hand=end?[146,15]:[177,51];
          equipment=line([120,145],[120,61],'#808c9b',58)+line([120,145],[120,61],'#27313d',54)+
            bench([82,160],[158,160]);
        }else if((id==='fly'||id==='rear')&&!open){elbow=[157,88];hand=[128,79]}
        const mirror=point=>[240-point[0],point[1]];
        rear=leg([[109,hip[1]],mirror(knee),mirror(foot)]);
        gear=arm([[99,shoulder[1]],mirror(elbow),mirror(hand)]);
        if(id==='fly'||id==='rear'){
          const cross=id==='rear';
          equipment=cable([12,65],cross?hand:mirror(hand))+cable([228,65],cross?mirror(hand):hand);
          if(cross)gear+=line([12,65],hand,'#c9d2d9',1.6)+line([228,65],mirror(hand),'#c9d2d9',1.6);
        }
        else gear+=weight(hand)+weight(mirror(hand));
        break;
      }
      case 'bridge':
        shoulder=[62,199];hip=end?[124,174]:[128,199];knee=[164,165];foot=[178,213];
        elbow=[95,202];hand=hip;gear=weight(hip);
        break;
      case 'deadbug':
      case 'reversecrunch': {
        shoulder=[66,201];hip=[130,end&&id==='reversecrunch'?180:201];
        knee=[130,hip[1]-46];foot=[171,knee[1]];shoe=-90;
        elbow=[67,166];hand=[68,132];
        if(id==='reversecrunch'){
          if(end){knee=[105,142];foot=[146,128]}
          elbow=[99,213];hand=[134,215];
        }else if(end){
          rear=leg([hip,[171,192],[211,187]],-65)+arm([shoulder,[37,182],[9,160]]);
        }
        break;
      }
      case 'crunch':
        hip=[114,163];shoulder=end?[159,171]:[125,102];
        knee=[136,208];foot=[90,211];shoe=90;
        elbow=end?[171,198]:[155,120];hand=end?[180,167]:[143,90];
        equipment=cable([199,18],[hand[0]+5,hand[1]-16],221);
        gear=line([hand[0]+5,hand[1]-16],[hand[0]-3,hand[1]+9],'#b6bdc6',5)+
          circle([hand[0]-3,hand[1]+9],4,'#29313c')+circle(hand,6,'#d59b78');
        break;
      case 'sideplank':
        shoulder=[53,177];hip=[118,end?189:207];knee=[164,202];foot=[210,212];shoe=-82;
        elbow=[51,215];hand=[85,215];
        gear=arm([[53,166],[85,160],hip]);
        break;
    }
    const upper=front?[141,shoulder[1]]:shoulder;
    const lower=front?[131,hip[1]]:hip;
    const farLeg=front||id==='onearm'||id==='reverse'||id==='split'||['sideplank','deadbug','reversecrunch','crunch'].includes(id)
      ?'':at([-12,-2],leg([hip,knee,foot],shoe));
    const drawing=floor+equipment+'<g opacity=".7">'+farLeg+rear+'</g>'+
      leg([lower,knee,foot],shoe)+torso(shoulder,hip,front)+arm([upper,elbow,hand])+gear;
    // Use the full frame for movements close to the floor.
    const top=({bench:47,incline:18,sideplank:102,bridge:89,deadbug:92,reversecrunch:98,onearm:32})[id]||0;
    return `<svg width="240" height="232" viewBox="0 ${top} 240 ${232-top}">${drawing}${end?movementArrow():''}</svg>`;
  }
  const [start,finish]=movementCues[id];
  const ending=id==='sideplank'?'HOLD':'FINISH';
  const label=phase?(phase==='start'?start:finish):start+' to '+finish;
  const defs=`<defs>${gradients}
   <marker id="${prefix}arrow" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" refX="11" refY="7" orient="auto">
    <path d="M0 0 L14 7 L0 14 L3 7Z" fill="${lime}"/>
   </marker>
  </defs>`;
  const pair=()=>`<rect width="510" height="290" rx="16" fill="#15191e"/>
    ${pose(false)}${at([270,0],pose(true))}
    ${path('M255 17 V272','none','#323942',1.5)}
    <g text-anchor="middle" font-weight="750">
     <g font-size="14" letter-spacing="1.4">
      <text x="120" y="249" fill="#b9c2cd">START</text>
      <text x="390" y="249" fill="${lime}">${ending}</text>
     </g>
     <g fill="#f5f6f7" font-size="18">
      <text x="120" y="275">${start}</text>
      <text x="390" y="275">${finish}</text>
     </g>
    </g>`;
  return `<div class="movement-diagram"><svg viewBox="${phase?'0 0 240 232':'0 0 510 290'}" role="img"
    aria-label="${esc(EX[id][0])} · ${label}" xmlns="http://www.w3.org/2000/svg">
    ${defs}${phase?pose(phase==='finish'):pair()}
  </svg></div>`;
}
