/* Threats keep a unique serial through windup, release and travel.
   A good dodge answers that threat once even when it has several
   active frames. Ordinary invulnerability gives no timing bonus. */
function crewEvade(q,a,o,blocked){
 const u=a.action;
 if(!u||u.reward||u.key!=='dodge'||u.age>q.rules.window)return;
 u.reward=1;
 q.stats.perfect++;q.assist=Math.max(65,q.assist);a.follow=234;
 q.vigor=Math.min(100,q.vigor+22);a.evade=Math.min(14,a.evade);
 a.safety=Math.max(46,a.safety);q.rest=0;
 crewPower(q,17);crewEnergy(a,23);
 if(crewRole(a)===0&&a.arm===0)a.blaze=3;
 if(crewRole(a)===4&&a.arm===1)crewPips(q,a,6);
 if(a.slot===1)a.skill=Math.max(0,a.skill-102);
 if(a.slot===2)crewMend(q,a,64);
 if(a.slot===3)crewShield(q,a,143,318);
 crewFreeze(q,3,63,.36);
 crewEvent(q,'perfect',a,{slot:a.slot,foe:o.id,blocked,timing:u.age});
 if(q.spare)crewSpareSave(q,a,o);
 if(q.book?.crane?.clear)crewRainInvite(q,a,o);
 if(q.thread)crewThreadCounter(q,a);
}
function crewParry(q,a,o,source){
 const u=a.action;
 u.retaliate++;
 a.safety=Math.max(a.safety,54);
 q.stats.parries++;q.assist=70;
 if(q.thread)crewThreadCounter(q,a);
 crewPower(q,16);crewEnergy(a,a.arm===1?39:17);
 if(a.arm===1&&!u.auto){a.reprise=481;}
 else a.skill=Math.min(a.skill,179);
 q.vigor=Math.min(100,q.vigor+16);
 crewFreeze(q,8,42,.4);q.jolt=1;
 crewEvent(q,'parry',a,{slot:a.slot,foe:o.id,projectile:source.kind==='shot',timing:u.age});
 if(source.kind==='shot'){
    const h={kind:'return',key:'skill',element:1,power:237,guard:103,bypass:true,strong:true,lift:4};
    crewShot(q,a,o,h,{speed:31,r:.37,life:205,steer:6});
 }else if(o.hp>0){
    crewDeal(q,a,o,{kind:'counter',key:'skill',power:180,guard:106,element:1,bypass:true,strong:true,lift:5});
 }
}
function crewHurt(q,a,o,source){
 if(q.thread&&a!==crewLead(q))return crewThreadHurt(q,a,o,source);
 if(a.hp<=0||a!==crewLead(q)||q.outcome)return false;
 const u=a.action,m=crewFormOf(a);
 if(crewRole(a)===8&&crewKeeperCatch(q,a,o,source))return false;
 if(crewRole(a)===7&&crewCatchBell(q,a,o,source))return false;
 const parry=m?.parry;
 if(parry&&u.age>=parry[0]&&u.age<=parry[1]&&!u.retaliate&&source.allow!==false){
    crewParry(q,a,o,source);
    return false;
 }
 if(crewProtected(a)){
    if(source.allow!==false){
       crewEvade(q,a,o,source.kind);
       if(u?.key==='tag'&&u.age<=q.rules.window&&!u.reward){
          u.reward=1;u.force=Math.max(1.78,u.force);
          q.stats.parries++;q.assist=62;a.follow=192;
          if(q.thread)crewThreadCounter(q,a);
          a.safety=Math.max(39,a.safety);
          crewPower(q,16);crewEnergy(a,22);
          crewEvent(q,'cross',a,{slot:a.slot,foe:o.id,timing:u.age});
          crewFreeze(q,6,42,.4);
       }
    }
    return false;
 }
 const saddle=source.saddle&&q.stag?.on;
 const armor=saddle||m&&u.age<=m.armor;
 const tempest=q.thread&&q.level===2&&o.kind==='tailor';
 const incoming=Math.round(source.power*q.rules.enemy*(tempest?1.236:1)*(armor?.71:1));
 const guard=Math.min(q.ward,incoming),n=Math.round(incoming-guard);
 if(guard){
    crewCoinIn(q,guard);
    if(q.beasts?.length)crewBeastAbsorb(q,guard);
    if(q.answer)crewBelltoll(q,a,o);
    q.stats.guards++;q.ward=Math.max(0,q.ward-guard);
    crewEvent(q,'absorb',a,{slot:a.slot,value:Math.round(guard)});
 }
 q.threat=528;q.peace=0;
 if(!n){a.safety=19;return true;}
 if(tempest&&!guard)crewThreadDouse(q,a);
 if(o.archiveGuard&&n>=a.hp&&!q.heroes.some(b=>b!==a&&b.hp>0))crewArchiveLastHit(q,a,source,n);
 a.hp=Math.max(q.lab&&q.immortal?1:0,a.hp-n);a.flash=17;a.safety=source.chain?22:61;
 if(q.stag?.on&&(!saddle||!a.hp))crewDismount(q,a,'hurt');
 q.stats.taken+=n;q.comboClock=q.combo=0;
 if(!armor&&!guard){
    a.stun=source.stun||25;a.action=null;a.aim=false;a.chain=0;a.glide=false;
    crewImpulse(a,source.dir??crewYaw(o,a),source.push??9,source.lift||0);
 }
 crewEnergy(a,6);q.jolt=.87;
 crewFreeze(q,4);
 crewEvent(q,'hurt',a,{slot:a.slot,foe:o.id,value:n,dir:source.dir??crewYaw(o,a)});
 if(!a.hp)crewFall(q,a);
 return true;
}
function crewFall(q,a){
 q.stats.falls++;
 if(a.slot===0&&q.keeper)crewKeeperFall(q,a);
 const other=q.reserve[a.slot];
 other.action=null;other.stay=other.entry=other.fade=other.pips=0;
 a.fallen=0;a.action=null;a.aim=false;a.stun=0;a.glide=false;
 crewEvent(q,'fall',a,{slot:a.slot});
 let next=null;
 for(let i=1;i<4;i++){
    const b=q.heroes[(q.front+i)%4];
    if(!b.hp||q.thread&&crewThreadSeat(q,b.slot)!==q.thread.side)continue;
    if(!next||b.hp/Math.max(1,b.max)>next.hp/Math.max(1,next.max))next=b;
 }
 crewFreeze(q,8,63,.55);
 if(next){
    crewTag(q,next.slot,true);
    crewMend(q,next,Math.round(next.max*.079));
    crewClear(q);
 }else if(q.thread)crewThreadFall(q,a);
 else{
    q.outcome='lost';crewClear(q);
    crewEvent(q,'last',a,{slot:a.slot});
 }
}
