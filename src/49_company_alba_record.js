/* The island owns its letters. The Press remembers the watch. Never
   merge a letter from one adventure with a carbon from another. */
function crewAlbaMail(state,journal){
 const found=Array.isArray(state?.found)&&state.found.includes('tarn');
 const given=found&&Array.isArray(state?.delivered)&&state.delivered.includes('tarn');
 const ledger=journal?.carbon;
 const side=!!(ledger?.visited&&Number.isInteger(ledger.won)&&ledger.won>=0&&ledger.won<16384&&crewBit(ledger.won,4));
 return {found,given,side,home:given&&side};
}
function crewAlbaBook(raw){
 const rows=crewArray(raw?.rows,3,x=>{
    const n=crewNat(x?.wins);
    return {wins:n,best:n?crewNat(x?.best):0,flags:n?crewNat(x?.flags,15):0,returned:n?crewNat(x?.returned):0};
 });
 const clear=rows.some(x=>x.wins);
 return {rows,clear,home:clear&&raw?.home===true,guest:clear&&raw?.guest===true};
}
function crewAlbaJoin(a,b){
 for(const [i,row] of a.rows.entries()){
    const other=b.rows[i];
    if(other.best&&(!row.best||other.best<row.best))row.best=other.best;
    row.flags|=other.flags;
    row.wins=Math.max(row.wins,other.wins);
    row.returned=Math.max(row.returned,other.returned);
 }
 a.clear=a.clear||b.clear;
 a.home=a.home||b.home;
}
const CREW_ALBA_BADGES=[
 ['Sure footing','Finish without a flock rescue.'],
 ['Ground wire','Call the lightning onto Iro.'],
 ['The seam','Strike at close range when her guard breaks.'],
 ['Every hand','Fight with all eight couriers.']
];
function crewAlbaFlags(w){
 return +!w.rescues+(w.returns?2:0)+(w.finishes?4:0)+(w.hands===255?8:0);
}
function crewAlbaCredit(book,q){
 const w=q?.alba;
 if(!w||w.practice||w.mode!=='won'||w.keeper.hp!==0||w.credited)return false;
 const result=book.crane,row=result.rows[q.level],ticks=Math.max(1,w.duration);
 w.record=!row.best||ticks<row.best;
 w.first=!result.clear;w.signed=w.home&&!result.home;
 if(w.record)row.best=ticks;
 row.wins++;row.flags|=crewAlbaFlags(w);row.returned=Math.max(row.returned,w.returns);
 result.home||=w.home;
 result.clear=true;w.credited=true;
 return true;
}
