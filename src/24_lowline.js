/* A working winch. Twelve links bind two bodies with different masses.
   Each free point carries its own velocity and feels the cross-current.
   Contact and tension projections alternate, so a line can wrap around
   a column or drape over the edge of an underwater terrace. */
const LINK_COUNT=12,CAST_RADIUS=1.98,HOOK_SPAN=22,TOW_SPAN=7.35;
// Resolve contact before creating the line. The hook can be thrown
// while coasting, or on the first tick after recalling a lost bell.
// Beginning with overlapping end masses would fling both of them apart.
function fendCargo(d){
 const q=d.q,p=q.p,b=q.cargo,span=BELL_RADIUS+CAST_RADIUS;
 if(q.tow||distanceTo(p,b)>=span)return;
 for(let k=0;k<4;k++){
    const n=distanceTo(p,b);
    if(n>=span-.001)break;
    const nx=n>.00001?(p.x-b.x)/n:-Math.sin(p.yaw);
    const ny=n>.00001?(p.y-b.y)/n:0;
    const nz=n>.00001?(p.z-b.z)/n:Math.cos(p.yaw);
    const push=span+.001-n;
    p.x+=nx*push;p.y+=ny*push;p.z+=nz*push;
    const into=Math.min(0,nx*p.vx+ny*p.vy+nz*p.vz);
    p.vx-=nx*into;p.vy-=ny*into;p.vz-=nz*into;
    bumpStone(d.map,p,BELL_RADIUS,0,d.hit);
 }
}
function hookCargo(d){
 const q=d.q;
 if(q.tow){cutCable(d);return true;}
 if(!q.awake||q.flags&4||distanceTo(q.p,q.cargo)>HOOK_SPAN)return false;
 fendCargo(d);
 if(clearWater(d.map,q.p,q.cargo,.28)<1){
    deepSignal(d,'blocked');return true;
 }
 const line=[];
 for(let i=1;i<LINK_COUNT;i++)line.push(brassBody(cablePoint(q.p,q.cargo,i/LINK_COUNT)));
 q.tow={line,rest:Math.max(TOW_SPAN,distanceTo(q.p,q.cargo)+.67),load:0};
 q.carried=true;
 pointBelow(d,'tow');deepSignal(d,'attach');return true;
}
function cutCable(d,breaks=false){
 if(!d.q.tow)return;
 d.q.tow=null;d.route=null;
 deepSignal(d,breaks?'snap':'detach');
}
function lineSpan(a,b,length,weightA,weightB){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
 const d=Math.sqrt(x*x+y*y+z*z);
 if(d<1e-7)return 0;
 const excess=d-length;
 // Cable resists extension. Under compression it can buckle.
 const push=excess/(d*(weightA+weightB))*(excess>0 ? .985 : .16);
 const s=weightA*push,t=weightB*push;
 a.x+=x*s;a.y+=y*s;a.z+=z*s;
 b.x-=x*t;b.y-=y*t;b.z-=z*t;
 return excess;
}
function keepApart(a,b,r,weightA,weightB){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
 const sq=x*x+y*y+z*z;
 if(sq>r*r)return;
 const n=Math.sqrt(sq);
 if(n<1e-8){b.y-=r;return;}
 const k=(r/n-1)/(weightA+weightB);
 const u=weightA*k,v=weightB*k;
 a.x-=x*u;a.y-=y*u;a.z-=z*u;
 b.x+=x*v;b.y+=y*v;b.z+=z*v;
}
function reapplyVelocity(o,pos,i){
 const x=(o.x-pos[i])*120,y=(o.y-pos[i+1])*120,z=(o.z-pos[i+2])*120;
 o.vx+=x;o.vy+=y;o.vz+=z;
 trimDiver(o);
}
function payOut(d){
 const q=d.q,{tow,p,cargo:b}=q;
 const pos=d.ropeTemp,dt=DIVE_DT;
 const last=LINK_COUNT,r=tow.line;
 const at=k=>k===0?p:k===last?b:r[k-1];
 const weight=k=>k===0 ? .105 : k===last ? .215 : 1;
 // The collector winds in the last two metres close to the cradle.
 const winch=lerp(5.1,TOW_SPAN,ss(7,21,distanceTo(p,CLOCK_CRADLE)));
 tow.rest=Math.max(winch,tow.rest-6.72*dt);
 const span=tow.rest/last;
 for(let i=0;i<=last;i++){
    const a=at(i);
    if(i&&i<last){
       const f=inkCurrent(a.x,a.y,a.z,q.tick*dt,q.phase,d.stream);
       a.vx=damp(a.vx,f.x,2.86,dt);a.vy=damp(a.vy,f.y-2.85,2.86,dt);a.vz=damp(a.vz,f.z,2.86,dt);
       a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;
    }
    pos[i*3]=a.x;pos[i*3+1]=a.y;pos[i*3+2]=a.z;
 }
 let tension=0;
 for(let step=0;step<9;step++){
    for(let i=0;i<last;i++){
       const u=step%2?last-i-1:i;
       const excess=lineSpan(at(u),at(u+1),span,weight(u),weight(u+1));
       tension=Math.max(tension,excess);
    }
    if(step===1||step===5||step===8){
       keepApart(p,b,BELL_RADIUS+CAST_RADIUS,.4,.6);
       bumpStone(d.map,p,BELL_RADIUS,0,d.hit);bumpStone(d.map,b,CAST_RADIUS,0,d.hit);
       for(const a of r)bumpStone(d.map,a,.128,0,d.hit);
    }
 }
 for(let i=0;i<=last;i++)reapplyVelocity(at(i),pos,i*3);
 tow.load=damp(tow.load,sat(tension*6),7.45,dt);
 if(distanceTo(p,b)>tow.rest+6.2||tension>1.22)cutCable(d,true);
}
function moveCargo(d){
 const q=d.q,b=q.cargo,dt=DIVE_DT;
 if(!q.carried||q.flags&4){fendCargo(d);return;}
 const f=inkCurrent(b.x,b.y,b.z,q.tick*dt,q.phase,d.stream);
 const idle=!q.tow;
 const pull=(1-ss(7,17,distanceTo(b,CLOCK_CRADLE)))*dt*3.7;
 b.vx+=(CLOCK_CRADLE.x-b.x)*pull;b.vy+=(CLOCK_CRADLE.y-b.y)*pull;b.vz+=(CLOCK_CRADLE.z-b.z)*pull;
 b.vx=damp(b.vx,idle?0:f.x*.5,1.6,dt);
 b.vz=damp(b.vz,idle?0:f.z*.5,1.6,dt);
 b.vy=damp(b.vy,idle?0:f.y-3.35,1.36,dt);
 trimDiver(b);b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
 bumpStone(d.map,b,CAST_RADIUS,.12,d.hit);
 if(q.tow)payOut(d);else fendCargo(d);
 if(distanceTo(b,CLOCK_CRADLE)<8.76){
    q.tow=null;q.cargo=brassBody(CLOCK_CRADLE);
    soundQuarter(d,4);
 }
}
function returnBell(d){
 const q=d.q;if(q.flags&4)return;
 q.carried=false;q.tow=null;q.cargo=brassBody(CASTING);fendCargo(d);
 pointBelow(d,'tow');deepSignal(d,'recalled');
}
