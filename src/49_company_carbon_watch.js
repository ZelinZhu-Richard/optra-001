function crewCarbonBegin(paper,book,p,pos,options={}){
 const f=crewQuire(paper);
 Object.assign(f,{counters:{},nests:[],routes:true,nav:crewQuireNav,budget:143,after:crewCarbonAfter});
 const sender=[1,2,3].includes(options.sender)?options.sender:0;
 const fresh=!p.visited,front=sender||(fresh?book.front:p.lead);
 // An explicit invitation changes just that seat, as if the player
 // selected their new friend in the roster before calling the party.
 if(sender)book.hand&=~(1<<sender);
 const q=crewNew({field:f,book,pos,stage:'field',level:book.level,front,clock:options.clock||0});
 q.playlist={type:'carbon',title:'The Carbon Fleet',id:0};
 const c=q.carbon={log:book.port,ledger:p,presses:crewStampDesk(),save:true,last:null,age:0,clear:0,threat:0,
    seen:{kills:0,parries:0,perfect:0,links:0,chorus:0,react:Array(6).fill(0),bursts:Array(4).fill(0)},
    notices:[],dialog:null,boss:null,focus:null,anchor:options.anchor||null,ward:-1,
    serial:0,ink:p.charge,trace:crewTraceDesk(),shots:[],copyAt:0,warning:0};
 q.team=p.team;q.signs=p.signs;q.duetMask=p.duetMask||0;
 for(const a of q.heroes)a.energy=fresh?42:p.slots[a.slot];
 p.visited=p.active=true;p.lead=q.front;
 f.before=crewCarbonBefore;
 crewCarbonPost(q);
 if(fresh)p.path=crewCarbonRoute(q);
 if(!crewCarbonAvailable(p,p.path)&&p.path!==-1)p.path=crewCarbonRoute(q);
 crewWakeCarbon(q);
 paper.weather(crewLead(q),q.climate);
 crewSaddle(q);
 if(fresh&&!options.quiet){
    c.dialog={kind:'call',id:0};
    if(sender)c.dialog.sender=sender;
 }
 return q;
}
function crewCarbonSave(q,active=true){
 if(!q?.carbon)return;
 const c=q.carbon,p=c.ledger;
 p.lead=q.front;p.active=active;
 p.team=Math.floor(q.team);p.signs=q.signs;p.duetMask=q.duetMask;p.charge=Math.floor(c.ink);
 for(const a of q.heroes)p.slots[a.slot]=Math.floor(a.energy);
 crewRecordExpedition(q,c,p);
 c.save=false;
 return p;
}
function crewCarbonAnnounce(q,kind,id=0){
 const c=q.carbon;
 c.last={kind,id,at:q.t};
 crewEvent(q,'fleet',crewLead(q),{kind,index:id});
}
function crewCarbonWakePost(q,g){
 g.awake=true;g.opened=g.copyAt=0;
 const boss=g.id===CREW_LEADER,k=q.level;
 const scale=boss?[1.459,2.747,4.387]:!g.id?[.91,1.43,2.05]:g.id<7?[2.03,3.258,4.32]:[1.44,2.151,3.211];
 for(const [i,b] of g.list.entries()){
    const o=crewFoe(q,b.kind,b.pos.x,b.pos.z,{ceiling:b.pos.y+.156,elite:b.elite,nest:g.id,
       order:i,yaw:crewYaw(b.pos,crewLead(q)),wait:44+29*i});
    o.hp=o.max=Math.round(o.max*scale[k]);o.poise*=boss?[1.22,1.81,2.41][k]:1+k*.22;
    o.level*=1+k*.176;
    if(!boss)crewScout(q,o,g.id===0?2.77:4.69);
    g.enemies.push(o);
 }
 crewEmboss(q,g);
}
function crewWakeCarbon(q){
 const h=crewLead(q),f=q.field,c=q.carbon,p=c.ledger;
 let discard=false;
 for(const g of f.nests){
    if(g.done||!crewCarbonAvailable(p,g.id))continue;
    const d=crewGap(g,h)+Math.max(0,Math.abs(g.y-h.y)-9)*.553;
    const range=g.id===CREW_LEADER?69:42;
    if(!g.awake&&d<range)crewCarbonWakePost(q,g);
    else if(g.awake&&d>range+14&&g.enemies.every(o=>!o.hp||crewGap(o,h)>48)){
       for(const o of g.enemies){o.gone=o.asleep=true;}
       g.enemies=[];g.awake=false;discard=true;
    }
 }
 if(discard||q.t%180===0)q.foes=q.foes.filter(o=>!o.gone);
}
function crewCarbonBefore(q){
 const f=q.field,a=crewLead(q);
 f.paper.advance?.(q,a);
 f.paper.weather(a,q.climate);
 if(q.t%12===0)crewWakeCarbon(q);
}
function crewCarbonClear(q,g){
 const c=q.carbon,p=c.ledger,first=!p.won;
 g.done=true;g.awake=false;c.save=true;
 p.won|=1<<g.id;
 p.seen|=1<<g.id;
 crewPower(q,g.id>6?19:23);crewHealParty(q,g.id===CREW_LEADER?9999:288,true);
 c.ink=100;
 if(p.path===g.id||crewCarbonSeals(p)===4&&g.id<=6&&g.id>0)p.path=crewCarbonRoute(q);
 c.shots=c.shots.filter(b=>b.post!==g.id);
 if(c.trace.enemy?.post===g.id)c.trace.enemy=null;
 crewCarbonAnnounce(q,'clear',g.id);
 if(first)c.notices.push({at:q.t+65,kind:'first',id:g.id});
 if(g.id&&g.id<=6)c.notices.push({at:q.t+94,kind:'seal',id:g.id});
 if(g.id===CREW_LEADER){
    c.victory=q.t;
    q.focus=q.soft=0;
    c.notices.push({at:q.t+127,kind:'dusk',id:g.id});
 }
}
function crewCarbonBattle(q){
 const h=crewLead(q),c=q.carbon,p=c.ledger;
 c.threat=0;c.boss=null;
 let source=null,dist=Infinity;
 for(const g of q.field.nests){
    if(!g.awake||g.done)continue;
    let active=false,alive=false;
    for(const o of g.enemies){
       if(!o.hp)continue;
       alive=true;
       const d=crewGap(h,o);
       if(!o.aware||o.home||d>36||Math.abs(h.y-o.y)>23)continue;
       c.threat++;active=true;
       if(o.boss)c.boss=o;
       if((g.id||p.won)&&(!source||d<dist||o.boss)&&!source?.boss){
          source=o;dist=d;
       }
    }
    if(!alive){crewCarbonClear(q,g);continue;}
    if(active&&g.plate)crewEmbossNext(q,g);
    if(active&&!g.opened){
       g.opened=q.t;
       if(!crewBit(p.seen,g.id)){
          p.seen|=1<<g.id;c.save=true;
          crewCarbonAnnounce(q,'approach',g.id);
       }
    }else if(!active)g.opened=0;
 }
 c.ward=source?source.nest:-1;
 if(c.threat){c.clear=0;q.threat=Math.max(q.threat,69);}
 else c.clear++;
 return source;
}
function crewCarbonVisit(q){
 const c=q.carbon,p=c.ledger,h=crewLead(q);
 c.focus=null;
 if(c.dialog||c.threat||!h.hp||!h.ground||h.swim||h.climb||h.travel)return;
 if(c.afterFlight){c.dialog=c.afterFlight;c.afterFlight=null;crewClear(q);return;}
 if(c.notices.length&&c.notices[0].at<=q.t){
    c.dialog=c.notices.shift();crewClear(q);return;
 }
 if(crewStagVisit(q)||crewThreadVisit(q)||crewFoldVisit(q))return;
 if(crewCarbonAvailable(p,CREW_QUILL)&&crewGap(h,q.field.post)<8.25&&Math.abs(h.y-q.field.post.y)<5.6){
    const ready=q.field.paper.ready?.()===true;
    c.focus={kind:'sky',label:ready?'Post the last reply':'Read the address'};
    if(crewConsume(q,CREW_KEY.use)){
       c.dialog={kind:ready?'dawn':'address',id:CREW_QUILL};
       if(ready){p.dawn=true;p.path=crewCarbonRoute(q);c.save=true;}
       crewClear(q);
    }
 }
}
function crewCarbonAfter(q){
 const c=q.carbon,f=q.field;
 crewStampsTick(q);
 const source=crewCarbonBattle(q);
 if(!q.outcome)crewTraceTick(q,source);
 if(!q.outcome)crewCannonTick(q,c.boss);
 f.paper.follow?.(q,crewLead(q));
 if(q.outcome==='lost'){
    c.ledger.falls++;c.dialog={kind:'rescue',id:c.ward};c.save=true;return;
 }
 crewCarbonVisit(q);
 crewOutingStamp(q);
 if(!(q.t%563))c.save=true;
}
