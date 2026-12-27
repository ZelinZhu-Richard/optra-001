/* The Last Post. Eight people sign one letter. The projectionist
   owns every actor, log and field for this run. A scene may read
   the shape of Mount Quire, never the player's position or book. */
const CREW_LAST_HANDS=[0,5,1,3,2,6,4,7];
function crewLastField(i,island){
 const role=CREW_LAST_HANDS[i],front=role%4,hand=role>=4?15:0;
 const port={visited:true,lead:front,clock:[0,0,1730,0,8621,5190,6332,1430][i]};
 if(i===3||i===4){
    port.mark={...CREW_ARCHIVE_DESK};
    if(i===4)port.archive={seal:15,wake:true};
 }
 if(i===7)Object.assign(port,{sent:15,asked:15,bells:127,cleared:65535});
 const book=crewReadRecord({front,level:0,hand,port});
 if(i===2)return crewSeries(book,crewBoutInfo('hart',0),{level:0,front,hand});
 if(i===5)return crewSeries(book,crewThreadInfo(),{person:false,level:0,front,hand,second:0});
 if(i<2){
    const {paper:terrain,ledger:blank}=island();
    const ledger={...blank,slots:[...blank.slots],lead:front};
    // The printed opening always starts at dusk. Weather and unlocks
    // from a running adventure cannot shift the mark under a cut.
    const paper={...terrain,radius:239,grip:false,reserve:1,ready:()=>false,advance:null,follow:null,lift:()=>0,
       weather(at,out){Object.assign(out,{windX:1.7,windZ:2.8,cloud:.14,rain:0});}};
    const x=5.7,z=paper.post.z+7.9;
    const q=crewCarbonBegin(paper,book,ledger,{x,z,yaw:-1.62,y:paper.bed(x,z)},{quiet:true});
    if(i===0)return q;
    crewSeriesStep(q,{tap:CREW_KEY.fly});
    if(!q.plane)return null;
    crewSoundChart(q,true);
    q.transfer={ocean:true,city:false};
    const crossing=crewSoundStart(q,false);
    crossing.pod.print=true;
    return crossing;
 }
 const q=crewPortBegin(book);
 if(i===3)crewArchiveStart(q);
 if(i===4){
    crewArchiveStand(q,crewLead(q),0,6,0);
    crewArchiveStart(q);crewArchiveWind(q);
 }
 if(i===6){
    crewSeriesStep(q,{tap:CREW_KEY.fly});
    crewNightBegin(q,2,true);
 }
 if(i===7){
    const a=crewLead(q);
    Object.assign(a,{x:10,y:64,z:-78,yaw:0,ground:false,deck:-1,glide:true,flight:70,sail:48,vz:-8});
    q.controls.yaw=a.yaw;
 }
 return q;
}

/* The projectionist plays on an ordinary controller. It can look at
   the same cues as a player, but never writes a pose, score or hit. */
function crewLastPilot(i,q){
 const a=crewLead(q),k=CREW_KEY,f=q.plane,t=q.real;
 switch(i){
    case 0:{
       if(!f)return {yaw:-1.82,y:t<215?0:1,tap:t===221?k.fly:0};
       const gap=f.runway?crewAirDistance(a,f.runway):0;
       return {y:1,tap:gap>27&&gap<36&&!f.roll?k.evade:0};
    }
    case 1:return {tap:q.pod.range<6&&!q.pod.rest?k.use:0};
    case 2:{
       const o=q.foes[0],r=q.hart;
       if(!o)return {};
       const target=[1,0][r.binds.length]??q.front;
       const tap=r.ready?k.chorus:q.front!==target?CREW_TAGS[target]:r.pending<0&&q.assist&&!q.tagCool?k.handoff:0;
       return {yaw:crewYaw(a,o),y:crewGap(a,o)>2.317&&!r.ready?1:0,held:r.ready?0:k.cut,tap};
    }
    case 3:{
       const w=q.archive;
       if(w.line)return {};
       const o=crewArchiveNearest(q);
       if(o)return {yaw:crewYaw(a,o),y:crewGap(a,o)>14?1:0,held:k.cut,tap:q.stag?.on?0:k.use};
       return {yaw:crewYaw(a,w.pose),y:crewGap(a,w.pose)>28?1:0,tap:crewArchiveHere(q)?0:k.use};
    }
    case 4:{
       const w=q.archive,o=w.guard;
       if(!o?.hp)return {};
       const d=crewGap(a,o),p=o.plan;
       const cmd={yaw:crewYaw(a,o),y:d>(crewRanged(a)?9:1.98)?1:0,held:k.cut};
       if(crewArchiveWindow(q))cmd.tap=k.handoff;
       else if(p&&!p.low&&p.wind-p.age<=13&&p.wind-p.age>=7){cmd.tap=k.evade;cmd.x=1;cmd.y=0;}
       else if(p?.low&&p.age-p.wind>=-4&&p.age-p.wind<=0)cmd.tap=k.jump;
       else if(w.memory?.count>=2&&!q.tagCool)cmd.tap=k.next;
       else if(q.team>=100&&!q.sealWait&&crewEightReady(q))cmd.tap=k.chorus;
       else if(q.assist&&!q.tagCool)cmd.tap=k.handoff;
       else if(q.team>=100&&!q.sealWait)cmd.tap=k.chorus;
       else if(a.energy>=100)cmd.tap=k.burst;
       else if(!a.skill&&d<5)cmd.tap=k.skill;
       else if(q.heroes.some((b,j)=>j!==q.front&&b.hp&&b.energy>=100)&&!q.tagCool&&t%13===0)cmd.tap=k.next;
       return cmd;
    }
    case 5:{
       const g=q.thread,b=crewThreadPlayer(q,1),o=crewThreadTarget(q);
       if(!a.hp||!o||o.sail)return {};
       if(!b.hp||g.unpick)return {yaw:crewYaw(a,b),y:crewGap(a,b)>1.77?1:0};
       const d=crewGap(a,o)-o.r,ranged=crewRanged(a);
       const held=d<(ranged?22:3.013)?k.cut:0;
       let tap=0;
       if(!g.pass&&g.spark[0]&&g.spark[1]&&d<17&&q.t%15===0)tap=k.use;
       else if(d<9&&q.t%19===3&&!a.skill)tap=k.skill;
       else if(d<7&&q.t%26===4&&a.energy>=100&&!a.burstWait)tap=k.burst;
       return {yaw:crewYaw(a,o),y:d>(ranged?5:1.537)?1:0,held,tap};
    }
    case 6:{
       const s=f.sky,o=crewSkyLook(f,s.target);
       if(s.mission?.finish)return {};
       let tap=0;
       if(o&&!s.present){
          if(!a.skill)tap=k.skill;
          if(a.energy>=100&&!a.burstWait)tap=k.burst;
          if(q.team>=100&&q.signs===15&&!q.sealWait)tap=k.chorus;
       }
       const cue=crewDefenseCue(f,a);
       if(cue?.ready&&!s.blink&&!f.guard&&!f.roll)tap|=cue.parry?k.use:k.evade;
       if(q.assist&&!s.present&&!q.tagCool&&q.real%117<7)tap|=q.real%234<7?k.next:k.handoff;
       return {held:k.cut,tap};
    }
    case 7:{
       const b=q.field.stops[7],dist=crewGap(a,b);
       return {yaw:crewYaw(a,b),y:dist>1.7?1:0,tap:dist<11&&a.glide?k.jump:0};
    }
 }
}
function crewLastTick(i,q,cmd){
 const launch=i===0&&!q.plane;
 crewSeriesStep(q,cmd);
 if(launch&&q.plane)crewSoundChart(q,true);
}
