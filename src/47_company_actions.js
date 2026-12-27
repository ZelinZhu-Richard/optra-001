/* Switching changes the lead. It never teleports a weapon from the
   old hand to the new one. The leaving hero still owns each remaining
   stroke, arrow and field, including anything it hits after the tag. */
function crewBegin(q,a,key,opts={}){
 const c=q.controls,old=a.action;
 const eight=key==='chorus'&&crewEightReady(q);
 const move=eight?CREW_EIGHTFOLD:CREW_STANCE[key]||crewMoveTable(a)[key];
 if(!move||a.hp<=0)return false;
 const dodge=key==='dodge',free=key==='draw',heavy=key==='heavy';
 const o=crewTarget(q,a,key);
 const distance=o?crewGap(a,o):0;
 const heading=o&&distance>.01?crewYaw(a,o):c.dir;
 const yaw=dodge?c.amount>.11?c.dir:heading+Math.PI:heading;
 const power=opts.force??1;
 if(!free)a.aim=false;
 const prior=old&&crewRole(a)!==1?[crewBlade(a),crewTwoHands(a)?crewBlade(a,-1):null]:null;
 const u=a.action={
    prior,readyBow:crewRole(a)===1&&old?.key==='draw'&&heavy,
    key,eight,age:0,num:++q.next,born:q.t,force:power,done:false,
    cuts:move.strikes.map(()=>new Set()),hits:0,landed:0,perfect:!!opts.perfect,
    target:o?.id||0,heading:yaw,travel:0,dx:0,dz:0,retaliate:0,
    element:a.blaze>0&&CREW_NAMES.includes(key)||a.follow>0,back:false,reward:0,auto:!!opts.auto,
    origin:{x:a.x,y:a.y,z:a.z,r:a.r,height:a.height},
    aim:o?{x:o.x,y:o.y+o.height*.5,z:o.z}:crewPoint({...a,yaw},0,1,crewRanged(a)?14:5.2)
 };
 if(key!=='draw'&&key!=='dodge')a.follow=0;
 if(a.blaze>0&&CREW_NAMES.includes(key))a.blaze--;
 if(o&&Math.cos(angDiff(heading,o.yaw))>.58)u.back=true;
 if(!dodge)crewFace(a,yaw,free?.57:1);
 else if(c.amount>.11&&!o)crewFace(a,yaw);
 if(key!=='air')a.glide=false;
 if(!free&&key!=='air')a.chain=0;
 if(dodge){
    a.glide=false;a.evade=55;a.dodgeLock=26;
    q.rest=72;q.vigor=Math.max(0,q.vigor-22);
    if(!a.ground){a.airDodge=true;a.vy=Math.max(1.62,a.vy);}
    a.kx=a.kz=0;a.stun=0;
    if(old?.key==='draw')a.aim=false;
    crewEvent(q,'dodge',a,{slot:a.slot,dir:yaw});
 }else if(free){
    a.aim=crewRanged(a);
    crewEvent(q,'draw',a,{slot:a.slot});
 }else if(heavy){
    q.rest=66;q.vigor=Math.max(0,q.vigor-16);a.aim=false;
    if(power>1.45)q.stats.charged++;
    if(q.lab&&old?.key==='draw')crewEvent(q,'chargeTiming',a,{slot:a.slot,age:old.age,delta:old.age-crewDrawTime(a),perfect:power>1.45});
 }else if(key==='skill'){
    if(a.reprise){u.auto=true;a.reprise=0;}
    else a.skill=crewBio(a).cd;
    q.stats.casts[a.slot]++;
    if(crewRole(a)===3)crewShield(q,a,a.arm===1?490:322,620);
    crewEvent(q,'skill',a,{slot:a.slot});
 }else if(key==='burst'){
    a.energy=0;a.stun=0;
    if(!q.lab)a.burstWait=[1008,1230,1480,1476][a.slot];
    q.stats.bursts[a.slot]++;
    crewEvent(q,'burst',a,{slot:a.slot,focus:move.cinema});
    a.vy=0;
 }else if(key==='chorus'){
    q.signs=0;q.team=0;q.stats.chorus++;
    if(eight){
       u.pairs=q.duetMask;
       q.duetMask=0;q.stats.eightfold++;
    }
    if(!q.lab)q.sealWait=1656;
    a.stun=0;a.vy=0;
    crewEvent(q,'chorus',a,{slot:a.slot,focus:move.cinema,eight});
 }else if(key==='air'){
    a.airCuts++;
    if(crewRole(a)===1){
       a.vy=Math.max(a.arm===1?3.52:1.35,a.vy);
    }else{
       a.glide=false;a.vy=Math.max(a.vy,1.5);
    }
 }
 if(crewPartner(a))crewPrepareOther(q,a,u);
 if(crewRole(a)===8)crewKeeperPrepare(q,a,u);
 let d=move.travel;
 if(d>0&&o&&!move.through&&!dodge){
    const keep=[1.12,6,.83,1.61,.69,1.27,5.5,1.1,1.23][crewRole(a)];
    d=Math.min(d,Math.max(0,distance-o.r-keep));
 }
 if(move.through&&o)d=Math.min(d,Math.max(1.9,distance+o.r+1.01));
 if(heavy&&!move.through&&!crewRanged(a))d*=1+.093*(power-1);
 if(crewRanged(a)&&!o&&d<0&&key!=='skill')d=0;
 u.dx=-Math.sin(yaw)*d;u.dz=-Math.cos(yaw)*d;
 if(!dodge&&!free)crewEvent(q,'swing',a,{slot:a.slot,key,num:u.num,power});
 return true;
}
function crewTag(q,slot,rescue=false,handoff=false,guest=false){
 const current=crewLead(q),a=guest?q.keeper:slot===0&&q.ember?q.ember:(handoff?q.reserve:q.heroes)[slot];
 if(!a||a===current||a.hp<=0||q.thread&&crewThreadSeat(q,slot)!==q.thread.side)return false;
 if(current.action?.key==='draw'){
    if(!rescue&&current.action.age>=26)crewReleaseDraw(q,current);
    else current.action=null;
 }
 const riding=q.stag?.on&&!rescue;
 const act=current.action;
 const live=!!act&&act.key!=='dodge'&&act.key!=='draw'&&act.key!=='chorus';
 const timed=!rescue&&(q.assist>0||live&&act.hits&&q.t-current.lastHit<30);
 if(current.travel)crewEndPass(q,current,'pass');
 if(current.climb){a.climb=current.climb;current.climb=null;}
 current.entry=68;current.aim=false;current.chain=0;
 if(!live)current.action=null;
 current.stay=rescue?12:live?Math.max(22,crewFormOf(current).total-act.age+17):19;
 if(!live){current.vx=current.vz=0;}
 if(guest||q.ember)crewKeeperSeat(q,guest);
 if(handoff){
    crewFlipHand(q,slot);
    q.stats.handoffs++;
    if(q.book&&(q.port||q.carbon||q.pod||q.pleat))q.book.hand=q.hand;
 }
 q.front=slot;
 for(const k of ['x','y','z','yaw','vx','vy','vz','ground','swim','wet','glide','airDodge','flight','sail','airCuts','stride','deck'])
    a[k]=current[k];
 crewRemember(a);
 a.fallen=a.chain=a.stun=a.stay=a.entry=0;
 if(q.archive)a.rideWind=current.rideWind?{...current.rideWind}:null;
 if(q.alba)a.feather=current.feather?{...current.feather}:null;
 a.kx=a.kz=0;a.fade=1;a.tagged=33;
 const ranked=q.playlist&&!q.lab&&q.level>0;
 a.safety=rescue?136:ranked?timed?q.rules.window+3:7:timed?35:14;
 a.action=null;
 if(handoff&&crewArchiveWindow(q))crewArchiveCatch(q,q.archive,'handoff');
 q.tagCool=rescue?12:ranked?timed?62:82:timed?34:46;
 q.assist=0;
 if(riding||q.plane){
    current.stay=current.fade=0;
    a.safety=0;a.tagged=0;
    q.tagCool=37;
    if(riding)crewStagRelay(q,current,a);
    else crewWingRelay(q,current,a,timed);
    q.stats.switches++;
    crewEvent(q,'tag',a,{from:current.slot,fromRole:crewRole(current),slot,timed:false,rescue:false,handoff});
    return true;
 }
 if(!rescue)crewSwitchGift(q,current,a);
 if(handoff&&!rescue&&a.glide)crewRelayLaunch(q,a);
 if(q.spare)crewSpareAnswer(q,current,handoff);
 const target=crewTarget(q,a,'tag');
 if(!rescue&&target&&!a.glide&&!a.swim){
    crewBegin(q,a,'tag',{force:timed?1.54:1,perfect:timed});
    if(timed){
       if(handoff)a.action.duet={from:crewRole(current),spent:false};
       q.stats.links++;
       crewPower(q,11);crewFreeze(q,2,29,.49);
       crewEnergy(a,11);if(!handoff)crewEnergy(current,7);
    }
 }
 if(q.rainward)crewRainRelay(q,a,rescue);
 if(!rescue)q.stats.switches++;
 crewEvent(q,'tag',a,{from:current.slot,fromRole:crewRole(current),slot,timed:!!timed,rescue,handoff});
 return true;
}
function crewReleaseDraw(q,a){
 const age=a.action.age;
 const force=crewDrawQuality(a,age);
 crewBegin(q,a,'heavy',{force,perfect:force>1.46});
}
function crewBasic(q,a){
 if(a.glide&&q.book?.pleat?.wing&&(q.gliderHold||crewGliderCast(q,a)))return;
 const chain=q.t<=a.until?a.chain:0;
 const n=crewRole(a);
 if(a.ground){
    crewBegin(q,a,CREW_NAMES[chain]);
    a.chain=(chain+1)%CREW_CHAIN[n];
    a.until=q.t+crewFormOf(a).open+64;
 }else if(!a.swim&&a.airCuts<(n===1?(a.arm===1?5:3):n===5?5:n===6?2:1)){
    crewBegin(q,a,'air');
 }
}
function crewJump(q,a){
 if(q.pleat&&crewPleatSpring(q,a))return;
 if(q.rainward&&crewRainJump(q,a))return;
 if(a.ground||a.leap){
    if(q.alba&&a.feather?.t===q.t)a.feather.lift=clamp(a.feather.dy*CREW_HZ,-5.4,32);
    a.vy=a.swim?7.58:9.17;a.leap=0;a.ground=false;a.swim=false;a.glide=false;
    if(a.action?.key==='dodge')a.action=null;
    crewEvent(q,'jump',a,{slot:a.slot});
    return;
 }
 if(a.glide||a.flight>=12&&q.vigor>5){
    a.glide=!a.glide;
    if(a.glide){a.vy=Math.max(-1.28,a.vy);a.action=null;a.aim=false;}
    crewEvent(q,'letter',a,{slot:a.slot,open:a.glide});
 }
}
function crewDodgeAvailable(a){
 const d=a.action,f=crewFormOf(a);
 if(a.evade||!a.ground&&a.airDodge||a.swim||!a.hp||a.stun>0)return false;
 if(f?.cinema&&d.age<f.cinema+5)return false;
 return !crewBusy(a)||d.key==='draw'||!f.cinema&&d.age>=(d.key==='heavy'?21:d.key==='skill'?16:9);
}
function crewOrders(q){
 const k=CREW_KEY,c=q.controls;
 let a=crewLead(q);
 const u=a.action,m=crewFormOf(a);
 if(q.hart?.ready&&q.stats.eightfold||q.archive?.line||q.pleat?.active?.spring?.dash||q.spring?.back)return;
 if(m?.cinema&&u.age<m.cinema+5||a.hp<=0)return;
 if((q.ember||q.queue.some(x=>x.key===k.keeper))&&crewKeeperOrders(q))a=crewLead(q);
 const slot=crewReadyTag(q);
 if(slot>=0){
    crewTag(q,slot);a=crewLead(q);
 }else if(q.queue.some(v=>v.key===k.handoff)&&crewHandoff(q)){
    crewConsume(q,k.handoff);a=crewLead(q);
 }
 if(q.stag&&crewStagOrders(q,a))return;
 if(a.stun>0)return;
 if(q.rainward?.ready&&a.action?.key==='dodge'&&a.action.reward&&crewConsume(q,k.jump)){
    crewJump(q,a);return;
 }
 if(q.field.arts&&!q.foldTrial&&!q.alba&&crewTravelOrders(q,a))return;
 if(!q.alba&&q.field.solids&&crewWallInput(q,a))return;
 const d=a.action,f=crewFormOf(a),busy=crewBusy(a);
 const drawing=d?.key==='draw';
 if(crewDodgeAvailable(a)&&crewConsume(q,k.evade)){
    if(q.vigor<22)crewDeny(q,a.slot,'Wait for stamina');
    else {crewBegin(q,a,'dodge');return;}
 }
 if(!busy||drawing){
    if(q.hart&&!q.hart.ready&&crewConsume(q,k.chorus)){
       crewDeny(q,a.slot,q.hart.hard?'Ring all four duets':'Ring two different duets');
    }else if(!a.swim&&q.sealWait&&crewConsume(q,k.chorus)){
       crewDeny(q,a.slot,crewTeamName(q)+'  ·  '+(q.sealWait/120).toFixed(1)+' s');
    }else if(!a.swim&&crewConsume(q,k.chorus)){
       if(q.signs===CREW_ALL&&q.team>=100){crewBegin(q,a,'chorus');return;}
       crewDeny(q,a.slot,q.signs!==CREW_ALL?'Land a coloured hit with each fighter':'Mix two colours to fill the seal');
    }
    if(!a.swim&&a.burstWait&&crewConsume(q,k.burst)){
       crewDeny(q,a.slot,crewBio(a).burst+'  ·  '+(a.burstWait/120).toFixed(1)+' s');
    }else if(!a.swim&&crewConsume(q,k.burst)){
       if(a.energy>=100){crewBegin(q,a,'burst');return;}
       crewDeny(q,a.slot,'Strike and dodge to charge your burst');
    }
    if(!a.swim&&crewConsume(q,k.skill)){
       if(!a.skill||a.reprise>0){a.aim=false;crewBegin(q,a,'skill');return;}
       crewDeny(q,a.slot,crewBio(a).skill+'  ·  '+(a.skill/120).toFixed(1)+' s');
    }
 }
 if(drawing){
    if(!(c.held&k.heavy)&&d.age>=6||d.age>=f.total-2)crewReleaseDraw(q,a);
    return;
 }
 if(busy)return;
 if(crewConsume(q,k.jump)){crewJump(q,a);return;}
 if(a.swim)return;
 if(crewConsume(q,k.heavy)){
    if(q.vigor<16)crewDeny(q,a.slot,'Wait for stamina');
    else {crewBegin(q,a,'draw');return;}
 }
 if(crewConsume(q,k.cut)||c.held&k.cut)crewBasic(q,a);
}
function crewTrackAttack(q,a){
 const u=a.action,m=crewFormOf(a);
 if(!u)return;
 if(!u.diving||u.drilled||u.age<38)u.age++;
 const o=crewFind(q,u.target),draw=u.key==='draw';
 if(draw){
    const target=o||crewTarget(q,a,'draw');
    if(target){u.target=target.id;u.heading=crewYaw(a,target);}
    else u.heading=q.controls.yaw;
    crewFace(a,u.heading,.245);
    if(u.age===crewDrawTime(a))crewEvent(q,'release',a,{slot:a.slot});
    return;
 }
 if(u.key!=='dodge'&&o&&!m.through&&u.age<(m.strikes[0]?.at||0)&&crewGap(a,o)>.312){
    const yaw=crewYaw(a,o);
    crewFace(a,yaw,.29);u.heading=a.yaw;
 }
 if(crewRole(a)===2&&u.key==='heavy'&&o&&u.age>=15&&u.age<=34){
    const yaw=crewYaw(a,o);
    // Complete the crossing with a turn on the leading foot. Blend
    // against the original heading without a discontinuity at ±pi.
    const angle=angDiff(yaw,u.heading-Math.PI)+Math.PI;
    const turn=Math.cos(yaw-u.heading)<0?angle:angDiff(yaw,u.heading);
    crewFace(a,u.heading+turn*ss(15,31,u.age));
 }
 if(crewRole(a)===1&&u.key==='air'&&a.arm===1&&u.age<17)a.vy=Math.max(0,a.vy);
 if(m.drop&&u.age===m.drop&&!a.ground)a.vy=crewRole(a)===5?-28.17:-19.25;
 if(m.cinema&&u.age<=m.cinema)a.vy=0;
 const base=m.strikes[0]?.at||0;
 const t=u.key==='dodge'?1-(1-sat(u.age/39))**2.65:
    m.through?ss(3,Math.max(24,m.strikes[0].end),u.age):ss(Math.floor(base*.12),base+8,u.age);
 crewDisplace(q,a,u.dx*(t-u.travel),u.dz*(t-u.travel));u.travel=t;
}
function crewHeroStep(q,a){
 const active=crewLead(q)===a,c=q.controls;
 const u=a.action,m=crewFormOf(a),busy=crewBusy(a),drawing=u?.key==='draw';
 if(!active&&!a.stay){a.fade=0;return;}
 if(!active){
    a.stay=u?.diving&&!u.drilled?Math.max(a.stay-1,m.total-u.age+17):a.stay-1;
    a.fade=sat(a.stay/19);
 }
 else a.fade=1;
 if(a.hp<=0)return;
 if(active&&q.spring?.back){crewSpringWalk(q,a,q.spring);return;}
 if(active&&q.pleat?.active?.spring?.dash){crewLumiDash(q,q.pleat.active,a);return;}
 if(active&&q.thread?.cross){crewThreadMove(q,a);return;}
 if(active&&q.archive?.line){crewArchivePass(q,a);return;}
 if(active&&q.stag?.on){
    if(u||a.travel||a.climb)crewDismount(q,a,'cast');
    else{crewStagTick(q,a);return;}
 }
 if(a.travel){
    if(active&&!a.stun){crewTravelTick(q,a);return;}
    crewEndPass(q,a,'hit');
 }
 if(a.climb){
    if(active&&!a.stun){crewWallPose(q,a);return;}
    crewDropWall(q,a);
 }
 crewTrackAttack(q,a);
 // Arrow and orrery users can take short steps while maintaining
 // their volley. This lets them tighten the other end of the line.
 const slip=q.thread&&busy&&crewRanged(a)&&CREW_NAMES.includes(u?.key);
 const manual=active&&!a.stun&&(drawing||slip||!busy||u?.key==='air'&&a.slot===1);
 let dx=manual?c.dx:0,dz=manual?c.dz:0;
 const data=crewBio(a);
 let speed=data.run*(a.swim?.68:drawing?.43:slip?.514:1);
 if(a.ground){a.leap=12;a.flight=0;}
 else {if(a.leap)a.leap--;a.flight++;}
 if(a.glide){
    const env=q.climate;
    if(!q.vigor||!active){a.glide=false;}
    else{
       q.vigor=Math.max(0,q.vigor-.043);q.rest=41;
       crewFace(a,c.amount>.14?c.dir:c.yaw,.036);
       const vx=-Math.sin(a.yaw)*10.53+env.windX*.49,vz=-Math.cos(a.yaw)*10.53+env.windZ*.49;
       a.vx=lerp(a.vx,vx,.045);a.vz=lerp(a.vz,vz,.045);
       a.vy=lerp(a.vy,-1.683+crewLift(q,a),.051);
       if(q.relay)crewRelayForce(q,a);
    }
 }
 if(!a.glide){
    const accel=a.ground?.172:busy?.117:.059;
    a.vx=lerp(a.vx,dx*speed,accel);a.vz=lerp(a.vz,dz*speed,accel);
    if(manual&&!drawing&&!slip){
       const locked=crewFind(q,q.focus);
       if(locked)crewFace(a,crewYaw(a,locked),.144);
       else if(c.amount>.09)crewFace(a,c.dir,.157);
    }
 }
 if(active&&q.spring)crewSpringForce(q,a,q.spring);
 if(active&&q.pleat?.vault)crewPleatFly(q,a);
 if(active&&q.pleat?.active?.spring)crewLumiRise(q,q.pleat.active,a);
 const before=a.ground;
 crewMomentum(q,a,a.glide?0:!a.ground&&m?.cinema&&u.age<m.cinema?0:24.9);
 if(!before&&a.ground&&u&&m.drop&&!u.landed){
    u.landed=u.age;
    if(crewRole(a)===5)u.plunge=true;
    else crewCastMove(q,a,{kind:'land',power:a.slot===3?188:117,guard:a.slot===3?52:24,element:1});
 }
 a.sail=a.glide&&a.hp>0?Math.min(25,a.sail+1):Math.max(0,a.sail-3);
 if(a.ground)a.stride+=Math.hypot(a.vx,a.vz)*.017;
}
function crewFinishForm(q,a){
 const state=a.action;if(!state||a.hp<=0||!a.fade)return;
 const form=crewFormOf(a);
 // Leave the floor after contact projection, so the landing solve
 // cannot erase the upward speed of a loaded Tailwind dive.
 if(state.plunge){state.plunge=false;crewCastMove(q,a,{kind:'plunge',element:1});}
 for(let i=0;i<form.strikes.length;i++){
    const e=form.strikes[i];
    if(state.age<e.at||state.age>e.end)continue;
    if(state.key==='skill'&&a.arm===4&&!state.unfolded)crewBeastCall(q,a,state);
    if(e.kind==='edge')crewCutTest(q,a,e,i);
    else crewCastMove(q,a,e);
 }
 if(state.age>=form.total){
    a.action=null;a.aim=false;
    if(a!==crewLead(q))a.stay=Math.min(18,a.stay);
 }
}
