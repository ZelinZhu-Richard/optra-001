/* A reverse on the two signatures, then a shoulder-to-seal tracking
   shot. Work in court units until the final camera placement. The
   arriving courier uses the same skinned kit as in The Drowned Press. */
let partnerParty;
function partnerSpot(e,x,y,z){
 const s=Math.sin(e.yaw),c=Math.cos(e.yaw);
 return crewV(e.x+c*x+s*z,y,e.z-s*x+c*z);
}
function partnerCloseup(d){
 return !CALM&&d.partner&&d.p.age<.361;
}
function partnerPortrait(d){
 // A rush can separate the bodies under the cut. Hold the two
 // actors on their marks only in the reverse, never in the replay.
 const {x,z,yaw}=d.partner.start;
 const b={...d.b,x:x-4*Math.sin(yaw),z:z-4*Math.cos(yaw)};
 return {...d,p:{...d.p,x,z,yaw},b};
}
function partnerLens(d,fov){
 const {start}=d.partner,role=start.k,age=d.p.age;
 if(partnerCloseup(d)){
    // The two faces occupy the inner two thirds of the letter. A
    // moving opponent is behind this camera for the duration of the cut.
    const u=ss(-.05,.451,age),slim=ss(1.457,.427,camera.aspect);
    const height=role===3?.104:role===2?-.011:.028;
    const range=2.731+1.067*slim-.407*u;
    const swing=.143-.276*u;
    const x=.629+.011*u;
    courtLook.copy(partnerSpot(start,x,1.289+height+.095*u,.046));
    courtEye.copy(partnerSpot(start,x+range*Math.sin(swing),1.026+.188*u,-range*Math.cos(swing)));
    courtFraming(0,0);
    return 41.893+slim*10.522+2*ss(.294,.361,age)+2/DEG*Math.max(0,.817-camera.aspect)*.392;
 }
 return fov;
}
function partnerOrbit(d,fov){
 const age=d.p.age,role=d.partner.start.k;
 const swing=ss(.177,.353,age)*ss(.781,.469,age);
 const amount=swing*ss(21.421,9.687,betweenDuelists(d));
 const turn=amount*(.504+.823*ss(.489,1.837,camera.aspect))*(role===3?1:role===1?-.492:-.72);
 const c=Math.cos(turn),s=Math.sin(turn);
 const x=courtEye.x-courtLook.x,z=courtEye.z-courtLook.z;
 courtEye.x=courtLook.x+x*c+z*s;courtEye.z=courtLook.z+z*c-x*s;
 courtEye.y=lerp(courtEye.y,role===3?1.861:2.792,amount);
 courtLook.y+=amount*(role===3?.771:.176);
 return fov-amount*(4.75+ss(.882,1.633,camera.aspect)*(role===3?1.726:6.362));
}
function partnerStage(){
 const root=branch(court.root);
 return {root,actors:[],shadow:contact(root,2.69,1.142,.49),
    lines:chaseInk(root,16,928),shine:chaseGlows(root,17,90)};
}
function partnerActor(v,role){
 if(!v.actors[role]){
    const r=crewRig(role);
    v.root.add(r.mesh);
    r.player=crewActor(role,{x:0,y:0,z:0,yaw:0},null,1);
    v.actors[role]=r;
 }
 return v.actors[role];
}
function partnerPath(d,age){
 const {start}=d.partner,{b,p}=d,i=start.k;
 const at=Math.min(age,.487),brew=ss(-.047,.148,at);
 const n=ss(.357,.489,at),out=ss(.501,.806,age);
 const hit=d.events.findLast(e=>e.courier===i&&e.id>start.id);
 const anchor=hit||b;
 const side=i===2?-1:1;
 const base=partnerSpot(start,1.223+.243*(1-brew),0,.213-.201*brew);
 const yaw=start.yaw+(i===1?-.364:.229*(1-brew)-.16);
 const target=crewV(anchor.x,hit?1.39:1.556,anchor.z);
 const aim=hit?hit.yaw:toward(p,b);
 const radius=d.card.radius*.83;
 if(!hit){
    target.x+=radius*Math.sin(aim);
    target.z+=radius*Math.cos(aim);
 }
 const impact=aim+side*(i===3?.641:.904);
 const gap=i===3?2.376:1.302;
 const dest=crewV(target.x+gap*Math.sin(impact),0,target.z+gap*Math.cos(impact));
 const jump=Math.sin(Math.PI*n);
 const w=i===1?0:n;
 const body=base.clone().lerp(dest,w);
 const flare=CALM?0:out;
 if(i!==1){
    body.x+=Math.cos(aim)*(1.003*jump+1.486*side*flare);
    body.z-=Math.sin(aim)*(1.003*jump+1.486*side*flare);
 }
 const face=crewYaw(base,b);
 const end=i===1?face:impact;
 const facing=yaw+angDiff(end,yaw)*ss(i===1?.159:.334,i===1?.417:.465,at);
 const y=CALM?0:.361*(1-brew)+(i===1?0:i===3?2.691:.579)*jump+.62*flare;
 body.y=y;
 const life=ss(-.041,.025,age)*ss(.768,.637,age);
 return {role:i,base,body,target,yaw:facing,life,age,brew,jump,aim,hit};
}
function partnerMotion(actor,d,g,t){
 const {age,body,role,yaw,life,jump,target}=g;
 const p=actor.player;
 const on=ss(-.023,.457,age),cast=ss(.361,.487,age),lift=ss(.489,.743,age);
 let key,stroke;
 if(role===1){
    key='heavy';stroke=1.52+6.41*on+12*ss(.382,.531,age)+37*lift;
 }else if(role===2){
    key='five';stroke=8*on+20.3*cast+38*lift;
 }else{
    key='three';stroke=31*on+11.6*cast+52*lift;
 }
 Object.assign(p,{x:body.x,y:body.y,z:body.z,yaw,fade:life,ground:body.y<.044,
    flight:jump*14,action:{key,age:stroke,heading:yaw,aim:target,readyBow:true}});
 crewPose(actor,p,t,{wind:CALM?0:3.673+7.04*cast});
 actor.show.z=age>=partnerGold&&age<=partnerLast?.558:.212;
 actor.mesh.updateWorldMatrix(true,true);
 partnerContact(actor,g);
}
// Place the point of the brass anchor or the crossing of the two
// knives on the very same seal used for the damage and recoil. Move
// a whole figure during the lunge. Never stretch a forearm or a hilt.
function partnerContact(actor,g){
 const {role,age,target}=g;
 const k=ss(.439,.486,age)*ss(.559,.494,age);
 if(!k||role===1)return;
 const {j}=actor;
 let contact;
 if(role===3){
    contact=partnerJoint(j.weapon1,0,2.09,0);
 }else{
    // Points one blade length from both wrists lie on a circle.
    // Choose the point nearest the seal, preserving the two grips.
    const a=partnerJoint(j.hand1),b=partnerJoint(j['hand-1']);
    const mid=a.clone().lerp(b,.5),axis=a.clone().sub(b).normalize();
    const radius=Math.sqrt(Math.max(0,1.04**2-mid.distanceToSquared(a)));
    const reach=target.clone().sub(mid);
    reach.addScaledVector(axis,-reach.dot(axis)).setLength(radius);
    // If that point would put her boots under the floor, keep
    // both lengths and move along the same circle to its level arc.
    if(mid.y+reach.y>target.y+g.body.y){
       const up=crewV(0,1,0).addScaledVector(axis,-axis.y).normalize();
       const high=clamp((target.y+g.body.y-mid.y)/Math.max(.001,up.y),-radius,radius);
       reach.addScaledVector(up,-reach.dot(up)).setLength(Math.sqrt(Math.max(0,radius**2-high**2)));
       reach.addScaledVector(up,high);
    }
    contact=mid.add(reach);
    for(const side of [-1,1]){
       const knife=j['weapon'+side];
       const goal=knife.parent.worldToLocal(court.root.localToWorld(contact.clone()));
       const ray=goal.sub(knife.position).normalize();
       const u=crewV(0,1,0).applyQuaternion(knife.quaternion);
       const rot=new THREE.Quaternion().setFromUnitVectors(u,ray).multiply(knife.quaternion);
       knife.quaternion.slerp(rot,k);
       j['hand'+side].quaternion.copy(knife.quaternion);
    }
 }
 const delta=target.clone().sub(contact).multiplyScalar(k);
 g.body.add(delta);g.body.y=Math.max(0,g.body.y);
 actor.mesh.position.copy(g.body);
 actor.mesh.updateWorldMatrix(true,true);
}
function partnerJoint(node,x=0,y=0,z=0){
 return court.root.worldToLocal(node.localToWorld(crewV(x,y,z)));
}
function partnerDraw(d,t,live,reverse){
 if(partnerParty)partnerParty.root.visible=false;
 if(!live||!d.partner)return;
 const age=d.p.age+Math.max(0,t-d.time);
 if(age>=.794)return;
 const v=partnerParty??=partnerStage(),g=partnerPath(d,age);
 const actor=partnerActor(v,g.role);
 v.root.visible=true;
 for(const other of v.actors)if(other)other.mesh.visible=other===actor;
 partnerMotion(actor,d,g,t);
 v.shadow.position.set(g.body.x,.046,g.body.z);
 v.shadow.rotation.z=g.yaw;
 v.shadow.material.opacity=.493*g.life*ss(3.413,0,g.body.y);
 v.lines.clear();v.shine.clear();
 partnerInk(v,d,g,actor,reverse);
 v.lines.finish();v.shine.finish();
}

// Hold both hands on either side of the gold line. Point the feather
// up through the gap between the faces until the cut returns to court.
function partnerQuill(actor,d,f){
 const u=d.p.age,lift=ss(.024,.273,u),mix=ss(.458,.352,u);
 const {blade:{root:blade},j}=actor;
 courtGrip(actor,d,f);
 if(!mix)return;
 const h=crewV(.472+.033*lift,.793+.286*lift,-.278);
 const tip=crewV(.093+.081*(1-lift),1.77,-.013-.142*(1-lift)).normalize();
 const rot=new THREE.Quaternion().setFromUnitVectors(crewV(.16,.013,-1.91).normalize(),tip);
 blade.position.lerp(h,mix);blade.quaternion.slerp(rot,mix);
 f.weight=lerp(f.weight,1,mix);
 j.aL.rotation.z+=mix*.44;
 j.eL.rotation.x+=mix*.142;
 j.torso.rotation.y=lerp(j.torso.rotation.y,-.176-.14*lift,mix);
 j.head.rotation.y=lerp(j.head.rotation.y,-.349+.478*lift,mix);
 if(hillClassic||actor!==fightingTuck)courtPlainHand(actor,1,blade.position,mix);
}
