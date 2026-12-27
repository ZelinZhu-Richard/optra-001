/* The train and the ordinary island share one courier and one clock.
   Ground velocity is relative to the particular piece of roof. In free
   flight it is a world velocity, including the speed of that piece. */
const lanternPeriod=120,lanternSpeed=lineCourse.length/lanternPeriod;
const caravan={
  now:lineBed(),last:lineBed(),rider:null,call:null,duty:null,aboard:0,awake:false,offset:0,grace:0,through:false,skip:0,
  here:{},prev:{},foot:{},probe:{},cam:0,change:0,dx:0,dy:0,dz:0
};
let onLantern=()=>{},turnWithTrain=()=>{};
function lineClear(){
 Object.assign(caravan,{rider:null,call:null,duty:null,aboard:0,awake:false,offset:0,grace:0,through:false,skip:0,cam:0,change:0,dx:0,dy:0,dz:0});
}
const lineAllowed=()=>classIsland()&&trip.trial<0&&!airborneShoal&&!passage&&!wildEngaged()&&!onLibrary();
const lineDistance=(time=clock)=>caravan.offset-74+(time%lanternPeriod)*lanternSpeed;
function lineNear(s,x,y,z,r=21,probe=caravan.probe){
 if(y<35-r||y>164+r||Math.max(Math.abs(x),Math.abs(z))>196+r)return false;
 // Seven cheap probes bound the train, including the error between
 // arc and chord. No animated collision grid on a distant mountain.
 for(let t=s-4;t>=s-dragonSpan-2;t-=23){
    const p=linePoint(t,probe);
    if((p.x-x)**2+(p.y-y)**2+(p.z-z)**2<r*r)return true;
 }
 return false;
}
function lineVelocity(r,u,v,dt=STEP){
 const a=lineSpot(r.last,u,v,0,r.prev),b=lineSpot(r.now,u,v,0,r.here);
 r.dx=(b.x-a.x)/dt;r.dy=(b.y-a.y)/dt;r.dz=(b.z-a.z)/dt;
 return b;
}
function lineTurn(change){
 if(!change)return;
 const a=Math.cos(change),b=Math.sin(change),x=P.vx,z=P.vz;
 P.vx=x*a+z*b;P.vz=z*a-x*b;
 P.yaw+=change;IN.cam+=change;
 turnWithTrain(change);
}
function prepareLine(dt){
 const r=caravan;
 r.change=0;
 const canTravel=P.fade<=0&&!P.carry&&!P.on&&!onSilkLine()&&
    (P.state==='air'||P.state==='glide'||P.state==='ground')&&lineAllowed();
 if(!canTravel){r.awake=false;r.rider=null;r.grace=0;return;}
 if(r.grace>0)r.grace=Math.max(0,r.grace-dt);
 if(!r.rider&&(P.y<31||P.state==='ground'||r.skip>0)){
    if(r.skip>0)r.skip--;
    r.awake=false;return;
 }
 const s=lineDistance(),ds=lanternSpeed*dt;
 if(!r.rider&&!lineNear(s,P.x,P.y,P.z)){
    r.skip=6;r.awake=false;return;
 }
 const tmp=r.last;r.last=r.now;r.now=tmp;
 if(!r.awake||Math.abs(r.last.s+ds-s)>.0001)lineDeck(r.last,s-ds);
 r.awake=true;lineDeck(r.now,s);
 if(!r.rider){
    if(r.grace>0&&P.state==='air'){
       // Let the player's view turn with the roof during a short hop.
       // Horizontal momentum remains in the inertial island frame.
       const f=lineFloor(r.now,P.x,P.y,P.z,6,r.probe);
       if(f){
          const yaw=lineHeading(r.now,f.u),change=angDiff(yaw,r.cam);
          r.cam=yaw;IN.cam+=change;turnWithTrain(change);
       }
    }else r.grace=0;
    return;
 }
 const {u,v}=r.rider;
 const pos=lineVelocity(r,u,v,dt);
 if(P.state!=='ground'||Math.abs(P.y-r.prev.y)>.35||Math.hypot(P.x-r.prev.x,P.z-r.prev.z)>.39){
    // A ferry, rescue or other discontinuity must never drag the courier back.
    r.rider=null;r.grace=0;return;
 }
 P.x=pos.x;P.y=pos.y;P.z=pos.z;
 P.nx=pos.nx;P.ny=pos.ny;P.nz=pos.nz;
 P.goodT=0;r.aboard++;
 const book=journal.line;
 book.travel=Math.min(1e11,book.travel+Math.hypot(r.dx,r.dy,r.dz)*dt);
 if(r.aboard%14400===0)book.laps=Math.min(book.laps+1,999999);
 if(!STAT.done){
    STAT.lantern+=Math.hypot(r.dx,r.dy,r.dz)*dt;
    STAT.up.lantern+=Math.max(0,r.dy)*dt;
 }
 const yaw=lineHeading(r.now,u);
 lineTurn(angDiff(yaw,r.cam));r.cam=yaw;
}
function plantOnLine(f,first){
 const r=caravan;
 P.y=f.y;P.nx=FEET.gx=f.nx;P.ny=FEET.gy=f.ny;P.nz=FEET.gz=f.nz;
 FEET.wall=false;FEET.solid=-1;
 const returning=r.grace>0;
 const seat=r.rider??(r.rider={});
 seat.u=f.u;seat.v=f.v;seat.car=f.car;
 journal.line.visited|=1<<f.car;
 r.grace=1.06;r.skip=0;
 if(first){
    if(!returning){r.through=false;journal.line.rides=Math.min(journal.line.rides+1,999999);r.aboard=0;}
    r.cam=lineHeading(r.now,f.u);onLantern('land',seat);}
}
function lineDepart(r){
 const f=r.here;
 if(P.state==='air'&&P.airT===0){
    // The roof is banked. Preserve the rising component of the run
    // and push off across the camber of this particular strip.
    const sideX=Math.cos(f.yaw),sideZ=-Math.sin(f.yaw);
    const side=(sideX*f.nx+sideZ*f.nz)/f.ny;
    // The open fan gives a little more hang time. A runnable bend
    // can rise under both feet before a low thread has passed.
    if(r.duty)P.vy+=.918;
    const spring=P.vy*clamp(side*1.28,-.31,.31);
    P.vy-=(P.vx*f.nx+P.vz*f.nz)/f.ny;
    P.vx+=spring*sideX;P.vz+=spring*sideZ;
 }
 P.vx+=r.dx;P.vz+=r.dz;P.vy+=r.dy;
 r.rider=null;r.grace=1.06;
 if(P.state==='ground'){
    P.vy+=.6;P.airT=0;P.coy=.127;P.jumped=0;setState('air');
 }
 onLantern('left',f);
}
function lineSupport(dt){
 const r=caravan;
 if(!r.awake||P.fade>0)return;
 if(r.rider){
    if(P.state==='ground'){
       const f=lineFloor(r.now,P.x,P.y,P.z,.28,r.foot);
       if(f){plantOnLine(f,false);return;}
    }
    lineDepart(r);return;
 }
 if(P.state!=='air'&&P.state!=='glide'||P.on||onSilkLine())return;
 const f=lineFloor(r.now,P.x,P.y,P.z,1.15,r.foot);
 if(!f||P.y>f.y+.001)return;
 const old=lineFloor(r.last,P.px,P.py,P.pz,1.45,r.probe);
 if(!old||P.py<old.y-.034)return;
 // Cross the surface from its front, relative to the moving paper.
 const down=(P.py-old.y-P.y+f.y)/dt;
 if(down<.02)return;
 lineVelocity(r,f.u,f.v,dt);
 const x=P.vx-r.dx,z=P.vz-r.dz,k=Math.min(1,10.4/Math.max(.01,Math.hypot(x,z)));
 P.vx=x*k;P.vz=z*k;P.vy=-down;
 plantOnLine(f,true);
}


/* Air caught by the scales is carried by the roof. Close to the deck
   it travels almost as fast as the carriage underneath. Above the eaves
   the ordinary weather wins again. */
function lineAir(a){
 const r=caravan;
 if(!r.awake||r.rider||trip.firefly&&trip.firefly.tick<96)return;
 return lineCurrent(r,P,a,STEP);
}
function lineCurrent(r,p,a,dt){
 const f=lineFloor(r.now,p.x,p.y,p.z,8,r.probe);
 if(!f||p.y<f.y-.2){
    lineBreath(r,p,a);
    return;
 }
 const weight=.88*(1-ss(1.8,7.8,p.y-f.y))*(1-ss(3.9,trainWide,Math.abs(f.v)));
 lineVelocity(r,f.u,f.v,dt);
 a.x=lerp(a.x,r.dx,weight);a.z=lerp(a.z,r.dz,weight);
 a.y=lerp(a.y,r.dy+1.03,weight);
 lineBreath(r,p,a);
 return f;
}

/* Air blown up through the gills immediately behind the dragon's crown.
   Express the narrow column in the last joint's frame, including bank.
   A folded wing, the underside and a Night Shift run all pass through. */
function lineBreath(r,p,a){
 if(p.state!=='glide'||r.duty)return 0;
 const head=r.now.joints[lineCars];
 if(Math.abs(p.x-head.x)>23||Math.abs(p.y-head.y)>21||Math.abs(p.z-head.z)>23)return 0;
 const {u,v,h}=lineAxes(head,p.x,p.y,p.z,r.breath||(r.breath={}));
 if(u< -7.75||u>13||Math.abs(v)>7.96||h<-.71||h>15)return 0;
 const strength=ss(-7.75,-3.419,u)*(1-ss(5.168,13,u))*
    (1-ss(4.57,7.96,Math.abs(v)))*ss(-.71,.17,h)*(1-ss(9.183,15,h));
 const lift=strength*Math.max(0,17.38-a.y);
 a.y+=lift;a.lift+=lift;
 return lift;
}
