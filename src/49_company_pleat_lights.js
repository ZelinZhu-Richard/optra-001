/* Four children of Lumi, the lighthouse jelly. Finish a letter in
   any order. Only the lamps, pearls and personal records survive a
   departure. Every attempt begins from the same patch of paper. */
const CREW_PLEAT_LETTERS=[
 {name:'Pipkin',ask:'My kite ran away with the lamp. Look up! She’s still pulling.',
   hint:'Jump from the moving street. Take the kite through six ribbons.',
   done:'When Mum is close, the string pulls straight down.'},
 {name:'Yori',ask:'The line cutters are sawing at our ropes. My sisters are still on the other end.',
   hint:'Beat three crews. Break a hooked enemy’s guard or pull the line when it turns gold.',
   done:'I taught Mum to tie a bow. She tied eight at once.'},
 {name:'Merle',ask:'I know her tune. I just can’t remember which flowers to play it on.',
   hint:'Watch the flowers, then run across them in the same order.',
   done:'That was the song she used to sing under the floorboards.'},
 {name:'Cress',ask:'Two little hands should wind the clock together. Mine go right through it.',
   hint:'Stand on a clock face to leave a shadow. Take the empty face on the next walk.',
   done:'You kept me company twice.'}
];
const CREW_PLEAT_WHISPERS=[
 'The line above my bed was once a fishing line.',
 'We tied her down so the town would stay afloat.',
 'She has given us a hundred summers of light.',
 'Tomorrow, we’ll hold up our end.'
];
function crewPleatPearl(b){
 return crewPleatPoint(b,CREW_PLEAT.hub+CREW_PLEAT.span*Math.cos(b.theta),0,-3.264);
}
// A pearl mark names a particular street. Resolve the next one only
// on collection or on the chart, never while the swimmer is turning.
function crewPleatSeek(q){
 const a=crewLead(q),l=q.book.pleat;
 let target=-1,score=Infinity;
 for(const b of q.field.pleat.wards){
    if(l.pearls&1<<b.i)continue;
    const d=crewGap(a,crewPleatPearl(b))+(b.goal?0:67);
    if(d<score){target=b.i+5;score=d;}
 }
 l.pin=target;return target;
}
function crewPleatDive(q,s,a){
 if(!a.swim&&a.travel?.kind!==2)return;
 const l=q.book.pleat;
 for(const b of q.field.pleat.wards){
    const bit=1<<b.i;
    if(l.pearls&bit||b.open<.881)continue;
    if(crewGap(a,crewPleatPearl(b))>3.613)continue;
    l.pearls|=bit;s.save=true;
    if(l.pin===5+b.i)crewPleatSeek(q);
    s.pearl={at:q.t,i:b.i,from:crewPleatPearl(b)};
    crewEvent(q,'harbourPearl',a,{i:b.i,count:crewCount(l.pearls)});
 }
}
function crewPleatStatus(q){
 const s=q.pleat,a=crewLead(q),m=s.active;
 if(m?.i===1&&m.mode==='play')return crewWharfKey(q,m);
 if(s.arrival||a.stun||a.travel||a.climb)return;
 if(m&&m.mode!=='play')return;
 if(a.swim)return {key:'help',label:'Return to the compass'};
 const l=q.book.pleat,b=crewPleatSide(q);
 if(!m&&a.ground&&!a.action){
    if(l.lit===15&&crewGap(a,CREW_PLEAT)<5.311)
       return {key:'bell',label:l.clear?'Call Lumi':'Ring the bell'};
    const d=crewPleatLocal(b,a);
    if(crewGliderNear(q)===b.i){
       const item=CREW_GLIDERS[b.i+1],free=(l.lit&~l.gliders)&1<<b.i;
       return {key:'shop',label:free?'Collect '+item.name:'Glider workshop',b};
    }
    if(d.r>b.r-13.14&&d.r<b.r+4.76&&Math.abs(d.s)<7.863&&Math.abs(a.y-CREW_PLEAT.y)<2.21)
       return {key:'visit',label:(l.lit&1<<b.i?'Revisit ':'Meet ')+CREW_PLEAT_LETTERS[b.i].name,b};
 }
 if(m?.i===0)return;
 if(m&&m.i>0){
    const cue=crewPleatTaskKey(q,m);
    if(cue!==undefined)return cue;
 }
 if(!b.move)return {key:'move',label:b.goal?'Flatten street':'Fold street',b};
}
function crewPleatUse(q,s){
 const cue=crewPleatStatus(q);
 if(!cue)return;
 switch(cue.key){
    case 'move':crewPleatSnap(q,cue.b);return;
    case 'help':
       if(s.active)crewPleatMiss(q,'Try from the pier');
       else crewPleatRescue(q);
       return;
    case 'shop':
       s.workshop=cue.b.i+1;crewClear(q);
       crewLead(q).vx=crewLead(q).vz=0;
       return;
    case 'visit':crewPleatMeet(q,cue.b.i);return;
    case 'bell':crewLumiMeet(q);return;
    default:crewPleatTaskUse(q,s.active,cue.key);
 }
}
function crewPleatClean(q,full=true){
 for(const a of q.roster){
    if(full){
       a.hp=a.max;a.fallen=0;
       a.skill=a.evade=a.reprise=a.haste=a.rushWait=a.burstWait=a.dodgeLock=0;
       a.energy=Math.max(65,a.energy);
    }
    a.stay=a.entry=a.flash=a.stun=a.chain=0;
    a.fade=+(a===crewLead(q));
    a.travel=a.action=a.climb=null;
    a.aim=a.glide=false;
    a.vx=a.vy=a.vz=a.kx=a.kz=a.flight=a.sail=0;
 }
 q.pleat.vault=null;q.glider=null;
 q.pleat.threat=false;
 q.halt=q.slow=0;q.slowRate=1;
 q.focus=q.soft=q.combo=q.threat=q.assist=q.fury=0;
 q.tagCool=q.sealWait=q.ward=q.wardLeft=0;
 if(full){q.team=68;q.signs=0;q.duetMask=0;}
 q.rest=0;q.vigor=100;
 q.foes.length=q.effects.length=q.shots.length=0;
 if(q.beasts)q.beasts.length=0;
 q.ninth=q.stars=q.relay=q.kite=null;
 q.outcome=null;crewClear(q);
}
function crewPleatPlace(q,b,r,s=0,dir=1,look=null){
 const a=crewLead(q),to=crewPleatPoint(b,r,s),yaw=Math.atan2(-dir*b.dx,-dir*b.dz);
 const y=q.field.floor(to.x,to.z);
 Object.assign(a,to,{y,yaw,vx:0,vy:0,vz:0,kx:0,kz:0,ground:true,deck:-1,swim:false,wet:false,
    flight:0,glide:false,sail:0,climb:null,travel:null,action:null,stun:0,safety:61,fade:1});
 crewGround(q,a);crewRemember(a);
 q.controls.yaw=q.controls.dir=look??yaw;
 q.pleat.bearing={yaw:q.controls.yaw,at:q.t};
 q.pleat.vault=null;crewClear(q);
}
function crewPleatForm(q,b,goal){
 const l=q.book.pleat;
 if(b.move||b.open!==goal){
    b.move=null;b.goal=goal;
    crewPleatPitch(q.field,b,goal);crewPleatStill(b);
 }
 l.shape=goal?l.shape|1<<b.i:l.shape&~(1<<b.i);
 q.pleat.save=true;
}
function crewPleatMode(q,m,mode){
 m.mode=mode;m.since=q.t;
}
function crewPleatMeet(q,i){
 const s=q.pleat;
 if(!s||s.arrival||s.active||!CREW_PLEAT_LETTERS[i])return false;
 const b=q.field.pleat.wards[i];
 const m=s.active={i,mode:'letter',since:q.t,again:!!(q.book.pleat.lit&1<<i),attempt:0};
 crewPleatClean(q);
 crewPleatForm(q,b,b.goal);
 crewPleatPlace(q,b,b.r-8.15,1.61);
 crewLead(q).yaw=crewYaw(crewLead(q),b.lamp);
 crewEvent(q,'littleLetter',crewLead(q),{i});
 return true;
}
function crewPleatTry(q,m){
 const s=q.pleat,b=q.field.pleat.wards[m.i];
 if(m.i===4)return crewLumiStart(q,m);
 crewPleatClean(q);
 m=s.active={i:b.i,attempt:m.attempt+1,at:q.t,since:q.t,mode:'play'};
 crewEvent(q,'littleTry',crewLead(q),{i:b.i});
 if(b.i===0)crewPleatTow(q,m,b);
 else if(b.i===1)crewPleatSiege(q,m,b);
 else if(b.i===2)crewPleatSong(q,m,b);
 else crewPleatHour(q,m,b);
}
function crewPleatMiss(q,reason){
 const s=q.pleat,m=s.active;
 if(!m||m.mode==='miss'||m.mode==='won')return;
 if(m.i===4)return crewLumiMiss(q,reason);
 const b=q.field.pleat.wards[m.i];
 m.reason=reason;
 crewPleatClean(q);
 crewPleatForm(q,b,b.goal);
 crewPleatPlace(q,b,b.r-8.15,1.61);
 crewLead(q).yaw=crewYaw(crewLead(q),b.lamp);
 crewPleatMode(q,m,'miss');
 crewEvent(q,'littleMiss',crewLead(q),{i:b.i});
}
function crewPleatWin(q,m,gold){
 const s=q.pleat,l=q.book.pleat,b=q.field.pleat.wards[m.i];
 if(m.mode==='won')return;
 const elapsed=Math.max(1,q.t-m.at),bit=1<<b.i,best=l.best[b.i];
 m.first=!(l.lit&bit);
 if(m.first)(s.lightAt??=[])[b.i]=q.t;
 m.gold=!!gold;m.time=elapsed;
 l.lit|=bit;
 if(gold)l.gold|=bit;
 if(!best||elapsed<best)l.best[b.i]=elapsed;
 if(l.pin===b.i)l.pin=-1;
 s.save=true;
 crewPleatClean(q);
 crewPleatForm(q,b,b.goal);
 crewPleatPlace(q,b,b.r-7.69,1.61);
 crewLead(q).yaw=crewYaw(crewLead(q),b.lamp);
 crewPleatMode(q,m,'won');
 crewEvent(q,'littleLight',crewLead(q),{i:b.i,gold:m.gold,first:m.first});
}
function crewPleatRelease(q){
 const s=q.pleat,m=s.active;
 if(!m)return;
 if(m.i===4)return crewLumiRelease(q,m);
 const b=q.field.pleat.wards[m.i];
 crewPleatClean(q);
 crewPleatForm(q,b,b.goal);
 if(m.mode==='won'&&!(q.book.pleat.gliders&1<<b.i)){
    const yaw=crewYaw(crewPleatPoint(b,b.r-8.35,-4.475),crewGliderStall(b));
    crewPleatPlace(q,b,b.r-8.35,-4.475,1,yaw);
    crewLead(q).yaw=yaw;
 }else crewPleatPlace(q,b,b.r-8.31,0,-1);
 s.active=null;
 crewEvent(q,'littleLeave',crewLead(q),{i:b.i,won:m.mode==='won'});
}
function crewPleatDirected(q){
 const s=q.pleat,m=s.active;
 if(s.workshop){crewClear(q);return true;}
 if(!m)return false;
 if(m.i===4)return crewLumiDirected(q,m);
 if(m.mode==='play')return false;
 const k=CREW_KEY,skip=crewConsume(q,k.jump)||crewConsume(q,k.use)||crewConsume(q,k.cut);
 const quiet=crewConsume(q,k.evade),age=q.t-m.since;
 if(m.mode==='tow')crewPleatLineTick(q,m,skip);
 else if(m.mode==='ribbon')crewPleatRibbonTick(q,m);
 else if(m.mode==='listen')crewPleatListen(q,m,skip);
 else if(m.mode==='rewind')crewHourReverse(q,m,skip);
 else if(age>=17){
    if(quiet||m.mode==='won'&&(skip||age>474||q.book.cinema===false))crewPleatRelease(q);
    else if(skip)crewPleatTry(q,m);
 }
 crewClear(q);
 return true;
}
function crewPleatTaskTick(q,s,a){
 const m=s.active;
 if(!m)return;
 if(m.i===4)return crewLumiTick(q,m);
 if(q.outcome||a.hp<=0){
    crewPleatMiss(q,'The lanterns will wait for you');return;
 }
 const b=q.field.pleat.wards[m.i];
 if(crewGap(a,CREW_PLEAT)>136||a.y< -3){crewPleatMiss(q,'Stay close to the lights');return;}
 if(m.i===0)crewPleatTowTick(q,m,b,a);
 else if(m.i===1)crewPleatSiegeTick(q,m,b,a);
 else if(m.i===2)crewPleatSongTick(q,m,b,a);
 else crewPleatHourTick(q,m,b,a);
}
