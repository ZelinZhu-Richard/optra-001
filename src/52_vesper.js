/* The letter in the grass. Vesper reads real ink. Before you have
   the letter she looks for the page (even while it's swinging).
   Afterwards she looks for the house. No address earns a delivery. */
const hawkField=MAIL.length,hawkSix=(1<<hawkField)-1;
const hawkTarget=i=>i===hawkField?GLYPH:STAT.found.includes(MAIL[i].id)?MAIL[i]:postBoxFor(MAIL[i].id);
const hawkBearing=w=>angDiff(Math.atan2(P.x-w.x,P.z-w.z),P.yaw);
const hawkReach=i=>i===hawkField?23:17;
const hawkOpen=(q,i)=>!(q.lit&1<<i);
const hawkFlight=q=>q.tick-q.beat;
let onHawk=()=>{};
function hawkNext(q,manual=false){
 if(q.lit===hawkSix)return hawkField;
 let next=0,best=Infinity;
 for(let j=1;j<=hawkField;j++){
    const i=(j+q.to)%hawkField;
    if(!hawkOpen(q,i))continue;
    if(manual)return i;
    const w=hawkTarget(i),d=horiz(P,w);
    const cost=d+(q.tick?20*Math.abs(hawkBearing(w)):0);
    if(cost<best){best=cost;next=i;}
 }
 return next;
}
function hawkRefusal(){
 if(!hasGift('kite'))return 'Free Vesper first.';
 if(islandCompany||islandFlight()||trip.noon||trip.wing||trip.barrel||trip.tailwind>0||trip.swoop||
    trip.chord||trip.classRun||trip.road?.queued||trip.road?.held||highRead()||P.tumble||
    isSailing()||onLibrary()||inChoir()||Math.hypot(P.x,P.z)>moraBorder-5||P.y>139||
    P.y<waterAt(P.x,P.z)-.012||quireStopReason())return 'Stand on dry ground on Mount Quire with empty hands.';
 if(P.tired||P.stam<12)return 'Rest until you can glide.';
 if(rayHit(P.x,P.y+1.3,P.z,0,1,0,14)<14||nearSurface(P.x,P.y+1.873,P.z,.814))return 'Step out under open sky.';
 return '';
}
function hawkLaunch(){
 if(hawkRefusal())return false;
 const q={tick:0,turn:0,pressure:0,wall:0,evade:0,cut:0,tilt:0,low:0,beat:-187,spent:true,lit:0,gold:0,marks:[],to:0,last:-1,at:-1,inside:-1};
 const pin=MAIL.findIndex(m=>m.id===trip.focus);
 q.to=pin<0?hawkNext(q):pin;
 solarClear();highClear();
 trip.hawk=q;
 const w=hawkTarget(q.to);
 P.yaw=Math.atan2(P.x-w.x,P.z-w.z);
 P.state='air';P.airT=.24;P.jumped=true;
 P.speed=P.vx=P.vz=P.coy=P.jbuf=P.flare=P.dive=P.bank=0;
 P.vy=3.469;
 hawkHands();
 onHawk('start',q);
 return true;
}
// Q and a midair save release the same letter, under the old glider
// format. Keep the handoff safe even at the bottom of a fast plunge.
function hawkGlider(){
 const scale=Math.min(1,13.451/Math.max(.1,P.speed));
 return {state:'glide',vx:P.vx*scale,vy:clamp(P.vy,1.735,6.488),vz:P.vz*scale,dive:0};
}
function hawkLetGo(q){
 const v=hawkGlider();
 // A voluntary drop above a fresh print puts the address on the
 // compass. Keep an explicit map pin and unrelated objectives intact.
 if(q.last>=0&&q.last<hawkField&&q.tick-q.at<=174&&
    (['lamp','none','court0'].includes(trip.focus)||mailFor(trip.focus))&&
    !completed(MAIL[q.last].id)&&horiz(P,hawkTarget(q.last))<23)trip.focus=MAIL[q.last].id;
 trip.hawk=null;
 setState(v.state);
 Object.assign(P,v);
 P.speed=Math.hypot(P.vx,P.vz);P.jbuf=P.coy=P.bank=P.flare=0;
 P.airT=.347;P.jumped=true;
 onHawk('glide',q);
}
function hawkHands(){
 IN.jump=IN.grab=IN.drop=IN.fan=IN.use=IN.cast=IN.slash=IN.roll=IN.wing=IN.gust=IN.sunTap=IN.sunbow=IN.mora=0;
}
// A hard dive under a lip can leave both spheres pressing upward
// into the ceiling. If even the slide stalls, Vesper dips one wing
// toward the clearer channel. A manual turn always wins.
function hawkChannel(turn){
 const yaw=P.yaw-turn,x=-Math.sin(yaw),z=-Math.cos(yaw);
 let distance=rayHit(P.x,P.y+.604,P.z,x,0,z,17);
 for(let k=1;k<distance;k+=.84){
    const a=P.x+k*x,b=P.z+k*z;
    if(Math.max(groundAt(a,b),waterAt(a,b))>P.y-.42)return k;
 }
 return distance;
}
function hawkBank(q){
 const steer=clamp(IN.x,-1,1);
 if(q.evade){
    if(steer*Math.sign(q.evade)<-.158)q.evade=0;
    else q.evade-=Math.sign(q.evade);
 }
 else if(q.tick>180&&P.speed<2.75&&Math.abs(P.vy)<11.46){
    if(++q.wall===27){
       let best=-Infinity;
       for(const turn of [1.697,-1.697,2.311,-2.311,2.833,-2.833]){
          if(Math.abs(steer)>.158&&turn*steer<0)continue;
          const clearance=hawkChannel(turn)-.417*Math.abs(turn);
          if(clearance>best){best=clearance;q.cut=turn;}
       }
       q.evade=92*Math.sign(q.cut);
       q.wall=0;
    }
 }else q.wall=0;
 return q.evade&&Math.abs(steer)<=.158?Math.sign(q.evade)*ss(0,46,Math.abs(q.evade)):steer;
}
const hawkDamping=7.644,hawkCarry=1/Math.expm1(hawkDamping*STEP);
const hawkGain=p=>lerp(.267,1,ss(23,69,p));
const hawkRate=speed=>2.392-.361*ss(17,31,speed);
function hawkThrust(q){
 const start=ss(38,184,q.tick),flight=hawkFlight(q);
 const edge=ss(moraBorder-31,moraBorder-3,Math.hypot(P.x,P.z));
 const guide=clamp(2*angDiff(Math.atan2(P.x,P.z),P.yaw),-1,1);
 // A tap trims the heading. Keep a wing down to make a tight turn.
 const stick=hawkBank(q);
 q.pressure=Math.abs(stick)<.075?0:clamp((q.pressure*stick>0?q.pressure:0)+stick,-73,73);
 const gain=q.evade?1:hawkGain(Math.abs(q.pressure));
 const turn=lerp(stick*gain,-guide,edge);
 q.turn=damp(q.turn,turn,hawkDamping,STEP);
 P.yaw-=q.turn*STEP*hawkRate(P.speed);
 const h=clamp(IN.y,-1,1),dive=ss(-.1,-1,h),rise=ss(.06,1,h);
 const stroke=ss(1,36,flight)*ss(172,63,flight);
 const wing=q.at<0?0:ss(0,29,q.tick-q.at)*ss(200,77,q.tick-q.at);
 const burst=Math.max(stroke,wing);
 const air=airAt(P.x,P.y+.91,P.z,P.air);
 const altitude=P.y-Math.max(groundAt(P.x,P.z),waterAt(P.x,P.z));
 // Trade height for speed. The upstroke wins back height, especially
 // in real thermals. Left alone, she settles into a low coastal glide.
 const climb=12.71*rise-18.52*dive+7.86*burst-lerp(.32,5.713,ss(12,53,altitude));
 const pace=(15.582-4.68*rise+10.783*dive+6.244*burst+(IN.sprint?4.86:0))*start*(1-.23*edge);
 const gust=.154*start,yaw=P.yaw-q.cut*ss(0,62,Math.abs(q.evade));
 return {vx:-Math.sin(yaw)*pace+gust*clamp(air.x,-19,19),
    vz:-Math.cos(yaw)*pace+gust*clamp(air.z,-19,19),
    vy:lerp(14.966,climb+.643*clamp(air.y,-7,17),start)};
}
function hawkInside(q){
 if(q.lit&1<<hawkField)return -1;
 const field=q.lit===hawkSix;
 let found=-1,best=Infinity;
 for(let i=field?hawkField:0;i<(field?hawkField+1:hawkField);i++){
    if(!hawkOpen(q,i))continue;
    const d=horiz(P,hawkTarget(i));
    if(d>hawkReach(i))continue;
    if(d<best){best=d;found=i;}
 }
 return found;
}
function hawkStamp(q,i){
 q.spent=true;
 q.last=i;q.at=q.tick;
 q.marks.push({i,at:q.tick,x:P.x,y:P.y,z:P.z,yaw:P.yaw});
 q.lit|=1<<i;
 if(horiz(P,hawkTarget(i))<=hawkReach(i)*.5)q.gold|=1<<i;
 if(i<hawkField)q.to=hawkNext(q);
 q.inside=-1;
 onHawk(i===hawkField?'open':q.gold&1<<i?'centre':'mark',q);
}
function hawkStep(q){
 const beat=IN.jump,seek=IN.grab,glide=IN.drop;
 hawkHands();
 if(P.fade||P.state!=='air'||!hasGift('kite')){trip.hawk=null;return;}
 if(glide){hawkLetGo(q);return;}
 q.tick++;
 if(seek&&q.lit>hawkSix&&q.tick-q.at>926){
    q.lit=q.gold=0;q.last=q.at=q.inside=-1;q.marks=[];q.spent=true;
    q.to=hawkNext(q);
    onHawk('seek',q);
 }else if(seek&&q.lit<hawkSix){
    q.to=hawkNext(q,true);
    onHawk('seek',q);
 }
 if(beat&&q.tick>=39&&(hawkFlight(q)>=88||q.inside>=0)){
    q.beat=q.tick;q.spent=false;
    onHawk('beat',q);
 }
 // Both free mounts use the same two-ball solver, including the
 // back of the waterfall, the moving decks and the lip of the coast.
 moraGlide(q,hawkThrust(q));
 const was=q.inside;
 q.inside=hawkInside(q);
 if(q.inside>=0&&!q.spent&&hawkFlight(q)<=44)hawkStamp(q,q.inside);
 else if(q.inside!==was&&q.inside>=0)onHawk('near',q);
}
