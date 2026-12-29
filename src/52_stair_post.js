/* The dragon waits beside the shrine, out of reach of the rematch.
   The climb is optional. A drop always returns to ordinary gliding. */
const stairKnown=book=>!!(book.wick?.north?.lit===63&&book.duels?.wyrm?.wins);
const stairStepOn=p=>horiz(p,stairTail)<=2.516&&Math.abs(p.y-groundAt(p.x,p.z))<.334;
// The wind can leave a loose sheet on the tail. Keep the normal
// pickup there and mark the opposite rim as a second place to board.
function stairRim(paper){
 if(!paper)return stairTail;
 const dx=stairTail.x-paper.x,dz=stairTail.z-paper.z;
 const r=Math.hypot(dx,dz);
 const x=stairTail.x+(r>.061?dx/r:1)*2.154,z=stairTail.z+(r>.061?dz/r:0)*2.154;
 return {x,z,y:groundAt(x,z)};
}
function stairReady(){
 return canUseGifts()&&stairKnown(journal)&&stairStepOn(P)&&
    P.state==='ground'&&!P.on&&!P.carry&&!P.tired&&P.stam>0&&!P.burning&&!P.match&&
    !P.fade&&P.stun<=0&&P.tumble<=0&&northFree()&&nearestGuardian()<0&&
    !activeDelivery()&&!pickupTarget()&&!streetTalker()&&!nearWild();
}
function stairBoard(){
 if(IN.jump||IN.drop||IN.use||IN.cast||!stairReady())return false;
 lineHands();clearSilk();trip.thermal=trip.tailwind=0;
 trip.swoop=trip.barrel=null;
 const q=trip.stair=stairNew(P);
 onStair('rise',q);
 return true;
}
function stairWrite(q){
 const w=journal.wick;
 const a=w.stair??={runs:0,lit:0,gold:0,clean:0,best:0};
 a.runs=Math.min(999999,a.runs+1);
 a.lit|=q.lit;a.gold|=q.gold;
 if(!q.falls)a.clean=Math.min(999999,a.clean+1);
 a.best=Math.max(a.best,northCount(q.lit));
}
let onStair=()=>{};
function stairStep(){
 const q=trip.stair,jump=!!IN.jump,cut=!!(IN.grab||IN.slash),drop=!!IN.drop;
 lineHands();IN.mora=0;
 if(drop){
    trip.stair=null;setState('glide');
    P.cool=.12;P.vy=clamp(P.vy,-7,7);
    onStair('glide',q);return;
 }
 stairAdvance(q,IN.x,IN.y,jump,cut,onStair);
 starBody(q,P,stairSpot(q));
 if(q.s>=stairHead){
    stairWrite(q);trip.stair=null;
    if(['lamp','parcel','court1','court2','none'].includes(trip.focus)&&!STAT.done)trip.focus='lamp';
    P.vx=.316;P.vy=1.07;P.vz=4.43;P.airT=.198;P.cool=.103;
    onStair('crest',q);
 }
}

/* The pilot may turn, stop or stay on a scale indefinitely. Save a
   bounded local pose, then derive the world point again from the spine.
   A damaged pose never supplies an alternative player location. */
function stairRecord(raw){
 const ok=(v,n)=>Number.isInteger(v)&&v>=0&&v<=n;
 if(!raw||!ok(raw.runs,999999)||!raw.runs||!ok(raw.clean,raw.runs)||
    !ok(raw.lit,63)||!ok(raw.gold,63)||(raw.gold&~raw.lit)||
    !ok(raw.best,northCount(raw.lit))||!raw.best&&raw.lit)return;
 const {runs,lit,gold,clean,best}=raw;
 return {runs,lit,gold,clean,best};
}
function stairRead(raw){
 const from=raw?.from;
 if(!Array.isArray(from)||from.length!==3||!from.every(Number.isFinite))return null;
 const [x,y,z]=from;
 if(!stairStepOn({x,y,z})||nearSurface(x,y+1.07,z,.329))return null;
 const q=stairNew({x,y,z});
 for(const [key,bound] of Object.entries({tick:2**36,lift:stairSpring-1,buffer:24,power:142,press:18,cut:64,
    flash:113,slip:stairRescue-1,next:6,lit:63,gold:63,tries:2,falls:999999,landing:42})){
    const n=raw[key];
    if(!Number.isInteger(n)||n<0||n>bound)return null;
    q[key]=n;
 }
 const prev=stairBells[q.next-1],b=stairBells[q.next];
 const min=prev?prev.at+prev.half:0;
 for(const [key,lo,hi] of [
    ['s',min,b?b.at+17:stairHead],['x',-stairWall,stairWall],['speed',-4.06,13.406],
    ['dx',-6.579,6.579],['back',0,stairHead],['run',0,q.tick*STEP*13.406]
 ]){
    const n=raw[key];
    if(!Number.isFinite(n)||n<lo||n>hi)return null;
    q[key]=n;
 }
 // A short jump can catch the next light and still land on the
 // approach. A retreat keeps it until an actual fall.
 const g=stairCrack(q),bits=(1<<Math.min(6,q.next+1))-1;
 if(!q.tick||q.s>=stairHead||q.run<q.s-1e-6||q.tries>q.falls||
    !b&&q.tries||q.lit&~bits||q.gold&~q.lit||!q.lift&&q.press)return null;
 if(q.tick<=stairMount&&Object.keys(q).some(k=>k!=='tick'&&k!=='from'&&q[k]))return null;
 if(q.slip){
    if(!g||!q.tries||q.back!==q.s||q.back<g.near||q.back>=g.far||q.lift||q.speed||q.dx)return null;
 }else if(q.back||g&&!q.lift&&q.s>=(g.bridge?g.far:g.near+.891))return null;
 return q;
}
function stairCopy(v,p,book){
 if(!stairKnown(book)||!p.free||p.state!=='air'||p.stam<=0)return {};
 const q=stairRead(v);
 return q&&distanceTo(p,stairSpot(q))<1e-6?{stair:q}:{};
}
function stairRestore(s){
 const f=s.flight;
 if(!f?.stair||f.north||f.star||f.sling||f.silk||!canUseGifts()||!northFree()||P.on||P.carry)return;
 const q=stairCopy(f.stair,s.P,journal).stair;
 if(!q)return;
 const p=stairSpot(q);
 if(p.y<groundAt(p.x,p.z)-.03||nearSurface(p.x,p.y+1.07,p.z,.326))return;
 clearSilk();trip.stair=q;
 const {vx,vy,vz}=s.P;
 starBody(q,p,p);
 Object.assign(P,{vx,vy,vz,speed:Math.hypot(vx,vz)});
 airAt(P.x,P.y+1.4,P.z,P.air);
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
}
