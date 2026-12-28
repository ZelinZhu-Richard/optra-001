/* A house performance built with ordinary controls and the viewer's
   daily wind. The controller can read tells but gets no special
   access to damage, energy, enemy plans or the result. */
function crewSkyDemoBegin(world){
 const field=(world?.quirePaper||quirePaper)(false,true);
 const book=crewReadRecord({front:0,hand:0,level:1});
 const ledger=(world?.readCarbonLedger||readCarbonLedger)({visited:true,lead:0});
 const q=crewCarbonBegin(field,book,ledger,{x:0,y:field.bed(0,187),z:187,yaw:0},{quiet:true});
 const w=crewAlbaBegin(q,{arrive:true});
 w.practice=true;
 if(!crewWatchRecord(q))return null;
 return {q,dodge:-1,swap:-170};
}
function crewSkyDemoHand(job){
 const {q}=job,w=q.alba,o=w.keeper,a=crewLead(q),k=CREW_KEY;
 if(w.mode==='lift')return {tap:w.moment===36?k.cut:0};
 if(w.mode!=='duel')return {};
 const p=o.plan,t=q.t,reach=crewRanged(a)&&!o.iro.cover?7.8:1.81;
 const d=crewGap(a,o),remain=p?.wind-p?.age;
 const key={y:d>reach?1:0,yaw:crewYaw(a,o),held:d<reach+1.71?k.cut:0};
 if(q.halt)return key;
 if(p?.key==='stone'&&remain<11&&remain>-11&&a.ground)key.tap=k.jump;
 else if(p&&remain>=1&&remain<=13&&t>=job.dodge&&!a.evade){
    key.tap=k.evade;job.dodge=t+54;
 }else if(q.real%7===0){
    if(q.team>=100&&q.signs===15&&!q.sealWait)key.tap=k.chorus;
    else if(a.energy>=100&&!a.burstWait&&d<5.6)key.tap=k.burst;
    else if(!a.skill&&d<7)key.tap=k.skill;
    else if(t>job.swap+145&&!q.tagCool&&a.skill&&q.assist){
       key.tap=q.stats.switches%4===3?k.handoff:k.next;
       job.swap=t;
    }
 }
 return key;
}
function crewSkyDemoStep(job,n){
 const q=job.q;
 while(n-->0&&q.watchTape&&!q.watchTape.closed&&q.real<24000)
    crewSeriesStep(q,crewSkyDemoHand(job));
 return q.watchTape?.closed?1:q.real>=24000||!q.watchTape?-1:0;
}
