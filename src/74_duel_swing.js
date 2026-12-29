/* The instant an edge crosses the seal belongs to the duel clock. Sweep
   into that instant, then carry the momentum through the other side.
   There is room for one simulation tick at full extension. */
function cutPose(key,u){
 const {wind,span}=SWORD_MOVES[key],age=u*span;
 const over=key==='heavy'||key==='finish',wheel=key==='wheel',gust=key==='gale';
 const side=key==='second'?-1:1,force=key==='finish'?1:over?.882:wheel?.681:gust?.572:.436;
 const weight=ss(0,Math.min(.217,wind*.54),age)*ss(span,lerp(wind,span,.482),age);
 const lead=1-ss(wind-Math.min(.198,wind*.817),wind,age);
 const follow=ss(wind+DUEL_DT,wind+(over?.178:wheel?.124:.106),age);
 const sweep=(1-lead+follow)*.5;
 const aim=weight*(1-lead)*(1-follow);
 const arc=follow-lead;
 const load=ss(0,wind*.775,age);
 const windUp=(over?.407:.642)*lead*(.82+.18*load);
 const turn=side*(-windUp+(over?.47:.827)*follow);
 const pitch=over?lead*(.81+.761*load)-.257*follow:wheel?.122*lead-.031*follow:
    gust?-.191*lead+.733*follow:side*(.588*lead-.231*follow);
 const spin=wheel&&!CALM?-.714*weight*lead+TAU*ss(wind+DUEL_DT,span*.98,age):0;
 return {key,weight,lead,follow,sweep,aim,force,over,side,spin,
    waist:lerp(-.26,turn+.147,weight),bank:side*(.111*lead-.21*follow)*weight,
    tilt:lerp(.046,.187*lead-.236*(1-lead)-.133*follow,weight),
    angle:over?.37*lead-.169*follow:-side*arc*(gust?1.587:1.343),
    roll:over?1.417+.318*arc:wheel?.02:side*(.315-.323*arc),
    pitch,load};
}
function courtFollow(actor,d,f){
 const {j,body,root}=actor,{p,b}=d;
 const {lead,follow,over,weight,force}=f;
 // Turn only by the same bearing the swing can already see. A miss
 // must not snap the camera or spin the courier to face a passing rush.
 const angle=angDiff(toward(p,b),p.yaw);
 const look=angle*ss(1.61,1.34,Math.abs(angle))*f.aim;
 root.rotation.y+=f.spin+look;
 const pressure=weight*force*(CALM?.311:1);
 const plant=1-lead-.587*follow;
 body.position.y-=pressure*(.097+.054*(1-lead));
 body.position.z+=pressure*(.111*lead-.128*plant);
 j.torso.rotation.set(f.tilt,f.waist,f.bank);
 j.head.rotation.set(-.103-.141*f.tilt,-f.waist*.681,.023-.767*f.bank);
 j.aR.rotation.set(lerp(.36,1.156-.122*follow,weight),0,.437-.91*f.sweep);
 j.eR.rotation.set(lerp(.84,.48,weight),0,-.05);
 j.aL.rotation.set(.81-.762*follow,0,-.334-.689*weight);
 if(over){
    j.aL.rotation.set(.72+1.12*weight,0,-.13+.43*weight);
    j.eL.rotation.x=.83;
 }
 j.lL.rotation.x+=pressure*.692*plant;
 j.kL.rotation.x-=pressure*.613*plant;
 j.lR.rotation.x-=pressure*.459*plant;
}
function courtGripPath(f){
 const {lead,follow,over,side,load,aim,key}=f;
 if(over)return crewV(.066+lead*(.301-.22*load)-.153*follow,
    1.082+lead*(.164+.351*load)-.208*follow,-.531+.27*lead-.014*follow);
 const sweep=lead-follow;
 return crewV(.088+.377*side*sweep+.079*lead,
    1.016+side*(.213*lead-.093*follow)+.104*aim+(key==='gale'?.237*follow:0),
    -.344-.231*aim+.063*follow);
}
// During a rush the charge can carry the guardian all the way through
// the courier. Put the fleck on the near fold of the quill instead of
// reversing the wrist to meet a point behind the player. Use the
// recorded start so it stays put when the two bodies separate.
function courtRim(from,point,yaw=point.yaw){
 const s=Math.sin(yaw),c=Math.cos(yaw);
 const v=(from.x-point.x)*s+(from.z-point.z)*c;
 if(v>=.669)return point;
 return {x:point.x-s*(.669-v),z:point.z-c*(.669-v)};
}
/* A flash belongs to the blow that made it. Use the actual point even
   if the opponent moved on the rest of this tick, and never turn the
   quill to follow a companion's hit. Before the cut, lead the same
   shoulder for a continuous wind-up. No state is carried between poses. */
function courtContact(actor,d,f){
 if(!f.aim||f.key==='gale'||f.key==='dive')return;
 const swing=d.events.findLast(e=>e.type==='swing');
 if(!swing||swing.text!==f.key)return;
 let x,z;
 if(d.p.spent){
    const e=d.events.findLast(e=>e.id>swing.id&&!e.wing&&!e.back&&
       (e.type==='hit'||e.type==='block'||e.type==='sealbreak'));
    if(!e)return;
    ({x,z}=courtRim(swing,e));
 }else{
    const a=toward(d.p,d.b),r=.83*d.card.radius;
    if(betweenDuelists(d)-d.card.radius>SWORD_MOVES[f.key].reach+.08||
       (f.key!=='finish'&&f.key!=='wheel'&&Math.abs(angDiff(a,d.p.yaw))>=1.6))return;
    ({x,z}=courtRim(d.p,{x:d.b.x+r*Math.sin(a),z:d.b.z+r*Math.cos(a)},a));
 }
 const at=crewV(x,f.key==='finish'?1.522:1.231,z);
 return actor.root.worldToLocal(actor.root.parent.localToWorld(at));
}
// Intersect the raised gold ridge in makeQuill with a sphere about
// the hilt. Rotating the resulting point through the flash keeps the
// entire feather in the shot on a very close cut.
function courtFeather(blade,at,amount){
 const grip=blade.position,scale=blade.scale;
 const inside=ss(.978,.178,grip.distanceTo(at));
 grip.z+=inside*.28*amount;
 const d2=grip.distanceToSquared(at);
 const tip=crewV(.16,.013,-1.91).multiply(scale);
 if(d2>tip.lengthSq()){
    const reach=Math.sqrt(d2-tip.x*tip.x-tip.y*tip.y);
    scale.z=lerp(scale.z,reach/1.91,amount);
    tip.z=-1.91*scale.z;
 }
 const base=crewV(0,.064,-.23).multiply(scale);
 const dir=tip.sub(base),a=dir.lengthSq(),b=base.dot(dir);
 const v=(Math.sqrt(Math.max(0,b*b+a*(d2-base.lengthSq())))-b)/a;
 return base.addScaledVector(dir,sat(v));
}
function courtGrip(actor,d,f){
 const blade=actor.blade.root;
 const goal=courtGripPath(f);
 if(f.dive&&!f.over)goal.lerp(crewV(.402,1.064,.296),f.dive.high);
 blade.position.lerp(goal,f.weight);
 // The point of a folded quill is off centre. Align the actual point
 // with the seal, including the extra reach of a heavy and a finisher.
 const at=courtContact(actor,d,f);
 const max=SWORD_MOVES[f.key].reach;
 const range=betweenDuelists(d)-.83*d.card.radius;
 const height=f.key==='finish'?1.46:1.208;
 const line=crewV(0,height,-clamp(range,1.341,max+.436)).sub(blade.position);
 if(f.dive&&f.aim>0){
    // Meet the rim with the tip, letting a foreshortened blade fold
    // back into its grip if a landing hits the edge of the court.
    const strike=d.events.findLast(e=>e.dive===d.dive.jump.id);
    if(strike){
       // The opponent takes its own step after impact. Pin this
       // frame to the actual contact that the spark also uses.
       const point=actor.root.parent.localToWorld(crewV(strike.x,height,strike.z));
       line.copy(actor.root.worldToLocal(point)).sub(blade.position);
    }
    const half=Math.hypot(.16,.013)*blade.scale.x;
    const reach=Math.sqrt(Math.max(.04,line.lengthSq()-half*half));
    blade.scale.z=lerp(blade.scale.z,reach/1.91,f.aim);
 }
 const tip=at?courtFeather(blade,at,f.aim):crewV(.16,.013,-1.91).multiply(blade.scale);
 if(at)line.copy(at).sub(blade.position);
 line.normalize();
 tip.normalize().applyQuaternion(blade.quaternion);
 const turn=new THREE.Quaternion().setFromUnitVectors(tip,line);
 blade.quaternion.slerp(turn.multiply(blade.quaternion),f.aim);
 if(hillClassic||actor!==fightingTuck){
    courtPlainHand(actor,1,blade.position,f.weight);
    if(f.over)courtPlainHand(actor,-1,courtSecondGrip(blade),f.weight);
 }
}
function courtSecondGrip(blade){
 return crewV(0,0,.137).multiply(blade.scale).applyQuaternion(blade.quaternion).add(blade.position);
}
function courtPlainHand(actor,d,p,w){
 const j=actor.j,key=d>0?'R':'L',arm=j['a'+key],elbow=j['e'+key];
 const target=j.torso.worldToLocal(actor.root.localToWorld(p.clone()));
 if(d<0)target.lerp(j.torso.worldToLocal(elbow.localToWorld(crewV(0,-.258,0))),1-w);
 const mid=crewBend(arm.position,target,crewV(d,-.864,.27),.24,.258);
 const scale=Math.max(.1,mid.distanceTo(arm.position)/.24);
 arm.quaternion.setFromUnitVectors(crewDown,mid.clone().sub(arm.position).normalize());
 arm.scale.setScalar(scale);
 elbow.quaternion.setFromUnitVectors(crewDown,target.clone().sub(mid).normalize())
    .premultiply(arm.quaternion.clone().invert());
 elbow.scale.set(1/scale,mid.distanceTo(target)/.258/scale,1/scale);
}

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
