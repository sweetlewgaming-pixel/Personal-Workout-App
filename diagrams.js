'use strict';

// Each pose uses a 240 × 240 canvas. Body parts are drawn in local coordinates
// along the line between two joints, so the same contours work at any angle.
function diagram(id) {
  const path = (d, fill, stroke='none', width=1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const line = (a,b,color,width) => path(`M${a} L${b}`, 'none', color, width);
  const circle = ([x,y], r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const at = ([x,y], body, angle=0, scale=1) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;
  const angle = ([x,y],[u,v]) => Math.atan2(x-u,v-y)*180/Math.PI;
  const skin='url(#skin)', cloth='url(#cloth)', metal='url(#metal)', lime='#d5ff56';
  const gradients = [
    ['skin','#956047','#e2ae88','#b67b5a'],
    ['cloth','#303947','#636f80','#35404c'],
    ['metal','#30343b','#939ba4','#434a55']
  ].map(([name,a,b,c])=>`<linearGradient id="${name}"><stop stop-color="${a}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('');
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
    const plate=path('M-4 -10 H4 L9 -5 V5 L4 10 H-4 L-9 5 V-5Z','#20232a','#98a0aa',1.3);
    if(side)return at(point,plate+circle([0,0],5,'#404953')+circle([0,0],2,'#949ca4'));
    return at(point,line([-15,0],[15,0],'#afb6bd',4)+
      [-11,11].map(x=>at([x,0],path('M-5 -10 H5 V10 H-5Z',metal,'#a1a7b1',1))).join(''));
  }
  function bench(a,b) {
    return line(a,[a[0],222],'#4b525c',7)+line(b,[b[0],222],'#4b525c',7)+
      line(a,b,'#78828f',13)+line(a,b,'#2b313b',10);
  }
  function cable(origin,hand) {
    return line([origin[0],221],origin,'#515964',7)+line(origin,hand,'#a5adb6',1.7)+
      circle(origin,8,'#818892')+circle(origin,5,'#30343a')+line([hand[0]-7,hand[1]], [hand[0]+7,hand[1]],'#b0bac4',4);
  }
  function pose(end) {
    const floor='<ellipse cx="120" cy="224" rx="105" ry="5" fill="#07090b"/>';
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
        elbow=end?[89,115]:[111,45];hand=end?[125,82]:[127,14];
        equipment+=cable([150,10],hand);
        break;
      case 'row':
        hip=[70,166];shoulder=[70,104];knee=[117,151];foot=[162,181];
        elbow=end?[48,135]:[104,114];hand=end?[84,141]:[141,124];
        equipment=bench([50,182],[110,182])+cable([216,144],hand)+line([180,164],[169,202],'#747e8a',7);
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
        equipment=cable([196,15],hand);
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
          equipment=line([182,86],[182,223],'#686f77',7);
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
          equipment=bench([82,160],[158,160]);
        }else if((id==='fly'||id==='rear')&&!open){elbow=[157,88];hand=[128,79]}
        const mirror=point=>[240-point[0],point[1]];
        rear=leg([[109,hip[1]],mirror(knee),mirror(foot)]);
        gear=arm([[99,shoulder[1]],mirror(elbow),mirror(hand)]);
        if(id==='fly'||id==='rear')equipment=cable([9,65],mirror(hand))+cable([231,65],hand);
        else gear+=weight(hand)+weight(mirror(hand));
        break;
      }
      case 'bridge':
        shoulder=[62,199];hip=end?[124,174]:[128,199];knee=[164,165];foot=[178,213];
        elbow=[95,202];hand=hip;gear=weight(hip,true);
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
        equipment=cable([209,17],hand);
        break;
      case 'sideplank':
        shoulder=[53,177];hip=[118,end?189:204];knee=[164,202];foot=[210,212];shoe=-82;
        elbow=[51,215];hand=[85,215];
        gear=arm([[53,166],[85,160],hip]);
        break;
    }
    const upper=front?[141,shoulder[1]]:shoulder;
    const lower=front?[131,hip[1]]:hip;
    const farLeg=front||id==='onearm'||id==='reverse'||id==='split'||['sideplank','deadbug','reversecrunch','crunch'].includes(id)
      ?'':at([-12,-2],leg([hip,knee,foot],shoe));
    return floor+equipment+'<g opacity=".7">'+farLeg+rear+'</g>'+
      leg([lower,knee,foot],shoe)+torso(shoulder,hip,front)+arm([upper,elbow,hand])+gear;
  }
  return `<div class="movement-diagram"><svg viewBox="0 0 510 260" role="img"
    aria-label="${esc(EX[id][0])} start and finish positions" xmlns="http://www.w3.org/2000/svg">
    <defs>${gradients}</defs>
    <rect width="510" height="260" rx="16" fill="#15181d"/>
    ${pose(false)}${at([270,0],pose(true))}
    ${path('M241 118 H269 M260 109 L269 118 L260 127','none',lime,4)}
    <g text-anchor="middle" font-size="13" font-weight="800" letter-spacing="1.5">
      <text x="120" y="249" fill="#b9c2cd">START</text>
      <text x="390" y="249" fill="${lime}">${id==='sideplank'?'HOLD':'FINISH'}</text>
    </g>
  </svg></div>`;
}
