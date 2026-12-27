function crewNextJob(p){
 for(let i=0;i<4;i++)if(crewBit(p.held,i))return i;
 if(!p.inked&&crewCountBits(p.sent)>=3)return 4;
 for(let i=0;i<4;i++)if(!crewBit(p.sent,i))return i;
 return !p.inked?4:!p.fifth?5:!p.read?6:-1;
}
function crewPortAim(q,task=q.port.log.path){
 const p=q.port.log,f=q.field;
 if(task>=0&&task<4){
    const ad=CREW_ADDRESSES[task];
    if(crewBit(p.sent,task))return null;
    if(crewBit(p.held,task)||!crewBit(p.asked,task)){
       return {...f.stops[ad.ward],task,label:(crewBit(p.held,task)?'Return to ':'Meet ')+ad.person,
          line:CREW_QUARTERS[ad.ward].name};
    }
    return {...crewJobPlace(task),task,label:'Face '+CREW_FOES[ad.keeper].name,line:CREW_ISLE[ad.isle][1]};
 }
 if(task===4&&!p.inked)return {...CREW_BINDING,task,label:crewCountBits(p.sent)<3?'Restore three names':'Face Errata',line:'The Grand Press'};
 if(task===5&&!p.fifth)return {...CREW_READER,task,label:'Find the fifth letter',line:'Above the press wheel'};
 if(task===6&&!p.read)return {...CREW_RECEIVER,task,label:'Read the fifth letter',line:'The last address'};
 if(task>=9&&task<17&&!crewBit(p.album,task-9)){
    const s=crewNearestShop(q,task-9);
    if(!s)return null;
    return {...s.desk,task,kind:'stall',label:CREW_STAMPS[s.stamp].shop,line:CREW_QUARTERS[s.town].name};
 }
 if(task===7)return {...f.stops[1],task,label:'Meet Nell',line:'Tidemark Market'};
 return null;
}
function crewSetCourse(q,id){
 const c=q.port;
 c.log.path=crewPortAim(q,id)?id:-1;
 c.save=true;
}
function crewVisitBell(q,stop){
 const c=q.port,p=c.log,id=stop.id;
 const ward=CREW_WARD_AT[id];
 const first=!crewBit(p.bells,id);
 p.home=id;p.bells|=1<<id;c.save=true;
 if(first){
    crewPortAnnounce(q,'bell',id);
    if(ward>=0&&!crewBit(p.sent,ward))p.path=ward;
    if(id===1&&p.path===7)p.path=0;
 }
 for(const h of q.heroes){
    if(!h.hp){
       h.stun=0;h.action=h.travel=h.climb=null;h.fade=h.stay=h.fallen=h.entry=0;
       crewEvent(q,'revive',crewLead(q),{slot:h.slot});
    }
    h.hp=h.max;
    if(first)h.energy=Math.max(53,h.energy);
 }
 q.vigor=100;
}
function crewMeetWard(q,id){
 const c=q.port,p=c.log;
 const ward=CREW_WARD_AT[id];
 if(ward===-1)return crewPortTalk(q,'dock',id);
 const bit=1<<ward;
 if(p.sent&bit)return crewPortTalk(q,'after',ward);
 p.asked|=bit;
 if(!(p.held&bit)){
    p.path=ward;
    return crewPortTalk(q,'request',ward);
 }
 p.sent|=bit;p.held&=~bit;
 crewPortAnnounce(q,'delivered',ward);
 p.path=crewNextJob(p);
 return crewPortTalk(q,'return',ward);
}
function crewPortVisit(q){
 if(q.port.afterFlight&&!q.plane&&!q.port.threat&&crewLead(q).ground&&!crewLead(q).swim){
    q.port.dialog=q.port.afterFlight;q.port.afterFlight=null;crewClear(q);return;
 }
 const c=q.port,p=c.log,h=crewLead(q);
 const on=g=>Math.abs(h.y-g.y)<2.931&&crewGap(h,g)<g.r&&h.ground&&!h.swim;
 if(q.t%24===1){
    const n=crewTownID(h.x,h.z);
    const w=CREW_QUARTERS[n];
    if(c.ward!==n&&Math.abs(w.x-h.x)<w.w*.5+2&&Math.abs(w.z-h.z)<w.d*.5+2){
       c.ward=n;p.been|=1<<n;
       if(q.t>142&&!c.threat&&!c.reward)crewPortAnnounce(q,'town',n);
    }
 }
 const stop=q.field.stops.find(on);
 c.focus=null;
 if(!stop)c.onBell=-1;
 if(crewArchiveVisit(q))return;
 if(crewPortLifeline(q))return;
 if(c.dialog||c.reward||c.threat||!h.hp)return;
 if(stop){
    crewBellSpace(q,h,stop);
    if(c.onBell!==stop.id){crewVisitBell(q,stop);c.onBell=stop.id;}
    const j=CREW_WARD_AT[stop.id],ad=CREW_ADDRESSES[j];
    c.focus={kind:'bell',id:stop.id,label:!ad?'Ring the bell':(crewBit(p.held,j)?'Deliver to ':'Talk to ')+ad.person};
 }else if(on(CREW_LANDING))c.focus={kind:'sail',label:'Sail to Mount Quire'};
 else if(on(CREW_BINDING)&&!p.inked&&crewCountBits(p.sent)<3)c.focus={kind:'bind',label:'Inspect the press'};
 else if(on(CREW_READER)&&!p.fifth)c.focus={kind:'reader',label:'Open the pigeonhole'};
 else if(on(CREW_RECEIVER))c.focus={kind:'receiver',label:p.fifth?'Read the letter':'Inspect the mailbox'};
 else{
    const s=crewCounterAt(q.field,h);
    if(s){
       const bit=CREW_STAMPS[s.stamp];
       c.focus={kind:'stall',id:s.id,label:crewBit(p.album,s.stamp)?bit.shop+' · '+bit.name:'Collect '+bit.name};
    }
 }
 if(!c.focus&&(crewStagVisit(q)||crewThreadVisit(q)||crewFoldVisit(q)))return;
 if(!c.focus||!crewConsume(q,CREW_KEY.use))return;
 if(c.focus.kind==='stall'){crewCollectStamp(q,q.field.stalls[c.focus.id]);return;}
 if(stop){crewMeetWard(q,stop.id);return;}
 if(c.focus.kind==='sail'){crewPortTalk(q,'sail');return;}
 if(c.focus.kind==='bind'){crewPortTalk(q,'bind');return;}
 if(c.focus.kind==='reader'){
    if(!p.inked||p.sent!==15){crewPortTalk(q,'locked');return;}
    p.fifth=true;p.path=6;crewPortTalk(q,'fifth');return;
 }
 if(p.fifth){p.read=true;p.path=-1;p.dusk=q.clock;crewPortTalk(q,'read');}
 else crewPortTalk(q,'silent');
}
