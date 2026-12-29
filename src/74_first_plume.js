/* A keepsake the opening has already earned. The flight and the
   guardian seal are the only records. No new inventory or save key. */
let plumePiece=null;
function plumeIsland(view){
 return view==='play'||view==='pause'||view==='photo'||view==='ignite';
}
function plumeLanding(){
 return !CALM&&!hillClassic&&mode==='firstLight'&&sparkFlight.q.t>=sparkLand;
}
function plumeNew(){
 const root=branch(scene);
 return {root,lines:chaseInk(root,16,340),shine:chaseGlows(root,17,76),plumes:[]};
}
function plumeBand(hat,classic){
 const at=classic?crewV(.177,.026,-.162):crewV(.144,.025,-.258);
 return hat.localToWorld(at);
}
function plumeWear(time){
 if(plumePiece)plumePiece.root.visible=false;
 if(!TK.root.visible)return;
 const opening=mode==='firstLight'&&sparkFlight?.q;
 const island=plumeIsland(mode)&&canUseGifts()&&!isHeronZone()&&!wingGlass.active&&!passage&&!inQuayGlass();
 const q=opening||island&&journal.wick?.fall;
 if(!q||opening&&(CALM||!q.save||q.saveAge<1.14||hillClassic))return;
 const free=!opening&&!!journal.duels.kite;
 const v=plumePiece||(plumePiece=plumeNew());
 const r=v.plumes[+free]||(v.plumes[+free]=plumeRig(free));
 const {mesh}=r;
 if(mesh.parent!==v.root)v.root.add(mesh);
 v.root.visible=true;
 v.plumes.forEach(m=>m.mesh.visible=m===r);
 v.lines.clear();v.shine.clear();
 if(opening&&q.t<sparkLand)plumeFlight(v,r,q,camera,sparkStage.hawk);
 else{
    const classic=!hillRig?.worn,hat=classic?TK.j.hat:hillRig.j.hat;
    const age=opening?q.t-sparkLand:3;
    const t=CALM?0:opening?age:time+3.4;
    const at=plumeBand(hat,classic);
    const wind=CALM?0:opening?.368:Math.min(.981,.162+P.speed*.057);
    const hinge=CALM?0:P.state==='glide'?.73:P.state==='climb'?.21:0;
    const size=(classic?.68:.796)*hat.getWorldScale(crewV()).x;
    const rotation=hat.getWorldQuaternion(new THREE.Quaternion());
    rotation.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(
       .219+hinge+.086*wind*Math.sin(5.41*t),-.139,-.821-.217*hinge+.079*wind*Math.sin(4.51*t),'ZYX')));
    mesh.position.copy(at);mesh.quaternion.copy(rotation);mesh.scale.setScalar(size);
    plumeFlex(r,t,wind,hinge);
    if(opening&&age<2.186)plumeBeach(v,r,hillRig,age,at,size);
    if(!opening&&free&&trip.tailwind>0&&!CALM)plumeSpark(v,r,t,.84,true);
 }
 v.lines.finish();v.shine.finish();
}
function plumeSpark(v,r,t,weight,free=false){
 const tip=r.j.vane8.localToWorld(crewV(0,.071,0)),col=free?0xc4ffff:0xfff1b6;
 const {x,y,z}=tip,h=.041+.027*Math.cos(t*15.938);
 v.shine.dot(x,y,z,.53*r.mesh.scale.x,free?0x59ebff:0xffb31b,weight);
 v.lines.star(x,y,z,.009,h,col,weight,t*2.913);
}
// Keep the quill in the same place on the screen through two reverses.
// Carry the turn through the first cut in view space. For the second,
// look ahead to the exact pose in the opening frame on Flyleaf Beach.
function plumeDrop(t,aspect){
 const slim=1-ss(.472,1.21,aspect),pad=ss(.268,.087,t);
 const sway=ss(.31,.579,t)*ss(.827,.565,t);
 return {
    p:crewV(.722+.048*Math.sin(7*t)-.264*slim,1.602-.381*t+.235*slim,-.615),
    spin:new THREE.Quaternion().setFromEuler(new THREE.Euler(
       .116+.657*pad,.178+.556*pad,-.385-.114*sway-(1.616+.326*slim)*pad,'ZYX')),
    size:1.116-.274*slim
 };
}
function plumeCut(v,aspect){
 if(v.cut?.aspect===aspect)return v.cut;
 const lens=new THREE.PerspectiveCamera(58,aspect);
 plumeOrbit(0,{home:crewV(),back:lens.quaternion},lens,crewV());
 lens.updateMatrixWorld();
 const card=plumeDrop(0,aspect);
 lens.worldToLocal(card.p);
 card.spin.premultiply(lens.quaternion.clone().invert());
 const h=-card.p.z*Math.tan(lens.fov*DEG*.5);
 card.p.multiplyScalar(1/h);
 card.size/=h;
 card.aspect=aspect;
 return v.cut=card;
}
function plumeFlight(v,r,q,lens,h){
 const {mesh}=r,d=q.side,t=q.t;
 const narrow=1-ss(.464,1.294,lens.aspect);
 const tick=q.saveAge,reverse=sparkClose(q);
 const pinch=ss(1.137,1.832,tick),turn=ss(1.217,2.788,tick);
 const near=ss(1.335,2.151,tick)*ss(3.713,2.194,tick);
 const reach=ss(32.877,sparkLand,t),dive=ss(30.447,32.016,t);
 const drift=ss(31.537,33.571,t);
 const x=-d*(.611-.143*Math.sin(Math.PI*turn)+.041*Math.sin(4.34*tick)*dive);
 const y=.141+.164*Math.sin(turn*5.893)-.356*turn-.313*dive+.063*Math.cos(4.231*tick)*dive;
 const z=1.432+(reverse?2.347:3.864)*(1-near);
 const cut=plumeCut(v,lens.aspect);
 const half=z*Math.tan(lens.fov*DEG*.5);
 const eye=crewV(lerp(x*Math.min(1.411,lens.aspect),cut.p.x,drift),lerp(y,cut.p.y,reach),0).multiplyScalar(half);
 eye.z=-z;eye.applyMatrix4(lens.matrixWorld);
 const scale=half*lerp((.51+.624*near-.15*dive)*(1-.558*narrow),cut.size,reach);
 const start=finHook(h,-d);
 const path=reverse?sparkPass(start,eye,pinch,lens):1;
 mesh.position.copy(start).lerp(eye,path);
 const twist=.213+d*(tick*4.694-.24);
 const roll=new THREE.Quaternion().setFromEuler(new THREE.Euler(
    -.238*Math.cos(tick*4.67),.859*Math.sin(tick*7.118),twist,'ZYX'));
 // Slerp only the last half turn, away from the antipodal point.
 const fold=ss(34.11,sparkLand,t);
 if(reach){
    const ahead=twist+d*4.694*(sparkLand-t),turns=Math.round((ahead-2.647)/TAU);
    roll.setFromEuler(new THREE.Euler(-.238*Math.cos(tick*4.67),.859*Math.sin(tick*7.118),
       lerp(twist,turns*TAU+2.647,reach),'ZYX'));
    roll.slerp(cut.spin,fold);
 }
 mesh.quaternion.multiplyQuaternions(lens.quaternion,roll);
 mesh.scale.setScalar(lerp(h.root.scale.x*1.76,scale,path)*ss(1.14,1.311,tick));
 plumeFlex(r,tick,.872-.504*fold,0,fold);
 plumeSpark(v,r,tick,ss(1.141,1.486,tick)*(.432+.208*Math.sin(7*tick)));
}
function plumePose(w,t){
 const low=ss(-.273,.012,t)*ss(.418,.037,t),up=ss(.026,.341,t);
 const grip=up*ss(1.576,1.156,t),press=ss(.67,1.13,t)*ss(1.588,1.14,t);
 const hero=ss(1.867,1.218,t);
 const aim=ss(1.147,1.496,t)*ss(2.098,1.597,t);
 w.by-=low*.086;
 w.tx-=.36*low+.129*press;w.ty+=.121*low-.181*grip-.087*aim;
 w.hx+=.421*low+.266*grip-.487*press+.387*aim;
 w.hy+=-.512*grip+.384*press+.277*aim;
 w.tz-=.133*low+.062*press;
 w.aLz-=.975*low+.264*grip;w.aLx-=.696*low+.318*grip;
 w.aRz+=.885*low+.55*grip;w.aRx+=.787*low+1.553*grip;
 w.eR+=.695*grip;w.eL+=.39*hero;
 w.lRx+=.93*low;w.kR-=1.41*low;w.lLx+=.458*low;w.kL-=1.219*low;
}
function plumeBeach(v,r,coat,t,at,size){
 const {mesh}=r,{j}=coat;
 const pad=ss(.268,.087,t),grab=ss(.024,.291,t)*ss(1.61,1.242,t);
 const arm=ss(.593,1.087,t);
 const sway=ss(.31,.579,t)*ss(.827,.565,t);
 const start=crewV(P.x+.571+.064*sway,P.y+1.346+.036*sway,P.z-.323-.037*sway);
 const offer=start.clone().lerp(at,arm);
 offer.z-=.163*Math.sin(Math.PI*arm);
 if(t<1.61){
    const grip=grab?plumePinch(coat,offer,t,grab,arm):offer;
    const pickup=ss(.064,.326,t);
    const drop=plumeDrop(t,camera.aspect);
    if(arm<1)mesh.position.copy(drop.p).add(P).lerp(grip,pickup);
    mesh.quaternion.slerp(drop.spin,1-arm);
    mesh.scale.setScalar(lerp(drop.size,size,pickup));
 }
 const nod=ss(.074,.021,Math.abs(t-1.136));
 const vow=ss(.782,1.282,t),act=ss(2.042,1.446,t);
 j.mouth.scale.y*=1-(.364+.442*vow)*act;
 for(const d of [-1,1]){
    j['eye'+d].scale.y=1-nod*.906-.082*vow*act;
    const brow=j['brow'+d];
    brow.position.y+=.012*pad+.004*sway-.007*vow*act;
    brow.rotation.z+=d*(-.171+.391*vow)*act;
 }
 crewHillGaze(coat,mesh.position.clone().lerp(roundFilm.bird.position,ss(.793,1.355,t)),ss(2.024,1.47,t));
 const flare=.41*ss(.214,0,t)+ss(.213,.358,t)*ss(.635,.431,t)+ss(.942,1.139,t)*ss(1.582,1.139,t);
 if(flare>.001)plumeSpark(v,r,t,flare);
 if(t<.694)plumeSand(v,t);
}

function plumeOrbit(f,r,lens,p){
 const slim=1-ss(.454,1.147,lens.aspect),t=f*(sparkLight-sparkLand);
 const inwards=ss(.035,.503,t);
 const move=ss(.592,2.244,t),sweep=ss(.623,2.128,t);
 const yaw=lerp(.042,.318,inwards)+Math.PI*sweep*.898;
 // Stay in front of the gate at the foot of the beach. Widen the lens
 // on thin screens so the fingertips stay in frame.
 const room=1.454*slim;
 const radius=lerp(2.659-.883*inwards+room,r.home.distanceTo(crewV(p.x,p.y,p.z)),move);
 const lookX=.285+.064*slim,lookY=1.046+.386*inwards;
 lens.position.set(p.x+Math.sin(yaw)*radius,p.y+1.006+.368*inwards+.627*Math.sin(move*Math.PI),
    p.z-Math.cos(yaw)*radius);
 lens.position.lerp(r.home,ss(.597,.986,f));
 lens.lookAt(p.x+lookX*(1-sweep),p.y+lookY+.191*move,p.z-.093-.27*sweep);
 lens.rotateZ(.031*ss(.357,0,t)-.041*Math.sin(sweep*Math.PI));
 lens.quaternion.slerp(r.back,ss(.726,.992,f));
 const half=(42.431-6.85*inwards+slim*9.783)*DEG*.5;
 const width=Math.max(1,.462/lens.aspect);
 lens.fov=lerp(Math.atan(Math.tan(half)*width)*2/DEG,58,move);
}
function plumeSwallow(f,p,v){
 const t=f*(sparkHome-sparkLand),dip=ss(-.05,.643,t);
 const fly=ss(.539,1.483,t),away=ss(1.027,2.066,t);
 const x=-.537-.289*(1-dip)-.156*Math.sin(f*7.438)+.646*fly;
 const y=1.441+.428*(1-dip)+.461*fly+.071*Math.cos(11.637*t);
 const z=-.281-.048*dip-1.541*fly;
 const end=dispatchSweep(f,p,v);
 return v.set(lerp(p.x+x,end.x,away),lerp(p.y+y,end.y,away),lerp(p.z+z,end.z,away));
}

// The boots strike loose sand before the wrist comes up.
function plumeSand(v,t){
 for(let i=0;i<36;i++){
    const u=(t-.007*(i%13))/(.357+.046*(i%6));
    if(u<=0||u>=1)continue;
    const a=2.4*i,dx=Math.cos(a),dz=Math.sin(a),d=i%2?1:-1;
    const r=(.354+.027*(i%9))*(1-(1-u)**2);
    const x=P.x+d*.169+r*dx,y=P.y+.03+u*(1-u)*(.36+.167*(i%7)),z=P.z+d*.115+r*dz;
    const size=.017*(1-u),c=i%5===0?0xfff7d1:0xffcb75;
    const k=.721*ss(.98,.394,u);
    v.lines.line(x,y,z,x+size*dx*3,y+size*(2-4*u),z+size*dz*3,size,.002,c,k);
    if(i%3===0)v.shine.dot(x,y-.061,z,.533,0xffb643,k*.458);
 }
}
