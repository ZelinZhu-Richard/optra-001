/* The Red Wake. Quillcut parts the line on the warden's stamp.
   The stamp skips out beyond the eastern headland, back to Flyleaf.
   All distances use the island's axes and all times are 120 Hz ticks. */
const redRoute=[
 [91,139.027,17.6,61.955,1.448,16,4.92],
 [204,149,27,74,16,.5,21],
 [359,168,14,105,6,-17,24],
 [501,165,1.146,136,-14,-.81,22],
 [671,137,.952,158,-19,0,13],
 [862,111,.973,183,-23,0,11],
 [1036,77,.887,189,-24,0,7],
 [1226,49,.928,209,-19,.14,11],
 [1375,25,1.07,211,-16,.49,-13],
 [1532,16,9.71,193,-2.36,1.4,-21],
 [1707,14.29,groundAt(14.29,175.645),175.645,-.393,-1,-2]
];
const redEnd=redRoute.at(-1)[0];
const redBeats=[516,879,1247];
const redLate=12,redGold=79,redLast=134,redRound=201;
let onRedStar=()=>{};
function redBoat(p,side){
 return {launch:[0,p.x,p.y,p.z,0,0,0],tick:0,side,lane:0,drift:0,
    marks:redBeats.map((at,i)=>({at,side:i===1?-side:side,cut:0,hit:0,wing:0,free:0})),
    next:0,lit:0,gold:0,tape:''};
}
function redDeflect(left){
 return left>104||left< -redLate?0:left<=49?2:1;
}
function redAnswer(age){
 return age<37||age>redLast?0:age<redGold?1:2;
}
function redSpot(q,n=q.tick,lane=q.lane){
 const b=starRoute(q,n,redRoute),k=ss(272,480,n)*ss(1502,1275,n);
 if(n<136){
    const yaw=Math.atan2(q.launch[1]-137,q.launch[3]-62);
    const point=starRoute(q,136,redRoute);
    b.yaw=yaw+angDiff(point.yaw,yaw)*ss(23,136,n);
 }
 const drift=lane*k;
 b.x+=Math.cos(b.yaw)*drift;b.z-=Math.sin(b.yaw)*drift;
 // The impulse belongs to the returning stroke. A fast wing sends
 // us higher even if the preceding defence was early.
 for(const m of q.marks){
    if(!m.wing||n<m.wing||n>m.wing+119)continue;
    const u=ss(0,119,n-m.wing);
    b.y+=(redAnswer(m.wing-m.hit)===2?3.117:1.569)*Math.sin(u*Math.PI);
 }
 return b;
}
function redStrike(q,i,slash,cast){
 const m=q.marks[i];
 if(!m)return;
 const n=q.tick,left=m.at-n;
 if(left===151)return 'incoming';
 if(left<=-redRound){
    q.next++;return;
 }
 if(!m.cut){
    if(slash&&redDeflect(left)){
       m.cut=n;m.hit=Math.max(n+8,m.at+1);
       return 'cut';
    }
    return left===-redLate-1?'miss':undefined;
 }
 const age=n-m.hit;
 if(!age)return redDeflect(m.at-m.cut)===2?'silver':'check';
 if(!m.wing){
    if(cast&&redAnswer(age)){
       m.wing=n;m.free=n+42;return 'send';
    }
    return age===redLast+1?'flyby':undefined;
 }
 if(n===m.free){
    q.lit|=1<<i;
    const gold=redDeflect(m.at-m.cut)===2&&redAnswer(m.wing-m.hit)===2;
    if(gold)q.gold|=1<<i;
    return gold?'double':'free';
 }
}
function redMove(q,x,slash,cast){
 q.tick++;
 // Rail pressure tends to the stick, even while a riposte is in
 // flight. The five metre stop protects the skiff from the bank.
 q.drift+=((4.967*x-q.lane)*14.23-q.drift*7.022)*STEP;
 const a=q.lane+q.drift*STEP;
 q.lane=clamp(a,-5.111,5.111);
 if(a!==q.lane)q.drift=0;
 return redStrike(q,q.next,slash,cast);
}
function redStroke(q,u){
 return redMove(q,(u%15-7)/7,!!(Math.floor(u/15)&1),u>=30);
}
function redKnown(book,s){
 return wishKnown(book,s)&&book.wick.wish!==undefined&&!!book.duels.seal?.wins;
}
function redDock(p){
 if(distanceTo(p,guardiansHome[1])>=3.24)return false;
 const soles=p.y-groundAt(p.x,p.z);
 return soles>=-.017&&soles<.173;
}
function redReady(){
 if(!canUseGifts()||!redKnown(journal,STAT)||hasGift('kite')&&trip.focus!=='court0')return false;
 return P.state==='ground'&&!P.carry&&!P.on&&!P.tired&&P.stam>0&&!P.burning&&!P.match&&
    !P.fade&&P.stun<=0&&P.tumble<=0&&redDock(P)&&northFree()&&!trip.classRun&&
    ['court0','court1','none','lamp'].includes(trip.focus)&&!activeDelivery()&&!pickupTarget()&&
    !streetTalker()&&!nearWild()&&!quillTarget();
}
function redBoard(){
 if(IN.jump||IN.drop||IN.cast||IN.use||IN.grab||IN.mora||!redReady())return false;
 const q=redBoat(P,northSide());
 lineHands();clearSilk();
 trip.thermal=trip.tailwind=0;trip.swoop=trip.barrel=null;
 trip.redStar=q;onRedStar('rise',q);
 return true;
}
function redScore(q){
 const old=journal.wick.red;
 journal.wick.red={
    lit:(old?.lit||0)|q.lit,gold:(old?.gold||0)|q.gold,
    best:Math.max(old?.best||0,starCount(q.lit))
 };
}
function redStep(q){
 const leave=IN.jump||IN.drop;
 // One sample holds fifteen steering positions and the two buttons.
 const u=Math.round((clamp(IN.x,-1,1)+1)*7)+(IN.slash?15:0)+(IN.cast?30:0);
 lineHands();IN.mora=0;
 if(leave){
    trip.redStar=null;
    setState('glide');P.vy=Math.max(-9,P.vy);P.cool=.12;
    onRedStar('glide',q);return;
 }
 q.tape+=starAlphabet[u];
 const signal=redStroke(q,u);
 starBody(q,P,redSpot(q));
 if(signal)onRedStar(signal,q);
 if(q.tick===redEnd){
    redScore(q);
    trip.redStar=null;
    setState('ground');P.airT=P.cool=P.speed=P.vx=P.vy=P.vz=P.jumped=0;
    P.safeT=0;
    if(['lamp','none','court1'].includes(trip.focus))trip.focus='court0';
 }
}
function redRecord(r){
 if(!r||![r.lit,r.gold,r.best].every(Number.isInteger))return;
 const {lit,gold,best}=r;
 if(lit<0||lit>7||gold<0||gold>7||(gold&~lit)||best<0||best>starCount(lit)||!!lit!==!!best)return;
 return {lit,gold,best};
}
/* Both button edges, including simultaneous ones, travel with the
   steering tape. Never accept a supplied score for an airborne star. */
function redRead(v,book,before){
 if(!Array.isArray(v?.from)||v.from.length!==3||!v.from.every(Number.isFinite)||
    typeof v.tape!=='string'||!v.tape.length||v.tape.length>=redEnd)return;
 const [x,y,z]=v.from;
 if(!redDock({x,y,z}))return;
 const q=redBoat({x,y,z},northSide(book));
 q.tape=v.tape;
 for(let i=0;i<q.tape.length;i++){
    const u=starAlphabet.indexOf(q.tape[i]);
    if(u<0||u>=60)return;
    if(before&&i===q.tape.length-1)Object.assign(before,redSpot(q));
    redStroke(q,u);
 }
 return q;
}
function redCopy(v,p,book,s,before){
 if(!v?.redStar||v.wish||v.sling||v.star||v.stair||v.north||v.silk||v.classRun||
    !p.free||p.state!=='air'||p.stam<=0||!redKnown(book,s))return;
 const q=redRead(v.redStar,book,before);
 if(q&&distanceTo(p,redSpot(q))<1e-6)return q;
}
function redRestore(s){
 if(!canUseGifts()||P.on||P.carry||!northFree())return;
 const before={},q=redCopy(s.flight,s.P,journal,STAT,before);
 if(!q)return;
 const p=redSpot(q);
 if(p.y<groundAt(p.x,p.z)-.03||nearSurface(p.x,p.y+1.07,p.z,.326))return;
 clearSilk();trip.redStar=q;
 starBody(q,before,p);
 airAt(P.x,P.y+1.4,P.z,P.air);
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
}
