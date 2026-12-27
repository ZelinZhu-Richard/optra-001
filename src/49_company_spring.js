/* Springfold. One folded letter catches the courier in the air.
   Keep just the last 2.6 seconds of positions. A return trip plays
   them backwards through the current collision world. Time, enemies,
   cooldowns, party changes and damage all keep moving forward. */
const CREW_SPRING_SPAN=312;
function crewSpringOpen(q,a){
 const c=q.port||q.carbon;
 return c&&q.stage==='field'&&q.book.pleat?.clear&&a.hp>0&&!q.outcome&&!c.dialog&&!c.reward&&
    !q.plane&&!q.stag?.on&&!a.swim&&!a.climb&&!a.travel&&!a.rideWind&&!q.thread&&
    (!q.archive||q.archive.mode==='idle')&&!q.foldTrial;
}
function crewSpringNote(q,a){
 return {x:a.x,y:a.y,z:a.z,yaw:a.yaw,slot:a.slot,t:q.t};
}
function crewSpringJump(q,a){
 const yaw=q.controls.amount>.11?q.controls.dir:a.glide?a.yaw:q.controls.yaw;
 const point=crewSpringNote(q,a),role=crewRole(a);
 q.spring={at:q.t,from:point,yaw,role,trail:[point],length:0,back:null,dyes:1<<a.slot};
 q.springNext=q.t+661;q.springSpent=true;
 a.vy=16.947;a.vx=-Math.sin(yaw)*12.41;a.vz=-Math.cos(yaw)*12.41;a.yaw=yaw;
 a.airDodge=false;a.airCuts=0;a.leap=0;a.aim=a.glide=false;
 a.sail=a.kx=a.kz=0;a.ground=false;a.action=null;
 a.safety=Math.max(a.safety,27);
 q.vigor=Math.min(100,q.vigor+16);
 crewEvent(q,'springOpen',a,{slot:a.slot,reply:q.book.pleat.reply});
}
function crewSpringDrop(q,reason){
 const s=q.spring;
 if(!s)return;
 const a=crewLead(q);
 if(s.back){
    const hit=s.back.hit.size;
    const arrived=reason==='returned';
    if(arrived){
       a.vy=4.73;a.safety=Math.max(a.safety,39);
       a.airDodge=false;
       // The fifth light protects a safe return, once per launch.
       if(q.book.pleat.reply)crewShield(q,a,hit?231:121,467);
       if(hit){crewPower(q,6);crewEnergy(a,9);}
    }else a.vy=Math.min(2,a.vy);
    crewEvent(q,'springLand',a,{reason,slot:a.slot,hit,reply:q.book.pleat.reply});
    crewClear(q);
 }
 q.spring=null;
}
function crewSpringRecall(q,a,s){
 const span=clamp(Math.ceil(120*s.length/35.1),21,117);
 s.back={at:q.t,span,idx:s.trail.length-1,hit:new Set(),age:0};
 a.action=null;a.glide=false;a.aim=false;
 a.vx=a.vy=a.vz=a.kx=a.kz=a.sail=0;
 q.relay=null;
 crewClear(q);
 crewEvent(q,'springBacktrack',a,{slot:a.slot,span});
}
function crewSpringAfter(q){
 const c=q.port||q.carbon,a=crewLead(q),s=q.spring;
 if(a.ground&&!a.swim)q.springSpent=false;
 if(!crewSpringOpen(q,a)){if(s)crewSpringDrop(q,'away');return;}
 if(s&&s.back)return;
 if(a.ground){if(s)crewSpringDrop(q,'land');return;}
 if(a.stun){if(s)crewSpringDrop(q,'hit');return;}
 if(s){
    const dot=crewSpringNote(q,a),p=s.trail.at(-1);
    const d=Math.hypot(dot.x-p.x,dot.y-p.y,dot.z-p.z);
    if(d>1.677||q.t-s.at>=CREW_SPRING_SPAN||s.length+d>44){
       crewSpringDrop(q,'late');return;
    }
    s.trail.push(dot);s.length+=d;s.dyes|=1<<a.slot;
 }
 // Lifelines and local story actions have first use of the key.
 if(c.focus||a.action?.key==='draw'||crewBusy(a)||a.flight<9)return;
 if(s){
    if(q.t-s.at<21)return;
    c.focus={kind:'retrace',label:'Fly back',until:s.at+CREW_SPRING_SPAN};
 }else{
    if(q.springSpent||q.t<(q.springNext||0))return;
    c.focus={kind:'spring',label:'Springfold'};
 }
 if(!crewConsume(q,CREW_KEY.use))return;
 c.focus=null;
 if(s)crewSpringRecall(q,a,s);
 else crewSpringJump(q,a);
}
function crewSpringForce(q,a,s){
 const t=q.t-s.at;
 if(t>58||a.glide||a.action||a.stun)return;
 const co=q.controls;
 if(co.amount>.13)s.yaw+=clamp(angDiff(co.dir,s.yaw),-.026,.026);
 const k=ss(58,16,t),speed=11.71;
 a.vx=lerp(a.vx,-Math.sin(s.yaw)*speed,k);
 a.vz=lerp(a.vz,-Math.cos(s.yaw)*speed,k);
}

function crewSpringSweep(q,a,s,old){
 const hits=s.back.hit,reach=crewCount(s.dyes)>1?2.483:1.943;
 for(const o of q.foes){
    if(o.asleep||o.gone||!o.hp||hits.has(o.id)||crewGap(a,o)>reach+o.r+1)continue;
    const p={};
    const rr=crewCordDistance(old.x,old.y+.731,old.z,a.x,a.y+.731,a.z,
       o.x,o.y+o.r,o.z,o.x,o.y+Math.max(o.r,o.height-o.r),o.z,p);
    if(rr>(o.r+reach)**2||!crewSight(q,a,o))continue;
    const force=crewRole(a)!==s.role;
    const n=crewDeal(q,a,o,{kind:'return',key:'spring',power:force?388:248,guard:force?67:41,
       push:5.12,lift:3.491,element:1,passive:true,contact:p,strong:force});
    if(n){
       hits.add(o.id);a.lastHit=q.t;
       q.assist=Math.max(46,q.assist);
    }
 }
}
function crewSpringPass(q,a,p){
 const old={x:a.x,y:a.y,z:a.z},dist=Math.hypot(p.x-old.x,p.y-old.y,p.z-old.z);
 const n=Math.ceil(dist/.124);
 // A moving street can enter the recorded path after the jump.
 // Recheck the whole body in small increments before advancing.
 for(let j=1;j<=n;j++){
    const t=j/n;
    const x=lerp(old.x,p.x,t),y=lerp(old.y,p.y,t),z=lerp(old.z,p.z,t);
    const from={x:a.x,y:a.y+a.height*.51,z:a.z},to={x,y:y+a.height*.51,z};
    if(q.field.clip(from,to,a.r*.711)<1)return false;
    const test={x:a.x,y,oy:a.y,z:a.z,vy:y>a.y?1:-1,ground:false,
       hp:a.hp,r:a.r,height:a.height,slot:a.slot,foe:false};
    // Descending feet skim a ledge a fraction sooner than rising
    // feet. Follow the tangent computed by the same movement solver
    // through that sliver. Never let a detour build up across knots.
    if(!crewCollide(q,test,x,z)||Math.hypot(test.x-x,test.z-z)>Math.min(.239,a.r*.5))return false;
    crewGround(q,test,y>a.y);
    if(test.swim||test.ground||Math.abs(test.y-y)>.027)return false;
    a.x=test.x;a.y=test.y;a.z=test.z;
 }
 return true;
}
function crewSpringWalk(q,a,s){
 if(!crewSpringOpen(q,a)||a.stun){crewSpringDrop(q,'hit');return;}
 const r=s.back;
 const i=++r.age,phase=sat(i/r.span);
 const k=Math.max(0,Math.round((s.trail.length-1)*(1-phase)));
 const was=r.idx;
 a.safety=Math.max(a.safety,4);
 a.flight++;
 while(r.idx>k){
    const next=s.trail[r.idx-1];
    const prev=crewSpringNote(q,a);
    if(!crewSpringPass(q,a,next)){
       crewSpringDrop(q,'blocked');return;
    }
    crewSpringSweep(q,a,s,prev);
    r.idx--;
 }
 if(r.idx<was){
    const toward=s.trail[Math.max(0,r.idx-3)];
    const yaw=crewGap(a,toward)>.031?crewYaw(a,toward):s.yaw;
    crewFace(a,yaw,.46);
 }
 if(!r.idx)crewSpringDrop(q,'returned');
}
