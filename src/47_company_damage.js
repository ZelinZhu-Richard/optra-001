/* All damage, including an arrow in flight after its archer leaves,
   carries the original owner's slot. Colours belong to individual
   enemies. A reaction consumes both coats and cannot react with itself. */
function crewEnergy(a,n){
 if(a.hp>0)a.energy=Math.min(100,a.energy+n);
}
function crewPower(q,n){
 q.team=Math.min(100,q.team+n);
}
function crewSign(q,a){
 if(!(q.signs&1<<a.slot)){
    q.signs|=1<<a.slot;
    crewPower(q,6);
    crewEvent(q,'sign',a,{slot:a.slot,marks:q.signs});
 }
 q.stats.marks[a.slot]++;
}
function crewShield(q,a,hp,time){
 q.ward=Math.min(810,Math.max(q.ward,hp)+Math.min(q.ward,hp)*.32);
 q.wardLeft=Math.max(q.wardLeft,time);
 crewEvent(q,'shield',crewLead(q),{slot:a.slot,value:Math.round(q.ward)});
}
function crewMend(q,a,amount,quiet=false){
 if(!a||a.hp<=0||a.hp===a.max)return 0;
 const gain=Math.min(a.max-a.hp,Math.max(1,Math.round(amount)));
 a.hp+=gain;q.stats.health+=gain;
 if(!quiet)crewEvent(q,'mend',a===crewLead(q)?a:crewLead(q),{slot:a.slot,value:gain});
 return gain;
}
function crewHealParty(q,amount,revive=false,first=null){
 const target=revive&&(first?.hp===0?first:q.heroes.find(a=>!a.hp));
 let total=0;
 for(const a of q.heroes){
    if(a===target){
       a.hp=Math.ceil(a.max*.32);a.fallen=a.stun=a.entry=a.stay=a.fade=0;
       a.action=null;a.energy=25;q.stats.rescues++;
       crewEvent(q,'revive',crewLead(q),{slot:a.slot});continue;
    }
    total+=crewMend(q,a,amount,true);
 }
 if(total)crewEvent(q,'mend',crewLead(q),{slot:2,value:total,all:true});
}
function crewGlance(q,a,o,hit){
 if(o.iro)return crewIroBlock(q,a,o,hit);
 if(o.stun||o.open||!o.guard||hit.bypass||hit.reaction)return false;
 if(o.guard==='shell')return true;
 if(o.guard==='front'){
    return Math.abs(angDiff(crewYaw(o,a),o.yaw))<1.49;
 }
 return false;
}
function crewCrack(q,o,a,n){
 if(!o.poise||o.open||o.statue||o.hp<=0||o.spool&&!o.spool.unbound)return;
 o.fracture=Math.min(o.poise,o.fracture+n);o.restore=369;
 if(o.fracture<o.poise)return;
 if(q.hart&&q.hart.tolls<crewHartQuota(q.hart)){
    o.fracture=0;
    q.hart.cord=Math.max(0,q.hart.cord-Math.round(q.hart.max*.116));
    crewEvent(q,'fray',o,{foe:o.id,slot:a.slot});return;
 }
 o.stun=o.open=q.port&&o.boss?[181,127,98][q.level]:o.boss?268:174;
 o.fracture=0;
 o.phase='break';o.age=0;o.plan=null;o.shield=0;
 if(o.iro)crewIroBreak(q,o);
 q.stats.breaks++;crewPower(q,11);crewEnergy(a,9);
 crewEvent(q,'break',o,{slot:a.slot,foe:o.id});
 crewFreeze(q,6,15,.52);
}
function crewDeal(q,a,o,h){
 if(!o||o.hp<=0||o.asleep||o.gone||o.safety>0||q.outcome)return 0;
 if(q.hart?.ready&&o.id===q.hart.id)return 0;
 const f=crewGlance(q,a,o,h),key=h.key||'',struck=h.kind==='edge';
 const sigil=crewOpenSigil(q,o,a,h);
 const weak=o.open>0||o.cracked>0||sigil,hard=key==='heavy'||key==='burst'||key==='chorus';
 const learned=o.archiveGuard?crewArchiveAnswer(q,a,o,h):1;
 const hitGuard=o.open?0:learned*(h.guard||0)*(o.cracked?1.33:1)+(sigil?o.poise*.266:0);
 const factor=(h.force||1)*q.rules.force*crewWritFactor(q,o)*(q.carbon?crewEmbossFactor(q,o,h,a):1)*(weak?sigil?1.9:o.open?1.47:1.28:1)*(f?.35:1)*
    (a.atk||1)*(o.etched&&h.element?1.18:1);
 const accord=o.archiveSeal&&o.archiveSeal===a.slot+1&&h.element&&!h.reaction;
 let n=Math.max(1,Math.round(h.power*factor*learned*(accord?1.83:1)));
 const hp=o.hp;
 if(o.shield>0&&!h.bypass){
    const armour=Math.min(o.shield,n+Math.ceil(hitGuard*1.25));
    o.shield-=armour;
    n=Math.max(1,n-Math.floor(armour*.76));
 }
 if(q.vigil&&o.boss)n=crewVigilWound(q,o,h,n);
 if(o.spool)n=crewThreadWound(q,o,n);
 if(o.iro){
    n=crewIroWound(q,a,o,h,n,f);
    if(f&&!n){
       // A caught missile belongs to her next volley. It cannot
       // earn colour, a combo, a guard crack or another assist.
       crewEvent(q,'block',o,{slot:a.slot,role:crewRole(a),foe:o.id,kind:h.kind,value:0,y:o.y+o.height*.57});
       return 0;
    }
 }
 o.hp=o.statue||q.hart?.id===o.id?o.max:Math.max(0,hp-n);
 if(o.bridle)crewLumiWound(q,a,o,h,n);
 if(o.archiveGuard){
    // The missing minute belongs to both phases, even if a finisher
    // would spend Orla's entire second health bar on the same tick.
    if(!o.second)o.hp=Math.max(o.hp,Math.round(o.max*.539));
    crewArchiveImpress(q,o,a,h,n);
 }
 if(q.port||q.carbon)crewSpareWrite(q,a,o,h,n);
 o.flash=Math.max(o.flash,h.reaction?20:hard?16:11);
 o.agro=Math.max(o.agro,900);o.last=q.t;o.owner=a.slot;
 if(q.thread)crewThreadLight(q,a,o,h,n||+!!o.spool);
 q.stats.hits++;q.stats.damage+=n;q.stats.blows[a.slot]+=n;
 q.combo++;q.comboClock=367;q.stats.combo=Math.max(q.combo,q.stats.combo);
 q.threat=468;q.peace=0;
 const repeat=q.playlist&&a.gainAt===q.t;
 if(!h.reaction&&!h.passive){
    if(key!=='burst'&&key!=='chorus')crewEnergy(a,repeat?1:f?5:h.element?11:7);
    if(!repeat)crewPower(q,h.element?3:1);
 }else if(h.passive&&key!=='burst'&&key!=='chorus')crewEnergy(a,repeat?.41:1.75);
 if(!h.reaction)a.gainAt=q.t;
 if(h.element&&!h.reaction&&key!=='chorus')crewSign(q,a);
 const yaw=h.yaw??crewYaw(a,o);
 o.lastYaw=yaw;
 if((h.push||h.lift)&&!f&&!o.statue&&!o.spool&&!o.bridle)crewImpulse(o,yaw,h.push||2.4,h.lift||0);
 if(n>=25&&!o.boss&&!o.spool&&!o.statue&&!o.anchored&&!o.open&&!f&&o.weight<1.7&&
     (o.phase!=='wind'||h.lift||hard||h.reaction)&&!o.resolve){
    o.stun=Math.max(o.stun,h.lift?48:hard?37:14);
    o.resolve=hard?56:65;
    o.phase='flinch';o.age=0;o.plan=null;
 }
 crewEvent(q,f?'block':'strike',o,{role:crewRole(a),slot:a.slot,foe:o.id,value:n,weak,hard:!!(hard||h.reaction||h.strong),
    passive:!!h.passive,reaction:!!h.reaction,foot:o.y,exposed:o.open>0,airborne:h.key==='air',kind:h.kind,element:!!h.element,dir:yaw,y:o.y+o.height*.57,contact:h.contact,
    ...(h.cable?{x:h.contact.x,y:h.contact.y,z:h.contact.z,cable:true}:{})});
 if(struck||hard&&!h.passive||h.strong){
    const ticks=struck&&crewRole(a)===4?1:struck&&a.slot===2?2:hard?7:a.slot===3?6:3;
    crewFreeze(q,ticks);q.jolt=Math.max(q.jolt,hard?1:a.slot===3?.83:.41);
 }
 if(o.spool)crewThreadUnwind(q,o);
 if(o.hp>0)crewCrack(q,o,a,hitGuard*(h.force||1)*(f?1.15:1));
 if(h.element&&!h.reaction&&(!o.iro||n))crewInk(q,o,a);
 if(!o.hp&&!o.dying)crewDefeat(q,o,a);
 if(q.kite)crewKiteAssist(q,a,o,h);
 if(q.stars)crewChartAssist(q,a,o,h);
 if(q.hart)crewHartImpact(q,a,o,h,n);
 if(h.key==='tag'&&!h.passive&&!h.reaction)crewDuet(q,a,o,h.duet);
 if(q.glider?.i===4)crewMothWrite(q,a,o,h,n);
 if(q.ninth&&n)crewNinthSend(q,a,o,h);
 if(q.beasts?.length&&(n||o.spool))crewBeastWatch(q,a,o,h);
 return n||+!!o.spool;
}
function crewStrike(q,a,o,e){
 const u=a.action,key=u.key,final=key===CREW_NAMES[CREW_CHAIN[crewRole(a)]-1];
 const back=crewRole(a)===2&&key==='heavy'&&a.arm===2&&(u.back||Math.cos(angDiff(crewYaw(a,o),o.yaw))>.5);
 let guard=e.guard;
 if(crewRole(a)===3&&a.arm===0&&(final||key==='heavy'))guard*=1.62;
 if(crewRole(a)===4&&a.arm===2&&key==='heavy'&&(u.spent??a.pips)===6)guard*=2;
 const coat=e.element||u.element;
 const amount=crewDeal(q,a,o,{...e,key,element:coat,force:u.force,guard,strong:u.perfect});
 if(!amount)return;
 const first=!u.hits;
 u.hits++;a.lastHit=q.t;
 if(first&&crewRole(a)===8&&final)crewKeeperCharge(q,a,1);
 if(crewPartner(a))crewPartnerHit(q,a,o,e);
 else crewStoreEmber(q,a);
 if(back&&!u.trace){
    u.trace=true;
    crewDeal(q,a,o,{kind:'trace',key,element:0,force:u.force,power:112,guard:15,bypass:true});
    a.skill=Math.max(0,a.skill-188);
 }
 if(!first)return;
 if(!q.tagCool||key!=='tag')q.assist=38;
 if(crewRole(a)===2&&a.arm===0&&final)crewHealParty(q,52);
}
function crewInk(q,o,a){
 const i=a.slot,old=o.coat;
 if(old<0||o.tint<=0||i===old||o.sealed){
    if(!o.sealed||i===old){
       o.coat=i;o.tint=536;
    }
    return;
 }
 const pair=CREW_PAIR_ID[old][i];
 o.coat=-1;o.tint=0;o.sealed=q.playlist&&!q.lab?72:31;
 if(q.carbon)crewEmbossBreak(q,o,a,pair);
 q.react=96;q.stats.react[pair]++;
 if(!q.playlist||q.t-q.lastReaction>17||q.lastReaction===undefined){
    crewPower(q,17);crewEnergy(a,12);crewEnergy(q.heroes[old],9);
    q.lastReaction=q.t;
 }else{crewPower(q,3);crewEnergy(a,2);}
 q.assist=Math.max(27,q.assist);
 crewEvent(q,'mix',o,{pair,slot:i,other:old,foe:o.id,y:o.y+o.height*.63});
 crewFreeze(q,4,14,.62);q.jolt=Math.max(.62,q.jolt);
 const hit=(power,guard,opts={})=>({kind:'pair',power,guard,element:0,reaction:true,bypass:true,...opts});
 switch(pair){
    case 0:
       crewField(q,a,'firestorm',o,4.24,318,41,hit(43,12),{link:o.id});
       break;
    case 1:
       crewBlast(q,a,o,4.22,hit(169,64,{push:7,lift:9,strong:true}));
       break;
    case 2:
       crewBlast(q,a,o,3.6,hit(105,91,{crack:496}));
       break;
    case 3:
       crewField(q,a,'rain',o,4.76,513,67,hit(43,11),{heal:86});
       break;
    case 4:
       crewBlast(q,a,o,6.81,hit(77,25,{stagger:102}));
       crewField(q,a,'chime',o,6.81,102,48,hit(79,27),{delay:41});
       break;
    case 5:
       crewBlast(q,a,o,3.55,hit(63,67,{etch:423}));
       crewShield(q,a,238,564);
       break;
 }
}
function crewDefeat(q,o,a){
 o.dying=true;o.phase='down';o.plan=null;o.age=0;o.fallen=0;
 o.vx=o.vz=o.kx=o.kz=o.vy=0;
 q.stats.kills++;
 crewPower(q,7);
 for(const h of q.heroes)crewEnergy(h,h.slot===a.slot?12:5);
 crewEvent(q,'defeat',o,{slot:a.slot,foe:o.id,name:o.kind,boss:o.boss});
 if(o.boss)crewFreeze(q,11,95,.36);
}
