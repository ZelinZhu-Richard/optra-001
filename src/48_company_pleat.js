/* The island and city keep the last safe point on their own shore.
   The harbour keeps its shape between visits. No position in the
   open ocean can overwrite a saved journey or shorten a race. */
function crewPleatBook(raw){
 const mask=x=>crewNat(x)>15?0:crewNat(x);
 const lit=mask(raw?.lit),pearls=mask(raw?.pearls);
 const gliders=mask(raw?.gliders)&lit;
 const wing=Number.isInteger(raw?.wing)&&raw.wing>=1&&raw.wing<=4&&(gliders&1<<(raw.wing-1))?raw.wing:0;
 const best=crewArray(raw?.best,4,(v,i)=>(lit>>i&1)?crewNat(v):0);
 const rounds=crewArray(raw?.rounds,3,v=>lit===15?crewEntry(v):crewEntry({}));
 const clear=rounds.some(v=>v.flags&1&&v.clears&&v.best);
 const mark=Number.isInteger(raw?.pin)&&raw.pin>=0&&raw.pin<=8?raw.pin:-1;
 const pin=mark>=5&&pearls&1<<(mark-5)?-1:mark;
 return {visited:raw?.visited===true||!!(lit||pearls),lit,pearls,best,rounds,pin,gliders,wing,
    shape:mask(raw?.shape),gold:mask(raw?.gold)&lit,clear,
    reply:clear&&pearls===15&&raw?.reply===true};
}
function crewPleatJoin(a,b,combine){
 if(b.visited&&!a.visited){a.shape=b.shape;a.pin=b.pin;a.wing=b.wing;}
 a.visited||=b.visited;
 a.lit|=b.lit;a.gold|=b.gold;a.gliders|=b.gliders;a.pearls|=b.pearls;
 a.clear||=b.clear;a.reply||=b.reply;
 if(a.pin>=5&&a.pearls&1<<(a.pin-5))a.pin=-1;
 for(let i=0;i<4;i++){
    const n=b.best[i];
    if(n&&(!a.best[i]||n<a.best[i]))a.best[i]=n;
 }
 combine(a.rounds,b.rounds);
}
