/* The night mail. A measured spline over the original mountain, not
   a separate flight level. Parameterise it by distance so a tight bend
   and a long straight offer the same time to bank. */
const nightSpan=5628,nightEase=326;
const nightRoute=[
 [-31,140,-51],[-35.75,148.8,-39],[-39.47,139.4,-25],[-31,125,-10],
 [-23,114,18],[-42,116,72],[-37,91,128],[19,82,151],
 [86,76,123],[135,81,88],[134,115,39],[126,97,-12],
 [101,96,-57],[81,94,-91],[87,94,-129],[104,126.4,-147.38],
 [116,131,-139],[134,118,-133]
];
const supperStars=[
 [697,0,0,'The summit'],[1328,6.812,0,'The mill'],[1962,-6.812,0,'Flyleaf Beach'],
 [2523,0,1,'The east wind'],[3211,6.812,1,'The ferry'],[3979,-6.812,1,'Rain in the orchard'],
 [4768,0,1,'A light in the window']
].map(([tick,x,high,title],i)=>({tick,x,high,title,i}));
const nightFlying=()=>trip.high?.ride;
const nightTime=r=>r.back?nightSpan-r.tick:r.tick;
const nightFade=t=>ss(0,314,t)*ss(nightSpan,nightSpan-314,t);
const nightBank=t=>ss(218,559,t)*ss(nightSpan-218,nightSpan-559,t);
const nightStarSide=(r,a)=>r.back?-a.x:a.x;
const nightUntil=(r,a)=>r.back?nightTime(r)-a.tick:a.tick-nightTime(r);
function nightNext(r){
 for(let i=0;i<supperStars.length;i++){
    const a=supperStars[r.back?supperStars.length-1-i:i];
    if(nightUntil(r,a)>0)return a;
 }
 return null;
}
let nightSeam;
function threadNight(){
 let len=0,prior;
 const samples=[];
 for(let i=0;i<nightRoute.length-1;i++){
    const a=nightRoute[Math.max(0,i-1)],b=nightRoute[i],c=nightRoute[i+1],d=nightRoute[Math.min(i+2,nightRoute.length-1)];
    for(let j=i?1:0;j<=36;j++){
       const u=j/36;
       const at=k=>b[k]+.5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*(b[k]-c[k])+d[k]-a[k])));
       const m={x:at(0),y:at(1),z:at(2)};
       if(prior)len+=distanceTo(prior,m);
       m.len=len;prior=m;samples.push(m);
    }
 }
 return {samples,len};
}
function nightLine(tick){
 const {samples,len}=nightSeam??=threadNight();
 const t=clamp(tick,0,nightSpan);
 const e=nightEase,z=nightSpan-t;
 const run=t<e?t*t/(2*e):z<e?nightSpan-e-z*z/(2*e):t-e*.5;
 const d=run*len/(nightSpan-e);
 let lo=0,hi=samples.length-1;
 while(hi-lo>1){
    const i=(lo+hi)>>1;
    if(samples[i].len<d)lo=i;else hi=i;
 }
 const a=samples[lo],b=samples[hi],u=(d-a.len)/(b.len-a.len);
 return {x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),z:lerp(a.z,b.z,u)};
}
function nightTrack(t){
 const p=nightLine(t),a=nightLine(t-29),b=nightLine(t+29);
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 return {...p,dx:(b.x-a.x)/length,dz:(b.z-a.z)/length,rise:(b.y-a.y)/length};
}
function nightHoop(a){
 const m=nightTrack(a.tick);
 return {x:m.x-m.dz*a.x,y:m.y+1.614+(a.high?4.317:0),z:m.z+m.dx*a.x,dx:m.dx,dz:m.dz};
}
function nightLift(r){
 if(r.beat<0)return 0;
 const d=r.tick-r.beat;
 return ss(0,59,d)*ss(202,118,d);
}
function nightSeat(r){
 const t=nightTime(r),n=nightTrack(t),d=r.back?-1:1;
 const lane=d*r.lane*nightBank(t);
 const foot=ss(289,0,r.tick),lift=nightLift(r);
 return {x:n.x-n.dz*lane+foot*r.x,y:n.y+nightBank(t)*4.417*lift,z:n.z+n.dx*lane+foot*r.z,
    yaw:Math.atan2(-n.dx*d,-n.dz*d),pitch:Math.atan(n.rise*d)};
}
function nightStart(h,w){
 const r={...nightBow(),back:w===supper,tick:0,lane:0,turn:0,beat:-1,caught:0,perfect:0,x:P.x-w.x,z:P.z-w.z};
 solarClear();
 h.ride=r;h.reading=-1;h.notice=h.age=0;
 P.state='air';P.on=null;P.speed=P.vx=P.vy=P.vz=P.coy=P.jbuf=P.dive=P.flare=0;
 P.yaw=nightSeat(r).yaw;P.airT=.22;P.jumped=true;
 trip.focus=r.back?highPost.id:supper.id;
 onHigh('lift',w,r);
}
function nightRelease(h,r,leap){
 const w=r.back?highPost:supper;
 delete h.ride;solarCancel();
 h.here=-1;h.age=0;h.notice=0;h.reading=-1;
 IN.jump=IN.grab=IN.drop=0;
 if(leap){
    P.state=P.stam>.025&&!P.tired?'glide':'air';
    P.vy=Math.max(2.414,P.vy);
    onHigh('let-fly',w,r);
 }else{
    const log=supperBook();
    log.flights=Math.min(log.flights+1,99999);
    log.best=Math.max(log.best,solarPop(r.caught));
    P.state='ground';P.nx=P.nz=0;P.ny=1;P.speed=P.vx=P.vy=P.vz=P.airT=0;
    P.jumped=false;
    onHigh('moor',w,r);
 }
}
function nightFlight(h){
 const r=h.ride;
 const beat=IN.grab||IN.jump,leap=IN.drop;
 IN.jump=IN.grab=IN.drop=IN.fan=IN.use=IN.cast=IN.slash=IN.roll=IN.wing=IN.gust=0;
 if(P.fade||!supperOpen()||P.state!=='air'){
    highClear();return;
 }
 if(leap&&r.tick>=89&&r.tick<=nightSpan-89){
    nightRelease(h,r,true);return;
 }
 r.tick++;
 if(beat&&nightBank(nightTime(r))>.2&&(r.beat<0||r.tick-r.beat>169)){
    r.beat=r.tick;
    onHigh('upstroke',supper,r);
 }
 // A damped turn keeps the outside wing from snapping to its stop.
 r.turn=damp(r.turn,clamp(IN.x,-1,1)*11.93,10.824,STEP);
 r.lane=clamp(r.lane+r.turn*STEP,-8.17,8.17);
 const q=nightSeat(r),t=nightTime(r);
 P.vx=(q.x-P.x)/STEP;P.vy=(q.y-P.y)/STEP;P.vz=(q.z-P.z)/STEP;
 P.speed=Math.hypot(P.vx,P.vz);P.airT+=STEP;
 P.x=q.x;P.y=q.y;P.z=q.z;P.yaw=q.yaw;
 if(r.back)nightPost(r);else IN.sunTap=0;
 for(const a of supperStars)if(t===a.tick){
    const d=Math.hypot(r.lane-nightStarSide(r,a),4.417*nightLift(r)-4.317*a.high);
    if(d<3.117){
       const log=supperBook();
       log.stars|=1<<a.i;
       r.caught|=1<<a.i;
       if(d<1.262)r.perfect|=1<<a.i;
       onHigh(d<1.262?'star-eye':'star-leaf',supper,r);
    }else onHigh('star-miss',supper,r);
 }
 if(r.tick===nightSpan)nightRelease(h,r,false);
}
