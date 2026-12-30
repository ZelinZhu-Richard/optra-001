/* Recording format EL1. Each word is two seven-bit stick axes, the brake
   and a burst. Only controls, course and difficulty can cross a save or
   challenge link. Even an unfinished dive is reconstructed from takeoff. */
const turnFileMax=12+3*TURN_LIMIT;
function sealTurn(run){
 const {words,q}=run,n=q.tick;
 const out=[69,76,1,q.level,q.seed&255,q.seed>>>8,n&255,n>>>8];
 for(let i=0;i<n;){
    const w=words[i];
    let j=i+1;
    while(j<n&&words[j]===w&&j-i<256)j++;
    out.push(j-i-1,w&255,w>>>8);
    i=j;
 }
 const crc=cardCrc(out);
 out.push(crc>>>24,crc>>>16,crc>>>8,crc);
 return Uint8Array.from(out);
}
function decodeTurn(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<12||bytes.length>turnFileMax||bytes.length%3||
    bytes[0]!==69||bytes[1]!==76||bytes[2]!==1||bytes[3]>1)return null;
 const b=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const n=b.getUint16(6,true),end=bytes.length-4;
 if(n>TURN_LIMIT||b.getUint32(end)!==cardCrc(bytes,0,end))return null;
 // Reject oversized runs and forbidden axis positions before simulation.
 let count=0;
 for(let i=8;i<end;i+=3){
    const w=b.getUint16(i+1,true);
    count+=bytes[i]+1;
    if((w&127)===127||(w>>>7&127)===127||count>n)return null;
 }
 if(count!==n)return null;
 const run=openTurn(b.getUint16(4,true),bytes[3]);
 for(let i=8;i<end;i+=3){
    const word=b.getUint16(i+1,true);
    for(let j=bytes[i];j>=0;j--)if(!writeTurn(run,word))return null;
 }
 return run;
}
const turnCode=run=>filmCode(sealTurn(run));
function unpackTurn(code){
 if(typeof code!=='string'||code.length<16||code.length>turnFileMax*4/3||code.length%4||
    !/^[A-Za-z0-9_-]+$/.test(code))return null;
 try{
    const b=atob(code.replaceAll('-','+').replaceAll('_','/'));
    return decodeTurn(Uint8Array.from(b,c=>c.charCodeAt(0)));
 }catch{return null;}
}
function twinnedStamps(q){
 let bits=0;
 for(const m of q.marks)if(m.paired)bits|=1<<(m.n-6);
 return bits;
}
// Only the summary, never mutable flight state, is cached. Full archive
// validation runs often, even while simply browsing the courier's journal.
const twinIndex=new Map();
function turnSummary(code){
 if(!code)return null;
 const saved=twinIndex.get(code);if(saved)return saved;
 const run=unpackTurn(code);if(!run)return null;
 const q=run.q;
 const row=Object.freeze({seed:q.seed,level:q.level,both:q.both,score:q.score,gilt:q.gilt,
    tick:q.tick,time:q.time,done:twinDone(q),bits:twinnedStamps(q)});
 if(twinIndex.size>=6)twinIndex.delete(twinIndex.keys().next().value);
 twinIndex.set(code,row);return row;
}
function checkTurns(data){
 if(!data||typeof data!=='object')return null;
 const live=turnSummary(data.live);
 const best=twinRules.map((_,i)=>{
    const code=data.best?.[i],r=turnSummary(code);
    return r?.level===i&&r.done?code:null;
 });
 const active=live&&!live.done?data.live:null;
 if(!active&&!best.some(Boolean))return null;
 const other=active&&turnSummary(data.rival);
 const rival=other?.done&&other.seed===live.seed&&other.level===live.level?data.rival:null;
 return {live:active,best,rival};
}
function noteTurn(run,owner=journal){
 const q=run.q;
 if(!twinDone(q))return false;
 const v=owner.turn||{best:[null,null]};
 const k=q.level,r=turnSummary(v.best[k]);
 const better=!r||compareTurns(q,r)>0;
 if(better)v.best[k]=turnCode(run);
 v.live=v.rival=null;owner.turn=v;
 return better;
}

// Film and picture envelopes already set tight size limits. Only an
// entire, reproducible run may be sent as a playable race.
function readTurnMedia(bytes){
 const run=decodeTurn(bytes);
 if(!run||!twinDone(run.q))return null;
 return run;
}
function readPressTape(bytes){
 if(bytes[0]===68&&bytes[1]===84)return {cuts:wakeCutRead(bytes)};
 if(bytes[0]===68&&bytes[1]===81)return {quill:quillRead(bytes)};
 if(bytes[0]===68&&bytes[1]===90)return {dawn:morrowRead(bytes)};
 if(bytes[0]===68&&bytes[1]===83)return {sun:readSunEnvelope(bytes)};
 if(bytes[0]===68&&bytes[1]===78)return {noon:noonPrintRead(bytes)};
 if(bytes[0]===68&&bytes[1]===87)return {wing:wingPrintRead(bytes)};
 if(bytes[0]===68&&bytes[1]===73)return {after:crewAfterRead(bytes)};
 if(bytes[0]===68&&bytes[1]===65)return {folio:folioDecode(bytes)};
 if(bytes[0]===68&&bytes[1]===76)return {ticket:ticketUnpack(bytes)};
 if(bytes[0]===68&&bytes[1]===80)return {post:crewLastUnpack(bytes)};
 if(bytes[0]===68&&bytes[1]===77)return {minute:minuteUnpack(bytes)};
 if(bytes[0]===68&&bytes[1]===89)return {yesterday:yesterdayRestore(yesterdayUnpack(bytes))};
 if(bytes[0]===69&&bytes[1]===76)return {turn:readTurnMedia(bytes)};
 if(bytes[1]===70)return {film:unpackFilm(bytes)};
 return {card:unpackCard(bytes)};
}

// A second title tab may be on a different flight. Preserve its bookmark
// if it advanced since this tab last saved. Both pilots keep their best
// results, but a borrowed rival can only travel with its own bookmark.
function joinTurnRecords(mine,latest,baseline){
 if(!latest)return {slot:mine,conflict:false};
 const best=mine.best.map((code,i)=>{
    const other=latest.best[i];
    if(!code)return other;
    if(!other)return code;
    return compareTurns(turnSummary(code),turnSummary(other))>=0?code:other;
 });
 const conflict=!!latest.live&&latest.live!==baseline&&latest.live!==mine.live;
 const from=conflict?latest:mine;
 return {slot:{best,live:from.live||null,rival:from.rival||null},conflict};
}
