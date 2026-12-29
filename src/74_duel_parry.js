/* The heel of the feather meets the incoming ink. The wrist leads,
   both boots stay on the paper, then the shoulder unwinds as the
   letter takes off. One pose at the actual catch on any difficulty. */
function courtParryPose(actor,d){
 const {body,j}=actor,{p,parry:e}=d;
 const {wind,span}=SWORD_MOVES.parry;
 const lead=e?.lead||.15;
 const hold=ss(0,Math.min(.136,lead*.76),p.age);
 const close=ss(Math.max(0,lead-.191),lead,p.age);
 const turn=ss(wind+.019,wind+.211,p.age);
 const weight=hold*ss(span,wind+.133,p.age);
 const load=weight*(1-turn),drive=weight*turn;
 const pressure=ss(wind+.143,wind,p.age)*weight*close;
 body.position.y-=load*.107+.039*drive;
 body.position.z+=.066*pressure-.093*drive;
 j.torso.rotation.set(.04+load*.192-drive*.18,-.26-.433*load+.842*drive,.079*load-.133*drive);
 j.head.rotation.set(-.136-load*.074,.13+.292*load-.529*drive,.012-load*.066);
 j.aL.rotation.x+=1.027*weight;j.aR.rotation.x+=.918*weight;
 j.kL.rotation.x-=.474*load;j.lL.rotation.x+=.387*load;
 j.kR.rotation.x-=.433*drive;j.lR.rotation.x+=.361*drive;
 return {weight,parry:true,over:true,sweep:.49*close+.51*turn,close,turn};
}
function courtParryGrip(actor,form){
 const blade=actor.blade.root;
 const {close,turn,weight}=form;
 const hand=crewV(.383-.066*close-.641*turn,1.21-.154*close+.306*turn,-.188-.192*close+.084*turn);
 blade.position.lerp(hand,weight);
 const center=crewV(.339*(1-close)-.571*turn,1.22+.427*(1-close)+.704*turn,-.784+.28*turn);
 const dir=center.sub(hand).normalize();
 const angle=new THREE.Quaternion().setFromUnitVectors(crewV(0,0,-1),dir);
 angle.multiply(new THREE.Quaternion().setFromAxisAngle(crewV(0,0,1),.294+close*.651-turn*.922));
 blade.quaternion.slerp(angle,weight);
 if(hillClassic||actor!==fightingTuck){
    courtPlainHand(actor,1,blade.position,weight);
    courtPlainHand(actor,-1,courtSecondGrip(blade),weight);
 }
}

/* Swing to the side for the return. Keep feet and face inside the
   normal solver. Reading the moving camera never feeds back to aim. */
function courtParryLens(d,dt,fov){
 const shot=duel.shot;
 const e=d.events.findLast(e=>e.type==='rebound');
 const q=e?d.time-e.t:3;
 const turning=!!d.parry||e&&q<e.span+.41;
 if(!turning&&!shot.parry)return fov;
 const f=e?ss(e.span+.4,e.span-.05,q):0;
 const u=d.parry&&!d.p.spent?1:f;
 const swing=shot.rebound=damp(shot.rebound||0,u,u>0?7.61:8.9,dt);
 const k=shot.parry=damp(shot.parry||0,swing,12.73,dt);
 if(k<.001&&!u){shot.parry=0;return fov;}
 const width=ss(.47,1.731,camera.aspect);
 const amount=k*ss(13.81,4.271,betweenDuelists(d));
 const angle=amount*(.561+.703*width);
 const x=courtEye.x-courtLook.x,z=courtEye.z-courtLook.z;
 const c=Math.cos(angle),s=Math.sin(angle),r=1-amount*(.15+.159*width);
 courtEye.x=courtLook.x+(x*c+z*s)*r;
 courtEye.z=courtLook.z+(z*c-x*s)*r;
 courtEye.y=lerp(courtEye.y,2.129,amount);
 courtLook.y+=.196*amount;
 return fov-amount*(2.67+7.29*width);
}

let courtMessenger;
function courtParryRig(){
 const root=branch(court.root),bird=crossBird(root),letter=redLetter(root);
 return {root,bird,letter,lines:chaseInk(root,16,415),shine:chaseGlows(root,17,28)};
}
function parryCurve(d,e,hit,f){
 const yaw=hit?hit.yaw:toward(e,d.b),c=Math.cos(yaw),s=Math.sin(yaw);
 const r=d.card.radius*.83;
 const endX=hit?hit.x:d.b.x+s*r,endZ=hit?hit.z:d.b.z+c*r;
 const range=Math.hypot(endX-e.x,endZ-e.z);
 const u=ss(0,1,f),arch=Math.sin(Math.PI*u);
 const wide=ss(.516,8.21,range);
 const lateral=e.side*(.579+1.317*wide)*arch;
 return crewV(lerp(e.x,endX,u)+lateral*c,
    lerp(1.22,1.291,u)+arch*(.957+1.616*wide),
    lerp(e.z,endZ,u)-lateral*s);
}
function parryBird(v,at,yaw,t,size,pitch,turn){
 const {bird}=v;
 if(size<=.003||CALM)return;
 bird.visible=true;
 bird.position.copy(at);
 bird.rotation.set(pitch,yaw,turn,'YXZ');bird.scale.setScalar(size);
 for(const {s,leaf} of bird.wings)leaf.rotation.z=s*(.289+.93*Math.cos(t*26.554));
}
function parryWatch(v,d,t,read,grade){
 const {p,b}=d,side=northSide(),yaw=toward(p,b),c=Math.cos(yaw),s=Math.sin(yaw);
 const u=grade?ss(.521,.173,read.left):0;
 const pre=b.state==='wind'?ss(.042,.573,b.age):1;
 const m=d.parry,swipe=m?ss(0,Math.min(.186,m.lead),t-m.t):0;
 const fade=m?1-swipe:pre;
 const w=(1.229-.211*u)*(1-swipe)*side;
 const at=crewV(p.x+c*w-s*(.152+.632*swipe),lerp(1.663+.084*Math.cos(7*t),1.22,swipe),
    p.z-s*w-c*(.152+.632*swipe));
 parryBird(v,at,yaw+side*(1.052-.831*u),t,.568*fade,-.217,.403*side);
 if(!grade||!fade)return;
 const {lines,shine}=v;
 const lit=grade===2;
 const plane=edgePlane(lines,at.x,at.y,at.z,CALM?.72:.73+.294*(1-u));
 const point=r=>plane(Math.cos(r),Math.sin(r),.032);
 const start=(lit?.026:.133+.476*(1-u));
 for(const a of [0,Math.PI]){
    let prev=point(a+start);
    for(let j=1;j<=18;j++){
       const pos=point(a+lerp(start,Math.PI-start,j/18));
       lines.line(...prev,...pos,.054,.054,0x1d253b,.895);
       lines.line(...prev,...pos,.034,.034,lit?0xadffff:0xffd246,1);
       prev=pos;
    }
    lines.star(...prev,.059,lit?.373:.16,lit?0xc0ffff:0xffd355,.985,a);
 }
 shine.dot(at.x,at.y,at.z,lit?2.317:1.264,lit?0x69fffe:0xff8833,.49);
}
function parryLetter(v,d,t,e){
 const {lines,shine,letter}=v,age=t-e.t;
 const hit=d.events.find(h=>h.back===e.id);
 const span=hit?hit.t-e.t:e.span;
 const u=sat(age/span),post=Math.max(0,age-span),silver=e.k===2;
 const light=silver?0x78fffe:0xffaf4b;
 const side=e.side;
 const at=f=>parryCurve(d,e,hit,clamp(f,0,1));
 const center=at(u);
 const k=ss(.341,.071,post);
 const radius=ss(.559,.121,post);
 const from=at(0),launch=ss(0,.076,age);
 if(!CALM&&age<.278){
    const plane=edgePlane(lines,from.x,from.y,from.z,.686);
    edgeSplit(lines,plane,.974*side,silver?2.28:1.187,age,edgePearl);
    edgeGuard(v,from.x,from.y,from.z,.821,ss(.213,.059,age),false);
 }
 if(age<.251)shine.dot(from.x,from.y,from.z,3.934,light,.811*ss(.25,.064,age));
 if(!CALM&&k){
    for(const hand of [-1,1]){
       const sample=(f,p)=>{
          // Start behind the stamp so the red wax remains legible.
          const a=u*(1-.231*ss(1,.711,u))+post/span-f*.814;
          const point=at(a);
          const h=.378*Math.sin(sat(a)*Math.PI)*hand;
          const spin=a*8.617;
          const x=h*Math.cos(spin);
          p.x=point.x+x*Math.cos(e.yaw);p.z=point.z-x*Math.sin(e.yaw);
          p.y=point.y+h*Math.sin(spin);
       };
       lines.trail(sample,18,.158*k,0x142732,.761*k);
       lines.trail(sample,18,.112*k,hand===1?light:0xffc434,k);
       lines.trail(sample,18,.046*k,0xfffee4,k);
    }
 }
 if(!hit&&u<1){
    const size=CALM?.456:(.318+.514*launch)*ss(1,.829,u);
    letter.visible=true;letter.position.copy(center);letter.scale.setScalar(size);
    letter.quaternion.copy(camera.quaternion);
    letter.rotateZ(side*(CALM?.14:lerp(-.526,.382,u)));
    letter.rotateY(.218*side);
    shine.dot(center.x,center.y,center.z,3.773*size,light,.836);
 }
 if(CALM)return;
 const wing=at(u),yaw=hit?hit.yaw:e.yaw;
 wing.y+=.514*launch+post*5.613;
 const across=side*(.364*Math.sin(Math.PI*u)+post*6.315);
 wing.x+=across*Math.cos(yaw);wing.z-=across*Math.sin(yaw);
 parryBird(v,wing,yaw+side*(.427*(1-u)-post*1.637),t,.629*radius*launch,
    .484*Math.cos(u*Math.PI)+ss(0,.13,post)*1.213,side*(.47-.873*u));
 if(hit&&post<.32){
    for(let j=0;j<9;j++){
       const tilt=j*2.398+post,ray=(.418+.217*(j%3))*Math.min(1,post*4);
       const w=.162*ss(.32,.071,post);
       lines.star(center.x+Math.cos(tilt)*ray*2.512,center.y+Math.sin(tilt)*ray+post*3.18,
          center.z+.884*ray*Math.cos(tilt*2),.37*w,1.51*w,j%2?light:0xffd158,k,tilt);
    }
 }
}
function courtParry(d,t,read,live){
 if(courtMessenger)courtMessenger.root.visible=false;
 if(!live)return;
 const grade=mode==='duel'?duel.guard:0;
 const e=d.events.findLast(e=>e.type==='rebound'&&e.t<=t);
 const show=e&&(d.rebound?.id===e.id||d.events.some(a=>a.back===e.id&&t-a.t<.546));
 const aim=mode==='duel'&&parryFree(d)&&parryComing(d);
 if(!show&&!aim&&!grade&&!d.parry)return;
 const v=courtMessenger??=courtParryRig();
 v.root.visible=true;v.bird.visible=v.letter.visible=false;
 v.lines.clear();v.shine.clear();
 if(d.parry&&!d.p.spent||grade||aim)parryWatch(v,d,t,read,grade);
 else if(show)parryLetter(v,d,t,e);
 v.lines.finish();v.shine.finish();
}
