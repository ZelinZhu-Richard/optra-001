/* Keep the last few minutes of controls, plus an independent anchor
   every second. A rewind throws away the abandoned future. A review
   can use any camera and never earns another reward. */
const stormTake=120,stormTail=180;
function copyChase(q){
 return {...q,p:{...q.p},score:{...q.score,cords:q.score.cords.slice()},
    marks:q.marks.map(e=>({...e})),bolts:q.bolts.map(a=>({...a})),
    incoming:q.incoming.map(a=>({...a,from:{...a.from}})),
    stars:q.stars.map(a=>({...a,from:{...a.from}}))};
}
function ringArchive(q){
 return {start:q.tick,end:q.tick,entries:[{at:q.tick,anchor:copyChase(q),hands:new Uint32Array(stormTake)}],cuts:0};
}
function chaseWord(p,h){
 const {x,y}=stormStick(p,h);
 return (Math.round(x*127)+127)|((Math.round(y*127)+127)<<8)|
    (h?.fire?1<<16:0)|(h?.star?1<<17:0)|(h?.roll?1<<18:0);
}
function chaseHand(n){
 return {x:((n&255)-127)/127,y:(((n>>>8)&255)-127)/127,fire:n&65536,star:n&131072,roll:n&262144};
}
function writeChase(book,q,h){
 writeStormWord(book,q,chaseWord(q.p,h));
}
// Replays enter here. Never project an already rounded stick twice.
function writeStormWord(book,q,n){
 if(q.outcome)return;
 if(book.end!==q.tick)throw Error('Return to the live frame before recording');
 let row=book.entries.at(-1);
 if(q.tick-row.at===stormTake){
    row={at:q.tick,anchor:copyChase(q),hands:new Uint32Array(stormTake)};
    book.entries.push(row);
    if(book.entries.length>stormTail){
       book.entries.shift();book.start=book.entries[0].at;
    }
 }
 row.hands[q.tick-row.at]=n;
 squallStep(q,chaseHand(n));
 book.end=q.tick;
}
function seekChase(book,tick){
 const t=clamp(Number.isFinite(tick)?Math.round(tick):book.end,book.start,book.end);
 const index=Math.min(book.entries.length-1,Math.floor((t-book.start)/stormTake));
 const row=book.entries[index],q=copyChase(row.anchor);
 for(let i=0;i<t-row.at;i++)squallStep(q,chaseHand(row.hands[i]));
 return q;
}
function recutChase(book,tick){
 const mark=seekChase(book,tick);
 if(mark.tick>=book.end||mark.outcome)return null;
 while(book.entries.length>1&&book.entries.at(-1).at>mark.tick)book.entries.pop();
 book.entries.at(-1).hands.fill(0,mark.tick-book.entries.at(-1).at);
 book.end=mark.tick;book.cuts++;
 return mark;
}
function savedRay(row){
 if(!row||!Number.isSafeInteger(row.wins)||row.wins<1||!Array.isArray(row.best))return null;
 const count=n=>Number.isSafeInteger(n)?clamp(n,0,999999):0;
 const visit=Number.isFinite(row.freed)&&row.freed>=0&&row.freed<=1e9?{freed:row.freed}:{};
 return {...visit,wins:count(row.wins),perfect:count(row.perfect),best:stormRules.map((_,i)=>{
   const t=row.best[i];return Number.isFinite(t)&&t>=1&&t<=86400?t:null;
 }),clean:row.clean===true};
}
function recordSquall(q,rewinds=0){
 if(!canUseGifts()||q.outcome!=='won'||!q.won||q.section!==2||q.life>0||q.p.life<=0||
    q.score.cords.length!==3||q.real<1||q.counted)return null;
 q.counted=true;
 const entry=journal.ray||{wins:0,perfect:0,best:[null,null,null],clean:false};
 const old=entry.best[q.level],first=!entry.wins;
 entry.freed=clock;
 entry.wins=Math.min(entry.wins+1,999999);
 if(!rewinds){
    entry.perfect=Math.max(entry.perfect,q.score.perfect);
    if(!q.score.harm)entry.clean=true;
    if(!old||old>q.real)entry.best[q.level]=q.real;
 }
 journal.ray=entry;
 return {first,old,faster:!rewinds&&(!old||q.real<old)};
}
