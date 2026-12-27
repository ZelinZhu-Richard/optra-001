/* Four pairs of locks hold a lighthouse at the bottom of the sea.
   The winches own the attacks. The creature they restrain has no
   health bar, hurt volume or defeat animation. */
Object.assign(CREW_PLANS,{
 bellRipple:{name:'Wash',form:'wave',wind:114,late:75,hit:148,rest:117,reach:29.74,width:.686,power:162,low:true},
 bellBack:{name:'Backwash',form:'wave',wind:96,late:65,hit:161,rest:93,reach:28.81,width:.627,power:179,low:true,inward:true},
 bellBolt:{name:'Harpoon',form:'line',wind:107,late:47,hit:24,rest:98,reach:34.2,width:1.343,power:218,push:-19.47},
 bellFork:{name:'Three hooks',form:'arrows',wind:106,late:41,hit:1,rest:117,reach:34,width:.39,shots:3,angle:.28,speed:17.27,power:154},
 bellHail:{name:'Pearl rain',form:'pool',wind:106,late:61,hit:24,rest:102,reach:3.618,power:207,lift:4.725,extra:2},
 bellSkirt:{name:'Trawl',form:'spokes',wind:134,late:67,hit:117,rest:124,reach:25.7,width:.484,power:181,rays:3,turn:1.307,low:true},
 bellToll:{name:'Twelve bells',form:'spokes',wind:145,late:81,hit:163,rest:119,reach:28.3,width:.421,power:182,rays:6,turn:1.61,low:true}
});
const CREW_LUMI_RHYTHM=[
 ['bellRipple','bellBolt','bellRipple','bellFork'],
 ['bellFork','bellBack','bellBolt','bellSkirt'],
 ['bellHail','bellFork','bellSkirt','bellBack'],
 ['bellToll','bellHail','bellBolt','bellBack','bellFork']
];
CREW_FOES.mooring={name:'Brass clasp',hp:2592,r:.973,h:2.57,mass:7.184,pace:2.1,poise:187,pattern:CREW_LUMI_RHYTHM[0]};
const CREW_LUMI_SHOW={call:844,out:1209,reply:2205};
function crewLumiMeet(q){
 const s=q.pleat;
 if(!s||s.active||s.arrival||q.book.pleat.lit!==15)return false;
 crewPleatClean(q);
 for(const b of q.field.pleat.wards)crewPleatForm(q,b,b.goal);
 const m=s.active={i:4,born:q.t,since:q.t,attempt:0,mode:q.book.cinema?'call':'letter',broken:0};
 crewPleatPlace(q,q.field.pleat.wards[0],-5.693);
 crewLumiRopes(q,m);
 crewEvent(q,'callHome',crewLead(q));
 return true;
}
function crewLumiStart(q,old){
 crewPleatClean(q);
 const s=q.pleat;
 crewPleatPlace(q,q.field.pleat.wards[0],-5.693);
 const m=s.active={i:4,born:old.mode==='letter'?old.born:q.t,at:q.t,since:q.t,attempt:old.attempt+1,
    mode:'play',broken:0,wave:0,interval:0,sliced:0,again:q.t,gold:0,combo:0,
    falls:q.stats.falls,damage:q.stats.damage,parries:q.stats.parries,perfect:q.stats.perfect};
 if(old.mode==='letter'){m.lines=old.lines;m.pose=old.pose;}
 else crewLumiRopes(q,m);
 s.threat=true;q.threat=376;q.peace=0;
 crewLumiPair(q,m);
}
function crewLumiPair(q,m){
 const a=crewLead(q),wave=m.wave;
 m.pairAt=q.t;m.beat=0;m.interval=0;
 m.again=Math.min(m.again,q.t);
 for(let n=0;n<2;n++){
    const line=m.lines[wave*2+n],b=line.b;
    const o=crewFoe(q,'mooring',b.x,b.z,{yaw:crewYaw(b,a),aware:true,ceiling:b.y,
       hp:[1676,2512,3488][q.level]+wave*[92,271,429][q.level],wait:98+n*[171,143,110][q.level]});
    o.anchored=true;o.bridle=line.i+1;o.rise=q.t;o.agro=900;
    o.poise+=wave*16;
    crewGround(q,o);
    line.foe=o.id;
 }
 const near=crewLumiMark(q,a);
 q.focus=near?.id||0;
 crewEvent(q,'cordPair',near||a,{i:wave});
}
function crewLumiOrder(q,m,o){
 o.agro=900;
 if(o.stun||o.open||o.wait||o.plan||o.phase!=='rest'||!crewCanThreaten(q,o))return;
 const table=CREW_LUMI_RHYTHM[m.wave];
 let key=table[m.beat++%table.length];
 const d=crewGap(o,crewLead(q));
 if(d>24&&key==='bellSkirt')key='bellBolt';
 o.yaw=crewYaw(o,crewLead(q));
 crewPlan(q,o,key);
}
function crewLumiGift(q,m){
 const a=crewLead(q);
 // Each pair frees another small lamp. First a renewed wind,
 // then a guard, then a song for a fallen courier.
 m.interval=q.t+177;
 q.focus=q.soft=0;
 for(const b of q.shots)if(b.foe)b.dead=true;
 a.safety=Math.max(a.safety,211);
 crewPower(q,18);
 if(m.wave===0){
    for(const b of q.heroes){b.skill=b.evade=b.rushWait=0;crewEnergy(b,37);}
    q.vigor=100;
 }else if(m.wave===1)crewShield(q,a,411,1242);
 else crewHealParty(q,247,true);
 crewEvent(q,'cordGift',a,{i:m.wave});
}
function crewLumiTick(q,m){
 const a=crewLead(q);
 if(q.outcome||!a.hp){crewLumiMiss(q,'The winches pulled you under');return;}
 if(crewGap(a,CREW_PLEAT)>23||a.y<0){crewLumiMiss(q,'The tide caught the compass');return;}
 crewLumiTrack(q,m);
 m.combo=Math.max(m.combo,q.combo);
 q.threat=Math.max(213,q.threat);q.peace=0;
 if(m.perfect<q.stats.perfect||m.parries<q.stats.parries){
    m.perfect=q.stats.perfect;m.parries=q.stats.parries;
    m.again=Math.min(q.t,m.again);
    crewEvent(q,'springBack',a);
 }
 if(m.interval){
    if(q.t>=m.interval){m.wave++;crewLumiPair(q,m);}
    return;
 }
 if(m.broken===2*m.wave+2){
    if(m.spring?.dash)return;
    if(m.wave===3)crewLumiWin(q,m);
    else crewLumiGift(q,m);
    return;
 }
 for(const o of q.foes)if(o.hp&&!o.gone)crewLumiOrder(q,m,o);
}
function crewLumiMiss(q,reason){
 const m=q.pleat.active;
 m.reason=reason;m.spring=null;
 crewPleatClean(q);
 crewPleatPlace(q,q.field.pleat.wards[0],-5.693);
 crewPleatMode(q,m,'miss');
 crewEvent(q,'tideMiss',crewLead(q),{i:m.broken});
}
function crewLumiWin(q,m){
 const s=q.pleat,l=q.book.pleat,row=l.rounds[q.level];
 m.secret=l.pearls===15;m.first=!l.clear;m.firstReply=m.secret&&!l.reply;
 m.time=Math.max(1,q.t-m.at);
 m.flags=1|(q.stats.falls===m.falls?2:0)|(crewCount(m.sliced)>=4?4:0);
 m.record=!row.best||m.time<row.best;
 if(m.record)row.best=m.time;
 row.flags|=m.flags;row.clears++;
 row.chain=Math.max(row.chain,m.combo);row.damage=Math.max(row.damage,q.stats.damage-m.damage);
 l.clear=true;l.reply||=m.secret;
 if(l.pin===4)l.pin=-1;
 s.save=true;m.spring=null;
 crewPleatClean(q);
 crewPleatPlace(q,q.field.pleat.wards[0],-5.693);
 crewPleatMode(q,m,q.book.cinema?'out':'won');
 crewEvent(q,'lampsFree',crewLead(q),{secret:m.secret,first:m.first});
}
function crewLumiRelease(q,m){
 const won=m.mode==='won'||m.mode==='out';
 crewPleatClean(q);
 crewPleatPlace(q,q.field.pleat.wards[0],-5.693);
 q.pleat.active=null;
 if(won)q.pleat.dawn=q.t;
 crewEvent(q,'littleLeave',crewLead(q),{i:4,won});
}
function crewLumiDirected(q,m){
 if(m.mode==='play')return false;
 const k=CREW_KEY,skip=crewConsume(q,k.jump)||crewConsume(q,k.use)||crewConsume(q,k.cut);
 const quiet=crewConsume(q,k.evade),age=q.t-m.since;
 if(m.mode==='call'||m.mode==='out'){
    const exit=m.mode==='out',span=exit?m.secret?CREW_LUMI_SHOW.reply:CREW_LUMI_SHOW.out:CREW_LUMI_SHOW.call;
    if(!q.book.cinema||age>=span||age>17&&(skip||quiet)){
       crewPleatMode(q,m,exit?'won':'letter');
       if(!exit&&age<755)crewLumiRopes(q,m);
       if(exit)crewEvent(q,'lampsHome',crewLead(q),{secret:m.secret});
    }else if(!exit&&age===147)crewEvent(q,'lampsWake',crewLead(q));
    else if(!exit&&age===395)crewEvent(q,'lampsSee',crewLead(q));
    else if(exit&&age===218)crewEvent(q,'lampsRise',crewLead(q));
    else if(exit&&age===1220)crewEvent(q,'lampsReply',crewLead(q));
 }else if(age>=17){
    if(quiet||m.mode==='won'&&skip)crewLumiRelease(q,m);
    else if(skip)crewLumiStart(q,m);
 }
 if(q.pleat.active===m)crewLumiSim(q,m);
 crewClear(q);
 return true;
}
