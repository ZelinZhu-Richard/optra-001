/* A silver swift flies the courier's fastest uninterrupted practice
   run. Its ink belongs to this visit only. It never touches physics,
   the weather clock, saves, postcards or the recorded best time. */
const swiftPrints=new WeakMap();
function swiftBook(){
 return solarPractice()?swiftPrints.get(journal):null;
}
function swiftRace(start){
 const book=swiftBook();
 if(!book)return;
 book.rival=start?book.best:null;
 book.run=null;
}
function swiftRelease(r,b){
 if(b.target!==0||!solarPractice())return;
 if(!swiftBook())swiftPrints.set(journal,{shots:new WeakMap(),run:null,best:null,rival:null});
 const book=swiftBook();
 const print={line:[P.x,P.y,P.z],step:6,end:0,splits:[]};
 book.shots.set(b,print);
 // Keep earlier arrows eligible until the first crossing decides
 // which release the game's clock actually used.
 if(!r.order||r.order===7)book.run=print;
}
function swiftInk(print,tick){
 print.end=tick;
 if(tick%print.step)return;
 const a=print.line;
 a.push(P.x,P.y,P.z);
 // A rest on a flower can last hours. Thin old and future samples
 // together so the path stays regular and bounded even then.
 if(a.length>2048*3){
    for(let i=1;i<=1024;i++){
       a[i*3]=a[i*6];a[i*3+1]=a[i*6+1];a[i*3+2]=a[i*6+2];
    }
    a.length=1025*3;
    print.step*=2;
 }
}
function swiftPass(r,b){
 const book=swiftBook();
 if(!book)return;
 if(!b.target)book.run=book.shots.get(b);
 const line=book.run;
 if(!line||line.splits.length!==b.target||r.order!==b.target+1){
    book.run=null;return;
 }
 line.splits.push(r.ticks);
 if(r.order===7){
    swiftInk(line,r.ticks);
    if(r.ticks%line.step)line.line.push(P.x,P.y,P.z);
    if(r.record)book.best=line;
    else if(!r.finish)book.run=null;
 }
}
function swiftStep(r){
 const book=swiftBook();
 if(!book)return;
 for(const b of r.arrows){
    if(b.target!==0||b.taken||b.blocked)continue;
    const sheet=book.shots.get(b);
    if(sheet)swiftInk(sheet,Math.round(b.age/STEP));
 }
 const run=book.run;
 if(!run)return;
 if(!run.splits.length){
    if(!r.arrows.some(b=>!b.blocked&&book.shots.get(b)===run))book.run=null;
 }else if(r.order!==run.splits.length)book.run=null;
 else if(r.order<7)swiftInk(run,r.ticks);
}
// The final partial interval ends on the exact seventh crossing.
function swiftPoint(sheet,tick){
 const {line,end,step}=sheet,t=clamp(tick,0,end);
 const i=Math.floor(t/step),j=i*3;
 if(t===i*step)return {x:line[j],y:line[j+1],z:line[j+2]};
 const q=(t-i*step)/Math.min(step,end-i*step);
 return {x:lerp(line[j],line[j+3],q),y:lerp(line[j+1],line[j+4],q),z:lerp(line[j+2],line[j+5],q)};
}
function swiftDelta(book=swiftBook()){
 if(!book?.rival||!book.run?.splits.length)return null;
 const i=book.run.splits.length-1;
 return book.run.splits[i]-book.rival.splits[i];
}
