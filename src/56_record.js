/* A durable adventure, and a separate dated personal best.
   The recorded ascent stops at ignition. Exploration and the post keep running. */
const BOOK_KEY='deckle-adventure-v2';
const BEST_KEY='deckle-ascents-v1';
let journal;
function readFerry(log){
 const trips=Number.isSafeInteger(log?.trips)?clamp(log.trips,0,999999):0;
 const flights=Number.isSafeInteger(log?.flights)?clamp(log.flights,0,999999):0;
 return {trips,...(flights?{flights}:{}),away:(trips>0||flights>0)&&log?.away===true};
}
function freshJournal(){
 journal={carbon:readCarbonLedger(),ferry:readFerry(),line:readLineBook(),yesterday:yesterdayBook(),wild:readWildBook(),pages:readFacingPages(),swoops:readSwoopBook(),firstClass:readClassBook(),turn:null,deep:null,ray:null,rain:newRainPost(),silk:0,seen:false,stamps:[],summit:null,duels:{},rides:0,sea:emptyLog()};
}
freshJournal();
function restoreDuels(book){
 const count=a=>Number.isSafeInteger(a)&&a>=0?Math.min(a,999999):0;
 for(const {id} of GUARDIANS){
   const v=book?.duels?.[id];
   if(!count(v?.wins))continue;
   const times=DUEL_RULES.map((_,level)=>{
     const t=v.best?.[level];return Number.isFinite(t)&&t>0&&t<86400?t:null;
   });
   if(!times.some(Boolean))continue;
   journal.duels[id]={wins:count(v.wins),best:times,perfect:count(v.perfect),clean:!!v.clean};
 }
 if(!journal.duels.kite||!journal.duels.seal)delete journal.duels.wyrm;
}
function canChallenge(index){
 return isAdventure()&&trip.trial<0&&!!GUARDIANS[index]&&(index<2||!!(journal.duels.kite&&journal.duels.seal));
}
function recordDuel(d,extra=0){
 if(!canChallenge(d.index)||d.outcome!=='won'||d.b.hp>0||d.p.hp<=0||!(d.real>0)||d.counted)return null;
 d.counted=true;
 const {id}=d.card,first=!journal.duels[id];
 const entry=journal.duels[id]||{wins:0,best:DUEL_RULES.map(()=>null),perfect:0,clean:false};
 const old=entry.best[d.level];
 const elapsed=extra>0&&Number.isFinite(extra)?d.real+extra:d.real;
 entry.wins++;entry.perfect=Math.max(entry.perfect,d.record.perfect);
 entry.best[d.level]=Math.min(elapsed,old||Infinity);
 if(!d.record.damage)entry.clean=true;
 journal.duels[id]=entry;
 return {first,faster:!old||elapsed<old,old};
}
const packBits=A=>{
 let s='';for(let i=0;i<NC;i+=8){let b=0;for(let j=0;j<8;j++)if(A[i+j])b|=1<<j;s+=String.fromCharCode(b);}
 return btoa(s);
};
function unpackBits(t,A){
 A.fill(0);if(!t)return;
 try{const s=atob(t);for(let i=0;i<s.length&&i*8<NC;i++)for(let k=0;k<8;k++)A[i*8+k]=(s.charCodeAt(i)>>k)&1;}catch{A.fill(0);}
}
function freezePostcard(){
 journal.summit={
   // The large track is already frozen in STAT by logStep.
   day:{...DAY},wind:WX.wind[0].a,found:STAT.found.slice(),delivered:STAT.delivered.slice(),
   positions:LETTERS.map(l=>({id:l.id,x:l.x,z:l.z})),burnt:packBits(scorched),
   summary:summary(),forecast:forecast(),time:STAT.done
 };
}
function recordBest(list,date,time){
 const clean=Object.entries(list||{}).filter(([d,t])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(t)&&t>0);
 const next=Object.fromEntries(clean.sort((a,b)=>a[0].localeCompare(b[0])).slice(-60));
 next[date]=Math.min(next[date]||Infinity,time);
 return next;
}
function snapshot(){
 const a=unsent.returnTo||skyAnchor()||passage?.anchor||carbonAnchor()||P;
 const {x,y,z,yaw,stam,max,matches,wet,safe}=a;
 const exit=a===P&&trip.hawk?hawkGlider():a;
 return {v:2,day:DAY.key,clock,...(a===P&&trip.noon?noonLeaf():{}),line:lineRecord(a),walkers:walkerRecord(),heron:heronRecord(),S:STAT,P:{x,y,z,yaw,stam,max,matches,wet,safe,state:exit.state,
     vx:exit.vx,vy:exit.vy,vz:exit.vz,dive:exit.dive,free:!a.carry&&!a.burning&&!a.fade&&!a.on},
   currents:currents.map(v=>v.heat||0),thermal:trip.thermal,
   flight:{classRun:a===P&&isAdventure()?readFirstClass(trip.classRun,P,journal.firstClass):null,
      ...(a===P&&trip.redStar?{redStar:northLeaf(trip.redStar)}:{}),
      ...(a===P&&trip.wish?{wish:northLeaf(trip.wish)}:{}),
      ...(a===P&&trip.sling?{sling:{...trip.sling}}:{}),
      ...(a===P&&trip.stair?{stair:{...trip.stair,from:trip.stair.from.slice()}}:{}),
      ...(a===P&&trip.north?{north:northLeaf(trip.north)}:{}),
      ...(a===P&&trip.star?{star:starTicket(trip.star)}:{}),
      ...(a===P&&trip.road?solarLeaf():{}),
      ...(a===P&&trip.high?highLeaf():{}),
      ...(a===P&&trip.sun?sunLeaf():{}),fan:a===P?readFirefly(trip.firefly,journal.line):null,kitSpent:!!trip.kitSpent,vault:a===P&&!!trip.waxVault,swoop:a===P?readSwoop(trip.swoop,journal.swoops):null,chord:a===P?readChord(trip.chord):null,barrel:a===P?readBarrel(trip.barrel):null,silk:a===P?silkRecord(lineRide):null,beat:trip.beat,beaten:trip.beaten,rise:trip.reflection,mirrorWait:trip.mirrorWait,skimming:trip.skimming,spent:trip.spent,left:trip.tailwind,bank:P.bank,flare:P.flare,returnSail:!passage&&skiff.catching,airHull:!passage&&loftedSkiff(),surge:passage?0:skiff.surge,crest:!passage&&skiff.crestFlight},
   hedge:PLANTS.flatMap((q,i)=>q.kind==='thicket'&&q.gone?[[i,Math.min(200,q.goneT)]]:[]),
   book:journal,focus:trip.focus,pin:trip.pin&&{x:trip.pin.x,z:trip.pin.z},said,parcel:+(!!postBoxFor('parcel').held&&!ROPES[0].cut),burnt:packBits(scorched)};
}
const spotWithin=(a,edge)=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&Math.hypot(a[0],a[2])<edge&&a[1]>-13&&a[1]<210;
const validSpot=a=>spotWithin(a,239);
const validOutpost=a=>spotWithin(a,TIDE_LIMIT);
const allowedSpot=done=>done>0?validOutpost:validSpot;
const validList=a=>Array.isArray(a)&&a.every(x=>typeof x==='string');
function validRecord(s){
 if(!s||![1,2].includes(s.v)||!s.P||!s.S||!Number.isFinite(s.clock)||s.clock<0)return false;
 const p=s.P,stats=s.S;
 const fine=allowedSpot(stats.done);
 if(!fine([p.x,p.y,p.z])&&!(Array.isArray(p.safe)&&p.safe.some(fine)))return false;
 if(![p.yaw,p.stam,p.matches,p.wet,stats.t,stats.done,stats.trackT].every(Number.isFinite))return false;
 if(!Array.isArray(stats.track)||!validList(stats.found)||!validList(stats.regions)||!stats.up)return false;
 if(!['foot','hot','wind','climb','lantern'].every(k=>Number.isFinite(stats.up[k]))||Object.keys(stats.up).length!==(Number.isFinite(stats.up.silk)?6:5))return false;
 if(stats.track.length>75000||stats.track.some(t=>!Array.isArray(t)||t.length<4||!t.slice(0,3).every(Number.isFinite)||!['r','c','g','s','h','l','a','k'].includes(t[3])))return false;
 if(s.v===2&&(!s.book||!Array.isArray(s.book.stamps)||!validList(stats.delivered)))return false;
 const card=s.book?.summit;
 if(stats.done){
   if(s.v===1||!card||!card.day||typeof card.day.label!=='string'||!Number.isFinite(card.time)||typeof card.summary!=='string'||!validList(card.found))return false;
   if(!Array.isArray(card.positions)||card.positions.some(p=>!p||![p.x,p.z].every(Number.isFinite)))return false;
 }
 return validStoryData(s);
}
// An older map may put the courier inside a building. Surface distance
// alone cannot distinguish an enclosed room from a clearing in a meadow.
function enclosedByHome(x,y,z){
 for(const h of HOMES){
   const dx=x-h.x,dz=z-h.z;
   if(Math.abs(dx)>6||Math.abs(dz)>6||y>h.y+h.peak+.2||y<h.y+h.floor-2)continue;
   const c=Math.cos(h.yaw),s=Math.sin(h.yaw);
   const side=Math.abs(dx*c-dz*s),front=Math.abs(dz*c+dx*s);
   if(side>h.w+.37||front>h.d+.37)continue;
   const roof=h.y+h.peak+.15-(h.peak-h.h+.49)*side/(h.w+.47);
   if(y<roof-.12)return h;
 }
}
function nearbyDoor(h){
 for(const door of h.doors){
    const x=door.x+door.side*Math.sin(h.yaw)*1.02;
    const z=door.z+door.side*Math.cos(h.yaw)*1.02;
    const y=groundAt(x,z);
    if(Math.abs(y-door.y)<1.1&&slopeAt(x,z)>.8&&!enclosedByHome(x,y,z)&&
       !nearSurface(x,y+.52,z,.42)&&!nearSurface(x,y+1.2,z,.41))return [x,y,z];
 }
}
function recoverSpot(saved){
 const fine=allowedSpot(STAT.done);
 const spots=Array.isArray(saved.safe)?saved.safe.filter(fine).slice(-3):[];
 if(saved.free&&saved.state==='ground'&&fine([saved.x,saved.y,saved.z]))spots.push([saved.x,saved.y,saved.z]);
 // Resume on land. An active fire, loose parcel or disappearing balloon is never required as a floor.
 for(const spot of [...spots].reverse()){
   const [x,y,z]=spot,g=groundAt(x,z);
   if(waterAt(x,z)>y+.4||g>y+.45)continue;
   const room=enclosedByHome(x,y,z);
   if(room){
     const door=nearbyDoor(room);
     if(door)return door;
     continue;
   }
   const support=y-g<.5||rayHit(x,y+.3,z,0,-1,0,.9)<.86;
   if(support&&!nearSurface(x,y+1.1,z,.31))return [x,Math.max(g,y),z];
 }
 return [0,groundAt(0,187),187];
}
function loadRecord(s){
 s=recordCopy(s);if(!s)return false;
 resetRun();freshJournal();
 const {found}=s.S;
 Object.assign(STAT,s.S);
 if(s.v===2&&s.book){
  if(s.book.wick)journal.wick=s.book.wick;
  journal.ferry=readFerry(s.book.ferry);
  journal.carbon=readCarbonLedger(s.book.carbon);
  if(journal.ferry.away||s.book.deep?.active)journal.carbon.active=false;
  journal.line=s.book.line;
  journal.yesterday=s.book.yesterday;
  journal.wild=s.book.wild;
  if(s.book.noon)journal.noon=s.book.noon;
  if(s.book.road)journal.road=s.book.road;
  journal.pages=s.book.pages;
  journal.swoops=s.book.swoops;
  journal.firstClass=readClassBook(s.book.firstClass);
  journal.turn=s.book.turn;
  journal.deep=s.book.deep;
  journal.ray=s.book.ray;
  journal.rain=s.book.rain;
  journal.silk=s.book.silk;
  journal.seen=!!s.book.seen&&festivalReady();
  journal.rides=Number.isSafeInteger(s.book.rides)?clamp(s.book.rides,0,999999):0;
  journal.stamps=TRIALS.map((_,i)=>i).filter(i=>s.book.stamps?.includes(i));
  journal.summit=s.book.summit;restoreDuels(s.book);journal.sea=copySeaLog(s.book.sea,STAT.done);
 }
 restoreBirdShape(s.heron);
 restoreAtlas(s);
 restorePaths();
 if(STAT.done)Object.assign(LAMPWICK,{heat:1,hot:1,burning:1});
 clock=s.clock;
 if(s.burnt)unpackBits(s.burnt,scorched);
 trip.spent=clamp(Math.trunc(Number(s.flight?.spent)||0),0,maxGusts());
 if(Array.isArray(s.hedge))for(const v of s.hedge.slice(0,32)){
   if(!Array.isArray(v)||!Number.isInteger(v[0])||!Number.isFinite(v[1]))continue;
   const h=PLANTS[v[0]];if(h?.kind!=='thicket')continue;
   Object.assign(h,{gone:1,goneT:clamp(v[1],0,200),fuel:0});h.onAsh();
 }
 if(!s.parcel||STAT.found.includes('parcel')){
   const t=THINGS.find(t=>t.letter==='parcel');if(t){t.gone=1;t.letter=null;}
   ROPES[0].cut=1;
   Object.assign(postBoxFor('parcel'),{held:0,x:DOGEAR.x,y:groundAt(DOGEAR.x,DOGEAR.z)+.75,z:DOGEAR.z});
 }
 const [x,y,z]=recoverSpot(s.P);
 if(!STAT.done&&(!validSpot([s.P.x,s.P.y,s.P.z])||Math.hypot(x-s.P.x,z-s.P.z,y-s.P.y)>.6)){STAT.breakLine=true;STAT.trackT=0;}
 const max=(8+found.length)*PLEAT;
 Object.assign(P,{x,y:y+.07,z,state:'air',yaw:s.P.yaw||0,stam:clamp(s.P.stam,1,max),max,
  matches:clamp(s.P.matches??3,0,5),wet:clamp(s.P.wet||0,0,1),safe:(Array.isArray(s.P.safe)?s.P.safe:[]).filter(allowedSpot(STAT.done)).slice(-3).filter(p=>!enclosedByHome(...p))});
 for(const [i,v] of currents.entries())if(!v.unlock&&Number.isFinite(s.currents?.[i]))v.heat=clamp(s.currents[i],0,36);
 // A glider well clear of obstacles is itself a safe place to resume.
 const a=s.P;
 // A save on Flyleaf Beach may be opened before the first simulation tick.
 // The sand supports a standing match strike from the instant of arrival.
 if(a.state==='ground'&&a.free&&horiz(P,GRATE)<7&&Math.abs(y-groundAt(x,z))<.23){
   P.y=groundAt(x,z);P.state='ground';bodyPush();P.airT=.16;
 }
 readWeather(clock);
 const aboard=tideOpen()&&a.free&&validOutpost([a.x,a.y,a.z])&&s.flight?.returnSail;
 if(tideOpen()&&a.free&&(a.state==='sail'||aboard&&a.state==='air')&&validOutpost([a.x,a.y,a.z])&&
    saltWater(a.x,a.z)&&!nearSurface(a.x,.98,a.z,.76)){
   Object.assign(P,{x:a.x,y:a.y,z:a.z,vx:a.vx,vy:a.vy,vz:a.vz});
   if(a.state==='sail'||a.y<.65)setSail(true);
   else {
     P.airT=.2;P.jumped=1;skiff.catching=true;
     if(s.flight?.airHull===true){skiff.airHull=true;skiff.show=1;P.speed=Math.hypot(P.vx,P.vz);}
   }
 }
 if(a.free&&allowedSpot(STAT.done)([a.x,a.y,a.z])&&a.state==='glide'&&!enclosedByHome(a.x,a.y,a.z)&&a.stam>=2&&[a.vx,a.vy,a.vz,a.dive].every(Number.isFinite)
    &&a.y-Math.max(groundAt(a.x,a.z),waterAt(a.x,a.z))>1&&!nearSurface(a.x,a.y+1,a.z,.75)){
   Object.assign(P,{x:a.x,y:a.y,z:a.z,state:'glide',vx:a.vx,vy:a.vy,vz:a.vz,dive:a.dive,airT:1});
   skiff.catching=!!aboard;
   if(knowsBeat()){
      trip.beaten=s.flight?.beaten===true;
      trip.beat=trip.beaten?clamp(Number(s.flight?.beat)||0,0,beatSpan):0;
   }
   if(knowsSkip()){
      trip.reflection=clamp(Number(s.flight?.rise)||0,0,mirrorLift);
      trip.mirrorWait=clamp(Number(s.flight?.mirrorWait)||0,trip.reflection,mirrorRest);
      trip.skimming=s.flight?.skimming===true;
   }
   trip.thermal=clamp(Number(s.thermal)||0,0,3.6);
   P.bank=clamp(Number(s.flight?.bank)||0,0,bankSeconds);
   P.flare=clamp(Number(s.flight?.flare)||0,0,1);
   trip.classRun=readFirstClass(s.flight?.classRun,P,journal.firstClass);
   if(canSwoop())trip.swoop=readSwoop(s.flight?.swoop,journal.swoops);
   if(trip.spent)trip.tailwind=clamp(Number(s.flight?.left)||0,0,windSpan);
   STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
 }
 // Keep the actual impulse when the player closes the page mid-leap.
 // Only a clear arc near the stored bell may replace a safe foothold.
 const note=s.flight?.chord;
 if(note?.hit&&knowsBell()&&a.free&&!aboard&&a.state==='air'&&!s.flight.silk&&
    note.tick-note.hit<260&&Math.abs(a.vy)<=20&&Math.hypot(a.vx,a.vz)<14&&
    distanceTo(a,note)<30&&a.y>=note.y-.35&&a.y<=note.y+10.8&&
    allowedSpot(STAT.done)([a.x,a.y,a.z])&&!enclosedByHome(a.x,a.y,a.z)&&
    a.y>Math.max(groundAt(a.x,a.z),waterAt(a.x,a.z))+.14&&
    !nearSurface(a.x,a.y+.42,a.z,.46)&&!nearSurface(a.x,a.y+1.2,a.z,.42)){
    Object.assign(P,{x:a.x,y:a.y,z:a.z,vx:a.vx,vy:a.vy,vz:a.vz,state:'air',airT:(note.tick-note.hit)*STEP,jumped:1});
    STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
 }
 resumeSilk(s);
 if(s.flight?.kitSpent&&wildFreed()>=3)trip.kitSpent=1;
 if(P.state!=='ground'&&s.flight?.vault&&wildFreed()>=2)trip.waxVault=1;
 if(tideOpen()&&ringing('bell')){
    if(isSailing())skiff.surge=clamp(Number(s.flight?.surge)||0,0,2.29);
    if(skiff.catching)skiff.crestFlight=s.flight?.crest===true;
 }
 for(const t of PLANTS)if(t.kind==='thicket'&&Math.hypot(t.x-P.x,t.z-P.z)<8){
   t.gone=1;t.goneT=0;t.grow=0;t.fuel=0;groupOn[t.group]=0;
 }
 if(s.walkers)openVillages(s.walkers);
 restoreVisit(s.heron,x,y,z);
 if(knowsBell()&&s.flight?.chord){
   const b=trip.chord=readChord(s.flight.chord);
   if(!b.spent&&b.tick<=bellReturn+bellLate&&distanceTo(P,b)<16){
      b.field=soundLand(b);
      if(a.state==='ground'&&a.free&&Math.hypot(x-a.x,z-a.z)<.01&&Math.abs(y-a.y)<.25){
         P.y=y;P.state='ground';P.airT=.16;bodyPush();
      }
      b.cue=bellPhase(b)<0;
   }else b.spent=true;
 }
 if(knowsRoll()&&s.flight?.barrel){
   trip.barrel=readBarrel(s.flight.barrel);
   if(!canBarrel())trip.barrel.tick=Math.max(turnTicks,trip.barrel.tick);
 }
 restoreLine(s);restoreFirefly(s);restoreNoon(s);restoreSun(s);restoreSolar(s);restoreHigh(s);
 if(s.flight?.star)starRestore(s);
 if(s.flight?.sling)slingRestore(s);
 if(s.flight?.north)northRestore(s);
 if(s.flight?.stair)stairRestore(s);
 if(s.flight?.wish)wishRestore(s);
 if(s.flight?.redStar)redRestore(s);
 castLee(true);
 return true;
}
