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
 const book={edition:1,pages,practice:crewArray(raw?.practice,CREW_LABS.length,n=>crewNat(n,7)),front:crewNat(raw?.front,3),arms:[0,0,0,0],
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
    const k=crewNat(value,2);return crewArmOwned(book,i,k)?k:0;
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
function crewArmPage(i,arm){
 return CREW_PAGE.findIndex(x=>x.prize[0]===i&&x.prize[1]===arm);
}
function crewArmOwned(book,i,arm){
 if(!arm)return true;
 const n=crewArmPage(i,arm);
 return n!==-1&&!!(crewSeals(book,n)&1);
}
function crewArmCount(book){
 let n=0;
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)if(crewArmOwned(book,i,j))n++;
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
 if(info.type==='endless'){
    const wave=q.wave;
    record.fast=book.endless[level]<wave;
    record.best=book.endless[level]=Math.max(book.endless[level],wave);
    return record;
 }
 if(!won)return record;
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
