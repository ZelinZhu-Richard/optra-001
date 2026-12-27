function crewWingRepair(q,n,shield=0){
 const f=q.plane,s=f.sky;
 const gain=Math.min(100-s.hull,n),ward=Math.min(45-s.armour,shield);
 s.hull+=gain;s.armour+=ward;
 if(gain+ward>0)crewEvent(q,'wingRepair',crewLead(q),{gain,ward});
}
function crewSkyEscape(q,a,f,o){
 const s=f.sky;
 if(s.watch||f.guard){
    const manual=!!f.guard;
    s.stats.returned++;q.stats.parries++;
    crewPower(q,manual?14:5);crewEnergy(a,manual?21:7);
    q.assist=Math.max(q.assist,97);
    if(manual){
       f.reflect=Math.min(f.reflect,42);
       crewWingRepair(q,4,5);f.shot=0;
    }
    s.blink=31;
    crewEvent(q,'skyCatch',a,{slot:a.slot,manual,idTarget:o?.id||0});
    return 2;
 }
 if(f.roll||s.lance||s.blink||s.recover){
    if(f.roll&&!s.blink){
       s.stats.brushed++;q.stats.perfect++;
       s.blink=58;f.dodge=Math.min(f.dodge,109);
       crewPower(q,8);crewEnergy(a,12);
       q.assist=Math.max(q.assist,96);
       crewEvent(q,'skyMiss',a,{slot:a.slot});
    }
    return 1;
 }
 return 0;
}
function crewHullHit(q,a,f,o,power){
 const result=crewSkyEscape(q,a,f,o);
 if(result)return result;
 const s=f.sky;
 const value=Math.max(1,Math.round(power*q.rules.enemy));
 const damage=Math.max(0,value-s.armour);
 s.armour=Math.max(0,s.armour-value);
 s.hull=Math.max(0,s.hull-damage);
 f.hurt=46;s.recover=71;s.stats.hurt+=damage;
 q.jolt=Math.max(q.jolt,.762);
 crewEvent(q,'wingHit',a,{slot:a.slot,value,damage});
 return 0;
}
function crewAirDamage(q,f,o,a,n,pierce=false,kind='round'){
 if(!o?.hp||o.away||o.gone)return 0;
 const s=f.sky;
 if(o.plate)n=crewIndexStrike(q,f,o,n,kind);
 const hard=!!(o.broken||o.etch||pierce);
 const power=Math.max(1,Math.round(n*q.rules.force*(o.broken||o.etch?1.31:1)));
 const guard=Math.min(o.shell||0,power*(pierce?2.37:1));
 if(guard){
    o.shell=Math.max(0,o.shell-guard);
    if(!o.shell){
       o.broken=234;o.stun=Math.max(o.stun,133);
       q.stats.breaks++;crewEvent(q,'airBreak',o,{slot:a.slot,unit:o.id});
    }
 }
 const hurt=power-Math.floor(guard/(pierce?2.37:1));
 const hp=Math.min(hurt,o.hp);
 o.hp-=hp;o.flash=14;
 s.stats.hits++;s.stats.power+=hp;
 q.stats.hits++;q.stats.damage+=hp;
 crewEvent(q,'airHit',o,{role:crewRole(a),unit:o.id,slot:a.slot,value:hp,shell:Math.round(guard),hard,kind});
 if(!o.hp){
    o.down=q.t;o.warning=0;
    if(o.spool)crewUnbind(q,f,o);
    q.stats.kills++;s.stats.kills++;
    crewPower(q,7);crewEnergy(a,11);
    crewEvent(q,'skyDefeat',o,{slot:a.slot,unit:o.id,model:o.kind,r:o.r});
    if(s.target===o.id)s.target=0;
 }
 return hp;
}
function crewAirBand(q,f,a,o,kind,r,power,life=0){
 const s=f.sky;
 if(life){
    s.zones.push({kind,r,power,role:crewRole(a),x:o.x,y:o.y,z:o.z,id:o.id||0,life,remain:life,age:0});
    return;
 }
 for(const b of s.foes){
    if(!b.hp||b.gone||o===b)continue;
    if(crewAirDistance(o,b)<r+b.r)crewAirDamage(q,f,b,a,power,false,kind);
 }
 crewEvent(q,'airRing',o,{slot:a.slot,r,kind});
}
function crewAirMix(q,f,a,o,pair){
 const s=f.sky;
 s.stats.reactions++;q.stats.react[pair]++;crewPower(q,12);crewEnergy(a,11);
 if(a.arm===3)crewWingRepair(q,7);
 switch(pair){
    case 0:crewAirBand(q,f,a,o,'funnel',28,19,303);break;
    case 1:
       o.broken=Math.max(124,o.broken);
       crewAirBand(q,f,a,o,'steam',31,105);break;
    case 2:
       o.broken=Math.max(361,o.broken);
       o.shell=0;break;
    case 3:
       crewWingRepair(q,15);crewAirBand(q,f,a,o,'shower',34,14,288);break;
    case 4:
       for(const b of s.foes)if(b.hp&&crewAirDistance(o,b)<36)b.stun=Math.max(b.stun,207);
       crewAirBand(q,f,a,o,'chime',38,73);break;
    case 5:
       o.etch=301;o.stun=Math.max(154,o.stun);
       crewWingRepair(q,0,15);break;
 }
 crewEvent(q,'skyMix',o,{pair,slot:a.slot,unit:o.id});
 crewAirDamage(q,f,o,a,[55,147,74,68,85,82][pair],true,'reaction');
}
function crewAirContact(q,f,b,o){
 if(!o.hp||o.gone||o.away)return;
 const s=f.sky,a=q.roster[b.role],i=a.slot;
 const first=!b.found;
 b.found=true;
 if(!b.passive&&first){
    const ratio=(a.arm===0?1.241:1)*(b.kind==='lead'?1.282:1);
    crewEnergy(a,(b.skill?6.414:Math.min(11,1.19+b.power*.097))*ratio);
    crewPower(q,b.skill?2.13:.682);
    if(!(q.signs&1<<i))crewSign(q,a);
    q.combo++;q.comboClock=213;q.stats.combo=Math.max(q.combo,q.stats.combo);
    if(a===crewLead(q)){
       q.assist=74;
       if(s.duet&&s.duet.to===b.role&&s.duet.end>=q.t){
          const old=s.duet.from;
          s.duet=null;q.stats.links++;s.stats.links++;
          if(old%4===i){
             q.duetMask|=1<<i;q.stats.duets++;
             crewEvent(q,'skyDuet',o,{slot:i,unit:o.id});
          }
          crewPower(q,9);
          crewAirDamage(q,f,o,a,old%4===i?129:53,true,'handoff');
       }
    }
 }
 const high=(b.arm===2?1.193:1)*(b.kind==='cinders'&&b.age<36?1.366:1);
 const pair=o.coat>=0&&!b.passive?CREW_PAIR_ID[o.coat][i]:-1;
 if(!b.passive&&o.hp){
    if(pair>=0){o.coat=-1;o.wet=0;crewAirMix(q,f,a,o,pair);}
    else{o.coat=i;o.wet=551;}
 }
 crewAirDamage(q,f,o,a,b.power*high,b.hard||b.arm===2||b.kind==='shaft'||b.kind==='lead',b.kind);
 if(b.splash)crewAirBand(q,f,a,o,b.kind,b.splash,b.power*.76);
 if(b.kind==='bell'){
    let hit=0;
    for(const v of s.foes){
       if(v===o||!v.hp||crewAirDistance(o,v)>43)continue;
       crewAirDamage(q,f,v,a,b.power*.66,false,'echo');
       crewEvent(q,'airArc',o,{slot:i,to:{x:v.x,y:v.y,z:v.z}});
       if(++hit>=2)break;
    }
 }
}
function crewAirWeather(q,f,a){
 const s=f.sky;
 for(const u of s.zones){
    u.age++;u.remain--;
    const h=q.roster[u.role],o=crewSkyLook(f,u.id);
    if(o){
       u.x=lerp(u.x,o.x,.057);u.y=lerp(u.y,o.y,.057);u.z=lerp(u.z,o.z,.057);
    }
    if(u.age%46)continue;
    for(const b of s.foes){
       if(!b.hp||b.gone||crewAirDistance(u,b)>u.r+b.r)continue;
       crewAirDamage(q,f,b,h,u.power,false,u.kind);
    }
 }
 if(s.zones.length)s.zones=s.zones.filter(u=>u.remain>0);
}
