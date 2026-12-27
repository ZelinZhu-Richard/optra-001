/* First Class. A voluntary slalom above Flyleaf, after the two Space
   presses. It is flown in the ordinary adventure. A forecast launches
   five seals into the current, then the targets stay put. The sixth postcard
   has its own private copy of the course. All races leave it out. */
const classCount=5,classRadii=[5.75,5.23,4.47,3.94,3.86],classTimes=[39,80,124,171,218];
const classFrame=(beat,i)=>Math.round(classTimes[i]*beat/30);
let classTrain=null;
let onFirstClass=()=>{};
function readClassBook(b){
 const n=k=>Number.isSafeInteger(k)?clamp(k,0,999999):0;
 const best=Math.min(classCount,n(b?.best));
 const perfect=best===classCount?n(b?.perfect):0;
 const ticks=n(b?.ticks);
 const card={best,perfect,ticks:perfect&&ticks>=120&&ticks<=2400?ticks:0};
 if(best>=2&&n(b?.changes)&&n(b?.car)>0&&b.car<=9){
    card.changes=n(b.changes);card.car=b.car;
 }
 return card;
}
function liftAtFlyleaf(p,air,thermal){
 const warmth=ss(0,2.7,thermal)*(1-ss(40,57,p.y-GRATE.y));
 air.hot=Math.max(air.hot,13*warmth);air.y=Math.max(air.hot+air.lift,air.y);
 const gust=1-.74*warmth;
 air.x*=gust;air.z*=gust;
}
function classBearing(hand,t,axis=0,beat=30){
 t*=30/beat;
 const bend=ss(1.36,2.20,t)-ss(3.888,4.73,t);
 const back=ss(4.462,5.038,t)-ss(6.377,6.948,t);
 return Math.sin(axis*ss(.054,1.06,t)+hand*(bend*.704-back*.811)*Math.min(1.57,27/beat)*(1-.367*Math.abs(axis)));
}
function classCurrent(p,air,t,dt){
 if(p.y<31)return true;
 if(!classTrain)classTrain={now:lineBed(),last:lineBed(),prev:{},probe:{},here:{}};
 const r=classTrain,where=lineDistance(t);
 if(!lineNear(where,p.x,p.y,p.z,21,r.probe))return true;
 const swap=r.last;r.last=r.now;r.now=swap;
 if(Math.abs(r.last.s+dt*lanternSpeed-where)>.0001||!Number.isFinite(r.last.s))
    lineDeck(r.last,where-dt*lanternSpeed);
 lineDeck(r.now,where);
 const f=lineCurrent(r,p,air,dt);
 return !f||p.y>f.y+.512;
}
function classForecast(player,thermal,hand,axis=0,beat=30){
 const p={x:player.x,y:player.y,z:player.z,vx:player.vx,vy:player.vy,vz:player.vz,
    state:'glide',wet:player.wet,yaw:player.yaw,dive:player.dive,feathered:false};
 const dt=1/30,pass=classTimes.map((_,i)=>classFrame(beat,i)),gates=[],wind={},sky={};
 let length=0,worst=100;
 for(let j=1;j<=pass[classCount-1];j++){
    const t=j*dt;
    const when=clock+t;
    readWeather(when,sky);
    airAt(p.x,p.y+1.4,p.z,wind,sky);
    if(!classCurrent(p,wind,when,dt))return null;
    if(thermal>0){
       liftAtFlyleaf(p,wind,thermal);
       thermal=Math.max(0,thermal-dt);
    }
    const x=classBearing(hand,t-dt*.625,axis,beat);
    glideVelocity(p,wind,dt,x,-Math.sqrt(1-x*x),1,0,false,0);
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
    if(!pageMargin(p,dt))return null;
    if(j%5===1){
       const spare=p.y-Math.max(groundAt(p.x,p.z),waterAt(p.x,p.z));
       worst=Math.min(worst,spare);
       if(spare<3.35||p.z>216||p.z<53||Math.abs(p.x)>118)return null;
    }
    if(j!==pass[gates.length])continue;
    const r=classRadii[gates.length];
    if(p.y-quireFloor(p.x,p.z,p.y+1)<r+.77)return null;
    const prev=gates[gates.length-1]||player;
    const d=Math.hypot(p.x-prev.x,p.z-prev.z,p.y-prev.y);
    if(d<4.78)return null;
    for(const q of gates)if(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)<4.68)return null;
    length+=d;
    const vx=p.x-prev.x,vz=p.z-prev.z,vy=clamp(p.y-prev.y,-d*.436,d*.54);
    const scale=1/Math.max(.001,Math.hypot(vx,vy,vz));
    gates.push({x:p.x,y:p.y,z:p.z,nx:vx*scale,ny:vy*scale,nz:vz*scale,r,due:j*4});
 }
 return {hand,axis,beat,gates,length,worst};
}
function classCourse(p,thermal){
 // Try the crosswind first, then its mirror. Each forecast uses the
 // same air field, physical wing, pilot speed and wetness as Tuck.
 const sign=SKY.dx>.04?-1:1,wind=SKY.dz*SKY.u;
 const head=ss(1.35,6.98,wind);
 const axis=-sign*head*.762;
 const speed=Math.hypot(SKY.dx*SKY.u+8.6*Math.sin(axis),wind-8.6*Math.cos(axis));
 const beat=clamp(Math.round(254/Math.max(2.7,speed)),15,45);
 let best=-1,line=null;
 const consider=(hand,direction,interval)=>{
    const lane=classForecast(p,thermal,hand,direction,interval);
    if(!lane)return;
    const score=17-.22*Math.abs(lane.length-61)+Math.min(12,lane.worst)-.031*Math.abs(lane.gates[4].x);
    if(score>best){line=lane;best=score;}
 };
 for(const hand of [sign,-sign])consider(hand,axis,beat);
 if(!line){
    const change=wind<1?-sign*.417:-sign*.872;
    const interval=clamp(Math.round(beat*(wind<1?.811:.884)),15,51);
    for(const hand of [sign,-sign])consider(hand,change,interval);
 }
 if(!line){
    const wait=clamp(beat+4,20,45);
    consider(-sign,0,wait);consider(sign,0,wait);
 }
 if(!line){
    // A broadside train under a headwind can take the whole first
    // bend. Check a wider approach into the oncoming wind.
    consider(sign,.55*sign,29);
    consider(sign,.73*sign,37);
    consider(-sign,-.55*sign,38);
 }
 if(!line){
    consider(sign,sign*.847,29);
    consider(sign,sign*.277,34);
    consider(-sign,-.55*sign,34);
 }
 return line;
}
function classDistance(p,g){
 return (p.x-g.x)*g.nx+(p.y-g.y)*g.ny+(p.z-g.z)*g.nz;
}
function classCross(a,b,g){
 const d=classDistance(a,g),e=classDistance(b,g);
 if(!(d<=0&&e>=0&&e-d>.000001))return Infinity;
 const t=clamp(-d/(e-d),0,1);
 return Math.hypot(lerp(a.x,b.x,t)-g.x,lerp(a.y,b.y,t)-g.y,lerp(a.z,b.z,t)-g.z);
}
function classFlight(p,line){
 return {gates:line.gates,hand:line.hand,axis:line.axis,beat:line.beat,next:0,hit:0,bits:0,tick:0,end:0,
    since:0,flash:0,off:0,prev:{x:p.x,y:p.y,z:p.z}};
}
function classScore(q,p,dt){
 q.tick++;q.since+=dt;q.flash=Math.max(0,q.flash-dt);
 const g=q.gates[q.next];if(!g)return 'finished';
 const cross=classCross(q.prev,p,g);
 Object.assign(q.prev,{x:p.x,y:p.y,z:p.z});
 const direct=classDistance(p,g);
 const d=Math.hypot(p.x-g.x,p.y-g.y,p.z-g.z);
 if(d>48||d>22&&direct>2)q.off++;else q.off=Math.max(0,q.off-2);
 if(q.tick>2304||q.off>114)return 'left';
 // Count the centre of the folded canopy brushing the edge as well
 // as a clean plane crossing. A train wake can reverse our velocity
 // while the fold itself is already inside the seal.
 const touch=Math.abs(direct)<.79&&d*d-direct*direct<=(g.r+.533)**2;
 if(cross<=g.r+.533||touch){
    q.bits|=1<<q.next;q.hit++;
    q.next++;q.since=0;q.flash=.59;
    return 'caught';
 }
 if(direct>3.34||q.tick>g.due+475){
    q.next++;q.since=0;
    return 'missed';
 }
 return null;
}
/* A suggested heading, in world space. Solve horizontal drag over the
   time to the next seal with the wing's present speed and instantaneous
   wind. Blend back to the forecast tangent near the centre of the gate,
   where small position errors produce abrupt corrections. Never steer. */
function classGuide(q,p,air){
 const g=q.gates[q.next],x=classBearing(q.hand,q.tick/120+.168,q.axis,q.beat);
 const a=Math.asin(x);
 if(!g)return a;
 const dx=g.x-p.x,dz=g.z-p.z;
 const left=(g.due-q.tick)/120;
 const t=clamp(Math.max(left,Math.hypot(dx,dz)/14),.38,2.38);
 const m=(1-Math.exp(-1.9*t))/1.9,span=t-m;
 const rx=dx-p.vx*m-air.x*.96*span,rz=dz-p.vz*m-air.z*.96*span;
 const correction=angDiff(Math.atan2(rx,-rz),a);
 const trust=ss(.69,2.518,Math.hypot(rx,rz))*(.476+.41*ss(.29,-.746,left));
 return a+clamp(correction,-2.69,2.69)*trust;
}
function classIsland(){
 return isAdventure()||trip.kind==='postcard'&&trip.firstPost;
}
function classAvailable(){
 return classIsland()&&trip.trial<0&&P.state==='glide'&&!P.on&&!P.fade&&!P.carry&&
    !trip.cut&&!airborneShoal&&!passage&&!isHeronZone()&&!caravan.rider&&!caravan.call&&!onSilkLine();
}
function firstClassStep(dt){
 let q=trip.classRun;
 if(!classAvailable()){
    // The moment of contact is measured by the train, after crossing
    // the moving surface. An ordinary call to the platform never counts.
    if(q?.hit>=2&&classIsland()&&trip.trial<0&&P.state==='ground'&&
       caravan.rider&&caravan.aboard===0&&!caravan.call&&!caravan.duty&&!P.fade){
       const book=journal.firstClass;
       book.changes=Math.min(999999,(book.changes||0)+1);
       book.car=caravan.rider.car+1;
       caravan.through=true;
       onFirstClass('change',q);
    }
    trip.classRun=null;return;
 }
 if(!q){
    if(currents[0].heat>0&&horiz(P,GRATE)<7.8&&P.y<GRATE.y+33)
       trip.classRun={armed:0,check:0};
    return;
 }
 if(!q.gates){
    if(++q.armed>1800){trip.classRun=null;return;}
    if(P.y<30||P.vy>5.18||P.vz> -2&&!(SKY.dz*SKY.u>4.27&&IN.y>.44)||P.z>204||P.z<119||Math.abs(P.x)>28||P.dive>.26||P.burning>0)return;
    if(q.check>q.armed)return;
    q.check=q.armed+53;
    const line=classCourse(P,trip.thermal);
    if(!line)return;
    trip.classRun=classFlight(P,line);
    onFirstClass('begin',trip.classRun);
    return;
 }
 if(q.end){
    q.end+=dt;if(q.end>3.54)trip.classRun=null;
    return;
 }
 const book=journal.firstClass;
 const direction=classGuide(q,P,P.air);
 q.guide=q.guide==null?direction:q.guide+angDiff(direction,q.guide)*(1-Math.exp(-dt*12.06));
 const result=classScore(q,P,dt);
 if(result==='left'){trip.classRun=null;return;}
 if(!result)return;
 if(result==='caught'){
    P.stam=Math.min(P.max,P.stam+PLEAT);
    book.best=Math.max(book.best,q.hit);
    if(q.hit===classCount){
       book.perfect=Math.min(999999,book.perfect+1);
       book.ticks=!book.ticks?q.tick:Math.min(q.tick,book.ticks);
    }
 }
 if(q.next===classCount)q.end=dt;
 onFirstClass(result,q);
}
function readFirstClass(q,p,book){
 if(!q||p?.state!=='glide'||!book)return null;
 if(!q.gates){
    const a=q.armed;
    if(!Number.isInteger(a)||a<0||a>1800||Math.abs(p.x)>47||p.z<108||p.z>205)return null;
    return {armed:a,check:clamp(Number.isInteger(q.check)?q.check:0,0,a+53)};
 }
 const {next,hit,tick,bits,hand,gates,axis,beat}=q;
 if(!Number.isFinite(axis)||Math.abs(axis)>1||!Number.isInteger(beat)||beat<15||beat>51)return null;
 if(!Array.isArray(gates)||gates.length!==classCount||typeof hand!=='number'||Math.abs(hand)!==1||
    ![next,hit,tick,bits].every(Number.isInteger)||next<0||next>=classCount||
    tick<0||tick>2304||hit<0||hit>Math.min(book.best,next)||bits<0||bits>=1<<next||
    hit!==bits.toString(2).split('1').length-1)return null;
 const copy=[];
 for(let k=0;k<classCount;k++){
    const g=gates[k];if(!g)return null;
    const {x,y,z,nx,ny,nz,r,due}=g;
    if(![x,y,z,nx,ny,nz,r].every(Number.isFinite)||Math.abs(x)>130||z<46||z>222||y<3||y>121||
       Math.abs(Math.hypot(nx,ny,nz)-1)>.0001||due!==classFrame(beat,k)*4||
       Math.abs(r-classRadii[k])>.0001)return null;
    copy.push({x,y,z,nx,ny,nz,r,due});
 }
 if(distanceTo(p,copy[next])>70)return null;
 return {...classFlight(p,{hand,axis,beat,gates:copy}),next,hit,tick,bits};
}
