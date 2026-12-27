/* A living postcard plays the actual island at 120 Hz. The tape contains
   controls. There is no recorded position, score, scenery, or save data.
   Each set has a fixed departure, camera direction and a fixed forecast. */
const postcardActs=[
 {id:'wing',place:'Pale Finch',name:'A brush of wings',goal:'Catch the gold swift on a wingtip.',
  length:1680,cue:884,pilot:t=>cardWord(t<53?-1:0,t<636?1:0,t===1020)},
 {id:'fire',place:'The Flue',name:'One match',goal:'Ride the rising heat up 70 metres.',
  length:2160,cue:558,
  pilot:t=>cardWord(0,0,t===720||t===746,t===119||t===142)},
 {id:'sea',place:'Glasswake Sound',name:'Three skips',goal:'Jump three crests and glide back to sea.',
  length:1680,cue:136,
  pilot:t=>cardWord(0,0,[320,396,746,822,1110,1186].includes(t))},
 {id:'silk',place:'Flyleaf Beach',name:'The Saffron run',goal:'Link three kites, then glide away.',
  length:1560,cue:836,
  pilot:t=>cardWord(0,t>=942?1:0,t===942,t===236||t===565||t===755)},
 {id:'swallow',place:'Blotter Fen',name:'As the swallow flies',goal:'Tap Dive, then Lift on green. Chain three swoops.',
  length:2040,cue:654,
  pilot:t=>cardWord(0,0,false,false,t>=204&&t<868||t>=1000&&t<1248||t>=1380&&t<1736)},
 {id:'hill',place:'Flyleaf Beach',name:'From the Hill',goal:'Glide through all five gold seals above the train.',
  length:2272,cue:826,pilot:hillPilot}
];
// Only the stick, match and two jumps. Nothing is aimed at a gate
// during playback. The same controls fit in a 93-byte input tape.
function hillPilot(t){
 const steer=t<896?0:t<1136?1:t<1176?0:t<1368?-1:t<1488?0:t<1832?-.2:t<1980?0:.4;
 return cardWord(steer,t>=360?1:0,t===160||t===196,t===72);
}
function cardWord(x=0,y=0,jump=false,use=false,run=false){
 const axis=v=>Math.round(clamp(v,-1,1)*15)&31;
 return axis(x)|(axis(y)<<5)|(jump?1024:0)|(use?2048:0)|(run?4096:0);
}
function cardAxis(a){return ((a&15)-(a&16))/15;}
function stagePostcard(id){
 WX=makeWeather(id==='hill'?'2026-12-27':'2026-12-25');
 simClock=burntCells=0;
 resetRun();freshJournal();trip.kind='postcard';
 if(id==='hill'){
    trip.firstPost=true;IN.cam=0;IN.pitch=-.1;
 }else if(id==='swallow'){
    // A six second pre-roll. One match, two jumps, the original beach.
    trip.swallow=true;
    for(let j=0;j<720;j++){
       if(j===240)IN.use=1;
       if(j===516||j===552)IN.jump=1;
       oneStep();
    }
 }else if(id==='fire'){
    clock=STAT.t=186;readWeather(clock);castLee(true);
    const x=-4.22,z=-115.64;
    Object.assign(P,{x,y:groundAt(x,z)+.002,z,yaw:-2.54});
    for(let i=0;i<12;i++)oneStep();
    IN.cam=-3.11;IN.pitch=.05;
 }else if(id==='silk'){
    trip.silk=true;
    const [x,z]=silkRuns[0].start;
    Object.assign(P,{x,z,y:groundAt(x,z),yaw:-.58});
    IN.cam=-.58;IN.pitch=.07;
    for(let i=0;i<9;i++)oneStep();
 }else if(id==='sea'){
    const yaw=-.35;
    STAT.done=1;IN.cam=yaw;
    Object.assign(P,{x:190,z:310,yaw,vx:-Math.sin(yaw)*12,vz:-Math.cos(yaw)*12});
    setSail(true);
 }else{
    for(let i=0;i<12;i++)oneStep();
    paperBird.borrowed=true;
    shiftHeron({tail:1,port:1,starboard:1,neck:1});
    standAtFinch('heart');Object.assign(unsent,{mask:7,solved:true});
    leavePerch();skipWingRise();
 }
}
function drivePostcard(id,t,word){
 IN.x=cardAxis(word);IN.y=cardAxis(word>>>5);
 IN.jump=(word>>10)&1;IN.use=0;IN.sprint=false;
 IN.cast=IN.gust=IN.slash=IN.drop=IN.grab=0;
 if(id==='hill'){
    IN.cam=caravan.rider?caravan.cam:caravan.grace>0?IN.cam:0;
    IN.pitch=-.1;IN.use=word>>11&1;IN.sprint=!!(word&4096);
 }else if(id==='swallow'){
    // The one-button flight supplies forward motion. Steering with
    // the stick still changes the terrain and timing under the wing.
    IN.jump=0;IN.cam=t>=160?.65:0;
    IN.y=t>=160?1:0;IN.sprint=!!(word&4096);
 }else if(id==='sea'){
    // Race trim. The sail stays full unless you brake. Once airborne
    // Tuck leans into the dive to meet the next crest.
    IN.cam=skiff.course;IN.pitch=.04;
    if(IN.y>=0)IN.y=1;
    IN.sprint=true;
 }else if(id==='silk'){
    IN.cam=-.58-.55*ss(396,680,t);IN.pitch=.07;
    IN.sprint=!!(word&4096);IN.cast=(word>>11)&1;
 }else if(id==='fire'){
    IN.cam=t<265?-3.11:-2.54;IN.pitch=.05;
    IN.sprint=!!(word&4096);IN.use=(word>>11)&1;
 }
 oneStep();
}
function scorePostcard(id,n,s){
 const before=s.stamps;
 if(id==='hill'){
    s.seals=journal.firstClass.best;
    if(journal.firstClass.changes&&!s.change){
       s.change=n;s.car=journal.firstClass.car;
    }
    s.rail=clamp((s.rail||0)+(caravan.rider?.car>=0?STEP:-STEP),0,1);
    if(caravan.rider){s.deck=caravan.cam;s.ride=(s.ride||0)+1;s.lastCar=n;}
    s.stamps=s.seals>=5||s.change?3:s.seals>=3?2:s.seals?1:0;
    s.high=Math.max(s.high,P.y-s.base);
    s.speed=Math.max(s.speed,Math.hypot(P.vx,P.vy,P.vz));
    if(!s.spark&&currents[0].heat>0)s.spark=n;
 }else if(id==='wing'){
    const b=paperBird.flight,k=b.leads[0];
    s.nearest=Math.min(s.nearest,k.dist);
    if(!s.stamps&&returnPost.mask&1){
       s.side=k.page?.side||0;
       s.stamps=returnPost.tips&1?3:k.page?.name.endsWith('2')?2:1;
       s.contact=k.dist;
    }
 }else if(id==='swallow'){
    const q=trip.swoop;
    s.stamps=Math.min(3,Math.max(before,q?.chain||0));
    if(q?.tick===1){
       s.gold=(s.gold||0)+Number(q.low);
       s.low=q.low;s.base=P.y;s.power=q.power;s.release=n;
    }
    if(s.stamps)s.high=Math.max(s.high,P.y-s.base);
    s.speed=Math.max(s.speed,Math.hypot(P.vx,P.vy,P.vz));
 }else if(id==='fire'){
    s.high=Math.max(s.high,P.y-s.base);
    s.lift=Math.max(s.lift,P.air.fire||0);
    s.stamps=s.high>=70?3:s.high>=36?2:s.high>=10?1:0;
    if(!s.spark&&burntCells)s.spark=n;
 }else if(id==='silk'){
    const q=lineRide,m=q.mask,count=(m&1)+(m>>1&1)+(m>>2&1);
    s.linked=Math.max(s.linked||0,count);
    // Keep the best continuous chain. The third stamp comes from
    // unfurling after the last chime. Gold is a timing bonus.
    if(m===7&&P.state==='glide'){
       s.stamps=3;
       if(q.perfect>0)s.gold=true;
    }else s.stamps=Math.max(s.stamps,Math.min(2,count));
    s.speed=Math.max(s.speed,Math.hypot(P.vx,P.vy,P.vz));
    s.high=Math.max(s.high,P.y-s.base);
 }else{
    if(skiff.catching){
       if(!s.off)s.off=n;
       if(P.state==='glide')s.open=true;
       s.air+=Math.hypot(P.x-P.px,P.z-P.pz);
    }else if(s.off){
       if(isSailing()&&s.open&&s.crest)s.stamps=Math.min(3,s.stamps+1);
       s.off=0;s.open=false;
    }
    if(skiff.catching)s.crest=skiff.crestFlight;
    s.speed=Math.max(s.speed,skiff.speed);
 }
 if(s.stamps!==before)s.hit=n;
}
const postcardGap=60;
function makePostcard(index=0,recording){
 const act=postcardActs[index],{id,length}=act;
 stagePostcard(id);
 const keys=[],path=new Float32Array((length+1)*3);
 const words=recording?recording.slice():Uint16Array.from({length},(_,i)=>act.pilot(i));
 const score={stamps:0,base:P.y,high:0,lift:0,nearest:Infinity,hit:-999,speed:0,spark:0,off:0,air:0};
 let tick=0,farthest=0,ghost=null,view=null;
 // A local camera may carry dependent animation through a rewind.
 // It has no authority over the input words, score or saved PNG.
 function follow(camera){
    if(tick||farthest||view)return false;
    view=camera;
    view.start();
    keys[0].image=view.keep();
    return true;
 }
 function ink(){
    const q=paperBird.flight||P,i=tick*3;
    path[i]=q.x;path[i+1]=q.y;path[i+2]=q.z;
    if(tick%postcardGap===0){
       const k=tick/postcardGap;
       if(!keys[k])keys[k]={state:cardImpression(keys[k-1]?.state),score:{...score},image:view?.keep()};
    }
 }
 function advanceCard(){
    if(tick===length)return;
    drivePostcard(id,tick,words[tick]);
    tick++;
    scorePostcard(id,tick,score);view?.step(tick);ink();farthest=Math.max(farthest,tick);
 }
 function seek(target){
    target=clamp(Math.round(target)||0,0,length);
    const k=Math.min(keys.length-1,Math.floor(target/postcardGap));
    if(target<tick||k*postcardGap>tick){
       const frame=keys[k];
       frame.state.restore();
       view?.restore(frame.image);
       for(const key of Object.keys(score))delete score[key];
       Object.assign(score,frame.score);
       tick=k*postcardGap;
    }
    while(tick<target)advanceCard();
 }
 // Rendering a film must leave the viewer at the same frame, even if
 // an early export is cancelled before the end of a hand-flown version.
 function borrow(){
    const k=tick,n=keys.length,end=farthest;
    const state=cardImpression(),line=path.slice(),ledger={...score},image=view?.keep();
    seek(0);
    return ()=>{
       state.restore();view?.restore(image);
       path.set(line);
       tick=k;keys.length=n;farthest=end;
       for(const key of Object.keys(score))delete score[key];
       Object.assign(score,ledger);
    };
 }
 function branch(){
    if(tick<farthest)ghost={start:tick,end:farthest,path:path.slice(0,(farthest+1)*3)};
    farthest=tick;keys.length=Math.floor(tick/postcardGap)+1;words.fill(0,tick);
 }
 function drive(word){
    if(tick===length)return;
    if(tick<farthest)branch();
    words[tick]=word;
    advanceCard();
 }
 ink();
 return {act,index,words,path,score,seek,branch,drive,follow,borrow,advance:advanceCard,
   get tick(){return tick;},get ghost(){return ghost;},get farthest(){return farthest;}};
}
