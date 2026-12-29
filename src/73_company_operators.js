/* Animation reads attack timing directly from the plan. The lock,
   downswing, impact and recovery are driven by simulation ticks, so
   a perfect dodge holds the pose even if a frame was skipped. */
function crewEnemyRig(k){
 if(k==='iro')return crewIroRig();
 const r=crewTailor('machine-'+k,g=>{
    g.joint(null,'root');
    if(k==='tailor')crewBird(g);
    else if(k==='garnet')crewGarnet(g);
    else if(k==='mooring')crewMooring(g);
    else if(k==='aster')crewHart(g);
    else if(k==='orla')crewOrla(g);
    else if(k==='rusk')crewRusk(g);
    else if(k==='dummy')crewDummy(g);
    else if(k==='hound')crewBlotHound(g);
    else if(k==='kite')crewInkKite(g);
    else if(k==='stamp')crewStampMill(g);
    else if(k==='errata')crewErrata(g);
    else if(k==='toll')crewTuppence(g);
    else if(k==='lacquer')crewLacquer(g);
    else if(k==='cinder')crewBrindle(g);
    else if(k==='winder')crewGossamer(g);
    else crewSoldier(g,k);
    g.joint('root','rank',0,0,0,S=>{
       for(const d of [-1,1]){
          S.plate([d*.33,0,0],[d*.199,.043,0],[d*.45,.183,.018],.018,crewGold,crewOld);
          S.plate([d*.19,-.057,0],[d*.085,-.032,0],[d*.257,.127,.037],.021,crewGold,crewRed);
       }
       crewGem(S,0,.059,0,.067,crewWine,crewFoil);
    });
 },0xff3016);
 r.kind=k;return r;
}
/* Lean along the force which actually reached this body. The source may
   already have tagged out, or the blow may be a returning projectile.
   Read the hit tape in simulation time so hit-stop, seeking and reprises
   all hold the same pose. A shower of little hits cannot stack the lean. */
function crewRecoil(a,q,calm=CALM){
 if(calm||!q?.events||q.t-a.last>=44||a.spool||a.bridle||a.statue||a.anchored)return null;
 let best=0,dir=0,turn=0,broken=-1;
 for(let i=q.events.length-1;i>=0;i--){
    const e=q.events[i],age=q.t-e.t;
    if(age>=44)break;
    if(e.foe!==a.id||age<0)continue;
    if(e.type==='break'){broken=e.t;continue;}
    if((e.type!=='strike'&&e.type!=='block')||!Number.isFinite(e.dir))continue;
    const force=e.t===broken?1.36:e.type==='block'?.316:e.hard?1:e.passive?.272:.73;
    const f=force*(ss(-3,7,age)*ss(25,10,age)-.215*ss(14,24,age)*ss(44,25,age));
    if(Math.abs(f)<=Math.abs(best))continue;
    best=f;dir=e.dir;
    // Torque about the sternum. For a centre hit, let the pauldrons
    // take opposite sides of successive cuts.
    const c=e.contact,arm=c&&((c.x-e.x)*Math.cos(dir)-(c.z-e.z)*Math.sin(dir));
    turn=Math.abs(arm)>a.r*.09?clamp(arm/a.r,-1,1):((e.id&1)?.58:-.58);
 }
 if(!best)return null;
 const limit=a.plan?.locked?.27:a.phase==='wind'?.62:a.boss?.56:1;
 const k=limit*best/Math.sqrt(Math.max(1,a.weight)),w=dir-a.yaw;
 return {x:-Math.sin(w)*k,z:-Math.cos(w)*k,spin:turn*k,k};
}
function crewBuckle(frame,p,strength){
 frame.rotation.x+=p.z*strength;
 frame.rotation.z-=p.x*strength+p.spin*.104;
 frame.rotation.y+=p.spin*.286;
}
function crewEnemyBeat(a,time){
 const p=a.plan,key=p?.key||a.after,plan=p||CREW_PLANS[key];
 const t=p?p.age-p.wind:0;
 const after=a.phase==='rest'&&!p&&plan;
 const post=after?ss(Math.min(a.second?22:58,plan.rest*.756),0,a.age):0;
 const swipe=p?ss(0,Math.min(26,p.hit),t):0;
 const hit=p?swipe:post,wind=p?ss(-p.wind,-p.hold*.43,t)*(1-swipe):0;
 const run=ss(.14,CREW_FOES[a.kind].pace||4,Math.hypot(a.vx,a.vz));
 const beat=Math.cos(a.stride*2),hop=Math.sin(time*4.03+a.id);
 const pain=ss(0,11,a.flash),stun=ss(0,15,a.stun),bust=ss(0,23,a.open);
 const dead=a.hp<=0?ss(0,76,a.fallen):0;
 const slump=Math.max(dead,bust*ss(0,16,a.age),stun*.281);
 const toss=stun*.271*Math.sin(time*32)+pain*.49+dead*.74;
 const danger=(wind+hit*.314)*(p?.locked?1:.5);
 const rage=a.angry?Math.sin(Math.PI*a.angry/160):0;
 return {key,p,time,post,plan,swipe,hit,wind,run,beat,hop,pain,bust,dead,slump,toss,danger,rage};
}
function crewToolAim(tool,p,yaw,pitch,roll=0){
 tool.position.copy(p);
 tool.rotation.set(pitch-Math.PI*.5,-yaw,0,'YXZ');tool.rotateY(roll);
}
function crewSoldierArms(r,a,v,d){
 const {j,kind:k}=r,u=crewMachines[k],boss=k==='harrow';
 const {wind,hit,key,plan,post,toss,run,slump,hop,rage}=v;
 const start=crewV(u.span*d,.521,0).applyQuaternion(j.frame.quaternion).add(j.frame.position);
 const wave=plan?.form==='wave'||plan?.form==='spokes';
 const gun=plan?.form==='arrows';
 const left=d<0,tool=j['tool'+d];
 let x=(u.span+.127)*d,y=.861+.038*hop,z=-.218+run*d*.244*Math.sin(a.stride*2);
 let yaw=d*.931,pitch=.239,roll=.11;
 if(k==='snip'){
    const cross=key==='cross';
    x=d*(.391+wind*.16-.382*hit);
    y+=wind*.527+hit*.214;
    z-=wind*.127+hit*.431;
    yaw=d*(.892+.741*wind-hit*(cross?1.826:1.254));
    pitch=.159+.398*wind-(cross?.369:.271)*hit;
    roll=1.391-d*.081;
 }else if(k==='lance'){
    const sweep=key==='sweep';
    x=d*(.326+.124*wind-.176*hit);
    z=left?-.373-wind*.09-hit*.359:-.136+wind*.331-hit*.849;
    y+=.203+(sweep?-.266*(wind+hit):.116*wind);
    yaw=.31+wind*(sweep?1.89:-.296)-hit*(sweep?2.391:.311);
    pitch=.957-(sweep?1.114:.948)*(wind+hit);
    roll=sweep?1.501*(wind+hit):.039;
    if(left)y-=.129;
 }else if(k==='binder'){
    x=d*(.414+wind*.194-.197*hit);y+=.21+wind*.601+hit*.317;z-=hit*.33;
 }else if(k==='quill'){
    x=d*(.285-(wind+hit)*.216);
    const ready=wind+hit;
    z-=ready*(left?.392:.607);y+=.313*ready+.11;
    yaw=.693*(1-ready);pitch=-.393*(1-ready)+hit*.247;
    roll=(1-ready)*1.067-.079;
 }else if(k==='wall'){
    const crash=key==='crash',shove=key==='knock';
    if(left){
       x=-.287-wind*.207+.079*hit;z=-.653+wind*.317-(shove?.419:.151)*hit;y=.802+.227*wind-.057*hit;
    }else{
       z=.035+wind*.081-hit*.832;
       x+=.271*wind-.383*hit;
       y+=.083+wind*(crash?.821:.229)-hit*(shove?.024:.238);
       yaw=.736+wind*(crash?-.733:1.266)-hit*(shove?.011:1.896);
       pitch=-.337+wind*(crash?2.391:.451)-hit*(crash?.126:-.31);
    }
 }else if(boss){
    const charge=key==='hammer',press=key==='stamp',rev=key==='recoil';
    if(left){
       x=-.592+wind*(gun?.396:-.128)-hit*.151;
       y=1.13+wind*(gun?.226:.329)+hit*.119+rage*.523;
       z=-.352-wind*(gun?.491:-.259)-hit*.226;
       yaw=-.12+.103*wind-.253*hit;pitch=-.46+wind*.552+hit*.101+.931*rage;
    }else{
       z=-.223+wind*.257-.759*hit;
       x+=.221*wind-.494*hit;
       y=1.083+.244*wind+.587*wind*(press||wave?1:0)-.223*hit+.551*rage;
       yaw=1.07+wind*(charge?-.91:press||wave?-.71:1.29)-hit*(gun?.314:charge||press||wave?1.1:2.938);
       if(rev){yaw=-yaw;x=-x+.22;}
       pitch=.12+wind*(press||wave?1.821:charge?-.163:.21)-hit*(press?.608:.177)+rage*1.394;
       roll=.167+(press||charge?.128:1.014)*(wind+hit);
    }
 }
 if(v.bend){
    const b=v.bend,press=k==='wall'&&left?1.24:.76;
    x+=(b.x*.178+d*b.k*.114)*press;
    y+=b.k*.108*press;z+=(b.z*.248-b.spin*d*.132)*press;
    pitch+=b.z*.218;yaw+=b.spin*.274;roll+=d*b.k*.28;
 }
 const end=crewV(x,y-slump*.49,z);
 const size=k==='wall'?1.134:boss?1.157:.957;
 const dist=end.distanceTo(start);
 if(dist>.791*size)end.lerp(start,1-.791*size/dist);
 const joint=crewBend(start,end,crewV(.91*d,-.79,.641),.369*size,.441*size);
 crewPoseLink(j['arm'+d],start,joint,1,.342);
 crewPoseLink(j['fore'+d],joint,end,1,.364);
 if(tool){
    if(k==='wall'&&left){
       tool.position.copy(end);tool.rotation.set(.05-.103*wind+.44*slump,.12+.387*wind-.71*slump,-.031);
       tool.scale.set(1,.897,1);
    }else crewToolAim(tool,end,yaw,pitch-slump*.77+.13*toss,roll);
 }
}
function crewSoldierPose(r,a,v){
 const {j,kind:k}=r,u=crewMachines[k],boss=k==='harrow',big=boss||k==='wall';
 const {time,key,wind,hit,run,beat,hop,toss,slump,rage}=v;
 const drive=k==='lance'?.38:k==='snip'?.421:boss?.591:.241;
 const twist=drive*(hit-wind)*(key==='recoil'?-1:1)+run*.216*Math.sin(a.stride*2);
 const bow=.096*run+.117*wind+.26*hit+.718*slump;
 j.frame.position.set(0,u.hip+.017*hop+.041*run*beat-.143*wind-.113*hit-.31*slump+.091*rage,.079*wind-.081*hit);
 j.frame.rotation.set(-.067-bow+.161*toss+.31*rage,twist,.189*toss-.177*slump,'YXZ');
 j.head.scale.setScalar(u.head);
 j.head.rotation.set(bow*.59-.061*hop-.411*slump+.293*rage,-twist*.769+.051*hop,.097*toss-.076*wind,'YXZ');
 if(v.bend){
    const b=v.bend;
    crewBuckle(j.frame,b,.364);
    j.frame.position.x+=.167*b.x;j.frame.position.z+=.167*b.z;
    j.frame.position.y-=Math.abs(b.k)*.106;
    j.head.rotation.x+=.221*b.z;j.head.rotation.y+=.29*b.spin;
 }
 if(k==='binder'){
    j.frame.position.y+=.23+.086*hop;
    j.book.position.set(0,.377+.391*wind-.218*hit+.038*hop,-.551-.393*hit);
    j.book.rotation.set(.221+.131*wind,-twist+.294*hop,.08*Math.sin(time*3.08));
 }
 if(boss){
    j.wheel.rotation.z=-time*(a.second?.841:.191)-hit*1.267;
    const sails=a.second?ss(160,91,a.angry):0;
    j.wheel.scale.setScalar(.394+.747*sails);
    for(const d of [-1,1])for(let n=0;n<2;n++){
       const cannon=j['gun'+d+'/'+n];
       cannon.scale.setScalar(.242+.776*sails);
       cannon.rotation.set(-1.493+wind*.218,.141*d*(n+.5)-twist,0,'YXZ');
       cannon.position.x=d*(.331+.281*sails+.114*n);
       cannon.position.y=.68+.116*n+sails*(.083+.129*n)+.031*hop;
    }
 }
 for(const d of [-1,1]){
    if(k==='binder')for(const s of ['leg','shin','shoe'])j[s+d].scale.setScalar(.001);
    else{
       const w=big?.236:.142,step=Math.sin(a.stride*2)*d*run,air=Math.max(0,beat*d)*run;
       const start=crewV(.793*d*w,0,0).applyQuaternion(j.frame.quaternion).add(j.frame.position);
       const pt=crewV(d*w*(1+.397*wind+.226*slump),.103+.226*air,-step*.344-.14*d-.165*d*hit);
       const mid=crewBend(start,pt,crewV(.413*d,0,-1),.349,.362);
       crewPoseLink(j['leg'+d],start,mid,1,.336);
       crewPoseLink(j['shin'+d],mid,pt,1,.302);
       j['shoe'+d].position.copy(pt);j['shoe'+d].rotation.set(-air*.381,-d*.18,0);
    }
    crewSoldierArms(r,a,v,d);
 }
}
function crewEnemyPose(r,a,time,floor=null,q=null){
 if(a.kind==='iro')return crewIroPose(r,a,time,floor);
 const {j,kind:k}=r,v=crewEnemyBeat(a,time),u=crewMachines[k];
 const size=u?a.height/2:k==='hound'?.91:k==='kite'?1.13:1;
 r.mesh.position.set(a.x,a.y,a.z);j.root.rotation.y=a.yaw;
 j.root.scale.setScalar(size*(1-v.dead*.31));
 j.root.position.y=-v.dead*a.height*.216;
 if(a.salute){
    v.rage=a.salute;v.wind=a.salute*.654;v.danger=a.salute*.589;
 }
 if(u||k==='hound'||k==='kite'||k==='stamp')v.bend=crewRecoil(a,q);
 if(k==='tailor')crewBirdPose(r,a,v);
 else if(k==='garnet')crewGarnetPose(r,a,v);
 else if(k==='mooring')crewMooringPose(r,a,v);
 else if(k==='aster')crewHartPose(r,a,v);
 else if(k==='orla')crewOrlaPose(r,a,v);
 else if(k==='rusk')crewRuskPose(r,a,v);
 else if(u)crewSoldierPose(r,a,v);
 else if(k==='stamp')crewStampPose(r,a,v);
 else if(k==='errata')crewErrataPose(r,a,v);
 else if(k==='toll')crewTuppencePose(r,a,v);
 else if(k==='lacquer')crewLacquerPose(r,a,v);
 else if(k==='cinder')crewBrindlePose(r,a,v);
 else if(k==='winder')crewGossamerPose(r,a,v);
 else if(k==='hound')crewBlotPose(r,a,v);
 else if(k==='kite')crewKitePose(r,a,v);
 else j.target.rotation.set(v.pain*.274,0,time*.493);
 if(!u&&v.bend)crewBuckle(j.frame,v.bend,k==='kite'?.41:k==='hound'?.171:.213);
 const op=a.elite?.92:.0001;
 j.rank.position.y=a.height/size+.26+v.hop*.038;
 j.rank.scale.setScalar(op);
 r.mesh.visible=!a.gone&&!a.asleep&&a.fallen<121;
 r.show.set(1-ss(17,119,a.fallen),v.pain*.778,
    Math.max(.134,v.danger,v.rage,v.dead,.32*a.second,a.elite?.296:0),+r.ghost);
 return r;
}
