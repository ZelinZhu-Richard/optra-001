/* A save file is data. Rebuild each known field before it can reach the
   scene or the journal. Old versions omit a few optional sections. */
const RECOVERY_KEY='deckle-last-safe-v2',PREVIOUS_KEY='deckle-previous-v2';
const MAX_ARCHIVE_BYTES=3*1024*1024;
const usableNumber=(v,lo,hi,otherwise=0)=>Number.isFinite(v)?clamp(v,lo,hi):otherwise;
const validDateKey=k=>typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isFinite(Date.parse(k))&&new Date(k).toISOString().slice(0,10)===k;
const plainLine=(v,n)=>typeof v==='string'&&v.length<=n&&!/[<>\u0000-\u0008]/.test(v);
const validBits=b=>b==null||typeof b==='string'&&b.length<=4096&&/^[A-Za-z0-9+/]*={0,2}$/.test(b);
const finiteRange=(n,limit)=>Number.isFinite(n)&&Math.abs(n)<limit;
const isSelection=(a,canUse)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(canUse);
const isMailList=a=>Array.isArray(a)&&a.length<=MAIL.length&&isSelection(a,mailFor);
const sortedLetters=a=>Array.isArray(a)?Array.from(new Set(a.filter(k=>mailFor(k)))):[];
function extractHints(input){
 const out={};
 if(input&&typeof input==='object'){
    for(const [k,v] of Object.entries(input).slice(0,175)){
       if(/^[a-z][A-Za-z0-9]{0,40}$/.test(k)&&!Object.hasOwn(Object.prototype,k)&&Number.isInteger(v)&&v>=0&&v<1e6)out[k]=v;
    }
 }
 return out;
}
function validStoryData(s){
 const a=s.S,card=s.book?.summit;
 if(s.day!=null&&!validDateKey(s.day))return false;
 if(!finiteRange(s.clock,1e9)||s.clock<0||!validBits(s.burnt))return false;
 if(![a.t,a.done,...Object.values(a.up)].every(q=>finiteRange(q,1e10)&&q>=0)||!finiteRange(a.trackT,2))return false;
 if(!finiteRange(s.P.yaw,1e9))return false;
 if(a.regions.length>40000||a.regions.some(v=>!plainLine(v,64)))return false;
 if(a.found.length>48||s.v===2&&a.delivered.length>48)return false;
 if(a.track.some(p=>p.length>6||Math.abs(p[0])>512||Math.abs(p[1])>1024||Math.abs(p[2])>512))return false;
 if(s.v===2){
    if(!Number.isInteger(s.P.matches)||s.P.matches<0||s.P.matches>5)return false;
    if(!isSelection(s.book.stamps,k=>Number.isInteger(k)&&k>=0&&k<TRIALS.length&&!TRIALS[k].fold))return false;
    if(!isMailList(a.found)||!isMailList(a.delivered)||!a.delivered.every(id=>a.found.includes(id)))return false;
    if(a.done){
       if(!validDateKey(card.day.key)||!plainLine(card.day.label,40)||!Number.isSafeInteger(card.day.n))return false;
       if(!finiteRange(card.wind,1e6)||!finiteRange(card.time,1e9)||card.time!==a.done)return false;
       if(!validBits(card.burnt)||!isMailList(card.delivered)||!isMailList(card.found)||card.positions.length!==LETTERS.length)return false;
       if(!isMailList(card.positions.map(q=>q.id))||!card.delivered.every(id=>card.found.includes(id)))return false;
       if(card.positions.some(p=>!mailFor(p.id)||Math.abs(p.x)>280||Math.abs(p.z)>280))return false;
       if(!card.found.every(id=>a.found.includes(id))||!card.delivered.every(id=>a.delivered.includes(id)))return false;
       if(card.summary.length>524288||!plainLine(card.forecast?.wind,260)||!plainLine(card.forecast?.rain,260))return false;
    }
 }
 return true;
}
function recordCopy(s){
 if(!validRecord(s))return null;
 const a=s.S,p=s.P,c=s.book?.summit;
 const found=sortedLetters(a.found);
 const S={
  t:a.t,done:a.done,found,delivered:s.v===1?[]:sortedLetters(a.delivered).filter(id=>found.includes(id)),
  track:a.track.map(q=>[q[0],q[1],q[2],q[3],...(q[4]?[1]:[])]),
  trackT:a.trackT,breakLine:!!a.breakLine,regT:usableNumber(a.regT,0,1e9),
  regions:a.regions.slice(),regNow:plainLine(a.regNow,64)?a.regNow:'',
  up:{foot:a.up.foot,climb:a.up.climb,wind:a.up.wind,hot:a.up.hot,lantern:a.up.lantern}
 };
 if(a.up.silk!=null)S.up.silk=a.up.silk;
 for(const k of ['silk','foot','climb','glide','swim','lantern','struck','singed','soaked','falls','airmail','trim'])S[k]=usableNumber(a[k],0,1e11);
 const fine=allowedSpot(a.done);
 const safe=Array.isArray(p.safe)?p.safe.filter(fine).slice(-3).map(v=>v.slice()):[];
 const pos=fine([p.x,p.y,p.z])?[p.x,p.y,p.z]:safe.at(-1);
 const speedOK=[p.vx,p.vy,p.vz,p.dive].every(k=>finiteRange(k,160));
 const P={x:pos[0],y:pos[1],z:pos[2],yaw:p.yaw,stam:p.stam,max:(8+found.length)*PLEAT,
    matches:clamp(Math.trunc(p.matches),0,5),wet:clamp(p.wet,0,1),safe,state:['ground','air','climb','swim','hang','glide','sail'].includes(p.state)?p.state:'air',
    vx:speedOK?p.vx:0,vy:speedOK?p.vy:0,vz:speedOK?p.vz:0,dive:usableNumber(p.dive,0,1),
    free:p.free===true&&pos[0]===p.x&&pos[1]===p.y&&pos[2]===p.z&&(p.state!=='glide'||speedOK)
 };
 if(p.x!==pos[0]||p.y!==pos[1]||p.z!==pos[2]){S.breakLine=true;S.trackT=0;}
 const duels={};
 for(const {id} of GUARDIANS){
   const d=s.book?.duels?.[id];
   if(!d||!Array.isArray(d.best))continue;
   duels[id]={wins:usableNumber(d.wins,0,999999),clean:d.clean===true,perfect:usableNumber(d.perfect,0,999999),
     best:DUEL_RULES.map((_,i)=>finiteRange(d.best[i],86400)&&d.best[i]>0?d.best[i]:null)};
 }
 const book={carbon:readCarbonLedger(s.book?.carbon),ferry:readFerry(s.book?.ferry),line:readLineBook(s.book?.line),yesterday:yesterdayBook(s.book?.yesterday),wild:readWildBook(s.book?.wild),pages:readFacingPages(s.book?.pages),swoops:readSwoopBook(s.book?.swoops),firstClass:readClassBook(s.book?.firstClass),turn:checkTurns(s.book?.turn),deep:readBelow(s.book?.deep),ray:savedRay(s.book?.ray),rain:readRainPost(s.book?.rain),silk:silkMask(s.book?.silk),seen:s.book?.seen===true,stamps:TRIALS.map((_,i)=>i).filter(i=>s.v===2&&s.book.stamps.includes(i)),
    rides:usableNumber(s.book?.rides,0,999999),duels,summit:null,sea:copySeaLog(s.book?.sea,a.done)};
 if(a.done){
   book.summit={day:{key:c.day.key,n:c.day.n,label:c.day.label},wind:c.wind,
     found:sortedLetters(c.found),delivered:sortedLetters(c.delivered),
     positions:c.positions.map(q=>({id:q.id,x:q.x,z:q.z})),burnt:c.burnt,
     summary:c.summary,forecast:{wind:c.forecast.wind,rain:c.forecast.rain},time:c.time};
 }
 if(s.v===2&&s.book?.wick){
    const light=wickRecord(s.book.wick,!!a.done,duels.kite);
    if(light)book.wick=light;
    const wish=s.book.wick.wish;
    if(book.wick?.fall&&S.delivered.includes('parcel')&&Number.isInteger(wish)&&wish>=0&&wish<=7)book.wick.wish=wish;
    const red=redKnown(book,S)&&redRecord(s.book.wick.red);
    if(red)book.wick.red=red;
    const north=northKnown(book,S)&&northRecord(s.book.wick.north);
    if(north)(book.wick??={}).north=north;
    const stair=stairKnown(book)&&stairRecord(s.book.wick.stair);
    if(stair)book.wick.stair=stair;
 }
 if(s.v===2&&s.book?.noon){
    const ledger=readNoonBook(s.book.noon);
    if(ledger.wins)book.noon=ledger;
    if(book.noon&&s.book.road)book.road=solarBook(s.book.road);
 }
 const noon=s.v===2&&s.noon&&P.free&&speedOK?copyNoon(s.noon,P):{};
 const mark=s.pin&&inkMark(s.pin.x,s.pin.z,!!a.done);
 const hedge=Array.isArray(s.hedge)?s.hedge.slice(0,32).filter(q=>Array.isArray(q)&&Number.isInteger(q[0])&&Number.isFinite(q[1])).map(q=>[q[0],q[1]]):[];
 const couriers=s.couriers?.edition===1&&typeof crewReadRecord==='function'?{couriers:crewReadRecord(s.couriers)}:{};
 return {v:s.v,day:s.day||DAY.key,clock:s.clock,S,P,book,...couriers,...noon,line:readLineTrip(s.line),walkers:readWalkers(s.walkers),heron:readHeronRecord(s.heron,a.done),
    flight:{classRun:speedOK?readFirstClass(s.flight?.classRun,P,book.firstClass):null,
       ...(speedOK&&!noon.noon&&s.flight?.redStar&&redCopy(s.flight,P,book,S)?{redStar:{from:s.flight.redStar.from.slice(),tape:s.flight.redStar.tape}}:{}),
       ...(speedOK&&!noon.noon&&s.flight?.wish&&wishCopy(s.flight,P,book,S)?{wish:{from:s.flight.wish.from.slice(),tape:s.flight.wish.tape}}:{}),
       ...(speedOK&&!noon.noon&&s.flight?.sling?slingCopy(s.flight.sling,P,book):{}),
       ...(speedOK&&!noon.noon&&s.flight?.stair&&!s.flight.north&&!s.flight.star&&!s.flight.sling&&!s.flight.silk?
          stairCopy(s.flight.stair,P,book):{}),
       ...(speedOK&&!noon.noon&&s.flight?.north&&!s.flight.star&&!s.flight.sling&&!s.flight.silk?
          northCopy(s.flight.north,P,book,S):{}),
       ...(speedOK&&!noon.noon&&s.flight?.star?starCopy(s.flight.star,P,book):{}),
       ...(book.road&&speedOK&&!noon.noon&&s.flight?.road?solarCopy(s.flight.road,P,book.road):{}),
       ...(book.road&&speedOK&&!noon.noon&&s.flight?.high?highCopy(s.flight.high,P,book.road):{}),
       ...(book.noon&&speedOK&&s.flight?.sun?sunCopy(s.flight.sun,P):{}),fan:readFirefly(s.flight?.fan,book.line),kitSpent:s.flight?.kitSpent===true,vault:s.flight?.vault===true,swoop:speedOK&&P.state==='glide'?readSwoop(s.flight?.swoop,book.swoops):null,chord:book.deep?.q.clear&&speedOK?readChord(s.flight?.chord):null,barrel:book.ray&&speedOK?readBarrel(s.flight?.barrel):null,silk:speedOK?silkRecord(s.flight?.silk):null,airHull:!!a.done&&s.flight?.airHull===true,returnSail:!!a.done&&s.flight?.returnSail===true,spent:usableNumber(s.flight?.spent,0,2),left:usableNumber(s.flight?.left,0,windSpan),
       beat:usableNumber(s.flight?.beat,0,beatSpan),beaten:s.flight?.beaten===true,
       rise:usableNumber(s.flight?.rise,0,mirrorLift),mirrorWait:usableNumber(s.flight?.mirrorWait,0,mirrorRest),skimming:s.flight?.skimming===true,
       surge:usableNumber(s.flight?.surge,0,2.29),crest:s.flight?.crest===true,
       bank:usableNumber(s.flight?.bank,0,bankSeconds),flare:usableNumber(s.flight?.flare,0,1)},
    currents:currents.map((_,i)=>usableNumber(s.currents?.[i],0,36)),thermal:usableNumber(s.thermal,0,3.6),
    hedge,focus:plainLine(s.focus,40)?s.focus:'lamp',pin:mark?{x:mark.x,z:mark.z}:null,
    said:extractHints(s.said),parcel:s.parcel?1:0,burnt:s.burnt||'',date:usableNumber(s.date,0,8.64e15)};
}
function packJourney(data,couriers){
 const world=recordCopy(couriers?.edition===1?{...data,couriers}:data);if(world?.v!==2)return null;
 const text=JSON.stringify({format:'deckle.adventure',edition:1,world});
 return new TextEncoder().encode(text).length<=MAX_ARCHIVE_BYTES?text:null;
}
function unpackJourney(text){
 if(typeof text!=='string'||text.length>MAX_ARCHIVE_BYTES||new TextEncoder().encode(text).length>MAX_ARCHIVE_BYTES)return null;
 try{
   const file=JSON.parse(text);
   if(file?.format!=='deckle.adventure'||file.edition!==1||file.world?.v!==2)return null;
   return recordCopy(file.world);
 }catch{return null;}
}
/* One active slot, a rolling recovery point and the previous adventure.
   Use a revision per write. If another tab has taken over the slot, keep
   this playthrough in memory until the player can download or switch it. */
function makeSaveDesk(storage,now=Date.now){
 const writer=Math.floor(Math.random()*0x7fffffff).toString(36);
 let number=0,accepted,localCopy=null,branchCopy=null,branchPrevious=null,starting=false,restored=false;
 let savedAuto=0;
 const primary=()=>storage.get(BOOK_KEY);
 const rev=s=>typeof s?.revision==='string'?s.revision:s&&typeof s.clock==='number'?'old-'+s.clock:'';
 const valid=s=>s?.v===2&&validRecord(s)?s:null;
 const auto=()=>valid(storage.get(RECOVERY_KEY));
 const previous=()=>branchPrevious?JSON.parse(branchPrevious):valid(storage.get(PREVIOUS_KEY));
 const shared=()=>valid(primary())||auto();
 function check(main=primary()){
    if(!branchCopy&&localCopy&&accepted!==rev(main)&&valid(main))branchCopy=localCopy;
    return !!branchCopy;
 }
 function current(){
    const main=primary();
    return check(main)?JSON.parse(branchCopy):valid(main)||auto();
 }
 function enter({replace=false,adopt=false}={}){
    const main=primary(),active=valid(main),fallback=active?null:auto();
    check(main);
    restored=!!fallback&&!replace;
    if(replace){
      if(branchCopy&&!adopt)branchPrevious=branchCopy;
      else{
         const old=branchCopy&&adopt==='switch'?JSON.parse(branchCopy):active||fallback;
         if(old)storage.set(PREVIOUS_KEY,old);
      }
      starting=true;
    }
    if(adopt)branchCopy=branchPrevious=null;
    if(!branchCopy){
      accepted=rev(main);
      localCopy=active||fallback?JSON.stringify(active||fallback):null;
    }
 }
 function write(data){
    if(!valid(data))return false;
    const t=now(),old=primary();
    const next={...data,date:t,revision:writer+'-'+(++number)+'-'+t};
    if(check(old)||accepted!==undefined&&rev(old)!==accepted&&valid(old)){
       branchCopy=JSON.stringify(next);return false;
    }
    const disk=storage.set(BOOK_KEY,next);
    accepted=next.revision;localCopy=JSON.stringify(next);
    if(starting||!valid(old)||t-savedAuto>=45000||t<savedAuto){
       // Publish a recovery point only after writing the active record.
       storage.set(RECOVERY_KEY,starting||!valid(old)?next:old);
       savedAuto=t;
    }
    starting=false;
    return disk;
 }
 function leave(){check();accepted=undefined;localCopy=null;}
 return {enter,leave,check,write,current,previous,auto,shared,
    get conflict(){return !!branchCopy;},
    get recovered(){return restored;},
    get sharedRevision(){return rev(primary());}};
}
function fileSummary(record){
 const last=record.P.safe?.at(-1);
 const point=record.S.done&&Math.hypot(record.P.x,record.P.z)>226?
   {title:REGION(record.P.x,record.P.y,record.P.z).replace(/^the /,'The ')}:
   inkMark(record.P.x,record.P.z)||inkMark(last?.[0],last?.[2]);
 const letterCount=record.S.found.length,posts=record.S.delivered.length;
 const lit=record.S.done>0,gifts=GUARDIANS.filter(g=>record.book.duels?.[g.id]?.wins).length;
 const status=lit?'Lamp lit in '+fmtTime(record.S.done):'Lamp unlit';
 return {place:record.book?.ferry?.away?'Bellwater':record.book?.deep?.active?'The Underprint':record.book?.carbon?.active?'The Carbon Fleet':record.heron?.fly?'Above Mount Quire':record.heron?.aboard?'Pale Finch':point?.title||'Flyleaf Beach',lit,status,posts,gifts,
  tally:letterCount+' of 6 letters · '+posts+' delivered · '+gifts+' of 3 guardians'};
}
