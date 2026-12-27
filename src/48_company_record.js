/* One book for the far shore, separate from the island's three saves.
   Validate the input shape and rederive equipment rights from the seals.
   Nothing picked up in a practice session changes a story loadout. */
const CREW_BOOK_KEY='deckle-drowned-press-1';
const crewNat=(x,max=1e9)=>Number.isSafeInteger(x)&&x>0?Math.min(x,max):0;
const crewArray=(source,n,convert)=>Array.from({length:n},(_,k)=>convert(source?.[k],k));
function crewEntry(x){
 return {flags:crewNat(x?.flags,7),best:crewNat(x?.best),clears:crewNat(x?.clears),
    chain:crewNat(x?.chain),damage:crewNat(x?.damage)};
}
function crewReadRecord(raw={}){
 const bestRows=x=>crewArray(x,3,crewEntry);
 const pages=crewArray(raw?.pages,CREW_PAGE.length,bestRows);
 const book={edition:1,vigil:crewVigilBook(raw?.vigil),crane:crewAlbaBook(raw?.crane),pleat:crewPleatBook(raw?.pleat),air:crewAirBook(raw?.air),thread:crewThreadBook(raw?.thread),hart:crewHartBook(raw?.hart),port:crewPortRead(raw?.port),pages,practice:crewArray(raw?.practice,CREW_LABS.length,n=>crewNat(n,7)),front:crewNat(raw?.front,3),arms:[0,0,0,0],
    folds:crewBeastMask(raw?.folds),foldPin:Number.isInteger(raw?.foldPin)&&raw.foldPin>=0&&raw.foldPin<8?raw.foldPin:-1,
    foldBest:crewArray(raw?.foldBest,8,(v,i)=>crewBit(crewBeastMask(raw?.folds),i)?crewNat(v):0),hand:crewNat(raw?.hand,15),otherArms:[0,0,0,0],
    level:raw?.level===0?0:raw?.level===2?2:1,
    endless:crewArray(raw?.endless,3,x=>crewNat(x)),daily:[],seen:crewNat(raw?.seen,255),
    cues:raw?.cues!==false,cinema:raw?.cinema!==false,numbers:raw?.numbers!==false,
    totals:{kills:crewNat(raw?.totals?.kills),combos:crewNat(raw?.totals?.combos),
      parries:crewNat(raw?.totals?.parries),perfect:crewNat(raw?.totals?.perfect),
      links:crewNat(raw?.totals?.links),chorus:crewNat(raw?.totals?.chorus),
      react:crewArray(raw?.totals?.react,6,x=>crewNat(x)),bursts:crewArray(raw?.totals?.bursts,4,x=>crewNat(x))}};
 if(Array.isArray(raw?.daily))for(const x of raw.daily.slice(-28)){
    if(!x||typeof x.key!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.key))continue;
    if(!book.daily.some(r=>r.key===x.key))book.daily.push({key:x.key,rows:bestRows(x.rows)});
 }
 book.arms=crewArray(raw?.arms,4,(value,i)=>{
    const k=value===4?4:crewNat(value,3);return crewArmOwned(book,i,k)?k:0;
 });
 book.otherArms=crewArray(raw?.otherArms,4,(value,i)=>{
    const k=value===4?4:crewNat(value,3);return crewArmOwned(book,i+4,k)?k:0;
 });
 return book;
}
function crewSeals(book,i){
 return book.pages[i].reduce((n,v)=>n|v.flags,0);
}
function crewReachPage(book){
 let i=0;
 while(i<CREW_PAGE.length&&crewSeals(book,i)&1)i++;
 return i;
}
// A first court weapon comes with its partner's third pattern. The
// district's final delivery returns both heirlooms together.
function crewArmGifts(i,arm){
 const gifts=[[i,arm]];
 if(arm===1||arm===3)gifts.push([i+4,arm===1?2:3]);
 return gifts;
}
function crewArmPage(i,arm){
 if(i>=4)return arm===2?crewArmPage(i-4,1):-1;
 return CREW_PAGE.findIndex(x=>x.prize[0]===i&&x.prize[1]===arm);
}
function crewArmOwned(book,i,arm){
 if(!Number.isInteger(i)||i<0||i>7||!Number.isInteger(arm)||arm<0||arm>4)return false;
 if(arm===4)return crewBit(crewBeastMask(book?.folds),i);
 if(!arm||i>=4&&arm===1)return true;
 if(arm===3)return crewBit(book.port?.sent||0,i%4);
 const n=crewArmPage(i,arm);
 return n!==-1&&!!(crewSeals(book,n)&1);
}
function crewArmCount(book,includePartners=false){
 let n=0;
 for(let i=0;i<(includePartners?8:4);i++)for(let j=0;j<CREW_ROSTER[i].arms.length;j++)if(crewArmOwned(book,i,j))n++;
 return n;
}
function crewFlagCount(book){
 let n=0;
 for(let i=0;i<book.pages.length;i++)n+=crewCount(crewSeals(book,i));
 return n;
}
function crewScoreBook(book,q){
 const info=q.playlist,level=q.level;
 if(!q.outcome||!info||info.type==='lab'||q.recorded)return null;
 const won=q.outcome==='won',stats=q.stats,record=q.recorded={won,fast:false,added:0,prize:null,best:0};
 const t=book.totals;
 for(const key of ['kills','parries','perfect','links','chorus'])t[key]+=stats[key];
 t.combos=Math.max(t.combos,stats.combo);
 for(const [i,n] of stats.react.entries())t.react[i]+=n;
 for(const [i,n] of stats.bursts.entries())t.bursts[i]+=n;
 if(info.type==='thread')return crewThreadRecord(book,q,record);
 if(info.type==='endless'){
    const wave=q.wave;
    record.fast=book.endless[level]<wave;
    record.best=book.endless[level]=Math.max(book.endless[level],wave);
    return record;
 }
 if(!won)return record;
 if(info.type==='hart')return crewHartScore(book,q,record);
 let row;
 if(info.type==='page'){
    const earned=crewPoints(q,info.goals);
    const before=crewSeals(book,info.id);
    row=book.pages[info.id][level];
    row.flags|=earned;
    record.earned=earned;record.added=earned&~before;
    if(!(before&1))record.prize=info.prize;
    book.seen|=1<<info.id;
 }else{
    const key=info.day;
    let today=book.daily.find(r=>r.key===key);
    if(!today){
       today={key,rows:crewArray(null,3,crewEntry)};
       book.daily.push(today);
       if(book.daily.length>28)book.daily.shift();
    }
    row=today.rows[level];row.flags=1;
 }
 row.clears++;row.damage=Math.max(stats.damage,row.damage);row.chain=Math.max(stats.combo,row.chain);
 record.fast=!row.best||row.best>q.real;
 if(record.fast)row.best=q.real;
 record.best=row.best;
 return record;
}

/* A save file is a copy, not a transaction log. Combine flags and retain
   high scores without counting the same imported victory twice. Arrival,
   gear and stamina follow the imported traveller. Keep this device's
   visual preferences if someone has already played on it. */
function crewJoinBooks(local,traveller){
 if(traveller?.edition!==1)return crewReadRecord(local);
 const a=crewReadRecord(traveller);
 if(local?.edition!==1)return a;
 const b=crewReadRecord(local);
 for(const k of ['cues','cinema','numbers'])a[k]=b[k];
 const combine=(x,y)=>{
    for(let i=0;i<x.length;i++){
       const u=x[i],v=y[i];
       u.flags|=v.flags;
       if(v.best&&(!u.best||u.best>v.best))u.best=v.best;
       for(const k of ['clears','chain','damage'])u[k]=Math.max(u[k],v[k]);
    }
 };
 a.seen|=b.seen;a.folds|=b.folds;
 a.foldBest=a.foldBest.map((n,i)=>b.foldBest[i]?n?Math.min(n,b.foldBest[i]):b.foldBest[i]:n);
 crewAirJoin(a.air,b.air);
 crewAlbaJoin(a.crane,b.crane);
 combine(a.vigil,b.vigil);
 crewPleatJoin(a.pleat,b.pleat,combine);
 for(let i=0;i<2;i++){
    combine(a.hart.rows[i],b.hart.rows[i]);
    combine(a.thread.rows[i],b.thread.rows[i]);
    a.thread.rescued[i]=Math.max(a.thread.rescued[i],b.thread.rescued[i]);
 }
 for(let i=0;i<a.pages.length;i++)combine(a.pages[i],b.pages[i]);
 a.practice=a.practice.map((v,i)=>v|b.practice[i]);
 a.endless=a.endless.map((v,i)=>Math.max(v,b.endless[i]));
 const days=new Map(a.daily.map(d=>[d.key,d]));
 for(const day of b.daily){
    if(days.has(day.key))combine(days.get(day.key).rows,day.rows);
    else days.set(day.key,day);
 }
 a.daily=[...days.values()].sort((u,v)=>u.key<v.key?-1:u.key===v.key?0:1).slice(-28);
 for(const k of Object.keys(a.totals)){
    const u=a.totals[k],v=b.totals[k];
    a.totals[k]=Array.isArray(u)?u.map((n,i)=>Math.max(n,v[i])):Math.max(u,v);
 }
 if(!a.port.visited&&b.port.visited)a.port=b.port;
 const p=a.port,r=b.port;
 p.archive=crewArchiveJoin(p.archive,r.archive);
 for(const k of ['faced','asked','sent','held','bells','been','cleared','album'])p[k]|=r[k];
 for(const k of ['inked','fifth','read','visited'])p[k]=p[k]||r[k];
 for(const k of ['falls','time'])p[k]=Math.max(p[k],r[k]);
 if(p.path>=0&&p.path<4&&crewBit(p.sent,p.path)||p.path===4&&p.inked||p.path===5&&p.fifth||p.path===6&&p.read||p.path>=9&&crewBit(p.album,p.path-9)){
    p.held&=~p.sent;
    p.path=crewNextJob(p);
 }
 if(p.dusk>p.clock)p.dusk=0;
 return crewReadRecord(a);
}

/* An older tab may be closed after a second courier found another
   address. A passive flush keeps the newer location and loadout.
   Never change a fight's live combatants underneath a player. */
function crewKeepRecord(d,storage,passive=false){
 const saved=storage.get(CREW_BOOK_KEY);
 const other=saved?.edition===1&&JSON.stringify(saved)!==d.bookPrint;
 if(other)d.shared=true;
 let record=d.book;
 if(d.shared&&saved?.edition===1){
    const preferOther=passive&&(other||d.shelved);
    d.shelved=!!preferOther;
    const owner=preferOther?saved:d.book;
    record=preferOther?crewJoinBooks(d.book,saved):crewJoinBooks(saved,d.book);
    if(!d.q?.port&&!preferOther&&saved.port?.visited)record.port=crewJoinBooks(d.book,saved).port;
    for(const k of ['cues','cinema','numbers'])record[k]=owner[k]!==false;
 }
 const ok=storage.set(CREW_BOOK_KEY,record);
 d.bookPrint=JSON.stringify(record);
 return ok;
}
