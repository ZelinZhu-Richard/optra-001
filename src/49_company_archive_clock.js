/* Orla's two hands. The minute hand is long, the hour hand heavy.
   A pendulum closes distance, the quarter strikes inward, the second
   hand takes two bites, and the three dates print where you stood. */
Object.assign(CREW_PLANS,{
   hourCut:{name:'Hour hand',form:'fan',wind:89,late:40,hit:19,rest:94,reach:5.66,half:1.684,power:174,push:9.3},
   escapement:{name:'Escapement',form:'line',wind:103,late:52,hit:41,rest:105,reach:14.223,width:1.332,dash:9.136,power:186,lift:4.361},
   chimes:{name:'Five chimes',form:'arrows',wind:114,late:59,hit:1,rest:94,reach:23.6,width:.285,power:98,shots:5,angle:.224,speed:16.14,steer:.32},
   dateMark:{name:'Three dates',form:'print',wind:157,late:106,hit:129,rest:104,range:23.389,reach:2.781,
      width:0,skip:51,length:23,power:148,push:7.26},
   pendulum:{name:'Pendulum',form:'shutter',wind:124,late:66,hit:149,rest:116,reach:19.388,width:.682,spread:10.43,low:true,power:190},
   quarter:{name:'Quarter to twelve',form:'wave',wind:139,late:88,hit:161,rest:117,reach:16.423,width:.586,power:188,low:true,inward:true},
   deathWatch:{name:'Second hand',form:'spokes',wind:142,late:72,hit:177,rest:113,reach:16.651,width:.613,
      rays:2,turn:4.176,low:true,double:true,power:157},
   curfew:{name:'Curfew',form:'shell',wind:142,late:88,hit:29,rest:126,reach:16.79,safe:3.975,power:212,lift:6.571},
   snipTime:{name:'Scissor step',form:'fan',wind:72,late:32,hit:24,rest:94,reach:6.871,half:2.129,slant:.46,power:184,push:10.4}
});
CREW_FOES.orla={
 name:'Orla',title:'Keeper of the lost minute',boss:9,hp:16400,poise:449,mass:6.73,r:.998,h:4.144,pace:4.207,range:8.62,weak:-1,
 pattern:['escapement','hourCut','chimes','quarter','dateMark','pendulum','hourCut','curfew'],
 second:['deathWatch','snipTime','dateMark','escapement','curfew','quarter','pendulum','chimes','snipTime']
};
function crewArchiveStand(q,o,x,z,yaw){
 const w=q.archive,m=w.pose;
 crewArchiveWorld(m,x,0,z,o);
 Object.assign(o,{yaw:m.yaw+yaw,ground:true,wet:false,swim:false,glide:false,deck:w.roof.id,
    kx:0,kz:0,vx:0,vy:0,vz:0,rideWind:null,travel:null,climb:null});
 crewRemember(o);
}
function crewArchiveWind(q){
 const w=q.archive,c=q.port,h=crewLead(q);
 if(!w||!crewArchiveHere(q)||w.mode!=='open'||w.line||c.threat||q.outcome||!h.hp||h.stun||h.action)return false;
 if(q.stag?.on)crewDismount(q,h,'clock');
 crewClear(q);
 q.shots.length=0;q.effects.length=0;if(q.beasts)q.beasts.length=0;q.ninth=null;
 c.log.archive.wake=true;c.dialog=c.focus=null;c.save=true;
 for(const a of q.roster){
    a.action=null;a.fade=a===h?1:0;a.stay=a.entry=a.flash=0;
    if(q.heroes.includes(a)){
       a.hp=a.max;a.stun=a.fallen=a.evade=a.dodgeLock=0;
       a.energy=Math.max(48,a.energy);
    }
 }
 q.tagCool=q.rest=0;q.vigor=100;
 crewArchiveStand(q,h,0,5.916,0);
 q.controls.yaw=h.yaw;
 const p=crewArchiveWorld(w.pose,0,0,-3.184);
 const o=crewFoe(q,'orla',p.x,p.z,{hp:[10816,23284,32941][q.level],wait:113,aware:true,ceiling:p.y+1});
 crewArchiveStand(q,o,0,-3.184,Math.PI);
 o.from={x:o.x,y:o.y,z:o.z};o.archiveGuard=true;
 o.poise=[449,641,754][q.level];
 w.memory=null;w.answers=0;w.answerAt=-500;
 w.guard=o;w.mode='duel';w.duelAt=q.t;w.wounds=q.stats.taken;w.drops=q.stats.falls;
 w.foldAt=q.stats.eightfold;
 w.saved=0;w.echo=null;w.recorder=crewArchiveTape();w.nextEcho=Infinity;
 w.wonAt=0;w.deaths=0;w.film={frames:new Array(361),first:Infinity,last:-1};w.review=null;
 q.focus=q.soft=o.id;h.safety=68;
 q.threat=121;c.threat=1;c.boss=o;
 crewEvent(q,'midnight',o,{foe:o.id});
 return true;
}
function crewArchiveRail(w,a,x,z){
 // A raised band of gilt cord keeps a knockback or a dash from
 // starting the chase all over again. The boarding arc runs above it.
 const m=w.pose;
 const r=CREW_ARCHIVE.rim-.36-a.r;
 const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz);
 if(d<=r)return null;
 const u=dx/d,v=dz/d;
 const speed=a.vx*u+a.vz*v;
 if(speed>0){a.vx-=speed*u;a.vz-=speed*v;}
 return {x:m.x+r*u,z:m.z+r*v};
}
function crewArchiveDuel(q,w){
 const o=w.guard,h=crewLead(q);
 if(!o||q.outcome)return;
 if(w.memory&&q.t-w.memory.last>720)w.memory=null;
 if(!o.hp){
    if(w.mode==='duel')crewArchiveWin(q,w);
    if(w.mode==='last'&&q.t-w.wonAt>=105){
       w.mode='home';o.gone=true;
       crewPortTalk(q,'birthday');
    }
    return;
 }
 if(o.y<w.pose.y-2.41||crewGap(w.pose,o)>14.4)crewArchiveStand(q,o,0,-3.184,Math.PI);
 if(h.y<w.pose.y-2.41&&!w.line)crewArchiveLine(q,'board');
 if(w.line){o.wait=Math.max(o.wait,148);o.plan=null;return;}
 crewArchiveRecord(q,w,h);
 if(o.second&&q.t>=w.nextEcho&&!w.echo)crewArchivePlay(q,w);
 if(w.echo)crewArchiveEcho(q,w);
}
function crewArchiveWin(q,w){
 const c=q.port,p=c.log.archive;
 w.mode='last';w.wonAt=q.t;w.echo=w.recorder=w.film=null;
 const time=Math.max(1,q.t-w.duelAt);
 const clear=q.stats.taken===w.wounds;
 const flags=(clear?1:0)|(w.saved?2:0)|(w.earned===4?4:0)|(q.level===2?8:0)|
   (q.stats.falls===w.drops?16:0)|(q.stats.eightfold>w.foldAt?32:0);
 // The race starts when hooves hit water. It counts hit stops and
 // time spent in special moves, but dialogue and pause are untimed.
 const run=w.race&&w.earned===4&&Number.isFinite(w.runAt)?Math.max(1,q.real-w.runAt):0;
 const old=p.duels[q.level],prior=p.sprints[q.level],dawn=crewHasDawn(p);
 if(!old||time<old)p.duels[q.level]=time;
 if(run&&(!prior||run<prior))p.sprints[q.level]=run;
 w.result={time,flags,clear,old,run,prior,wings:!dawn&&crewHasDawn(p),first:!p.clears};
 p.seen=p.wake=true;p.seal=15;p.flags|=flags;p.clears++;
 if(!p.best||p.best>time)p.best=time;
 if(clear&&(!p.clean||p.clean>time))p.clean=time;
 p.chain=Math.max(p.chain,w.saved);
 c.save=true;q.shots.length=0;q.effects.length=0;if(q.beasts)q.beasts.length=0;q.ninth=null;
 q.focus=q.soft=0;
 q.wardLeft=q.ward=0;crewHealParty(q,380,true);
 crewEvent(q,'stroke',w.pose,{slot:q.front,time,flags});
}

/* Three identical duets teach Orla the refrain. The response affects
   that duet and its entry attack only. Regular attacks, reactions and
   a captured echo still work. Close the book with a heavy blow or
   write a new line in another colour. */
function crewArchiveLearn(q,o,slot){
 if(!q.level||!o.archiveGuard||!o.hp)return;
 const w=q.archive,m=w.memory;
 if(!m||m.slot!==slot||q.t-m.last>720){
    w.memory={last:q.t,count:1,slot};return;
 }
 m.last=q.t;
 if(m.count<3&&++m.count===3){
    m.at=q.t;
    crewEvent(q,'learned',o,{slot,foe:o.id});
 }
}
function crewArchiveAnswer(q,a,o,h){
 const w=q.archive,m=w.memory;
 if(!m||h.fromEcho||h.reaction||q.t-m.last>720)return 1;
 if(!h.passive&&(m.slot!==a.slot||['heavy','burst','chorus'].includes(h.key))){
    w.memory=null;
    if(m.count<3)return 1;
    w.answers++;w.answerAt=q.t;w.answerSlot=m.slot;
    crewPower(q,7);crewEnergy(a,9);
    crewEvent(q,'answer',o,{slot:a.slot,foe:o.id});
    return 1.438;
 }
 if(m.count<3||m.slot!==a.slot||h.key!=='tag'||m.at===q.t)return 1;
 return q.level===2?.111:.196;
}
