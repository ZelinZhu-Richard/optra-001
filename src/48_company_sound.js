/* Two coastlines share one air log. Only a shore can own a sleeping
   courier. At sea we keep the notes, never a position over the waves. */
const CREW_SOUND_PLAN=8;
const CREW_SOUND_FULL=511;
const CREW_SOUND_SHORES=['Mount Quire','Bellwater'];
const CREW_SOUND_VOICES=[
 {name:'Cricket',place:'The Reeds',color:0xf36f3f,light:0xffd876},
 {name:'Lune',place:'Moonpool',color:0x506fff,light:0x89f7ff},
 {name:'Trellis',place:'The Gold Orchard',color:0x129e91,light:0xbaff89}
];
function crewSoundBook(raw){
 const leg=v=>{
    const time=crewNat(v?.best);
    const trips=time>=2400?crewNat(v?.trips):0;
    return {trips,best:trips?time:0,most:trips&&v.most<=9?crewNat(v.most):0};
 };
 const bits=v=>crewNat(v)<=CREW_SOUND_FULL?crewNat(v):0;
 const notes=bits(raw?.notes);
 return {legs:crewArray(raw?.legs,2,leg),notes,gold:bits(raw?.gold)&notes};
}
function crewSoundJoin(a,b){
 a.notes|=b.notes;a.gold|=b.gold;
 for(const [i,x] of a.legs.entries()){
    const y=b.legs[i];
    x.trips=Math.max(x.trips,y.trips);x.most=Math.max(x.most,y.most);
    if(y.best&&(!x.best||x.best>y.best))x.best=y.best;
 }
}
function crewSoundChorus(bits){
 let mask=0;
 for(let i=0;i<3;i++)if(crewCount((bits>>(i*3))&7)>=2)mask|=1<<i;
 return mask;
}
function crewSoundDock(q,city){
 const p=q.pod;
 if(!p||p.docked)return;
 p.docked=true;
 const log=q.book.air.sound;
 if(p.departed===city||!q.t||p.express)return;
 const leg=log.legs[+city],score=crewCount(p.notes);
 leg.trips=Math.min(1e9,leg.trips+1);
 if(!leg.best||q.t<leg.best)leg.best=q.t;
 leg.most=Math.max(score,leg.most);
}
