/* Each job keeps independent impressions of the three postage
   stamps. A slower run can still earn a missing stamp. */
const CREW_NIGHT_INDEX=10;
const CREW_NIGHT_JOBS=[
 {title:'Pinwings',name:'The Pinwing Patrol',note:'Scare off the brass moths before they eat the addresses off tonight’s mail.',
    speed:42,last:'Return a shot or link two pilots',waves:4},
 {title:'The Library',name:'Edda’s Library',note:'Edda is on her way to read to the little whale. Keep the lights on in her fifteen reading rooms.',
    speed:73,last:'Bring home at least 12 lights',waves:3},
 {title:'The Index',name:'The Index',note:'The last book in the post office wrote an ending for everyone. Tear out the clasps. Give them back the blank page.',
    speed:111,last:'Return four shots or land Eightfold',waves:3}
];
function crewSkyPage(raw){
 const clears=crewNat(raw?.clears),best=crewNat(raw?.best),flags=crewNat(raw?.flags,7);
 if(!clears||!best||!(flags&1))return {clears:0,best:0,flags:0,role:0,links:0,returned:0,hull:0};
 return {clears,best,flags,role:crewNat(raw.role,7),links:crewNat(raw.links),returned:crewNat(raw.returned),hull:crewNat(raw.hull,100)};
}
function crewNightBook(raw){
 return crewArray(raw,CREW_NIGHT_JOBS.length,row=>crewArray(row,3,crewSkyPage));
}
function crewNightJoin(a,b){
 for(const [i,levels] of a.entries())for(const [j,row] of levels.entries()){
    const src=b[i][j];
    if(!src.best)continue;
    if(!row.best||src.best<row.best){row.best=src.best;row.role=src.role;}
    row.flags|=src.flags;
    for(const k of ['hull','returned','links','clears'])row[k]=Math.max(row[k],src[k]);
 }
}
function crewFirstNight(book){
 const want=book.air.night.findIndex(levels=>!levels.some(row=>row.clears));
 return CREW_NIGHT_INDEX+Math.max(want,0);
}
function crewSkyStamps(q,d,s,ticks){
 const third=d.id===2?s.stats.returned>=4||s.stats.eight:d.id===1?d.rooms>=12:s.stats.links||s.stats.returned;
 return 1|(ticks<=CREW_NIGHT_JOBS[d.id].speed*120?2:0)|(third?4:0);
}
function crewNightWin(q){
 const f=q.plane,s=f.sky,d=s.mission,a=crewLead(q);
 if(!d||d.finish)return;
 d.finish=q.t;f.lock=0;s.target=0;s.rounds.length=0;
 for(const o of s.foes)if(o.hp){o.away=1;o.warning=0;}
 const row=q.book.air.night[d.id][q.level],paint=crewLiveryMask(q.book.air);
 const elapsed=Math.max(1,d.finish-d.start);
 const flags=crewSkyStamps(q,d,s,elapsed);
 d.flags=flags;d.earned=flags&~row.flags;d.record=!row.best||elapsed<row.best;
 d.final={...s.stats,hull:s.hull,elapsed};
 row.flags|=flags;row.clears++;
 for(const k of ['links','returned','hull'])row[k]=Math.max(row[k],d.final[k]);
 if(d.record){row.best=elapsed;row.role=crewRole(a);}
 crewPower(q,11+10*crewCount(flags));
 for(const h of q.heroes)crewEnergy(h,18);
 (q.port||q.carbon).save=true;
 crewEvent(q,'airVictory',a,{job:d.id,flags,elapsed,fast:d.record});
 crewLiveryEarn(q,paint);
}
