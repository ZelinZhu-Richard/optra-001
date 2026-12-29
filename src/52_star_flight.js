/* The Hawk and the Star. The moment the line leaves Tuck's hand
   is the first knot of the flight. Each station is [tick, x, y, z,
   vx, vy, vz], in Quire coordinates and metres per second. Follow the
   coast below the train before flying back up through the orchard. */
const starCoast=[
 [321,121,37,117,19,-7,10],
 [564,160,17,128,18,-8,-4],
 [766,190,6.64,106,11,-1,-21],
 [936,196,12.72,74,1,10,-22],
 [1042,196,19.7,52,0,5,-22],
 [1288,191,35,6,-8,10,-21],
 [1516,155,46,-13,-20,-3,9],
 [1779,133,35,24,1,-9,19],
 [1956,136,21,49,2,-9,13],
 [2071,137,13.95,58.2,0,-5,6],
 [2138,137,11.27,59.97,0,-3,1]
];
const starEnd=starCoast.at(-1)[0];
const starLights=[
 {at:439,lane:0},
 {at:854,lane:-5.44},
 {at:1209,lane:5.6},
 {at:1746,lane:-4.48}
];
const starEarly=68,starLate=11;
function starRoute(q,tick=q.tick,path=starCoast){
 const n=clamp(tick,0,path.at(-1)[0]);
 let a=q.launch,b=path[0];
 for(let i=1;n>b[0];i++){a=b;b=path[i];}
 const span=b[0]-a[0],s=span*STEP,f=(n-a[0])/span,g=1-f;
 const pos=i=>lerp(a[i],b[i],f*f*(3-2*f))+s*f*g*(a[i+3]*g-b[i+3]*f);
 const vel=i=>6*f*g*(b[i]-a[i])/s+g*(1-3*f)*a[i+3]+f*(3*f-2)*b[i+3];
 const vx=vel(1),vy=vel(2),vz=vel(3);
 const yaw=Math.atan2(-vx,-vz),pitch=Math.atan2(vy,Math.hypot(vx,vz));
 return {x:pos(1),y:pos(2),z:pos(3),yaw,pitch};
}
function starPlace(q,tick=q.tick,lane=q.lane){
 const p=starRoute(q,tick);
 const drift=ss(149,339,tick)*ss(1943,1772,tick);
 const tangent=-2.06+angDiff(p.yaw,-2.06)*ss(246,339,tick);
 p.x+=drift*lane*Math.cos(tangent);p.z-=drift*lane*Math.sin(tangent);
 return p;
}
function starNew(p){
 return {launch:[0,p.x,p.y,p.z,p.vx,p.vy,p.vz],tick:0,beat:-144,
    lane:0,dx:0,turn:0,next:0,lit:0,gold:0,marks:[],tape:''};
}
function starWindow(q){
 const g=starLights[q.next];
 if(!g)return 0;
 const late=q.tick-g.at;
 if(late< -starEarly||late>starLate)return 0;
 return late>=-23?2:1;
}
function starReady(q){
 return q.tick-q.beat>=96;
}
function starMove(q,steer,tap){
 q.tick++;
 // A little drift after letting go, so a tap can trim a stroke.
 const dash=clamp(steer,-1,1),turn=dash*(1-ss(1766,1927,q.tick));
 q.turn=damp(q.turn,turn,8,STEP);
 q.dx=damp(q.dx,turn*10.747,Math.abs(dash)>.01?6.24:8.17,STEP);
 q.lane=clamp(q.lane+q.dx*STEP,-5.86,5.86);
 if(q.tick>=112&&tap&&starReady(q))q.beat=q.tick;
 const i=q.next,g=starLights[i];
 if(!g||q.tick<g.at)return;
 const miss=Math.abs(g.lane-q.lane),hit=q.beat>=g.at-starEarly&&miss<=2.71;
 if(hit||q.tick===g.at+starLate){
    const grade=hit?(miss<=1.184&&q.beat>=g.at-23?2:1):0;
    q.marks.push({at:q.tick,lane:q.lane,grade,wide:miss>2.71});
    if(grade)q.lit|=1<<i;
    if(grade===2)q.gold|=1<<i;
    q.next++;
    return grade;
 }
}

/* One character of steering and a single rising edge per island tick.
   Replaying it restores the lane, beat, missed swings and lit lanterns,
   without ever accepting a saved position or an award on trust. */
const starAlphabet='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function starStick(q,slide,cut){
 const n=Math.round(clamp(slide,-1,1)*15)+15+(cut?31:0);
 q.tape+=starAlphabet[n];
 return starMove(q,(n%31-15)/15,n>=31);
}
const starCount=mask=>(mask&1)+(mask>>1&1)+(mask>>2&1)+(mask>>3&1);
function starTicket(q){
 return {launch:q.launch.slice(),tape:q.tape};
}
function starStartSafe(a){
 const [,x,y,z,vx,vy,vz]=a;
 return a.length===7&&a[0]===0&&a.every(Number.isFinite)&&
    Math.hypot(x-84,y+silkHeight-48,z-104)<17.76&&Math.hypot(vx,vy,vz)<40.01;
}
function starRead(v,before=null){
 if(!Array.isArray(v?.launch)||!starStartSafe(v.launch)||typeof v.tape!=='string'||
    !v.tape.length||v.tape.length>=starEnd)return null;
 const q=starNew({});
 q.launch=v.launch.slice();q.tape=v.tape;
 for(let j=0;j<v.tape.length;j++){
    const n=starAlphabet.indexOf(v.tape[j]);
    if(n<0)return null;
    if(before&&j===v.tape.length-1)Object.assign(before,starPlace(q));
    starMove(q,(n%31-15)/15,n>=31);
 }
 return q;
}
function starCopy(record,p,book){
 if(!p.free||p.state!=='air'||p.stam<=0||!(book.silk&1)||!book.duels.kite?.wins)return {};
 const q=starRead(record);
 if(!q||distanceTo(p,starPlace(q))>1e-5)return {};
 return {star:starTicket(q)};
}
function starRestore(s){
 const record=s.flight?.star;
 if(!record||s.flight.silk||!canUseGifts()||!journal.duels.kite||!(journal.silk&1)||onSilkLine()||
    passage||airborneShoal||caravan.call||caravan.rider||trip.noon||trip.firefly||trip.high?.game||
    moraMounted()||trip.chord||trip.cut||P.carry||P.on)return;
 const before={},q=starRead(record,before);if(!q)return;
 const at=starPlace(q);
 if(at.y<Math.max(groundAt(at.x,at.z),waterAt(at.x,at.z))+.26||
    nearSurface(at.x,at.y+.61,at.z,.56))return;
 clearSilk();trip.star=q;
 starBody(q,before,at);
 airAt(P.x,P.y+1.4,P.z,P.air);
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
}
function starBody(q,before,p){
 const vx=(p.x-before.x)/STEP,vy=(p.y-before.y)/STEP,vz=(p.z-before.z)/STEP;
 Object.assign(P,{px:before.x,py:before.y,pz:before.z,x:p.x,y:p.y,z:p.z,vx,vy,vz,
    speed:Math.hypot(vx,vz),yaw:p.yaw,state:'air',airT:q.tick*STEP,cool:.24,
    dive:0,coy:0,push:0,jumped:1,jbuf:0});
}
let onStar=()=>{};
function starCatch(){
 return lineRide.id===2&&lineRide.lit&&!!(journal.silk&1)&&canUseSilk()&&hasGift('kite')&&
    P.state==='air'&&P.stam>0&&!P.tired&&!P.carry&&!P.on&&!P.fade&&P.stun<=0&&!P.burning&&
    !trip.stair&&!trip.north&&!trip.star&&!trip.firefly&&!trip.noon&&!trip.cut&&!trip.chord&&!trip.high?.game&&!moraMounted()&&
    !trip.road?.held&&!trip.road?.queued&&!islandCompany&&!wildEngaged()&&!thought.active;
}
function starBoard(){
 if(!starCatch()||IN.jump||IN.drop||IN.cast)return false;
 const q=starNew(P);
 if(!starStartSafe(q.launch))return false;
 lineHands();clearSilk();
 if(trip.focus==='court0')trip.focus=STAT.done?'none':'lamp';
 trip.thermal=trip.tailwind=0;
 trip.swoop=trip.barrel=null;
 trip.star=q;
 onStar('transfer',q);
 return true;
}
function starEnter(q){
 const book=journal.wick||(journal.wick={});
 const v=book.coast||(book.coast={flights:0,lit:0,gold:0,best:0});
 v.flights=Math.min(999999,v.flights+1);
 v.lit|=q.lit;v.gold|=q.gold;
 v.best=Math.max(v.best,starCount(q.lit));
}
function starCarry(){
 const q=trip.star;
 const leave=IN.jump||IN.drop,cut=IN.grab;
 lineHands();IN.mora=0;
 if(leave){
    trip.star=null;
    setState('glide');P.vy=Math.max(-9,P.vy);P.cool=.12;
    onStar('glide',q);
    return;
 }
 const end=q.tick+1===starEnd;
 const struck=starStick(q,IN.x,cut);
 starBody(q,P,starPlace(q));
 if(q.beat===q.tick)onStar('cut',q);
 if(struck!=null)onStar(struck?'lamp':'miss',q);
 if(end){
    trip.star=null;
    starEnter(q);onStar('land',q);
 }
}
