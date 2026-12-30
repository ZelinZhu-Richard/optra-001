/* The Other Wing. A flight into the original Pale Finch visit. The
   journey's clock and courier rest at a real beach berth. As on the
   chart, a save here opens on the pier. No stroke can turn a crease,
   sign a letter or make progress in either of the two heron quests. */
const otherSpan=2280,otherFirst=365,otherCycle=286,otherLate=79,otherEarly=76;
let onOtherWing=()=>{};
const otherBeat=i=>otherFirst+i*otherCycle;
const otherGrade=n=>n< -otherEarly||n>otherLate?0:n>=-27&&n<=36?2:1;
function otherPort(){
 // Travel starts over Flyleaf. Never take a previous mount, a train
 // roof or a caller-supplied last safe point to the southern strait.
 const x=0,z=187,y=groundAt(x,z);
 const {max,stam,matches,wet}=P;
 return {x,y,z,yaw:0,max,stam,matches,wet,vx:0,vy:0,vz:0,dive:0,state:'ground',safe:[[x,y,z]]};
}
function otherCan(w){
 const q=trip.classRun;
 return !!(w&&w.q===q&&q?.gates&&q.end>=.626&&q.end<=3.54&&w.paired>=3&&w.book===journal&&
    w.side===journal.wick?.fall?.side&&canUseGifts()&&classAvailable()&&northFree()&&
    !trip.barrel&&!trip.road?.ride&&!canBeat()&&!activeDelivery()&&!lineRide.mask&&
    !P.burning&&!P.match&&!P.tired&&!P.stun&&P.tumble<=0&&P.stam>5&&P.dive<.22&&
    !paperBird.borrowed&&!paperBird.flight&&!skiff.catching&&
    trip.focus!=='road'&&trip.focus!=='mark'&&P.y>14&&P.z>38&&P.z<218&&Math.abs(P.x)<128);
}
function otherKnots(p){
 const a=onFinch(-29,29,-7),b=onFinch(-2,finch.h+.0004);
 const rim=Math.max(104,p.y+26);
 return [
   [0,p.x,p.y,p.z,p.vx,p.vy,p.vz],
   [1.71,p.x-15,Math.max(81,p.y+32),p.z-4,-21,22,9],
   [4.35,-62+p.x*.71,rim,41+p.z*.96,-24,-3,22],
   [7.56,-123+p.x*.37,71,177+p.z*.313,-15,-19,27],
   [10.26,-162,17.4,281,-9,-11,24],
   [12.29,-182,7.6,332,-10.4,4,23],
   [14.19,-203,19.6,368,-8,9,16],
   [16,a.x,a.y,a.z,6,-2,10],
   [19,b.x,b.y,b.z,3.7*finchF,-.83,3.7*finchR]
 ];
}
function otherLine(knots,t){
 const r=knots;
 let i=1;
 while(i+1<r.length&&t>r[i][0])i++;
 const a=r[i-1],b=r[i],span=b[0]-a[0],u=sat((t-a[0])/span),v=1-u;
 const v2=v*v,u2=u*u;
 const at=j=>lerp(a[j],b[j],u2*(3-2*u))+span*u*v*(v*a[j+3]-u*b[j+3]);
 const rate=j=>(b[j]-a[j])*6*u*v/span+v*(v-2*u)*a[j+3]+u*(u-2*v)*b[j+3];
 return {x:at(1),y:at(2),z:at(3),vx:rate(1),vy:rate(2),vz:rate(3)};
}
function otherNew(w,p){
 return {tick:0,next:0,marks:[],knots:otherKnots(p),yaw:p.yaw,side:w.side,home:w.side,
   bank:0,lane:0,stroke:-360,grade:0,lift:0,beats:[],paint:[0,0],gold:0,lit:0,inks:0,flash:0};
}
function otherBody(q){
 const t=q.tick*STEP,a=otherLine(q.knots,t),u=ss(0,1.53,t),k=ss(18.73,15,t)*u;
 // The first half-turn may start in a headwind with no horizontal
 // speed, or even with a backwards ground track. Look at the bay.
 const ahead=otherLine(q.knots,Math.min(19,t+.682));
 const face=Math.atan2(-ahead.vx,-ahead.vz);
 const heading=Math.atan2(21,-9);
 const angle=q.yaw+u*(angDiff(heading,q.yaw)+angDiff(face,heading));
 const slide=q.lane*k;
 const side=Math.cos(face),forward=Math.sin(face);
 const x=a.x+slide*side,z=a.z-slide*forward;
 const y=a.y+k*(q.lift+1.59*Math.abs(q.bank));
 return {x,y,z,yaw:angle,bank:-.51*q.bank*k-.373*ss(2.63,.23,t)*u};
}
function otherWind(q,stick,beat){
 const n=++q.tick,now=otherBeat(q.next);
 q.flash=Math.max(0,q.flash-1);
 const swing=q.next<6&&beat&&n<=now+otherLate&&n-q.stroke>=86;
 q.bank=damp(q.bank,stick,5.53,STEP);
 q.lane=damp(q.lane,q.bank*7.83,2.136,STEP);
 if(Math.abs(q.bank)>.271)q.side=Math.sign(q.bank);
 if(q.next<6&&n===now-27)onOtherWing('silver',q);
 if(swing){
    q.stroke=n;
    q.grade=otherGrade(n-now);
    q.beats.push({n,peak:q.grade===2?6.415:q.grade?3.516:1.72});
    if(q.grade){
       const key=1<<q.next;
       q.lit|=key;if(q.grade===2)q.gold|=key;
       q.inks|=q.side<0?1:2;q.paint[+(q.side>0)]++;
       q.marks.push({time:n,grade:q.grade,side:q.side});
       q.next++;
    }
    q.flash=q.grade?89:65;
    onOtherWing('beat',q);
 }else if(q.next<6&&n>now+otherLate){
    q.marks.push({time:n,grade:0,side:q.side});q.next++;
    onOtherWing('missed',q);
 }
 // Two consecutive early presses can overlap a downstroke. Let
 // the first lift die away, so rearing never snaps the camera.
 q.lift=0;
 while(q.beats.length&&n-q.beats[0].n>263)q.beats.shift();
 for(const stroke of q.beats){
    const age=(n-stroke.n)*STEP;
    q.lift+=stroke.peak*ss(.038,.857,age)*ss(2.19,.774,age);
 }
 return n===otherSpan;
}
function otherJoin(w){
 if(!otherCan(w))return false;
 const q=otherNew(w,P);
 unsent.returnTo=otherPort();paperBird.borrowed=true;
 unsent.recall='shore';unsent.aboard=true;unsent.crossing=q;
 trip.classRun=null;trip.tailwind=trip.thermal=trip.beat=trip.reflection=trip.roost=0;
 trip.beaten=false;trip.swoop=trip.sun=null;
 lineHands();IN.mora=0;
 onOtherWing('start',q);
 return true;
}
function otherLand(q){
 unsent.crossing=null;
 standAtFinch('shore');
 if(unsent.mask===7&&!unsent.solved)unsent.hoist=1.3;
 if(q.boat)onFerry('land',q);
 else onOtherWing('land',q);
}
function otherStep(q){
 if(q.boat)return ferryTick(q);
 const beat=IN.jump,land=IN.drop,stick=IN.x;
 lineHands();IN.mora=0;
 if(land||otherWind(q,stick,beat)){otherLand(q);return;}
 const p=otherBody(q);
 P.px=P.x;P.py=P.y;P.pz=P.z;
 P.vx=(p.x-P.x)/STEP;P.vy=(p.y-P.y)/STEP;P.vz=(p.z-P.z)/STEP;
 Object.assign(P,p,{speed:Math.hypot(P.vx,P.vz),dive:0,flare:0});
 airAt(P.x,P.y+1.4,P.z,P.air);
}
