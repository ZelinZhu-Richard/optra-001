/* A Light for Carmine. The maker's lamp rides the updraft. The
   crossbar swings on a bridle in the transverse plane of the path.
   Length is measured from the knot down to boots. */
const wishRoad=[
 [143,109,34,88,-.8,15,-3],
 [263,115,46,85,12,7,-1],
 [440,137,48,86,16,-6,0],
 [662,159,33,76,9,-6,-10],
 [854,165,24,57,-4,-3,-11],
 [1012,154,19,51,-10,-4,3],
 [1155,142.8,13,58,-6,-3,5],
 [1269,138.848,groundAt(138.848,60.72),60.72,-1,-1,.69]
];
const wishEnd=wishRoad.at(-1)[0],wishSpan=4.31;
const wishTimes=[420,696,977];
let onWish=()=>{};
function wishNew(p,side){
 return {launch:[0,p.x,p.y,p.z,-1,6,-.2],tick:0,angle:0,omega:0,side,next:0,lit:0,marks:[],tape:''};
}
function wishLean(n){
 return ss(155,356,n)*ss(1172,1039,n);
}
function wishSpot(q,n=q.tick,a=q.angle){
 const p=starRoute(q,n,wishRoad),s=wishLean(n);
 const u=a*s;
 const shift=Math.sin(u)*wishSpan;
 p.x+=Math.cos(p.yaw)*shift;p.z-=Math.sin(p.yaw)*shift;
 p.y+=(1-Math.cos(u))*wishSpan;
 return p;
}

function wishSide(q,i=q.next){
 return q.side*(i===1?-1:1);
}
function wishLamp(q,i=q.next){
 return wishSpot(q,wishTimes[i],wishSide(q,i)*.946);
}
// The wick is a point fixed over the island. A brush from the side
// lights it too. Do not score just for holding a particular input.
function wishClose(q,p){
 const i=q.next,t=wishTimes[i];
 if(t===undefined||q.tick<t-27)return;
 const gap=distanceTo(wishLamp(q,i),p);
 if(gap>1.452&&q.tick<t+27)return;
 const lit=gap<=1.452;
 if(lit)q.lit|=1<<i;
 q.marks.push(q.tick);q.next++;
 return lit?'light':'miss';
}
function wishMove(q,stick){
 const n=++q.tick;
 const pull=wishLean(n)*stick;
 q.omega+=(19.2*(.861*pull-Math.sin(q.angle))-5.877*q.omega)*STEP;
 const a=q.angle+q.omega*STEP;
 q.angle=clamp(a,-1.139,1.139);
 if(a!==q.angle)q.omega=0;
 const p=wishSpot(q);
 return {p,signal:wishClose(q,p)};
}
function wishDoor(p){
 return (horiz(p,mailFor('parcel'))<4.1||horiz(p,lanternLaunch)<3.68)&&
    Math.abs(p.y-groundAt(p.x,p.z))<.173;
}
function wishKnown(book,s){
 return s.delivered.includes('parcel')&&!!book.wick?.fall;
}
function wishReady(){
 return canUseGifts()&&!hasGift('seal')&&wishKnown(journal,STAT)&&mailFor('parcel').openness>=1&&
    P.state==='ground'&&!P.carry&&!P.on&&!P.tired&&P.stam>0&&!P.burning&&!P.match&&
    !P.fade&&P.stun<=0&&P.tumble<=0&&wishDoor(P)&&northFree()&&!trip.classRun&&
    ['lamp','none','parcel','court1'].includes(trip.focus)&&
    !activeDelivery()&&!pickupTarget()&&!streetTalker()&&!nearWild();
}
function wishBoard(){
 if(IN.jump||IN.drop||IN.cast||IN.use||!wishReady())return false;
 const q=wishNew(P,northSide());
 lineHands();clearSilk();
 trip.thermal=trip.tailwind=0;trip.swoop=trip.barrel=null;
 trip.wish=q;onWish('rise',q);
 return true;
}
function wishStep(){
 const q=trip.wish,leave=IN.jump||IN.drop;
 lineHands();IN.mora=0;
 if(leave){
    trip.wish=null;
    setState('glide');P.vy=Math.max(-9,P.vy);P.cool=.12;
    onWish('glide',q);return;
 }
 const u=15+Math.round(15*clamp(IN.x,-1,1));
 q.tape+=starAlphabet[u];
 const {p,signal}=wishMove(q,(u-15)/15);
 starBody(q,P,p);
 if(signal)onWish(signal,q);
 if(q.tick===wishEnd){
    const w=journal.wick;
    w.wish=(w.wish||0)|q.lit;
    trip.wish=null;
    setState('ground');P.airT=P.cool=P.speed=P.vx=P.vy=P.vz=P.jumped=0;
    P.safeT=0;
    if(['lamp','none','parcel'].includes(trip.focus))trip.focus='court1';
 }
}

// Use the same three-coordinate departure and stick tape as the
// north flight. Reconstruct the actual path before trusting the save.
function wishRead(v,book,before){
 if(!Array.isArray(v?.from)||v.from.length!==3||!v.from.every(Number.isFinite)||
    typeof v.tape!=='string'||!v.tape.length||v.tape.length>=wishEnd)return;
 const [x,y,z]=v.from;
 if(!wishDoor({x,y,z}))return;
 const q=wishNew({x,y,z},northSide(book));
 q.tape=v.tape;
 for(let j=0;j<v.tape.length;j++){
    const u=starAlphabet.indexOf(v.tape[j]);
    if(u<0||u>30)return;
    if(before&&j===v.tape.length-1)Object.assign(before,wishSpot(q));
    wishMove(q,(u-15)/15);
 }
 return q;
}
function wishCopy(v,p,book,s,before){
 if(!v?.wish||v.sling||v.star||v.stair||v.north||v.silk||v.classRun||
    !p.free||p.state!=='air'||p.stam<=0||!wishKnown(book,s))return;
 const q=wishRead(v.wish,book,before);
 if(q&&distanceTo(p,wishSpot(q))<1e-6)return q;
}
function wishRestore(s){
 if(!canUseGifts()||P.on||P.carry||!northFree())return;
 const before={},q=wishCopy(s.flight,s.P,journal,STAT,before);
 if(!q)return;
 const p=wishSpot(q);
 if(p.y<groundAt(p.x,p.z)-.03||nearSurface(p.x,p.y+1.07,p.z,.326))return;
 clearSilk();trip.wish=q;
 starBody(q,before,p);
 airAt(P.x,P.y+1.4,P.z,P.air);
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
}
