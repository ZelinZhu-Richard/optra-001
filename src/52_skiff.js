/* The skiff is the other fold of the same sheet. E launches or steps off.
   A second jump folds the hull into the glider until it meets the sea. */
const skiff={wave:{}};
const tideOpen=()=>!paperBird.borrowed&&(isAdventure()||trip.kind==='postcard')&&trip.trial<0&&STAT.done>0;
const isSailing=()=>P.state==='sail';
const loftedSkiff=()=>skiff.airHull&&skiff.catching&&P.state==='air';
const saltWater=(x,z)=>x*x+z*z>160*160&&waterAt(x,z)===0&&groundAt(x,z)<-.32;
const canSetSail=()=>tideOpen()&&!P.carry&&!P.on&&P.stun<=0&&P.fade<=0&&
 (P.state==='swim'||P.state==='ground'&&P.y<.35)&&saltWater(P.x,P.z);
let onSkiff=()=>{};
function resetSkiff(){
 Object.assign(skiff,{chase:0,heel:0,helm:0,trim:0,pitch:0,ready:0,impact:0,
  speed:0,surf:0,crest:0,peak:0,show:0,spray:0,leap:0,catching:false,airHull:false,folding:0,boost:0,headwind:0,
  nextPoint:0,discoverIn:0,surge:0,crestFlight:false,course:0,shudder:0,miss:0,alarm:0,turned:false});
 IN.lookAtSail=false;
}
function clearHandPress(){IN.jump=IN.drop=IN.grab=IN.use=0;}
function stepAshore(wet=false){
 skiff.catching=skiff.airHull=false;skiff.show=0;skiff.chase=0;P.jbuf=0;
 const sp=Math.hypot(P.vx,P.vz);
 const max=wet?2.5:5.9;
 if(sp>max){P.vx*=max/sp;P.vz*=max/sp;}
 P.vy=wet?-.9:1.72;
 P.y=Math.max(groundAt(P.x,P.z)+.065,P.y);
 P.nx=P.nz=0;P.ny=1;P.push=0;
 setState('air');P.coy=wet?0:.118;P.airT=.03;
 P.good=P.good2=null;P.cool=.05;
 P.speed=Math.hypot(P.vx,P.vz);
 sfx('shut');puff(P.x,P.y+.21,P.z,7,'drop');
 onSkiff(wet?'off':'land');
}
function setSail(resume=false){
 const plunge=skiff.catching,continueHull=loftedSkiff();
 const oldPitch=skiff.pitch,oldHeel=skiff.heel,oldTrim=skiff.trim;
 const chime=plunge&&skiff.crestFlight&&ringing('bell')&&!passage;
 const approach=Math.hypot(P.vx,P.vz);
 const yaw=plunge&&approach>1?Math.atan2(-P.vx,-P.vz):P.yaw;
 const heading=resume?P.yaw:plunge?yaw:
    approach<.15||Math.hypot(IN.x,IN.y)<.02?IN.cam:Math.atan2(-P.vx,-P.vz);
 resetSkiff();
 if(continueHull)Object.assign(skiff,{show:1,pitch:oldPitch*.46,heel:oldHeel*.56,trim:oldTrim});
 skiff.speed=clamp(approach,resume?0:plunge?10:3.65,plunge?21:resume?29:6);
 skiff.course=heading;
 setState('sail');
 P.yaw=heading;
 P.y=seaLevel(P.x,P.z,skiff.wave)+.369;
 P.nx=P.nz=P.push=P.coy=P.heat=P.scorch=P.burning=P.dive=P.jbuf=P.vy=0;
 P.ny=1;P.on=null;P.good=P.good2=null;
 P.vx=-Math.sin(P.yaw)*skiff.speed;P.vz=-Math.cos(P.yaw)*skiff.speed;
 P.px=P.x;P.py=P.y;P.pz=P.z;P.speed=skiff.speed;
 if(!resume){
   if(!plunge)journal.sea.launches++;
   P.stam=Math.max(5,P.stam);P.tired=P.stam<4;
   skiff.impact=plunge?1:.47;
   if(chime){
     skiff.surge=2.29;skiff.speed=Math.min(28,skiff.speed+4.83);
     P.stam=Math.min(P.max,P.stam+19);
     sfx('surf');
   }
   sfx('sail',P.x,P.y,P.z,plunge?1:.65);
   puff(P.x,P.y+.2,P.z,plunge?17:8,'drop');
   onSkiff(plunge?'catch':'set');
 }else skiff.show=1;
}
function vaultSkiff(){
 const bonus=skiff.crest>0;
 if(bonus)journal.sea.crests++;
 skiff.crestFlight=bonus;
 skiff.catching=skiff.airHull=true;skiff.show=1;skiff.chase=0;
 skiff.leap=bonus?1.55:.9;skiff.impact=0;
 setState('air');P.vy=bonus?15.12:9.38;
 P.jbuf=P.coy=P.leap=P.airT=P.dive=0;P.jumped=1;
 P.vx*=bonus?1.085:1;P.vz*=bonus?1.085:1;
 puff(P.x,P.y+.1,P.z,bonus?22:11,'drop');
 sfx(bonus?'breach':'jump');
 onSkiff(bonus?'breach':'leap');
}
function sailStep(dt){
 P.px=P.x;P.py=P.y;P.pz=P.z;
 const w=skiff.wave;
 P.air.x=SKY.dx*SKY.u;P.air.y=0;P.air.z=SKY.dz*SKY.u;
 const helm=clamp(IN.x,-1,1),throttle=clamp(IN.y,-1,1);
 const brake=throttle<-.1||!!IN.use;
 skiff.show=Math.min(1,skiff.show+dt*2.06);
 skiff.impact=Math.max(0,skiff.impact-dt*1.91);
 skiff.shudder=Math.max(0,skiff.shudder-dt*1.8);
 skiff.alarm=Math.max(0,skiff.alarm-dt);
 if(IN.grab||IN.drop){stepAshore(true);return;}
 if(IN.jump){vaultSkiff();return;}
 const fast=IN.sprint&&throttle>.38&&!P.tired&&P.stam>.08;
 if(fast)spend(12.8*dt);
 else if(P.rest>.25){
   P.stam=Math.min(P.stam+dt*(P.tired?12:16),P.max);
   if(P.stam>P.max*.3)P.tired=false;
 }
 P.rest+=dt;P.wet=sat(P.wet+dt*(SKY.rain*.065-.031));
 skiff.helm=damp(skiff.helm,helm,12.7,dt);
 const turn=2.66-.058*Math.min(21,skiff.speed)+(brake?.52:0);
 let yaw=P.yaw-skiff.helm*turn*dt;
 if(IN.lookAtSail&&throttle>.1&&Math.abs(helm)<.032){
   yaw+=clamp(angDiff(IN.cam,yaw)*3.49,-turn,turn)*dt;
 }
 const margin=Math.hypot(P.x,P.z);
 if(margin>TIDE_LIMIT-37){
   const back=Math.atan2(P.x,P.z);
   const align=ss(TIDE_LIMIT-37,TIDE_LIMIT-7,margin);
   if(Math.abs(angDiff(yaw,back))>1.34&&skiff.alarm<=0){onSkiff('turn');skiff.alarm=6;}
   yaw+=clamp(angDiff(back,yaw),-1.72,1.72)*dt*3.95*align;
 }
 P.yaw=skiff.course=Math.atan2(Math.sin(yaw),Math.cos(yaw));
 const x=-Math.sin(yaw),z=-Math.cos(yaw);
 const wind=clamp(SKY.dx*x+SKY.dz*z,-1,1),across=SKY.dx*z-SKY.dz*x;
 skiff.headwind=-wind;
 skiff.trim=damp(skiff.trim,clamp(across*.895,-1,1),5.45,dt);
 const hold=ss(.25,8.4,skiff.speed);
 const along=w.dx*x+w.dz*z;
 const drop=ss(.05,.21,-along)*hold;
 skiff.surf=damp(skiff.surf,drop,4.34,dt);
 const power=12.42+(wind+1)*.39*SKY.u+1.3*Math.abs(across)+skiff.surf*4.21;
 skiff.surge=Math.max(0,skiff.surge-dt);
 const pushed=(fast?4.58:0)+7.81*ss(0,1.77,skiff.surge);
 skiff.boost=damp(skiff.boost,pushed,5.4,dt);
 const goal=(power+skiff.boost)*Math.max(0,throttle);
 skiff.speed=damp(skiff.speed,goal,brake?5.4:throttle>.04?1.63:1.32,dt);
 if(skiff.speed<.025)skiff.speed=0;
 skiff.speed=clamp(skiff.speed,0,30);
 const drift=(brake?.015:.058)*SKY.u*hold;
 P.vx=x*skiff.speed+SKY.dx*drift;P.vz=z*skiff.speed+SKY.dz*drift;
 const nx=P.x+P.vx*dt,nz=P.z+P.vz*dt;
 if(!saltWater(nx,nz)){
   stepAshore();return;
 }
 const ny=seaLevel(nx,nz,w)+.369;
 // A solid prow, so Blot, the wreck, rocks and pier legs are real obstacles.
 // Pressing on without turning then steps the courier off to climb.
 const noseX=nx+x*1.096,noseZ=nz+z*1.096;
 const bow=nearSurface(noseX,ny+.215,noseZ,.612)||nearSurface(nx,ny+.425,nz,.673);
 if(bow){
   const dot=NEAR.nx*x+NEAR.nz*z;
   if(dot<-.024||NEAR.ny>.66){
     skiff.miss+=dt;
     if(skiff.speed>4&&skiff.shudder<=0){
       sfx('knock');puff(noseX,ny,noseZ,6,'drop');skiff.shudder=.7;
     }
     skiff.speed=Math.max(0,skiff.speed*(1-10*dt));
     if(skiff.miss>.306&&throttle>.31)stepAshore();
     return;
   }
 }
 skiff.miss=0;
 if(Math.hypot(nx,nz)>TIDE_LIMIT-1){
   skiff.speed=2;P.yaw=Math.atan2(P.x,P.z);return;
 }
 P.x=nx;P.z=nz;P.y=ny;P.vy=clamp((ny-P.py)/dt,-8,8);
 P.speed=Math.hypot(P.vx,P.vz);
 const top=ss(.079,.276,w.y)*ss(5.2,12.21,P.speed);
 const lift=w.vy+(w.dx*x+w.dz*z)*P.speed;
 skiff.peak=top;
 skiff.crest=top>.47&&lift>-.65?.412:Math.max(0,skiff.crest-dt);
 skiff.pitch=damp(skiff.pitch,clamp(.67*along+.013*lift,-.199,.199),9.13,dt);
 skiff.heel=damp(skiff.heel,clamp(.58*(w.dx*z-w.dz*x)+.34*hold*skiff.helm+.10*across,-.49,.49),5.43,dt);
 if(P.speed>4.3){
   skiff.spray+=dt*P.speed;
   if(skiff.spray>.84){
      skiff.spray-=.84;
      if(P.speed>11||top>.2)puff(nx+.82*x,ny-.21,nz+.82*z,top>.42?3:1,'drop');
   }
 }
}
function takeHelm(dt){
 if(!tideOpen()||P.fade>0){skiff.catching=skiff.airHull=false;skiff.folding=0;return false;}
 const flying=P.state==='air'||P.state==='glide';
 if(!flying||P.carry){skiff.catching=skiff.airHull=false;skiff.folding=0;}
 if(skiff.airHull&&P.state==='glide'){
    skiff.airHull=false;skiff.folding=1;skiff.show=0;
 }
 if(skiff.folding)skiff.folding=Math.max(0,skiff.folding-dt*6.22);
 if(loftedSkiff()){
    IN.grab=IN.use=0;
    skiff.pitch=damp(skiff.pitch,clamp(.55*Math.atan2(P.vy,Math.max(9,P.speed)),-.41,.43),12,dt);
    skiff.heel=damp(skiff.heel,.256*IN.x,6,dt);
    skiff.helm=damp(skiff.helm,IN.x,9,dt);
 }
 skiff.leap=Math.max(0,skiff.leap-dt);
 if(isSailing())sailStep(dt);
 else if(IN.grab&&canSetSail())setSail();
 else if(skiff.catching&&P.vy<=0&&P.y<.87&&saltWater(P.x,P.z)&&P.y<=seaLevel(P.x,P.z)+.35)setSail();
 else return false;
 clearHandPress();
 return true;
}
