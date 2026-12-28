/* A released arrow is part of the world. Save the live curve, including
   a shot already entrusted to the string. A held key or a preview is
   never replayed when a player opens the page again. */
const solarWithin=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
const solarInt=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
function solarBoltCopy(b){
 if(!b||!solarInt(b.id,1,1e9)||!solarInt(b.target,-1,10)||
    !validSpot([b.x,b.y,b.z])||!solarWithin(b.age,0,solarLast)||
    !solarWithin(b.span,0,3.5)||!solarWithin(b.tip,0,Math.min(b.age,b.span))||
    b.tip!==Math.min(b.age,b.span))return null;
 const a={id:b.id,target:b.target,x:b.x,y:b.y,z:b.z,age:b.age,span:b.span,tip:b.tip};
 for(const k of ['vx','vy','vz','ax','ay','az']){
    if(!solarWithin(b[k],-100,100))return null;
    a[k]=b[k];
 }
 if(!solarWithin(Math.hypot(a.vx,a.vy,a.vz),48,100)||!solarWithin(a.ay,-21,6)||
    Math.hypot(a.ax,a.az)>55)return null;
 for(const k of ['perfect','hit','blocked','used','beat','inside','taken'])a[k]=b[k]===true;
 if(a.hit&&(a.target<0||a.blocked||a.tip!==a.span)||a.blocked&&a.tip!==a.span||
    a.taken&&(!a.hit||!a.inside)||a.beat&&!a.inside)return null;
 const dock=highStop(a.target);
 if(a.hit&&distanceTo(solarArc(a,a.tip),dock?highDock(dock):sunRoses[a.target])>4.6)return null;
 if(b.welcome===true&&a.target===highPost.target)a.welcome=true;
 return a;
}
function solarCopy(v,p,book){
 if(!v||!book||!book.arrows||!p.free||!['glide','air','ground'].includes(p.state)||
    !validSpot([p.x,p.y,p.z])||!solarWithin(Math.hypot(p.vx,p.vy,p.vz),0,72)||
    !Array.isArray(v.arrows)||v.arrows.length>4||!solarInt(v.id,1,1e9))return {};
 const r=solarNew();
 r.id=v.id;
 let last=0;
 for(const raw of v.arrows){
    const b=solarBoltCopy(raw);
    if(!b||b.id<=last||b.id>r.id||(highStop(b.target)?book.mask!==solarAll:b.taken&&!(book.mask&1<<b.target)))return {};
    last=b.id;r.arrows.push(b);
 }
 for(const [k,max] of Object.entries({wait:.379,kick:.276,boost:beatSpan,carry:.638,join:solarLast,flow:1,prize:5.87})){
    if(!solarWithin(v[k],0,max))return {};
    r[k]=v[k];
 }
 for(const [k,max] of Object.entries({order:7,ticks:86400*120,finish:86400*120,link:7,bright:solarAll,
      feathers:solarAll,flight:solarAll,ride:r.id})){
    if(!solarInt(v[k],0,max))return {};
    r[k]=v[k];
 }
 if(!solarInt(v.latest,-1,6)||r.link!==solarPop(r.flight)||r.link>book.best||
    (r.flight&~book.mask)||((r.bright|r.feathers|(1<<r.order)-1)&~r.flight)||
    r.order===7&&(!book.time||r.ticks!==r.finish))return {};
 r.completed=v.completed===true&&book.mask===solarAll&&r.prize>0;
 r.latest=v.latest;r.record=v.record===true&&r.finish===book.time&&!!r.finish;
 r.fanned=v.fanned===true&&p.state==='glide'&&r.arrows.some(b=>b.beat);
 if(v.alight){
    const destination=highStop(v.berth);
    if(!destination||p.state!=='glide'||book.mask!==solarAll||!solarWithin(v.alight,0,5.1)||
       distanceTo(p,destination)>30||!r.arrows.some(b=>b.taken&&b.target===v.berth))return {};
    r.alight=v.alight;r.berth=v.berth;
 }
 const b=solarCurrent(r);
 if(r.ride&&(!b||b.used||!b.inside||p.state!=='glide'||
    solarNear(b,{x:p.x,y:p.y+1.542,z:p.z}).d>8))return {};
 if(v.petal){
    if(!solarInt(v.petal,1,241)||!b?.taken||b!==r.arrows.at(-1)||b.target<0||b.target>=6||
       r.latest!==b.target||!(r.flight&1<<b.target)||r.alight||distanceTo(sunRoses[b.target],p)>11.89)return {};
    r.petal=v.petal;
 }
 const q=v.queued;
 if(q){
    if(!b||q.via!==b.id||b.taken||b.target<0||!solarInt(q.target,0,6)||
       q.target===b.target||!solarWithin(q.draw,STEP,3))return {};
    r.queued={via:q.via,target:q.target,draw:q.draw};
 }
 const feet=solarFeet(v.feet);
 return feet?{road:{...r,feet}}:{};
}
function solarFeet(f){
 const feet={};
 for(const [k,min,max] of [['nx',-1,1],['ny',-1,1],['nz',-1,1],['speed',0,72],
      ['airT',0,1e6],['rest',0,1e6],['cool',-1e6,2],['jbuf',-1e6,.14],['coy',-1e6,.25]]){
    if(!solarWithin(f?.[k],min,max))return null;
    feet[k]=f[k];
 }
 feet.jumped=!!f.jumped;
 return feet;
}
function solarLeaf(){
 const r=trip.road;
 if(!r?.id||!isAdventure()||!solarGround()||!solarSafe()||!journal.road)return {};
 return solarCopy({...r,feet:P},{...P,free:true},journal.road);
}
function restoreSolar(s){
 const v=s.flight?.road,p=s.P;
 if(!v||!solarGround()||!solarSafe()||trip.noon||!journal.road||P.tired||p.stam<2)return;
 // Keep the ordinary recovery point when a surface is no longer safe.
 // A glider has already passed the normal midair recovery test.
 if(p.state==='glide'){
    if(P.state!=='glide'||P.x!==p.x||P.y!==p.y||P.z!==p.z)return;
 }else{
    if(enclosedByHome(p.x,p.y,p.z)||p.y<Math.max(groundAt(p.x,p.z)-.17,waterAt(p.x,p.z)-.27)||
       nearSurface(p.x,p.y+1.2,p.z,.32))return;
    if(p.state==='ground'&&(v.feet.ny<.53||distanceTo(P,p)>.4))return;
    if(p.state==='air'&&nearSurface(p.x,p.y+.43,p.z,.36))return;
    Object.assign(P,{x:p.x,y:p.y,z:p.z,state:p.state,yaw:p.yaw,vx:p.vx,vy:p.vy,vz:p.vz});
    STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT;
 }
 const {feet,...r}=v;
 Object.assign(P,feet);
 trip.road=r;
 if(r.fanned)trip.beat=s.flight.beat;
}
