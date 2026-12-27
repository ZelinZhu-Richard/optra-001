/* Iro, Keeper of the rain
   Her marks are metres of paper. A line drawn when a wing is down
   stays on that very fold even if it is high overhead at impact.
   Times are integer combat steps. 'late' is guaranteed escape time
   after a direction, footprint or lightning strike has locked. */
const CREW_IRO_MOVES={
 hem:{name:'First rain',tell:'Dodge through the blade',form:'sweep',wind:103,late:44,hit:18,rest:114,
    reach:5.32,half:1.83,power:166,push:9},
 pin:{name:'Silver needle',tell:'Step across the line',form:'dash',wind:111,late:55,hit:32,rest:123,
    reach:17.3,width:1.03,power:197,push:11},
 stone:{name:'Skipping stones',tell:'Jump the low wave',form:'ring',wind:118,late:64,hit:174,rest:83,
    reach:27.3,width:.631,power:194,low:true,push:9,lift:4},
 rain:{name:'Borrowed lightning',tell:'Lure a strike onto Iro',form:'pools',wind:132,late:69,hit:176,rest:108,
    reach:2.87,count:3,interval:74,power:174,chain:true,lift:5},
 glass:{name:'Looking glass',tell:'Flank the open umbrella',form:'ribs',wind:161,late:61,hit:46,rest:98,
    reach:31,width:.265,count:5,angle:.221,power:156},
 turn:{name:'The other edge',tell:'A second cut follows',form:'cleave',wind:96,late:37,hit:80,rest:108,
    reach:5.867,half:2.067,power:174,chain:true,push:7},
 loom:{name:'Wheel of rain',tell:'Follow a gap between the ribs',form:'wheel',wind:154,late:71,hit:218,rest:119,
    reach:23,width:.553,count:6,power:184,chain:true},
 flight:{name:'A hundred wings',tell:'Leave the marked lane',form:'pass',wind:196,late:121,hit:206,rest:127,
    reach:42,width:3.11,power:243,push:14,lift:5},
 leap:{name:'Waterfall',tell:'Sidestep, then jump',form:'dive',wind:151,late:72,hit:167,rest:148,
    reach:4.331,width:.71,power:218,push:12},
 dry:{name:'The last dry place',tell:'Get under her umbrella',form:'shelter',wind:283,late:208,hit:47,rest:192,
    reach:4.02,power:323,push:12,lift:4}
};
const CREW_IRO_FIRST=['hem','pin','stone','rain','glass','pin','rain','leap','hem','stone','glass'];
const CREW_IRO_SECOND=['flight','turn','leap','loom','rain','pin','glass','dry','turn','flight','stone','rain','loom','dry','leap'];

function crewIroLimit(x,z,inset=.71,bound=37.4){
 x=clamp(x,-bound,bound);
 const i=crewAlbaPanel(CREW_ALBA_CUT,x,0),a=CREW_ALBA_CUT[i],b=CREW_ALBA_CUT[i+1];
 const u=(x-a[0])/(b[0]-a[0]);
 return {x,z:clamp(z,lerp(a[1],b[1],u)+inset,lerp(a[2],b[2],u)-inset)};
}
function crewIroLocal(w,a,out={}){
 const r=crewAlbaUnder(w.pose,a.x,a.z,out);
 r.lift=a.y-r.y;
 return r;
}
function crewIroWorld(w,u,z,up=0,out={}){
 return crewAlbaPoint(w.pose,u,z,up,out);
}
function crewIroMark(w,h){
 const m=crewIroLocal(w,h,w.edge);
 return crewIroLimit(m.x,m.z);
}
function crewIroFace(w,o,dx,dz,rate=1){
 const r=o.feather;
 const to=crewIroWorld(w,r.x+dx,r.z+dz,0,w.mark);
 crewFace(o,crewYaw(o,to),rate);
}
function crewIroChoose(q,o){
 const w=q.alba,h=crewLead(q),s=o.iro;
 const list=o.second?CREW_IRO_SECOND:CREW_IRO_FIRST;
 const goal=crewIroMark(w,h),r=o.feather;
 const d=Math.hypot(goal.x-r.x,goal.z-r.z);
 let key=list[o.cycle++%list.length];
 // She closes a large gap instead of waving a blade at empty air.
 if(d>5.282&&(key==='hem'||key==='turn'))key=d>15.5?'leap':'pin';
 if(d>18&&['pin','stone','loom'].includes(key))key=o.second?'flight':'leap';
 if(d>15&&key==='dry')key='leap';
 if(key===s.previous&&key!=='turn')key=d>14?'glass':d<4?'hem':'rain';
 return key;
}
function crewIroOrder(q,o,key){
 const w=q.alba,h=crewLead(q),s=o.iro,m=CREW_IRO_MOVES[key];
 const r=o.feather;
 const speed=q.rules.speed*(o.second?1.093:1);
 const wind=Math.round(m.wind/speed);
 const p=o.plan={...m,key,age:0,wind,mark:crewIroMark(w,h),
    id:o.id,serial:++q.next,hold:Math.round(m.late/speed),locked:false,spent:false,
    x:o.x,y:o.y,z:o.z,dir:o.yaw,origin:{x:r.x,z:r.z},end:{x:r.x,z:r.z},
    dx:0,dz:1,stamp:0,touched:0,sign:s.side,strokes:[],captured:0,
    rest:Math.round(m.rest*q.rules.rest*(o.second?.853:1)),power:Math.round(m.power*(o.second?1.132:1))};
 if(key==='rain'){
    p.interval=Math.round(m.interval/speed);
    p.count=o.second?4:3;
    p.hit=p.interval*(p.count-1)+28;
    for(let i=0;i<p.count;i++)p.strokes.push({t:p.wind+p.interval*i,locked:false,fired:false,...p.mark});
 }
 if(key==='flight'){
    p.sign=p.origin.x===p.mark.x?s.side:p.origin.x>p.mark.x?-1:1;
    w.curtain={p,leave:0};
 }
 s.previous=key;s.side*=-1;s.count++;
 o.phase='wind';o.age=0;
 crewIroAim(q,o,p);
 crewEvent(q,'tell',o,{foe:o.id,kind:key,span:wind,lean:p.sign});
 return p;
}
function crewIroAim(q,o,p){
 const w=q.alba,h=crewLead(q);
 if(p.locked)return;
 const at=crewIroMark(w,h);
 const x=at.x-p.origin.x,z=at.z-p.origin.z,d=Math.hypot(x,z);
 if(d>.023){p.dx=x/d;p.dz=z/d;}
 p.mark=at;
 p.angle0=Math.atan2(p.dx,p.dz);
 if(p.key==='pin'){
    const span=clamp(d+2.137,4.67,p.reach);
    p.end=crewIroLimit(p.origin.x+p.dx*span,p.origin.z+p.dz*span,1.611);
    p.length=Math.hypot(p.end.x-p.origin.x,p.end.z-p.origin.z);
    if(p.length>.007){
       p.dx=(p.end.x-p.origin.x)/p.length;p.dz=(p.end.z-p.origin.z)/p.length;
       p.angle0=Math.atan2(p.dx,p.dz);
    }
 }
 if(p.key==='leap')p.end=crewIroLimit(at.x,at.z,2.12);
 if(p.key==='flight')p.lane=clamp(at.z,-5.31,5.31);
 if(p.age>=p.wind-p.hold){
    p.locked=true;
    crewEvent(q,'lock',o,{foe:o.id,kind:p.key});
 }
}
