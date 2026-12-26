/* A crease can turn either way, even halfway through a stroke. Its
   actuator eases in and out. Reversing it brakes before changing direction. */
const nearFinch=(x,z)=>paperBird.flight?
    Math.abs(x-paperBird.flight.x)<104&&Math.abs(z-paperBird.flight.z)<104:
    z>330&&x<18&&z<549&&x>-258;
const hingePlay=()=>!paperBird.flight&&!passage&&(paperBird.borrowed||tideOpen())&&nearFinch(P.x,P.z);
let onCrease=()=>{};
function callCrease(key){
 const b=crease[key];if(!b||!paperBird.joints.includes(b))return false;
 b.target=1-b.target;paperBird.turning=true;
 paperBird.gate=.29;onCrease(b);return true;
}
// Find a material point inside the trapezoid, independent of the ground
// beneath. A coin on the top and a boat passing below must not be confused.
const sheetTest={};
function sheetContact(x,y,z,r=.42,tol=.1,out={}){
 if(!nearFinch(x,z))return null;
 let best=tol;
 for(const p of paperBird.pages){
   if(x<p.x0-r-tol||x>p.x1+r+tol||z<p.z0-r-tol||z>p.z1+r+tol||y<p.y0-r-tol||y>p.y1+r+tol)continue;
   const q=fromSheet(p,x,y,z,sheetTest),f=sat(q.u/p.span);
   if(q.h<-.015)continue;
   const du=q.u-f*p.span,dv=Math.max(0,Math.abs(q.v-f*p.sweep)-lerp(p.b0,p.b1,f));
   const d=Math.hypot(q.h-r,du,dv);
   if(d>=best)continue;
   out.p=p;out.u=q.u;out.h=q.h;out.v=q.v;best=d;
 }
 return best===tol?null:out;
}
function stoodOnSheet(out={}){
 if((P.state!=='ground'&&P.state!=='climb')||P.fade>0||P.on)return null;
 return sheetContact(P.x,P.y+P.r,P.z,P.r,.175,out);
}
function byFold(){
 if(!hingePlay()||P.carry||P.burning>0||P.match>0||P.stun>0)return null;
 const q=stoodOnSheet();
 if(!q){
   if(P.state==='ground'&&P.y>7&&P.y<10&&Math.hypot(P.x-finch.x,P.z-finch.z)<5.1)return crease.tail;
   return null;
 }
 const p=q.p;
 if(p.name==='breast'){
   if(q.u>p.span-4.15&&Math.abs(q.v)<6.8)return crease.neck;
   if(Math.abs(q.v)>4.35)return q.v>0?crease.starboard:crease.port;
 }
 return crease[p.sector];
}
function registerRiders(){
 const list=paperBird.passengers;list.length=0;
 const who=stoodOnSheet();
 if(who){who.body=P;who.offset=P.r;list.push(who);}
 for(const t of THINGS){
    if(t.held||t.gone||t.rope&&!t.rope.cut||t.fixed||!nearFinch(t.x,t.z))continue;
    const carry=p=>{
       if(p.vy>1.3)return;
       const k=sheetContact(p.x,p.y,p.z,t.r,.084);
       if(k){k.body=p;k.offset=0;k.owner=t;list.push(k);}
    };
    carry(t);if(t.b)carry(t.b);
 }
}
function moveRiders(){
 for(const {p,body,offset,u,v,h,owner} of paperBird.passengers){
    sheetSpot(p,u,h,v,body);body.y-=offset;
    if(body===P){
       const vel=sheetVelocity(p,u,h,{},v);
       paperBird.launch=vel;
       if(P.state==='ground'){
         P.nx=p.nx;P.ny=p.ny;P.nz=p.nz;
       }
       if(P.good)P.goodT=0;
    }else if(owner.asleep&&p.c<.93)poke(owner);
 }
}
function inheritStroke(){
 const v=paperBird.launch;if(!v)return;
 // At takeoff keep the floor's velocity. If a page drops out from under
 // the boots the courier can still jump, as at the edge of a cliff.
 P.vx+=v.x;P.vz+=v.z;P.vy+=Math.max(-3,v.y);
}
function turnHeron(dt){
 if(paperBird.launch)paperBird.launch=null;
 if(paperBird.gate>0)paperBird.gate-=dt;
 if(IN.grab&&!IN.drop&&!IN.use&&hingePlay()){
    const b=byFold();
    if(b){
       IN.grab=0;
       if(paperBird.gate<=0)callCrease(b.name);
    }
 }
 if(!paperBird.turning)return;
 registerRiders();
 let moving=false;
 for(const b of paperBird.joints){
    if(b.t===b.target){b.rate=0;continue;}
    const a=dt*5.36;
    b.rate+=clamp(Math.sign(b.target-b.t)-b.rate,-a,a);
    b.t=sat(b.t+b.rate*dt/b.seconds);b.value=ss(0,1,b.t);
    if(b.t===b.target)b.rate=0;
    else moving=true;
 }
 poseHeron(dt);moveRiders();
 if(!moving){
    for(const p of paperBird.pages){
       p.dx=p.dy=p.dz=p.dc=p.ds=0;
       p.dax=p.day=p.daz=p.dnx=p.dny=p.dnz=p.dvx=p.dvy=p.dvz=0;
    }
    paperBird.turning=false;
 }
}
// Normal velocity of a moving page displaces the air above it. The
// pressure is strongest near the moving front and fades over about a chord.
// A curved or pitched sheet also deflects the incident horizontal breeze.
function paperWind(x,y,z,o){
 let weight=0,lift=0,stroke=0;
 for(const p of paperBird.pages){
    if(x<p.x0-19||x>p.x1+19||z<p.z0-19||z>p.z1+19||y<p.y0-.3||y>p.y1+36)continue;
    const q=fromSheet(p,x,y,z,sheetTest);
    if(q.h<-.16||q.h>34)continue;
    const f=sat(q.u/p.span),u=f*p.span;
    const wing=lerp(p.b0,p.b1,f),edge=Math.max(0,Math.abs(q.v-f*p.sweep)-wing);
    const d=Math.hypot(u-q.u,edge);
    const k=(1-ss(.73,7+q.h*.43,d))*(1-ss(3,34,q.h));
    if(k<=0)continue;
    const v=clamp(q.v,f*p.sweep-wing,f*p.sweep+wing);
    const vn=(p.dx+u*p.dax+v*p.dvx)*p.nx+(p.dy+u*p.day+v*p.dvy)*p.ny+(p.dz+u*p.daz+v*p.dvz)*p.nz;
    const air=-(o.x*p.nx+o.z*p.nz);
    stroke+=k*clamp(vn*.94,-6,28);lift+=k*clamp(air*.93,-2.7,5.4);
    weight+=k;
 }
 if(weight){
    const scale=1/Math.max(1,weight);
    o.lift+=(lift+stroke)*scale;
 }
}
