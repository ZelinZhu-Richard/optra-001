/* The film is a visitor. A borrowed renderer can see its own actor and
   scene, but cannot take over the input loop between animation frames. */
let minuteDesk=null;
function minuteScope(as,fn,quiet=true){
 const prev=mode,seek=cardDesk.seeking,card=cardDesk.reel,pocket=yesterdayDesk;
 try{
    mode=as;cardDesk.seeking=quiet;
    return fn();
 }finally{
    mode=prev;cardDesk.seeking=seek;cardDesk.reel=card;yesterdayDesk=pocket;
 }
}
function minuteStudio(hands){
 return {...minuteAudience(hands),fold:minuteFold(),view:-1,physical:0,sim:-1,
    forecast:WX,age:liveT,carry:0,pocket:null,cuts:null,dirty:true,playing:false,busy:false};
}
function minuteClearStage(){
 if(stormScene)stormScene.group.visible=false;
 if(yesterdaySet)yesterdaySet.root.visible=false;
 camera.clearViewOffset();camera.up.set(0,1,0);
 BITS.length=smokes.length=0;fallLeaves.clear();
 SHIFT.x=SHIFT.y=SHIFT.z=0;
}
function minuteSet(d,i){
 const m=d.reel.m;
 minuteClearStage();
 d.view=i;d.pocket=null;d.sim=-1;d.physical=0;
 if(i===8||m.act.card==null&&m.act.id!=='fox'){
    minuteScope('postcard',()=>{
       WX=makeWeather('2026-12-25');simClock=burntCells=0;
       resetRun();freshJournal();trip.kind='minute';
    });
 }
 if(i===8){
    LAMPWICK.burning=LAMPWICK.hot=1;
 }else if(m.act.id==='dial'){
    d.pocket=yesterdayNew(m.unit.run,true,'title',yesterdayBook(),true);
    Object.assign(d.pocket,{part:'walk',forecast:false,watch:false,open:4});
 }else if(m.act.id==='ray'){
    d.cuts??=unrollFilm(firstMatinee).edit.cuts;
 }
 // Clear all the meshes inherited from the previous world before
 // compositing a sky chase. The storm renders only its own puppets.
 if(i!==5&&i!==6)return;
 onSim(0);growth.fill(1);drawPlants(true);
 if(i===6)minuteScope('photo',()=>draw(0));
}
function minuteReseat(){
 BITS.length=smokes.length=0;fallLeaves.clear();
 skyPost.reset();letter.open=+(P.state==='glide');closeFolds();
 growth.fill(1);drawPlants(true);paintState(1);
 for(const q of LT){
    if(q.to){[q.x,q.y,q.z]=q.to;q.k=Math.min(q.to[3],2.3);}
    else q.k=0;
 }
 POSE.ph=POSE.cph=POSE.sq=0;
 for(const k of jointKeys)POSE.a[k]=0;
 poseTuck(.48,clock);moveScarf(.65);foldLetter(.43,clock);
}
function minuteExpose(d,reset=false){
 const {m,at}=d.reel,i=d.view,home=i===8;
 const t=home?at-MIN_OUT:m.at,delta=t-d.physical;
 reset=reset||delta<0||delta>72;
 const dt=reset?0:delta*STEP;
 d.physical=t;
 if(i===5){++frameNo;minuteTurnLens(m);return;}
 if(i===6){minuteScope('cinema',()=>minuteStormLens(d,m));return;}
 if(reset||t-d.sim>=12||d.sim===-1){
    onSim(reset?0:Math.min(.22,(t-d.sim)*STEP));d.sim=t;
 }
 const as=home?'minute':i===3?'yesterday':i===2?'photo':'postcard';
 minuteScope(as,()=>{
    if(home)minuteHomeLens(t*STEP);
    else if(i===3){yesterdayDesk=d.pocket;minuteDialLens(d,m);}
    else if(i===2)minuteFoxLens(m);
    else{cardDesk.reel=m.unit.data;minuteCardLens(m);}
    if(reset)minuteReseat();
    liveT=(home||i===3?t*STEP:clock)-dt;
    draw(dt);
 },false);
}
function minutePicture(d,target,transport=false){
 const r=d.reel,t=clamp(Math.floor(target),0,MIN_END),from=d.view;
 const i=t<MIN_OUT?minuteIndex(t):8;
 const reveal=!CALM&&i>0&&t-i*MIN_CUT<minuteLeafSpan;
 const forward=from>=0&&i===from+1;
 let diff=i!==from;
 if(reveal&&(diff||d.fold.key!==i)){
    // Recover a curled page, even if the viewer opened a still halfway
    // through the transition. The split is a frame of the actual take.
    if(!forward||from===8){
       if(from===8)r.m=null;
       minuteScope('postcard',()=>minuteScene(r,i-1));
    }
    minuteScope('postcard',()=>minuteProof(r));
    if(!forward)minuteSet(d,i-1);
    minuteExpose(d,!forward||!transport);
    d.fold.take(i);diff=true;
 }else if(forward&&transport)minuteScope('postcard',()=>minuteProof(r));
 else if(diff&&d.fold.key!==-1)d.fold.clear();
 if(i===8&&!diff)r.at=t;
 else{
    if(from===8&&!reveal)r.m=null;
    minuteScope('postcard',()=>minuteShow(r,t));
 }
 if(diff)minuteSet(d,i);
 minuteExpose(d,diff||!transport&&d.dirty);
 if(i>0)d.fold.paint(i,(t-i*MIN_CUT)/minuteLeafSpan);
 d.dirty=false;
}
function minuteStrikeSet(d){
 d.fold.clear();minuteClearStage();
 WX=d.forecast;liveT=d.age;simClock=burntCells=0;
 d.reel.m=d.pocket=null;
}
