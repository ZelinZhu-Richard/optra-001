/* Two copies of the same invitation stand on opposite ends of the
   ferry route. The little shrine floats, so the old path stays open. */
function crewAntlers(q){
 const city=!!q.port;
 if(!city&&!q.carbon)return null;
 if(q.antlers)return q.antlers;
 const x=city?5.471:6.182,z=city?221.38:183.948;
 return q.antlers={x,y:city?32:q.field.paper.bed(x,z),z,r:3.175,kind:'antlers'};
}
function crewStagVisit(q){
 const c=q.port||q.carbon,h=crewLead(q),p=crewAntlers(q);
 if(c.focus||c.dialog||c.threat||!h.hp||!h.ground||h.swim||h.travel||h.climb||
    Math.abs(h.y-p.y)>2.391||crewGap(h,p)>p.r)return false;
 c.focus={kind:'antlers',label:q.stag?'Aster · The last crossing':'Ring the eighth bell'};
 if(crewConsume(q,CREW_KEY.use)){
    c.dialog={kind:'antlers'};crewClear(q);
 }
 return true;
}
function crewHartSafe(q){
 const c=q?.port||q?.carbon;
 if(!c||c.threat||c.dialog||c.reward||q.outcome)return false;
 const a=crewLead(q);
 return !!(a.hp&&a.ground&&!a.swim&&!a.climb&&!a.travel&&!a.stun&&!a.action&&!q.stag?.drop);
}
// The shore's clock and encounter state are frozen for the entire
// performance, including retries. Save only a real shore location.
function crewHartPause(q){
 if(!crewHartSafe(q))return null;
 crewClear(q);
 q.onSample=null;
 return {q,hand:q.hand,front:q.front,rank:crewHartRank(q.book)};
}
function crewHartWake(trip,ride=false){
 const q=trip.q,c=q.port||q.carbon,rank=crewHartRank(q.book);
 c.focus=c.dialog=null;crewClear(q);
 if(rank&&!q.stag)crewSaddle(q,ride);
 else if(q.stag){
    q.stag.rank=rank;
    if(ride&&!q.stag.on){
       q.stag.rest=0;crewMount(q,crewLead(q),true);
    }
 }
 c.save=true;
 return q;
}
