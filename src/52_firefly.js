/* Orra's Firefly Fan. A short-lived column of moving air shared by
   the letter, loose paper and the field instruments. The axis inherits
   some horizontal momentum when it leaves a moving carriage. */
const fireflyTicks=924,fireflyRest=155,fireflyRadius=13.62,fireflyHeight=31;
const hasFan=()=>isAdventure()&&trip.trial<0&&journal.line?.wins>0;
function canFan(){
 return hasFan()&&!trip.stair&&!trip.north&&!trip.star&&!trip.sling&&!trip.firefly&&!P.tired&&P.stam>13&&!P.carry&&!P.on&&!P.burning&&P.match<=0&&
    !P.fade&&P.stun<=0&&P.tumble<=0&&!trip.cut&&!trip.wing&&!onSilkLine()&&!trip.chord&&
    !skiff.catching&&!caravan.call&&!caravan.duty&&!thought.active&&!passage&&!paperBird.borrowed&&
    !airborneShoal&&!wildEngaged()&&!isHeronZone()&&!paperBird.launch&&P.y<175&&
    (P.state==='air'||P.state==='ground'||P.state==='glide');
}
function raiseFan(){
 if(!canFan())return false;
 const ground=P.state==='ground',r=caravan;
 let dx=P.vx,dz=P.vz;
 if(r.rider){
    // Recover v even on the first tick after reopening a ticket.
    const a=lineSpot(r.now,r.rider.u,r.rider.v,0,r.here);
    const b=lineSpot(r.last,r.rider.u,r.rider.v,0,r.prev);
    dx+=(a.x-b.x)/STEP;dz+=(a.z-b.z)/STEP;
 }
 const k=Math.min(.83,18/Math.max(.01,Math.hypot(dx,dz)));
 trip.firefly={x:P.x,y:P.y,z:P.z,dx:dx*k,dz:dz*k,wx:SKY.dx*SKY.u*.143,wz:SKY.dz*SKY.u*.143,
    spin:Math.cos(IN.cam)*SKY.dx-Math.sin(IN.cam)*SKY.dz<0?-1:1,
    tick:0,rest:0,open:P.state!=='glide',ground,age:ground?0:clamp(P.airT,0,12),fan:0,shine:0,phase:'field'};
 trip.queueCut=trip.queueWind=0;P.dive=0;
 if(ground){
    IN.jump=1;P.coy=.116;
 }else P.vy=Math.max(3.27,P.vy);
 spend(9);
 journal.line.flies=Math.min(999999,journal.line.flies+1);
 onLantern('field',trip.firefly);
 return true;
}
function fireflyAxis(f,out={},age=f.tick*STEP){
 const k=Math.exp(-age*1.07);
 out.x=f.x+f.wx*age+(f.dx-f.wx)*(1-k)/1.07;
 out.z=f.z+f.wz*age+(f.dz-f.wz)*(1-k)/1.07;
 out.dx=f.wx+(f.dx-f.wx)*k;out.dz=f.wz+(f.dz-f.wz)*k;
 out.power=ss(0,.268,age)*ss(fireflyTicks*STEP,fireflyTicks*STEP-1.486,age);
 return out;
}
const fanAxis={};
/* In cylindrical coordinates, take the Stokes stream function
     psi = A/2 * r^2 * (1-r^2/R^2)^4 * b(h)
   inside R, zero outside. Its curl gives a rising eye, a downward
   annulus and radial motion where the height envelope changes. The
   flux across any whole disk is zero. A smooth planar stream function
   diverts the local crosswind, keeping the translating core clear.
   This adds wind only. No matter how fast it turns, it cannot light
   a match, fire a grate or grant a heat boost. */
function fanAir(f,x,y,z,o,frame=null){
 const h=y-f.y;
 if(h<=-4||h>=fireflyHeight||f.tick>=fireflyTicks)return;
 const a=frame||fireflyAxis(f,fanAxis);
 const u=x-a.x,v=z-a.z,R2=fireflyRadius*fireflyRadius;
 const s=(u*u+v*v)/R2;
 if(s>=1)return;
 const l=sat((h+4)/9),k=sat((h-11)/(fireflyHeight-11));
 const b=l*l*(3-2*l)*(1-k*k*(3-2*k));
 const db=6*l*(1-l)/9-6*k*(1-k)/(fireflyHeight-11);
 const t=1-s,t3=t*t*t,t4=t3*t;
 const power=a.power*20.39;
 const lift=power*b*t3*(1-5*s);
 const radial=-.5*power*t4*db;
 const ax=a.dx-o.x,az=a.dz-o.z,follow=b*a.power;
 const turn=follow*(1.076*f.spin*t4+(ax*v-az*u)*8*t3/R2);
 o.x+=u*radial-v*turn+follow*ax*t4;
 o.z+=v*radial+u*turn+follow*az*t4;
 o.lift+=lift;
}
function liveFirefly(){
 const f=trip.firefly;
 return f&&f.tick<fireflyTicks?f:null;
}
function fanStep(){
 const requested=IN.fan;
 IN.fan=0;
 const f=trip.firefly;
 if(f){
    if(!hasFan()||P.fade>0||airborneShoal){
       trip.firefly=null;return;
    }
    if(f.tick<fireflyTicks){
       f.tick++;f.fan=f.tick<81?f.tick:-1;
       if(f.open){
          if(f.tick>48||P.carry||P.tired||P.stun>0||P.burning||IN.drop||IN.grab||IN.cast||IN.jump||
             P.state!=='air')f.open=false;
          else if(f.tick>=(f.ground?29:16)&&P.airT>.108){
             f.open=false;IN.jump=1;
          }
       }
       if(P.state==='glide'&&P.y>f.y&&P.y-f.y<fireflyHeight){
          const q=fireflyAxis(f,fanAxis);
          if(Math.hypot(q.x-P.x,q.z-P.z)<fireflyRadius*.447)
             journal.line.rise=Math.max(journal.line.rise,Math.round((P.y-f.y)*100));
       }
    }else{
       f.rest=P.state==='ground'||P.state==='swim'?f.rest+1:0;
       if(f.rest>=fireflyRest){trip.firefly=null;onLantern('refold',f);}
    }
 }
 if(requested&&!IN.drop&&!IN.grab&&!IN.use&&!IN.slash&&!IN.cast)raiseFan();
}
function readFirefly(v,book){
 if(!v||!book?.wins||!Number.isInteger(v.tick)||v.tick<0||v.tick>fireflyTicks||
    !Number.isInteger(v.rest)||v.rest<0||v.rest>=fireflyRest||v.tick<fireflyTicks&&v.rest||
    v.spin!==1&&v.spin!==-1)return null;
 const {x,y,z,dx,dz,wx,wz,spin,tick,rest}=v;
 if(![x,y,z,dx,dz,wx,wz].every(Number.isFinite)||Math.hypot(x,z)>820||y< -3||y>=175||
    Math.hypot(dx,dz)>18.00001||Math.hypot(wx,wz)>5.5)return null;
 return {x,y,z,dx,dz,wx,wz,spin,tick,rest,ground:v.ground===true,
    age:v.ground===true||!Number.isFinite(v.age)?0:clamp(v.age,0,12),open:tick<48&&v.open===true,
    fan:tick<81?tick:-1,shine:0,phase:'field'};
}
function restoreFirefly(s){
 const f=trip.firefly=readFirefly(s.flight?.fan,journal.line);
 if(!f)return;
 if(!hasFan()){trip.firefly=null;return;}
 const p=s.P;
 // recoverSpot puts a small gap above a safe landing while the
 // ground is rechecked. Keep an uninterrupted rest on that same floor.
 if(f.rest&&p.free&&p.state==='ground'&&P.state==='air'&&
    !caravan.rider&&!caravan.call&&!caravan.duty&&!skiff.catching&&
    Math.hypot(P.x-p.x,P.z-p.z)<.001&&Math.abs(P.y-.07-p.y)<.101&&
    !enclosedByHome(p.x,p.y,p.z)&&!nearSurface(p.x,p.y+1.12,p.z,.35)){
    P.y=Math.max(p.y,groundAt(p.x,p.z));P.state='ground';P.airT=.16;P.coy=.11;bodyPush();
 }
 // A save between leaving a roof and unfolding the letter has no
 // glider to resume yet. Recover that brief hop near its known origin.
 if(f.open&&p.free&&p.state==='air'&&(P.state==='ground'||P.state==='air')&&
    !caravan.call&&!caravan.rider&&!caravan.duty&&!caravan.grace&&!s.flight?.silk&&!skiff.catching&&
    !enclosedByHome(p.x,p.y,p.z)&&
    distanceTo(f,p)<14&&allowedSpot(STAT.done)([p.x,p.y,p.z])&&
    Number.isFinite(p.vy)&&Math.abs(p.vy)<=24&&Math.hypot(p.vx,p.vz)<39&&
    p.y>Math.max(groundAt(p.x,p.z),waterAt(p.x,p.z))+.049&&
    !nearSurface(p.x,p.y+P.r,p.z,.391)&&!nearSurface(p.x,p.y+1.2,p.z,.33)){
    Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,state:'air',airT:f.age+(f.tick+(f.ground?0:1))*STEP,jumped:1,coy:0,jbuf:0});
    STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
 }
 if(P.state!=='air'||distanceTo(P,p)>.01||caravan.duty)f.open=false;
 airAt(P.x,P.y+1.4,P.z,P.air);
}
