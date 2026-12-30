/* Time is scored in the original encounter's 120 Hz ticks. Only the
   current win is provisional. Back, retry and photo never bank it. */
function cupSplit(rounds,now){
 const scored=now?.won?[...rounds,now]:rounds;
 const total={count:scored.length,ticks:0,lead:0,hurt:0};
 for(const {ticks,lead,hurt} of scored){
    total.ticks+=ticks;
    total.lead+=lead;
    total.hurt+=hurt;
 }
 return total;
}
function cupNext(race,d){
 const {cup}=race;
 if(!cup||d.outcome!=='won')return null;
 const score=quillScore(race,d);
 const rounds=[...cup.rounds,score];
 const match=cup.matches[rounds.length];
 if(!match)return null;
 return {...quillRace(match),cup:{...cup,rounds}};
}
function cupTime(ticks){
 const ms=Math.round(Math.abs(ticks)*1000/120),seconds=Math.floor(ms/1000);
 const fraction=String(ms%1000).padStart(3,'0');
 if(seconds<60)return seconds+'.'+fraction+' s';
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+'.'+fraction;
}
