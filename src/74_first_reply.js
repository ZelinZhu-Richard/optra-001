/* A call on the leeward side of the third star. Keep the pilot and the
   next gate in the same continuous shot. The wing rolls around its load,
   never around the camera. */
function replyPose(v,m,yaw,j){
 const h=v.arc,theta=v.turn;
 const s=Math.sin(theta),r=1.246;
 m.root.position.x+=r*s*Math.cos(yaw);
 m.root.position.z-=r*s*Math.sin(yaw);
 m.root.position.y+=r*(1-Math.cos(theta));
 m.root.rotation.set(0,yaw,theta,'YXZ');
 m.body.position.y+=.116*h;
 m.body.rotation.x+=.244*h;
 j.torso.rotation.y-=.438*h*v.side;
 j.head.rotation.y+=.712*h*v.side;
 for(const d of [-1,1]){
    const inner=d===v.side,k=d===1?'R':'L';
    j['l'+k].rotation.x+=h*(inner?.391:.873);
    j['k'+k].rotation.x-=h*(inner?.694:1.217);
    j['e'+k].rotation.x+=h*(inner?.47:.168);
 }
}
function replyLens(v,p,lens){
 const u=v.arc;
 if(!u)return;
 const d=v.side,n=ss(.51,1.4,lens.aspect),k=.385+.615*n;
 // lookAt rebuilds the local frame. Carry the existing lean across
 // both endpoints, even if the pilot reverses the bank inside a roll.
 const basis=lens.matrixWorld.elements;
 const bank=Math.atan2(basis[1],basis[5]);
 const eye=lens.position,axis=crewV(p.x,p.y+1.56,p.z);
 const gaze=crewV(0,0,-1).applyQuaternion(lens.quaternion);
 const distance=gaze.dot(axis.clone().sub(eye));
 gaze.multiplyScalar(distance).add(eye);
 const delta=eye.clone().sub(axis);
 delta.applyAxisAngle(crewV(0,1,0),d*u*k*.491);
 delta.y-=(.96+1.564*n)*u;
 eye.copy(delta).multiplyScalar(1-.138*k*u).add(axis);
 const right=crewV(0,1,0).cross(delta).normalize();
 // The roll is in the courier's hands. Pan gently towards his partner.
 const track=axis.addScaledVector(right,-d*u*.951*n);
 track.y+=u*.09;
 lens.lookAt(gaze.lerp(track,u));
 lens.rotateZ(bank+d*(.118*Math.sin(v.turn*d)*u-.053*u));
 lens.fov-=1.589*u;
 lens.updateProjectionMatrix();lens.updateMatrixWorld();
}
// The other end of the call. At the first silver tick the shoulder
// passes through the centre of the high star, even on a missed approach.
function replyRise(line,q,v){
 const t=q.t,u=t-sparkLiftStart,lead=ss(16.934,18.896,t);
 const d=-v.side,b=sparkBasis(sparkMarks[4][0]+u,v.side);
 const past=ss(0,1.736,u),edge=ss(0,-1.817,u),pull=ss(-.796,0,u);
 const sky=sparkPoint(b,sparkMarks[4][1]+d*(13*edge+25.741*past),
    1.55+sparkMarks[4][2]*pull-.871*edge+13.868*past,0);
 line.at.lerp(sky,lead);
 const home=b.yaw+d*(.329*edge-.887*past);
 line.yaw+=angDiff(home,line.yaw)*lead;
 line.pitch=lerp(line.pitch,-.384+.351*pull+.446*past,lead);
 line.span=lerp(line.span,(v.blue?7.65:6.81)*(1-v.leave),lead);
 line.bank=lerp(line.bank+v.turn,d*(.581*edge-.811*past),lead)-v.turn;
}
// Work in metres in the plane of the encounter. As the two heads turn,
// keep the tips clear of both the steering arrows and the portrait edge.
function replyLine(q,v,p,lens){
 const {side,arc,blue,enter,leave,next}=v,t=q.t,d=-side;
 const slim=1-ss(.484,1.38,lens.aspect),rest=1-enter;
 const wave=Math.cos(t*4.12);
 const body=crewV(p.x,p.y+1.315,p.z).applyMatrix4(lens.matrixWorldInverse);
 const depth=-body.z;
 const chase=next*ss(18.469,19.712,t);
 const fly=1+rest*21.186+next*7.165+11.814*leave+1.395*slim;
 const range=depth+fly+1.72*Math.sin(.048+next*Math.PI);
 const w=range/lens.projectionMatrix.elements[0],h=range/lens.projectionMatrix.elements[5];
 const rival=ss(15.767,16.368,t)*ss(17.551,16.653,t);
 const centre=.571+.237*rest-.045*arc+.072*next+.093*rival+.612*leave;
 const pos=d*centre*w;
 const near=ss(12.136,13.325,t);
 const rise=slim*(.263+.153*arc)*(1-next);
 const drop=-.814*rest-.053+.087*wave+.128*arc+next*(.201-.391*chase)-.19*rival+.903*leave+rise;
 const height=h*drop;
 const fit=Math.min(w*.686,h*1.111);
 const span=ss(0,.437,enter)*(1-leave)*Math.min(fit,blue?6.471:4.81);
 const slide=crewV(pos,height,-range).applyMatrix4(lens.matrixWorld);
 // Enter nose first, look across at Tuck, then face into the voyage.
 const yaw=Math.atan2(lens.position.x-slide.x,lens.position.z-slide.z);
 const toPilot=Math.atan2(slide.x-p.x,slide.z-p.z);
 const front=d*clamp(Math.abs(angDiff(toPilot,yaw)),.93,2.634);
 const line=yaw+front*(blue?.691:.799)*(1-next)-.094*Math.cos(t*4)+.156*Math.sin(t*2);
 const pitch=(rest*.248+(blue?.278:-.133)*near)+arc*.197+.174*wave-.37*next+.72*leave;
 const turn=d*(.217-.136*wave-.46*next);
 const bank=turn-v.turn+(blue?.239*d:0);
 return {at:slide,yaw:line,pitch,span,turn,bank};
}
function replyBuild(parent){
 const root=branch(parent),thread=branch(root);
 return {root,thread,ink:chaseInk(thread,15,216),shine:chaseGlows(thread,16,24),
    a:crewV(),b:crewV(),p:crewV(),prev:crewV(),pair:[]};
}
function replyMove(a,f,q,p){
 const old=a.partners;
 if(old)old.root.visible=false;
 const run=f.board?.head?.run;
 const note=run?replyRead(run):f.reply?.note;
 const v=f.pair=replySeat(q,note,CALM);
 if(!v)return;
 replyLens(v,p,camera);
 const party=old||(a.partners=replyBuild(a.root));
 party.root.visible=true;
 const i=+v.blue;
 if(party.pair[1-i])party.pair[1-i].mesh.visible=false;
 const r=party.pair[i]||(party.pair[i]=replySchool(party.root,v.side));
 const line=replyLine(q,v,p,camera);
 if(v.paired&&q.t>16.934)replyRise(line,q,v);
 const pulse=ss(replySilver-.713,replySilver,q.t)*ss(replySilver+.592,replySilver,q.t);
 const glow=v.paired?Math.min(1,(v.gold?.32:.14)+v.lean*.72):pulse;
 replyGuide(r,v.side,line.at,line.yaw,line.pitch,line.bank,line.span,q.t,v.lean,glow,line.turn,CALM);
}
