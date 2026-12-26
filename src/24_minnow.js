/* Minnow, Flyleaf's brass diving moth. The rudders turn the boat
   before its inertia catches up. The hydroplanes trim out a current
   if the pilot lets go. The throttle, dive planes and tiller are
   independent, so a turn can become a descending corkscrew. */
const DIVE_DT=1/120;
function brassBody(a){
 return {x:a.x,y:a.y,z:a.z,vx:0,vy:0,vz:0};
}
function minnowBody(a=MinnowCradle){
 return {...brassBody(a),yaw:0,pitch:0,bank:0,turn:0,jets:0,prop:0,
    dash:0,rest:0,shake:0,depth:a.y,glide:0,brake:0};
}
function inkCurrent(x,y,z,time,phase,out={}){
 // Each horizontal term is a stream function derivative. The vortices
 // reverse with the tide. A cool downwelling marks the central basin.
 const u=.031*x+.017*z+phase+.047*time;
 const v=-.019*x+.043*z+phase*.67-.086*time;
 const a=Math.sin(u)*1.22,b=Math.sin(v)*1.56;
 const t=Math.cos(phase+time*.101)*.42;
 const c=x-4,d=z+43,r=c*c+d*d;
 const rim=ss(144,1260,r)*(1-ss(2600,11100,r));
 const spiral=rim*(1.34+t*.68)/Math.max(1,Math.sqrt(r));
 out.x=a*.481+b*.917-d*spiral+t;
 out.z=-a*.877+b*.405+c*spiral-t*.67;
 out.y=Math.sin(u+v*.71)*.38-1.007*ss(1764,364,r)*(1-ss(72,119,-y));
 return out;
}
function buoyCurrent(d,p){
 const q=d.q,f=inkCurrent(p.x,p.y,p.z,q.tick*DIVE_DT,q.phase,d.stream);
 const line=q.run;
 if(line){
    const points=d.map.arc;
    let best=15**2,chosen=null;
    const low=Math.max(0,(line.index-2)*8),high=Math.min(points.length,(line.index+1)*8+1);
    for(let i=low;i<high;i++){
       const a=points[i],dist=(a.x-p.x)**2+(a.y-p.y)**2+(a.z-p.z)**2;
       if(dist<best){best=dist;chosen=a;}
    }
    if(chosen){
       const k=ss(15*15,7,best);
       f.x+=k*5.24*chosen.fx;f.y+=k*4.71*chosen.fy;f.z+=k*5.24*chosen.fz;
    }
 }
 return f;
}
function wakeJet(d){
 const p=d.q.p;
 if(p.rest||p.dash)return false;
 p.dash=63;p.rest=d.q.tow?395:268;
 deepSignal(d,'jet');return true;
}
function trimDiver(p){
 // Hard limits are well below one hull radius per tick, including
 // an emergency burst while a cable is under load.
 const w=p.vx*p.vx+p.vy*p.vy+p.vz*p.vz;
 if(w>36*36){
    const c=36/Math.sqrt(w);p.vx*=c;p.vy*=c;p.vz*=c;
 }
}
function turnMinnow(d,h){
 const p=d.q.p,dt=DIVE_DT;
 const steer=clamp(h.turn||0,-1,1),drive=clamp(h.drive||0,-1,1),rise=clamp(h.rise||0,-1,1);
 const wet=buoyCurrent(d,p);
 if(h.dash)wakeJet(d);
 if(p.rest)p.rest--;
 if(p.dash)p.dash--;
 if(p.brake)p.brake--;
 p.shake=Math.max(0,p.shake-.034);
 const pulse=p.dash?ss(0,23,p.dash):0;
 const load=d.q.tow ? .78 : 1;
 p.turn=damp(p.turn,steer*(2.38-.34*pulse),11,dt);
 p.yaw=angDiff(p.yaw+p.turn*dt,0);
 const fx=Math.sin(p.yaw),fz=-Math.cos(p.yaw);
 const travel=drive*(drive>0?16.7:8.6)*load*(p.brake ? .3 : 1)+13.82*pulse;
 // With the lamp selected, the guide feathers the fins against the
 // current for the last few metres. Turning by hand releases the hold.
 const flow=d.q.run ? .749 : (drive ? .54 : .11)*(1-(h.station||0));
 const power=drive||pulse?3.35:3.98;
 // Active steering pods push sideways against the drift in a turn.
 p.vx=damp(p.vx,travel*fx+wet.x*flow,power,dt);
 p.vz=damp(p.vz,travel*fz+wet.z*flow,power,dt);
 if(h.depth!==undefined)p.depth=h.depth;
 else if(rise)p.depth=p.y;
 const climb=rise?rise*(11.87+3.24*pulse)*load:clamp((p.depth-p.y)*2.16,-13.82,13.82);
 p.vy=damp(p.vy,climb+wet.y*(rise||d.q.run ? .74 : .134),rise?5.07:6.41,dt);
 trimDiver(p);
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
 const hit=bumpStone(d.map,p,BELL_RADIUS,.062,d.hit);
 if(hit>6.5&&p.shake<.2){
    p.shake=sat(hit*.067);
    deepSignal(d,'knock',{speed:hit});
 }
 if(rise||hit>1)p.depth=p.y;
 p.depth=clamp(p.depth,basinFloor(d.map,p.x,p.z)+BELL_RADIUS+.2,-BELL_RADIUS-.52);
 const speed=Math.hypot(p.vx,p.vy,p.vz);
 p.glide=damp(p.glide,speed,7,dt);
 p.jets=damp(p.jets,Math.abs(drive)*.72+Math.abs(rise)*.29+pulse,6,dt);
 p.prop=(p.prop+dt*(1.23+24*p.jets))%TAU;
 p.bank=damp(p.bank,clamp(-p.turn*(.057+.009*speed),-.53,.53),6.63,dt);
 p.pitch=damp(p.pitch,clamp(Math.atan2(p.vy,Math.max(8,speed*.69))*.68,-.704,.704),6.24,dt);
 d.q.metres+=speed*dt;
 d.q.depth=Math.max(d.q.depth,-p.y);
}
function compassHelm(from,end,snap=1){
 const yaw=Math.atan2(end.x-from.x,from.z-end.z);
 const diff=angDiff(yaw,from.yaw);
 const steer=(diff-from.turn*.078)*3.25;
 const r=Math.hypot(end.x-from.x,end.z-from.z);
 const drive=clamp((r-.29)/5.3,0,1)*ss(1.64,.42,Math.abs(diff));
 const depth=lerp(from.y,end.y,sat(6.98/Math.max(1,r))*snap);
 return {turn:clamp(steer,-1,1),drive,depth};
}
