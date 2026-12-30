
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
// The crossing is already committed once a dodge or rush has begun.
// Lead just those motions. Do not predict a change of direction from
// the player's stick, or a wind-up that might yet turn into a stagger.
function courtBearing(d,shot,dist){
 const {p,b}=d;
 const crossing=b.state==='strike'&&INK_MOVES[b.move]?.shape==='rush';
 const rolling=p.action==='roll'&&p.age<.48;
 const now=dist>.92?toward(p,b):shot.yaw;
 if(!rolling&&!crossing)return now;
 const lead=CALM?.178:.159;
 const run=rolling?4.85*(ss(0,.48,p.age+lead)-p.step):0;
 const advance=crossing?(ss(0,.93,(b.age+lead)/b.duration)-ss(0,.93,b.age/b.duration))*b.reach:0;
 const x=p.x-b.x+run*p.rollX+Math.sin(b.angle)*advance;
 const z=p.z-b.z+run*p.rollZ+Math.cos(b.angle)*advance;
 const d2=Math.hypot(x,z);
 if(d2<.63)return now;
 const delta=angDiff(Math.atan2(x,z),now);
 const move=ss(.63,2.43,d2)*ss(0,.096,Math.max(rolling?p.age:0,crossing?b.age:0));
 return now+delta*move;
}
function shotOverShoulder(d,dt,cut=false){
 const {b,p}=d,shot=duel.shot;
 const dist=betweenDuelists(d);
 const target=courtBearing(d,shot,dist);
 let mismatch=angDiff(target,shot.yaw);
 if(cut){shot.yaw=target;shot.spin=shot.room=shot.turn=shot.lift=0;}
 else{
   const max=CALM?2.99:4.294;
   // Commit the first turn across the pole when the silhouettes meet.
   if(Math.abs(mismatch)>2.691&&shot.spin*mismatch<-.74)mismatch-=Math.sign(mismatch)*TAU;
   const speed=clamp(8.63*mismatch,-max,max);
   shot.spin=damp(shot.spin||0,speed,26,dt);
   shot.yaw+=shot.spin*dt;
 }
 const z=Math.cos(shot.yaw),x=Math.sin(shot.yaw);
 const narrow=ss(.93,.43,camera.aspect);
 const turn=ss(.34,2.186,Math.abs(mismatch)),far=ss(4,23,dist);
 const turned=shot.turn=damp(shot.turn||0,turn,turn>shot.turn?(CALM?6:12):(CALM?3.94:5.71),dt);
 const lift=CALM?1.65:0;
 // Lower to the courier's shoulder as the hawk lines up. Return
 // to a high, wide view before crossing. Only the lens moves.
 const chase=!CALM&&!duel.study&&!d.index&&b.move==='stoop';
 const sight=chase?(b.state==='wind'?ss(.87,.083,b.duration-b.age):
    b.state==='strike'?ss(.34,.063,b.age):0):0;
 const lean=sight*ss(4.32,9.34,dist)*(1-.58*narrow);
 const radius=7.81+far*1.24+narrow*1.66+lift*.41-lean*1.12;
 const side=1.11-.68*narrow+lean*.93;
 const high=4.78+far*2.16+lift+narrow*1.8+turned*4.69-lean*1.94;
 const focus=clamp(.49*dist,1.684,8.41);
 // Hold the angle long enough to see the other wing cross. The
 // bearing used by the player's stick never turns with the lens.
 const seal=!CALM&&d.events.findLast(e=>e.type==='sealbreak');
 const hold=seal?ss(1.337,.51,d.time-seal.t):0;
 const cutIn=Math.max(hold*.806,!CALM&&p.action==='finish'?Math.sin(Math.PI*ss(0,1,p.age/SWORD_MOVES.finish.span)):0);
 const stamp=Math.max(hold*.824,p.action==='finish'&&!CALM?ss(.009,.51,p.age)*ss(1.045,.583,p.age):0);
 const swing=stamp*(.943-.293*narrow)*(d.index===1?.69:1);
 const along=Math.cos(shot.yaw+swing),across=Math.sin(shot.yaw+swing);
 const dv=1.36*cutIn+1.087*stamp,accent=CALM?0:Math.min(.491,p.hurt*.75+b.flash*.63);
 const offsetX=side+accent*Math.sin(51*d.time);
 const tx=p.x+across*(radius-dv)+offsetX*along,tz=p.z+along*(radius-dv)-offsetX*across;
 const ty=high-cutIn*.81-stamp*1.536+accent*Math.sin(d.time*47);
 const rx=lerp(p.x-x*focus,b.x,turned*.44),rz=lerp(p.z-z*focus,b.z,turned*.44);
 const ry=1.25+cutIn*.19+far*.39+turned*.31;
 const k=cut?1:1-Math.exp(-dt*(turned>.22?18:12.4)),aim=cut?1:1-Math.exp(-dt*19.4);
 shot.eye.lerp(courtEye.set(tx,ty,tz),k);shot.look.lerp(courtLook.set(rx,ry,rz),aim);
 shot.fov=lerp(shot.fov,54.5+narrow*13+far*2+turned*(CALM?3.84:8.12)-cutIn*(8.21-3.51*narrow)-lean*6.74,k);
 courtEye.copy(shot.eye);courtLook.copy(shot.look);
 return shot.fov;
}
// The shoulder rig keeps turning during a pass. Slide a second, local
// frame along its own rails so neither combatant can run off the film.
// This is a camera correction only. The stick still uses the duel yaw.
const courtForward=new THREE.Vector3(),courtRight=new THREE.Vector3(),courtUp=new THREE.Vector3();
const courtFoot=new THREE.Vector3(),courtFace=new THREE.Vector3(),courtSeal=new THREE.Vector3();
function courtRoom(d,dt,fov,third,claws){
 const shot=duel.shot,p=d.p,b=d.b;
 const front=courtForward.copy(courtLook).sub(courtEye).normalize();
 const right=courtRight.set(-front.z,0,front.x).normalize();
 const up=courtUp.crossVectors(right,front);
 const raised=p.action==='dive'&&d.dive?.jump?courtDiveAir(p.age):0;
 const a=courtFoot.set(p.x,1.016+raised,p.z).sub(courtEye);
 const h=d.index===0?2.072:d.index===1?1.676:2.424;
 const g=courtFace.set(b.x,h,b.z).sub(courtEye);
 const ax=a.dot(right),ay=a.dot(up),az=a.dot(front),bx=g.dot(right),by=g.dot(up),bz=g.dot(front);
 // At depth z each side admits a horizontal interval [x - width*z,
 // x + width*z]. Back up just enough that the two intervals overlap.
 const k=Math.tan(fov*Math.PI/360),x=.794*k*camera.aspect,y=.671*k;
 const apart=(u,v,r,s)=>.5*((Math.abs(u-v)+r)/s-az-bz);
 let need=Math.max(apart(ax,bx,1.683,x),apart(ay,by,2.135,y),
    6.16-az,Math.max(7.41,1.12/x)-bz);
 // On a windup the seal faces can rise higher than the crab's
 // eyes. Fit their upper edges below the move name while keeping
 // the courier's feet above the bottom edge, in the same projection.
 let roof=-Infinity,lid=0;
 if(claws){
    lid=k*(camera.aspect<.93?.642:.538-.161*ss(605,343,innerHeight));
    for(const {claw,s} of claws){
       const seal=courtSeal.set(.075*s,.098,-1.162).applyMatrix4(claw.matrixWorld)
          .sub(court.root.position).sub(courtEye);
       roof=Math.max(roof,seal.dot(up)+.623-lid*seal.dot(front));
    }
    need=Math.max(need,(roof-ay+.937-y*az)/(lid+y),(roof-by+1.198-y*bz)/(lid+y));
 }
 let perch=0,reach=0;
 if(third){
    const v=third.at.clone().sub(courtEye);
    perch=v.dot(right);reach=v.dot(front);
    const extra=Math.max(
       ((Math.abs(ax-perch)+.563+third.radius)/x-az-reach)*.5,
       ((Math.abs(bx-perch)+1.12+third.radius)/x-bz-reach)*.5,
       third.radius/x-reach);
    need=lerp(need,Math.max(need,extra),third.weight);
 }
 const room=Math.max(0,need)+Math.max(0,2.72-Math.abs(need))**2/10.88;
 const pull=shot.room=Math.max(room,damp(shot.room||0,room,CALM?3.92:5.16,dt));
 const side=(u,v,lens,edge,lip,aim=0)=>{
    const near=lens*(az+pull)-edge,far=lens*(bz+pull)-lip;
    return clamp(aim,Math.max(u-near,v-far),Math.min(u+near,v+far));
 };
 // Pan toward the angular midpoint before either reaches the crop,
 // with a dead zone to preserve the composition on a straight approach.
 const lean=Math.abs(ax/(az+pull)-bx/(bz+pull))/x;
 const mid=(ax*(bz+pull)+bx*(az+pull))/(az+bz+2*pull);
 let truck=side(ax,bx,x,.563,1.12,mid*ss(.147,1.14,lean));
 if(third){
    const span=Math.max(0,(reach+pull)*x-third.radius);
    const step=clamp(truck,perch-span,perch+span);
    truck=side(ax,bx,x,.563,1.12,lerp(truck,step,third.weight));
 }
 let rise=side(ay,by,y,.937,1.198);
 if(claws){
    // Let the camera settle behind the slam instead of chasing it down.
    const to=Math.max(0,roof-lid*pull);
    shot.lift=Math.max(to,damp(shot.lift||0,to,CALM?4.21:7.55,dt));
    rise=side(ay,by,y,.937,1.198,shot.lift);
 }
 courtEye.addScaledVector(front,-pull).addScaledVector(right,truck).addScaledVector(up,rise);
 courtLook.addScaledVector(front,-pull).addScaledVector(right,truck).addScaledVector(up,rise);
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
 const up=.308+.072*ss(743,579,innerHeight);
 courtFraming(narrow?0:(mini?-.255:-.207)*spread,narrow?up*spread:0);
}
function foldInkTime(d){
 return d.time+(duel.study?.phase==='print'?duel.study.age:0);
}
function pointCourtCamera(d,dt,slide=0,third,claws,print=null){
 const front=mode==='duelReady'||mode==='duelResult';
 const reel=mode==='duelReel',intro=reel&&duel.reel==='arrival';
 const reveal=reel&&duel.reel==='free',review=reel&&duel.reel==='review';
 const tight=camera.aspect<.86;
 const clock=duel.sceneT;
 let fov=51;
 if(print||reel&&duel.edit){
   fov=lastCutLens(print||duel.edit,d);
 }else if(front){
   faceGuardian(d,clock);
   courtEye.copy(portraitEye);courtLook.copy(portraitLook);
 }else if(intro){
   fov=shotOverShoulder(d,dt,true);
   if(!CALM){
     courtRoom(d,dt,fov);
     fov=courtOathLens(d,slide,fov);
   }
   else courtFraming(0,.097*(1-ss(.03,.926,slide)));
 }else if(reveal&&!CALM){
   fov=courtThanksLens(d,slide);
 }else if(reveal){
   const u=ss(0,1,slide),a=d.b.yaw-Math.PI+.16;
   const range=(tight?22:12.15)+u*3;
   courtEye.set(d.b.x+Math.sin(a)*range,2.26+u*3.18,d.b.z+Math.cos(a)*range);
   courtLook.set(d.b.x,2.75+ss(.17,.96,u)*6.71,d.b.z);
   courtFraming(0,.054);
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
   courtFraming(0,0);
   fov=duel.study&&!duel.study.timed?foldLens(duel.study,d,dt,duel.cut):shotOverShoulder(d,dt,duel.cut);
   duel.cut=false;
 }
 if(mode==='duel'&&!CALM){
    const hit=courtRecoil(d,foldInkTime(d));
    const step=d.events.findLast(e=>e.type==='perfect');
    const slip=step?edgeFlex(foldInkTime(d)-step.t):0;
    if(hit){
       const impulse=hit.k;
       fov-=impulse*3.651;
       courtEye.y-=impulse*.229;
       courtLook.x+=hit.side*.129*Math.cos(duel.shot.yaw);
       courtLook.z-=hit.side*.129*Math.sin(duel.shot.yaw);
    }
    fov+=slip*4.827;
    if(!duel.study&&(d.rally||d.pair)){
       const call=d.events.findLast(e=>e.type==='rally');
       if(call?.k===2){
          const age=d.time-call.t;
          const pass=ss(0,call.span*.832,age)*ss(.517+call.span,call.span*.714,age);
          const sway=pass*(.941+.543*ss(.631,1.51,camera.aspect))*call.side;
          courtEye.x+=Math.cos(duel.shot.yaw)*sway;
          courtEye.z-=Math.sin(duel.shot.yaw)*sway;
          courtEye.y-=pass*.893;
          fov-=pass*2.462;
       }
    }
 }
 if(mode==='duel'){
    if(d.p.action==='dive'&&d.dive?.jump)fov=courtDiveLens(d,fov);
    if(!CALM&&!duel.study&&(d.parry||d.rebound||duel.shot.parry))fov=courtParryLens(d,dt,fov);
    if(!CALM&&!duel.study&&d.partner)fov=partnerOrbit(d,fov);
    courtRoom(d,dt,fov,third,claws);
    if(!CALM&&!duel.study&&d.partner)fov=partnerLens(d,fov);
    if(!CALM&&duel.waiting&&duel.race?.cup)fov=cupLens(d,duel.race.cup.full);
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
function drawCourt(d,dt,u=0,print=null){
 const front=!print&&(mode==='duelReady'||mode==='duelResult');
 const reel=mode==='duelReel';
 const entry=reel&&duel.reel==='arrival'?1-ss(.03,.48,u):0;
 const victory=reel&&duel.reel==='free';
 const receive=victory&&!CALM&&u>=giftCut;
 const freed=victory?(CALM?ss(.17,.96,ss(0,1,u)):ss(.161,.584,u)):0;
 const review=reel&&duel.reel==='review',edit=print||reel&&duel.edit;
 const solo=edit&&edit.subject;
 const live=mode==='duel'||review||!!edit&&!solo;
 const t=front||reel&&!review&&!edit?duel.sceneT:d.time;
 ++frameNo;liveT+=dt;U.uTime.value=liveT;
 U.uMe.value.copy(court.root.position);U.uRain.value=0;
 TK.root.visible=scarf.m.visible=tuckFoot.visible=letter.grp.visible=false;
 featherGear.dart.visible=featherGear.gustGroup.visible=false;
 featherGear.slash.clear();turnInk.mesh.visible=false;drawSlipstream.clear();drawGuardianPosts(liveT,false);
 swallow.root.visible=swallow.bits.visible=rainMesh.visible=coverStage.visible=titleDust.visible=false;
 const beat=poseGuardian(d,t,entry,freed);
 if(!d.index)vesperHunt(d,t,beat);
 if(!front&&!CALM&&d.dive?.jump)courtDiveAnswer(d,t,guardians[d.index]);
 if(reel&&duel.reel==='arrival'&&!CALM)courtReply(d,u);
 const rescue=!front&&!duel.study&&(duel.rescue||journal.wick?.fall&&(!journal.duels.kite||duel.score?.first));
 const clear=front&&mode==='duelResult'&&duel.d.outcome==='won';
 // Set the current wing shape before contact, then anchor the cords
 // to the raised wrists in the new camera's frame.
 if(!d.index){
    if(rescue&&!CALM)snareWings(d,guardians[0],freed);
    else for(const feather of guardians[0].feathers)hawkRelease(feather,clear?1:ss(.151,.717,freed));
 }
 settleGuardian(d,entry,freed);
 if(solo===1)poseFencer(d,t);
 pointCourtCamera(d,dt,u,mode==='duel'&&!duel.study?crossShoulder(d,d.dawn?.side||northSide()):null,
    d.index===1&&!duel.study?guardians[1].arms:null,print);
 lightIsland(d.card.light,false);
 courtSky(d,reel&&duel.reel==='arrival'?t-duel.span:t,freed,front);
 const dark=U.uDusk.value;
 keyLight.intensity=1.2+dark*.94;
 if(d.index===2){hemi.intensity*=1.28;sun.intensity*=1.18;}
 fallLeaves.hide();aimSun(...d.card.sky);breathe(liveT);seabirds(liveT,false);
 courtTrim(liveT);
 const snared=snarePlay(d,guardians[0],reel&&duel.reel==='arrival'?t-duel.span:t,freed,rescue&&solo!==1,true);
 if(!d.index&&!snared)sparkBind(guardians[0],t,1,clear?1:ss(.016,.683,freed),true);
 const reverse=mode==='duel'&&d.partner&&!duel.study&&partnerCloseup(d);
 const fencer=solo!==2&&!front&&(!victory||receive||CALM&&u<=.018);
 if(receive||solo===1)guardians[d.index].root.visible=false;
 fightingTuck.root.visible=fightingTuck.foot.visible=fencer;
 const oath=reel&&duel.reel==='arrival'&&!CALM?courtOath(u):null;
 if(receive)poseFencer(courtThanksPlayer(d),t,fightingTuck,courtThanksPose(d.index,u,duel.score?.first||!!d.dawn));
 else if(!fencer)fightingTuck.arc.clear();
 else if(solo!==1)poseFencer(reverse?partnerPortrait(d):d,t,fightingTuck,oath);
 if(edit&&fencer&&duel.score?.first)quillSeals(fightingTuck.blade,journal.duels,d.index);
 if(reverse||solo)inkLayer.mesh.visible=false;else forecastInk(d,t);
 courtSparks(d,t,reverse||solo);
 const read=mode==='duel'&&!d.partner?(duel.study?duelDanger(d):silverRead(d)):null;
 wishCourt(d,t,beat,freed,read);
 vesperSails(d,t,beat,duel.study?null:read,!reverse&&live);
 const seal=mode==='duel'&&!duel.study||review||edit?sealAdvice(d):'';
 // The winning pose is the final simulation tick. Give the spark
 // time to open without stepping the opponent beyond that frame.
 const contact=edit&&edit.at===edit.hero?t+.078:t;
 courtImpacts(d,duel.study?foldInkTime(d):contact,read,live,u,seal);
 showFold(d,review?duel.review:duel.study);
 foldImpression(duel.study,d);
 if(duel.thread&&reel&&duel.reel==='arrival')slingCross(duel.elapsed);
 courtTracing(d,!edit&&live&&!reverse);
 if(mode==='duel'){
    if(duel.study)foldCoach(duel.study);
    else{
       sealPluck(duel,seal);
       cutHud(d,t,read,seal);
    }
 }
 courtRally(d,t,!duel.study&&(live||victory&&!receive&&!!d.pair),
    mode==='duel'&&duel.offer);
 courtParry(d,t,read,!duel.study&&(live||victory&&!receive));
 if(reverse)guardians[d.index].root.visible=false;
 partnerDraw(d,t,!duel.study&&(live||victory&&!receive),reverse);
 renderWorld(null,null,edit&&edit.expose);
}

