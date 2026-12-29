
/* Camera positions are court-relative. The horizon and the distant Mount
   Quire below it stay in the same world space as the rest of the island. */
const courtEye=new THREE.Vector3(),courtLook=new THREE.Vector3();
const portraitEye=new THREE.Vector3(),portraitLook=new THREE.Vector3();
function courtFraming(dx,dy){
 if(!dx&&!dy){
    if(camera.view?.enabled)camera.clearViewOffset();
    return;
 }
 const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
 camera.setViewOffset(w,h,w*dx,h*dy,w,h);
}
function shotOverShoulder(d,dt,cut=false){
 const {b,p}=d,shot=duel.shot;
 const dist=betweenDuelists(d);
 const target=dist>.92?toward(p,b):shot.yaw;
 const mismatch=angDiff(target,shot.yaw);
 if(cut)shot.yaw=target;
 else{
   const max=(CALM?2.96:4.67)*dt;
   shot.yaw+=clamp(mismatch*(1-Math.exp(-dt*9.7)),-max,max);
 }
 const z=Math.cos(shot.yaw),x=Math.sin(shot.yaw);
 const narrow=ss(.93,.43,camera.aspect);
 const turned=ss(.44,2.31,Math.abs(mismatch)),far=ss(4,23,dist);
 const lift=CALM?1.65:0;
 const radius=7.81+far*1.24+narrow*1.66+lift*.41;
 const side=1.11-.68*narrow;
 const high=4.78+far*2.16+lift+narrow*1.8+turned*4.69;
 const focus=clamp(.49*dist,1.684,8.41);
 const cutIn=!CALM&&p.action==='finish'?Math.sin(Math.PI*ss(0,1,p.age/SWORD_MOVES.finish.span)):0;
 const dv=1.36*cutIn,accent=CALM?0:Math.min(.491,p.hurt*.75+b.flash*.63);
 const offsetX=side+accent*Math.sin(51*d.time);
 const tx=p.x+x*(radius-dv)+offsetX*z,tz=p.z+z*(radius-dv)-offsetX*x;
 const ty=high-cutIn*.81+accent*Math.sin(d.time*47);
 const rx=lerp(p.x-x*focus,b.x,turned*.44),rz=lerp(p.z-z*focus,b.z,turned*.44);
 const ry=1.25+cutIn*.19+far*.39+turned*.31;
 const k=cut?1:1-Math.exp(-dt*(turned>.22?18:12.4)),aim=cut?1:1-Math.exp(-dt*19.4);
 shot.eye.lerp(courtEye.set(tx,ty,tz),k);shot.look.lerp(courtLook.set(rx,ry,rz),aim);
 shot.fov=lerp(shot.fov,54.5+narrow*13+far*2+turned*9.8-cutIn*4.7,k);
 courtEye.copy(shot.eye);courtLook.copy(shot.look);
 return shot.fov;
}
function faceGuardian(d,t,spread=1){
 const a=camera.aspect,narrow=a<=.9&&innerHeight>=520;
 const pan=CALM?0:Math.sin(t*.371)*.143;
 const b=d.b,x=b.x,z=b.z;
 const yaw=b.yaw-Math.PI+.26+pan;
 const width=[11.4,10.97,10.79][d.index];
 const mini=innerHeight<541&&!narrow;
 const size=Math.max(1,((narrow?1.14:mini?2.58:2.1)/a));
 const range=Math.max(9.3,width*.917*size);
 const point=[2.49,2.27,2.86][d.index];
 portraitEye.set(x+Math.sin(yaw)*range,point+range*(.138+pan*.21),z+Math.cos(yaw)*range);
 portraitLook.set(x,point,z);
 courtFraming(narrow?0:(mini?-.255:-.207)*spread,narrow?.308*spread:0);
}
function pointCourtCamera(d,dt,slide=0){
 const front=mode==='duelReady'||mode==='duelResult';
 const reel=mode==='duelReel',intro=reel&&duel.reel==='arrival';
 const reveal=reel&&duel.reel==='free',review=reel&&duel.reel==='review';
 const tight=camera.aspect<.86;
 const clock=duel.sceneT;
 let fov=51;
 if(front){
   faceGuardian(d,clock);
   courtEye.copy(portraitEye);courtLook.copy(portraitLook);
 }else if(intro){
   const mix=ss(.03,.926,slide);
   fov=shotOverShoulder(d,dt,true);
   if(!CALM){
     const a=1-mix,b=d.b;
     const yaw=.415*a+Math.sin(slide*Math.PI)*.475;
     const range=(tight?21.01:11.16)+a*1.53;
     portraitEye.set(b.x+Math.sin(yaw)*range,2.27+2.63*a,b.z+Math.cos(yaw)*range);
     portraitLook.set(b.x,2.49+.96*a,b.z);
     courtEye.lerp(portraitEye,a);courtLook.lerp(portraitLook,a);
     courtEye.y+=Math.sin(mix*Math.PI)*2.516;
     fov=lerp(51,fov,mix);
   }
   courtFraming(0,.097*(1-mix));
 }else if(reveal){
   const u=ss(0,1,slide),a=d.b.yaw-Math.PI+(CALM?.16:-.34+u*.891);
   const range=(tight?22:12.15)+u*3;
   courtEye.set(d.b.x+Math.sin(a)*range,2.26+u*3.18,d.b.z+Math.cos(a)*range);
   courtLook.set(d.b.x,2.75+ss(.17,.96,u)*6.71,d.b.z);
   courtFraming(.171*giftFraming(slide),.054+.089*(CALM?0:ss(.811,.45,camera.aspect)*ss(.287,.623,slide)));
 }else if(review){
   const q=duel.review;
   const angle=q.yaw,c=Math.cos(angle),s=Math.sin(angle);
   // Fix this angle for the whole review. Crossing through the guardian
   // cannot flip the screen direction while the proposed dodge is visible.
   const r=tight?11.55:9.66,focus=.14;
   const x=lerp(d.p.x,d.b.x,focus),z=lerp(d.p.z,d.b.z,focus);
   courtEye.set(x+s*r,tight?16.31:12.91,z+c*r);
   courtLook.set(x,.56,z);
   courtFraming(0,.036);fov=tight?59:51;
 }else{
   courtFraming(0,0);fov=shotOverShoulder(d,dt,duel.cut);duel.cut=false;
 }
 if(mode==='duel'&&!CALM){
    const hit=courtRecoil(d,d.time);
    const step=d.events.findLast(e=>e.type==='perfect');
    const slip=step?edgeFlex(d.time-step.t):0;
    if(hit){
       const impulse=hit.k;
       fov-=impulse*3.651;
       courtEye.y-=impulse*.229;
       courtLook.x+=impulse*hit.side*.129*Math.cos(duel.shot.yaw);
       courtLook.z-=impulse*hit.side*.129*Math.sin(duel.shot.yaw);
    }
    fov+=slip*4.827;
 }
 camera.position.copy(courtEye).add(court.root.position);
 camera.lookAt(courtLook.add(court.root.position));
 camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
/* A pair of rails and the point of an arrow trace a verified alternative
   dodge. The arrow appears early enough to read before the replayed hit. */
const escapeArrow=(()=>{
 const group=branch(court.root);
 group.visible=false;
 const floor=new THREE.Shape();
 floor.moveTo(-.159,0);floor.lineTo(.159,0);floor.lineTo(.159,.68);
 floor.lineTo(.497,.61);floor.lineTo(0,1);floor.lineTo(-.497,.61);floor.lineTo(-.159,.68);floor.closePath();
 const paper=new THREE.ShapeGeometry(floor).rotateX(-Math.PI/2);
 const under=new THREE.Mesh(paper,new THREE.MeshBasicMaterial({color:0x113549,depthWrite:false,depthTest:true,transparent:true}));
 const mark=new THREE.Mesh(paper,new THREE.MeshBasicMaterial({color:0x7bffed,depthWrite:false,depthTest:true,transparent:true}));
 under.renderOrder=201;mark.renderOrder=202;
 group.add(under,mark);
 return {group,under,mark};
})();
function showFold(d,review){
 const {group,under,mark}=escapeArrow;
 const k=review?.fold;
 group.visible=!!k&&d.real>k.when-1.04&&d.real<k.when+.454;
 if(!group.visible)return;
 const [x,z]=k.path[0],[bx,bz]=k.path.at(-1);
 const r=Math.hypot(bx-x,bz-z);
 group.position.set(x,.167,z);group.rotation.y=Math.atan2(x-bx,z-bz);
 under.scale.set(1.62,1,r);
 mark.scale.set(1.211,1,r*.882);mark.position.z=-.085;
 const v=ss(-1.04,-.69,d.real-k.when)*(1-ss(.19,.45,d.real-k.when));
 under.material.opacity=.946*v;mark.material.opacity=v;
}
function drawCourt(d,dt,u=0){
 const front=mode==='duelReady'||mode==='duelResult';
 const reel=mode==='duelReel';
 const entry=reel&&duel.reel==='arrival'?1-ss(.03,.48,u):0;
 const freed=reel&&duel.reel==='free'?ss(.17,.96,ss(0,1,u)):0;
 const review=reel&&duel.reel==='review';
 const t=front||reel&&!review?duel.sceneT:d.time;
 ++frameNo;liveT+=dt;U.uTime.value=liveT;
 U.uMe.value.copy(court.root.position);U.uRain.value=0;
 TK.root.visible=scarf.m.visible=tuckFoot.visible=letter.grp.visible=false;
 featherGear.dart.visible=featherGear.gustGroup.visible=false;
 featherGear.slash.clear();turnInk.mesh.visible=false;drawSlipstream.clear();drawGuardianPosts(liveT,false);
 swallow.root.visible=swallow.bits.visible=rainMesh.visible=coverStage.visible=titleDust.visible=false;
 pointCourtCamera(d,dt,u);
 lightIsland(d.card.light,false);
 const dark=U.uDusk.value;
 keyLight.intensity=1.2+dark*.94;
 if(d.index===2){hemi.intensity*=1.28;sun.intensity*=1.18;}
 fallLeaves.hide();aimSun(...d.card.sky);breathe(liveT);seabirds(liveT,false);
 poseGuardian(d,t,entry,freed);courtTrim(liveT);
 if(d.index===0){
    const clear=mode==='duelResult'&&duel.d.outcome==='won';
    sparkBind(guardians[0],t,1,clear?1:ss(.016,.683,freed),true);
 }
 const fencer=!front&&!(reel&&duel.reel==='free'&&u>.018);
 fightingTuck.root.visible=fightingTuck.foot.visible=fencer;
 if(fencer)poseFencer(d,t);
 else fightingTuck.arc.clear();
 forecastInk(d,t);
 courtSparks(d,t);
 const read=mode==='duel'?duelDanger(d):null;
 courtImpacts(d,t,read,mode==='duel'||review,u);
 showFold(d,review?duel.review:null);
 if(mode==='duel')cutHud(d,t,read);
 renderWorld();
}

