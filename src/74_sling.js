/* From Tuck's palm to the knot Vesper is trying to shake loose.
   All the angles below are in the frame of her post. */
let slingStage=null,slingView=null,slingReturn=null;
function slingWindup(q){
 slingReturn=null;
 slingView={q,pos:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov};
}
function slingOff(release=false){
 if(slingCurtain)slingCurtain.root.visible=false;
 if(slingStage)slingStage.root.visible=false;
 const p=guardiansHome[0];
 CAM.tx=P.x;CAM.ty=P.y+1.45;CAM.tz=P.z;
 CAM.yaw=Math.atan2(P.x-p.x,P.z-p.z);
 CAM.pitch=P.state==='glide'?-.334:-.103;CAM.dist=CAM.want;
 CAM.bearing=null;CAM.flyleaf=CAM.castAim=CAM.silk=CAM.idle=0;
 slingView=null;
 slingReturn=release&&!CALM?{
    age:0,yaw:CAM.yaw,pitch:CAM.pitch,
    offset:camera.position.clone().sub(P),rot:camera.quaternion.clone()
 }:null;
}
/* Carry just the old camera's offset for the first fraction of a
   second. Move with the courier and apply the player's look immediately. */
function slingReturnLens(dt){
 const a=slingReturn;
 if(CALM||!a||(a.age+=dt)>=.418){slingReturn=null;return;}
 const k=1-ss(0,.418,a.age);
 const turn=new THREE.Quaternion().setFromEuler(new THREE.Euler(CAM.pitch-a.pitch,CAM.yaw,0,'YXZ'));
 turn.multiply(new THREE.Quaternion().setFromAxisAngle(crewV(0,1,0),-a.yaw));
 const p=camera.position;
 p.lerp(a.offset.clone().applyQuaternion(turn).add(P),k);
 p.y=Math.max(p.y,groundAt(p.x,p.z)+.28);
 camera.quaternion.slerp(turn.multiply(a.rot),k);
}
function slingLens(q){
 const n=q.tick,p=guardiansHome[0],slim=ss(1.21,.39,camera.aspect);
 const calm=CALM?0:1;
 const pull=ss(0,85,n),cut=ss(115,241,n),end=ss(268,375,n);
 const beat=ss(22,86,n)*ss(245,170,n);
 const lift=ss(36,179,n);
 const yaw=Math.atan2(P.x-p.x,P.z-p.z);
 const flare=ss(158,237,n)*ss(340,246,n);
 const swing=calm*(.544*beat-.414*flare)*(1-.517*slim);
 const reach=4.45+1.737*pull+.585*cut-.736*end+slim*(1.855-1.519*flare)-1.814*flare;
 const leap=Math.sin(Math.PI*slingSomersault(q,n));
 const height=1.83+calm*(.775*beat-.971*flare-.628*leap)-.61*end;
 const x=P.x+Math.sin(yaw+swing)*reach,z=P.z+Math.cos(yaw+swing)*reach;
 const y=Math.max(P.y+height,groundAt(x,z)+.671);
 const shoulder=(1.18-.764*slim)*ss(20,103,n)*ss(220,104,n);
 const front=(1.183+.642*lift)*(1-.671*end)+.726*flare;
 const point=crewV(P.x-Math.sin(yaw)*front+Math.cos(yaw)*shoulder,
    P.y+1.599-.489*cut+.836*end+.351*slim-.332*leap*calm,P.z-Math.cos(yaw)*front-Math.sin(yaw)*shoulder);
 camera.position.set(x,y,z);camera.lookAt(point);
 const roll=Math.sin(TAU*slingSomersault(q,n));
 if(!CALM)camera.rotateZ(-beat*.076-.081*roll+.109*flare);
 let fov=57+calm*(beat*11.32+6*end+7.72*flare+2.47*roll)+6.36*slim;
 if(slingView?.q===q&&n<81){
    const k=1-ss(0,81,n);
    const pos=q.dive?slingView.pos.clone().add(crewV(P.x-q.x,P.y-q.y-slingLift,P.z-q.z)):slingView.pos;
    camera.position.lerp(pos,k);
    camera.quaternion.slerp(slingView.rot,k);
    fov=lerp(fov,slingView.fov,k);
 }
 camera.fov=fov;camera.updateProjectionMatrix();
 CAM.tx=P.x;CAM.ty=P.y+1.45;CAM.tz=P.z;
 CAM.yaw=yaw;CAM.pitch=-.122;CAM.dist=reach;CAM.fov=fov;
 CAM.idle=CAM.castAim=CAM.flyleaf=0;
}
function slingWing(b,q){
 const n=q.tick;
 const k=ss(22,145,n)*ss(383,309,n),charge=ss(98,191,n)*ss(294,217,n);
 const tilt=CALM?0:.374*charge-.19*ss(237,263,n);
 const dive=ss(231,321,n);
 b.root.position.lerp(crewV(.35-1.51*dive,6.836+.623*charge-2.54*dive,-.837-.251*dive),k);
 b.root.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(.267-.451*dive,2.397,tilt,'YXZ')),k);
 b.root.scale.lerp(crewV(.867,.867,.867),k);
 for(const {d,arm,wing} of b.feathers){
    arm.rotation.z+=.366*charge*d;
    wing.rotation.y-=.253*d*k;
 }
}
function slingPose(q){
 const {root,body,j}=TK,n=q.tick,h=slingSomersault(q,n);
 const incoming=q.dive?ss(68,0,n):0;
 const span=Math.max(ss(10,124,n),.784*incoming)*ss(363,309,n);
 const lift=q.dive?1:ss(0,44,n),rest=ss(316,378,n),squat=(q.dive?0:ss(0,20,n)*ss(56,26,n))+ss(321,349,n)*ss(383,351,n);
 const hit=q.roll?0:ss(244,288,n)*ss(349,288,n),tuck=Math.sin(Math.PI*h);
 const spin=CALM?0:-TAU*h;
 root.rotation.set(0,(P.yaw-.086*span)*(1-incoming),0,'YXZ');
 body.scale.set(1,1,1);
 body.position.y=.761-.223*squat+.128*tuck;
 body.rotation.set(spin-.418*span+.54*hit-.194*squat,0,.321*hit+.572*tuck,'ZXY');
 j.torso.rotation.set(.062-.116*span-.36*tuck-.213*squat,.329*span-.27*tuck,.04-.148*span);
 j.head.rotation.set(.186+.229*span-.32*tuck-.269*hit,-.271*span,-.083);
 for(const d of [-1,1]){
    const side=d>0?'R':'L';
    j['l'+side].rotation.set(.648*squat+span*(.191+.434*d)+1.238*tuck+.37*hit,0,.214*d);
    j['k'+side].rotation.set(-.076-1.126*squat-span*(.672-.17*d)-.961*tuck,0,0);
 }
 const grip=lift*(1-rest);
 j.aR.rotation.set(.411+grip*(2.013+.353*span-.384*tuck),0,.207+.223*span);
 j.eR.rotation.set(.17+.351*squat+.642*tuck,0,0);
 j.aL.rotation.set(.493-.771*span+.963*tuck+hit,0,-.219-1.261*span+.84*tuck);
 j.eL.rotation.x=.278+.638*tuck;
 if(incoming){
    const fold=ss(32,0,n);
    j.aL.rotation.set(lerp(j.aL.rotation.x,3.094,fold),0,lerp(j.aL.rotation.z,-.451,fold));
    j.aR.rotation.x=lerp(j.aR.rotation.x,3.094,fold);
    j.eR.rotation.x=lerp(j.eR.rotation.x,.26,fold);
 }
}
function slingRig(){
 const root=branch(scene);
 return {root,fan:[],lines:chaseInk(root,10,684),shine:chaseGlows(root,11,110)};
}
function slingSilk(v,a,b,q){
 const n=q.tick,k=(q.dive?1:ss(1,31,n))*ss(368,327,n),t=n*STEP;
 const pull=ss(32,95,n),twist=ss(197,246,n)*ss(314,257,n);
 const gold=slingGrade(q)===2,bright=!!q.roll,ink=bright?(gold?0xffca43:0x86f9fe):0xff4419;
 const end=a.clone().lerp(b,q.dive?1:ss(0,42,n));
 let p=a;
 for(let i=1;i<=34;i++){
    const u=i/34,s=Math.sin(Math.PI*u),theta=u*8.466-t*4.465;
    const r=k*s*(.921*(1-pull)+.231+.285*twist);
    const m=a.clone().lerp(end,u);
    m.x+=r*Math.cos(theta);m.y+=r*Math.sin(theta)-.35*s;m.z+=r*Math.cos(theta-.74);
    const w=k*(.039+.04*u);
    wickStitch(v,p,m,w*1.8,w*1.74,0x4e1231,.95);
    wickStitch(v,p,m,w,w,ink);
    wickStitch(v,p,m,.223*w,.223*w,i%4?0xffc661:0xffffff);
    if(i%5===1){
       const pulse=.6+.33*Math.sin(u*22-t*7);
       v.shine.dot(m.x,m.y,m.z,k*1.772,ink,pulse);
       v.lines.star(m.x,m.y,m.z,.022*k,.143*k,0xffeb9c,pulse,theta*.56);
    }
    p=m;
 }
 v.shine.dot(a.x,a.y,a.z,2.04*k,ink,.771);
 if(k>.01)v.lines.star(a.x,a.y,a.z,.082*k,.291*k,0xfff2d4,.948,2.87*t);
}
function slingDraw(){
 const q=trip.sling;
 if(!q||mode!=='play'&&mode!=='photo'&&mode!=='firstLight'){
    if(slingStage)slingStage.root.visible=false;
    return;
 }
 const v=slingStage??=slingRig();
 v.root.visible=true;
 v.lines.clear();v.shine.clear();
 const b=duelPosts[0].hawk?.bird;
 if(!b){v.root.visible=false;return;}
 const wing=b.feathers.find(a=>a.d>0);
 const to=wing.wing.localToWorld(crewV(wing.d*.686,0,1.186));
 const hand=hillRig?.worn?hillRig.j.hand1:TK.j.eR;
 const from=hand.localToWorld(hillRig?.worn?crewV(.012,0,-.034):crewV(0,-.255,0));
 slingSilk(v,from,to,q);
 slingSweep(v,b,q);
 slingGuard(v,q);
 slingCross(mode==='photo'?-1:(q.tick-slingSpan)*STEP);
 v.lines.finish();v.shine.finish();
}

/* A crescent of red ink leaves the hawk's near wing. The inner rim
   reaches the unrolled courier's chest on the strike tick. */
function slingSweep(v,b,q){
 const n=q.tick;
 if(n<89||n>349)return;
 const wing=b.feathers.find(a=>a.d<0);
 const pin=wing.wing.localToWorld(crewV(-1.98,0,.882));
 const base=slingPlace({...q,roll:0},slingStrike);
 const yaw=base.yaw,c=Math.cos(yaw),s=Math.sin(yaw);
 const strike=crewV(base.x,base.y+1.193,base.z);
 const arc=ss(132,slingStrike,n),moment=ss(slingStrike,297,n);
 const release=ss(slingStrike,306,n);
 const mid=pin.clone().lerp(strike,arc);
 mid.y+=Math.sin(arc*Math.PI)*1.132;
 mid.x+=moment*s*3.4;mid.z+=moment*c*3.4;
 const width=.439+ss(92,234,n)*4.91;
 const tense=ss(93,143,n)*ss(294,258,n);
 const k=ss(138,244,n);
 const open=q.roll?ss(0,58,n-q.roll):0;
 const silver=n>=slingSilver,shine=silver?0x89ffff:0xff9831;
 const dye=silver?0x62e8f1:0xff3013;
 for(const d of [-1,1]){
    const gap=open*(.191+moment*2.131);
    let a=mid.clone().add(crewV(d*c*gap,0,-d*s*gap));
    for(let j=1;j<=21;j++){
       const f=j/21,x=width*f+gap;
       const z=-2.26*f*f;
       const p=mid.clone().add(crewV(c*d*x+s*z,d*(.44*f+.267*release)+.729*f*f,-s*d*x+c*z));
       const u=tense*(.198+.119*k+.049*Math.sin(j*3.175))*(1-f*.81);
       wickStitch(v,a,p,u,u*.947,0x140c29,.951*tense);
       wickStitch(v,a,p,u*.6,u*.551,dye,tense);
       wickStitch(v,a,p,u*.236,u*.16,0xfff4c9,tense);
       if(j%3===1){
          const tail=p.clone().add(crewV(-s*1.083,-d*.212,-c*1.083));
          wickStitch(v,p,tail,u*.473,.021,dye,tense,0);
          v.shine.dot(p.x,p.y,p.z,1.972+.771*k,shine,tense*.636);
       }
       a=p;
    }
 }
 if(n>=slingStrike){
    const burst=sat((n-slingStrike)/100),f=1-burst;
    const good=q.roll&&slingGrade(q)===2;
    const tint=good?0xfade59:q.roll?0x6af8ff:0xff963b;
    for(let j=0;j<33;j++){
       const a=j*2.399962,step=.41+hash2(j,715);
       const r=burst*(3.423+step*3.751);
       const p=strike.clone().add(crewV(Math.sin(a)*r,step*6.882*burst-4.64*burst*burst,Math.cos(a)*r));
       const tail=strike.clone().lerp(p,.739);
       const power=f*ss(.012,.212,burst)*ss(.613,3.219,p.distanceTo(camera.position));
       const w=.052*power*(.46+step);
       wickStitch(v,p,tail,w,.002,j%4?tint:0xfff2e3,power,.02);
       v.lines.star(p.x,p.y,p.z,w*.577,w*2.348,0xfff7ca,power,a+3*burst);
       v.shine.dot(p.x,p.y,p.z,1.078*(.793+step),tint,.214*power);
    }
 }
}

/* Leave folded edges in the wake of a real somersault. If the
   sweep gets through, Vesper puts her feathers between us and it. */
function slingGuard(v,q){
 const n=q.tick;
 for(const r of v.fan)r.mesh.visible=false;
 if(n<154||n>357||CALM)return;
 const t=n*STEP;
 if(q.roll){
    const top=Math.max(slingStrike,q.roll+28);
    const power=ss(q.roll,q.roll+16,n)*ss(top+75,top+35,n);
    if(power<=0)return;
    const gold=slingGrade(q)===2;
    const tint=gold?0xffd555:0x82fbff;
    const trail=[null,null];
    for(let i=0;i<=25;i++){
       const f=i/25,u=Math.max(q.roll,n-f*48);
       const a=slingPlace(q,u),spin=slingSomersault(q,u)*TAU;
       for(let j=0;j<2;j++){
          const d=j?1:-1;
          const roll=spin+d*.178;
          const p=crewV(.593*d,1+.957*Math.cos(roll),-1.24*Math.sin(roll))
             .applyAxisAngle(crewV(0,1,0),a.yaw).add(a);
          const w=(.011+.101*(1-f))*power;
          if(i){
             wickStitch(v,trail[j],p,w,w*.95,tint,power*(1-f)*.82);
             wickStitch(v,trail[j],p,w*.47,w*.41,0xfffbe4,power*(1-f));
          }else v.shine.dot(p.x,p.y,p.z,1.462,tint,power*.51);
          trail[j]=p;
       }
    }
    return;
 }
 const k=ss(237,268,n)*ss(339,295,n);
 if(!k)return;
 for(let j=0;j<=6;j++){
    const d=j/3-1;
    const r=v.fan[j]??=plumeRig(true);
    const m=r.mesh;
    if(m.parent!==v.root)v.root.add(m);
    m.visible=true;
    const alpha=d*(.388+1.101*k);
    const foot=crewV(.244*d,.417,-.442-.372*k).applyAxisAngle(crewV(0,1,0),P.yaw);
    m.position.copy(foot).add(P);
    m.rotation.set(-.037+.547*(1-k),P.yaw+.483*d,-alpha-.161,'YXZ');
    m.scale.setScalar(k*(6.17-.64*d*d));
    plumeFlex(r,t,.39,.112);
    const tip=r.j.vane8.localToWorld(crewV(0,.058,0));
    v.shine.dot(tip.x,tip.y,tip.z,1.533,0x8eeeff,.641*k);
    v.lines.star(tip.x,tip.y,tip.z,.028*k,.211*k,0xf4fff9,.745*k,j+2.831*t);
 }
}
