/* Flyleaf. Start close enough to see who has followed the letter,
   then open the frame for the real turn. The camera used to resolve
   the controls, the wind and the train never moves with this shot. */
let wingmate=null,wingmateArt=null,wingmateCut=null;
function wingmateSide(){
 if(!isAdventure()||trip.trial>=0||!canUseGifts()||CALM||!classAvailable()||
    trip.star||trip.sling||trip.north||trip.stair||trip.noon||wildEngaged()||
    inMora()||inQuayGlass()||P.burning||P.stun>0||thought.active)return 0;
 const side=journal.wick?.fall?.side;
 return side===1||side===-1?side:0;
}
function wingmateOf(q){
 return wingmate&&wingmate.q===q&&wingmate.side===wingmateSide()?wingmate:null;
}
function wingmateEvent(event,q){
 if(event==='begin'){
    const side=wingmateSide(),prior=wingmate;
    wingmate=side?wingmateCourse(q,P,side):null;
    if(wingmate){
       wingmate.start=clock-4.2;
       wingmate.book=journal;
    }
    if(wingmate&&prior?.q&&!prior.q.gates){
       wingmate.start=prior.start;
       wingmate.free=prior.free;wingmate.framed=prior.framed;
    }
    return;
 }
 if(event!=='caught'&&event!=='missed')return;
 const w=wingmateOf(q);
 if(!wingmateScore(w,q))return;
 wingmateHatch(w);
 wingmateSound(w,'pair');
}
function wingmateRead(){
 const q=trip.classRun;
 if(!q||wingmate?.q!==q)wingmate=null;
 if(!q)return;
 if(!q.gates&&!wingmate&&q.armed<51&&trip.thermal>0){
    const side=wingmateSide();
    if(side)wingmate={q,side,start:clock-q.armed*STEP,heard:false};
 }
 const w=wingmateOf(q);
 if(!w||q.gates)return;
 if(!w.heard&&q.armed>=104){
    w.heard=true;
    if(q.armed<126)wingmateSound(w,'call');
 }
}
function wingmateFrame(w,q){
 const n=wingmateClock(q);
 if(!q.gates)return wingmateClimb(w.side,P,Math.min(n*STEP,4.2));
 return wingmateTravel(w,n,P);
}
function wingmateShot(t,aspect,yaw,side){
 const close=ss(.39,1.63,t)*ss(3.991,2.515,t);
 const lean=ss(.217,1.47,t)*ss(3.694,2.093,t);
 const open=ss(2.386,4.147,t);
 const bank=ss(.041,.816,t)*ss(3.819,2.431,t);
 const slim=ss(1.357,.549,aspect);
 const axis=yaw+side*(.119+.082*(1-slim))*lean;
 const pitch=lerp(.109-.17*bank+.227*close,-.21,open);
 const aimX=side*lerp(1.847,1.648,slim)*bank,aimY=1.683+.396*open+.186*close;
 const radius=Math.max(lerp(4.732,3.014,close)+.74*open,(4.144+.69*lean)/aspect);
 return {axis,pitch,aimX,aimY,radius,tilt:side*.053*lean};
}
// Folding the letter can remove the whole course on one tick. Hand
// back to the island from the last actual eye, relative to Tuck.
function wingmateRelease(c){
 const t=clock-c.tick;
 if(t<0||t>.371||c.book!==journal||CALM||P.fade||P.on||trip.cut||
    P.state!=='air'&&P.state!=='glide')return;
 const eye=crewV(P.x,P.y+1.43,P.z);
 const delta=c.delta,span=delta.length();
 const dir=delta.clone().normalize();
 const room=rayHit(eye.x,eye.y,eye.z,dir.x,dir.y,dir.z,span+.16);
 const u=ss(.371,0,t)*ss(.862,1,room/span);
 if(u<.001)return;
 camera.position.lerp(eye.add(delta),u);
 camera.quaternion.slerp(c.turn,u);
 wingmateCut=c;
}
function wingmateLens(dt){
 const release=wingmateCut;
 wingmateCut=null;
 wingmateRead();
 const w=wingmate,q=trip.classRun;
 if(!w||!wingmateOf(q)){
    if(release)wingmateRelease(release);
    return;
 }
 const t=clock-w.start;
 if(t<0||t>8.91)return;
 const fall=q.gates?ss(2.016,.073,q.tick*STEP):ss(6.83,4.66,t);
 const enter=ss(.004,.642,t);
 if(t>.107&&(CAM.idle<.1||CAM.bearing||wantsAim()))w.free=true;
 const hands=!w.free&&Math.abs(CAM.pitch)<.427&&Math.abs(angDiff(CAM.yaw,0))<.891&&
    !wingmateBusy()&&P.dive<.18&&!trip.cut;
 if(hands)w.framed=damp(w.framed??1,1,4.58,dt);
 else w.framed=damp(w.framed??0,0,13.6,dt);
 const k=fall*enter*w.framed;
 if(k<.001)return;
 const aspect=camera.aspect;
 const {axis,pitch,aimX,aimY,radius,tilt}=wingmateShot(t,aspect,CAM.yaw,w.side);
 const dist=radius/Math.tan(.5*camera.fov*DEG);
 const eye=crewV(P.x+aimX,P.y+aimY,P.z);
 const x=Math.sin(axis)*Math.cos(pitch),z=Math.cos(axis)*Math.cos(pitch);
 const origin=crewV(P.x,P.y+1.43,P.z);
 const offset=crewV(x,-Math.sin(pitch),z).multiplyScalar(dist).add(eye).sub(origin);
 const reach=offset.length();
 offset.normalize();
 const hit=rayHit(origin.x,origin.y,origin.z,offset.x,offset.y,offset.z,reach+.13);
 const safe=k*ss(.743,.999,hit/reach);
 if(safe<.001)return;
 const at=origin.addScaledVector(offset,Math.min(reach,hit-.13));
 at.y=Math.max(at.y,groundAt(at.x,at.z)+.332,.41);
 const prev=camera.quaternion.clone(),pos=camera.position.clone();
 camera.position.copy(at);camera.lookAt(eye);
 camera.rotateZ(tilt);
 camera.position.lerpVectors(pos,at,safe);
 camera.quaternion.copy(prev.slerp(camera.quaternion,safe));
 wingmateCut={book:journal,tick:clock,turn:camera.quaternion.clone(),
    delta:camera.position.clone().sub(crewV(P.x,P.y+1.43,P.z))};
}
function wingmateBusy(){
 return CAM.castAim>.015||CAM.silk>.02||CAM.cliff>.14||CAM.dist<4.23||CAM.want<5.16||CAM.want>9.14;
}
/* Leave a little wake at each cheek, so the turn can still be read
   across the red roofs of the Lantern Line. */
function wingmateBuild(){
 const root=branch(scene);
 return {root,pair:[],lines:chaseInk(root,13,862),shine:chaseGlows(root,14,93)};
}
function wingmateWake(v,r,w,a,time){
 const hue=w.side<0?0x59ecff:0xff5a1f;
 const stamp=w.q;
 const coat=w.paired>=3?0xffd35a:0xfff3bb;
 if(v.w!==w||!v.prev||time<v.prev||time-v.prev>.156){
    v.history=[[],[]];v.w=w;
 }
 v.prev=time;
 for(let i=0;i<2;i++){
    const h=v.history[i],p=replyCheek(r,w.side,i*2-1);
    if(!h.length||time-h[0].time>.008)h.unshift({time,p});
    if(h.length>84)h.pop();
    let b=p,alpha=1;
    for(const point of h){
       const age=time-point.time;
       if(age>.619)break;
       const k=ss(.607,.141,age);
       const color=i?hue:coat,len=w.paired>=3?.043:.028;
       wickStitch(v,b,point.p,len*alpha,len*k,color,.86*alpha,.86*k);
       wickStitch(v,b,point.p,.012*alpha,.012*k,0xfff8dd,alpha,k);
       b=point.p;alpha=k;
    }
    v.shine.dot(p.x,p.y,p.z,.731+a.glow,hue,.37+.446*a.glow);
 }
 if(!stamp.gates)return;
 const n=wingmateClock(stamp);
 for(let j=0;j<stamp.gates.length;j++){
    const g=stamp.gates[j],dt=(n-g.due)*STEP;
    if(dt<-.64||dt>.86||n<7)continue;
    const match=w.bits&1<<j,k=ss(-.625,-.223,dt)*ss(.749,.183,dt);
    const center=w.road[j+1],rise=ss(0,.697,dt);
    const silver=Math.abs(n-g.due)<=wingmateWindow;
    const c=match?0xffea96:silver?0xe6ffff:hue;
    const rad=.213+.921*ss(.047,-.591,dt)+rise*(match?4.96:1.561);
    const side=crewV(-g.nz,0,g.nx).normalize(),up=crewV(g.nx,g.ny,g.nz).cross(side).normalize();
    for(let i=0;i<14;i++){
       const t=i*TAU/14+.812*dt,b=1-ss(.26,.74,dt);
       const p=crewV(center.x,center.y,center.z).addScaledVector(side,rad*Math.cos(t)).addScaledVector(up,rad*Math.sin(t));
       const h=(match?.244:.137)*k;
       v.lines.star(p.x,p.y,p.z,h*.228,h*(i%2?1:.53),c,b*k,t+dt*3.3);
       v.shine.dot(p.x,p.y,p.z,.688,c,b*k*(i%2?.521:.265));
    }
 }
}
function wingmateDraw(){
 const q=trip.classRun;
 if(wingmateArt)wingmateArt.root.visible=false;
 if(!q||wingGlass.active||!['play','pause','photo'].includes(mode))return;
 const w=wingmateOf(q);
 if(!w)return;
 const pose=wingmateFrame(w,q);
 if(pose.span<.026)return;
 const v=wingmateArt||(wingmateArt=wingmateBuild());
 const i=+(pose.side<0),side=pose.side;
 v.root.visible=true;
 if(v.pair[1-i])v.pair[1-i].mesh.visible=false;
 const r=v.pair[i]||(v.pair[i]=replySchool(v.root,side));
 const t=clock-w.start;
 const {at,yaw,pitch,bank,span,drive,glow,steer}=pose;
 const eye=crewV(at.x,at.y,at.z),near=camera.position.distanceTo(eye);
 const alpha=mode==='photo'?1:ss(.98,3.53,near);
 const size=span*alpha;
 if(size<.023){v.root.visible=false;return;}
 replyGuide(r,side,eye,yaw,pitch,bank,size,t,drive,glow,steer,false);
 v.lines.clear();v.shine.clear();
 wingmateWake(v,r,w,pose,t);
 v.lines.finish();v.shine.finish();
}
