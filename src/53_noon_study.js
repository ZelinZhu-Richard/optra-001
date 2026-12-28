/* The Borrowed Second
   The last three seconds live only as long as the lion. Capture each
   instant before the courier moves and keep the final contact before
   the strike consumes its mark. No camera matrices or pictures. */
const hourFrameCount=360,hourArchive=new WeakMap();
let hourDetached=false;
const hourLast=n=>n&&hourArchive.get(n)?.last||null;

function hourCopyFight(n){
 // Trail points, locked teeth and fleck anchors never move after they
 // are laid down. The arrays and flight integrators do change every tick.
 return {...n,stats:{...n.stats},chimes:null,
    move:n.move?{...n.move,teeth:n.move.teeth.slice()}:null,
    dash:n.dash?{...n.dash}:null,
    flying:n.flying.map(b=>({...b,trail:b.trail.slice()})),
    flecks:n.flecks.map(f=>({...f}))};
}
function hourCopyBody(p){
 return {...p,on:null,carry:null,safe:[],air:{...p.air}};
}
function hourInstant(n){
 return {p:hourCopyBody(P),n:hourCopyFight(n),keys:{...IN},clock,lee:leeAngle,
    beat:trip.beat,beaten:trip.beaten,roost:trip.roost,thermal:trip.thermal};
}
function hourRemember(n){
 if(!noonActive(n))return;
 let r=hourArchive.get(n);
 if(!r){
    r={frames:new Array(hourFrameCount),cursor:0,count:0,last:null,wind:new Map()};
    hourArchive.set(n,r);
 }
 // A new act starts after a cut. It has no continuous motion history.
 if(r.act!==n.act){r.act=n.act;r.count=0;}
 if(P.on||P.carry||P.fade>0||P.burning>0||P.match>0){
    r.count=0;return;
 }
 // The wind shadow is recomputed only after a .12 radian shift.
 // One 91 kB field per change, shared by every tick under that sky.
 const old=r.frames[r.cursor]?.lee;
 r.frames[r.cursor]=hourInstant(n);
 if(!r.wind.has(leeAngle))r.wind.set(leeAngle,LEE.slice());
 if(old!==undefined&&old!==leeAngle&&r.wind.has(old)&&!r.frames.some(f=>f?.lee===old))r.wind.delete(old);
 r.cursor=(r.cursor+1)%hourFrameCount;
 r.count=Math.min(r.count+1,hourFrameCount);
}
function hourContact(n,m,t){
 const r=hourArchive.get(n);
 if(!r||!r.count||P.on||P.carry||P.fade>0)return;
 const from=(r.cursor+hourFrameCount-r.count)%hourFrameCount;
 const frames=Array.from({length:r.count},(_,j)=>r.frames[(from+j)%hourFrameCount]);
 const at=hourInstant(n);
 at.n.move.hit&=~(1<<t.key);
 const len=frames.length,first=frames.findIndex(b=>b.n.act===n.act&&b.n.turn===n.turn&&b.n.move?.kind===m.kind);
 // Include the pose at contact so the viewer can drag all the way up
 // to the exact swept hit, even if this was the last heart.
 frames.push(at);
 const prior=frames.findLastIndex(b=>b.n.stats.hurt<n.stats.hurt);
 const start=Math.max(0,len-216,prior+1,first<0?0:Math.min(first,len-120));
 r.last={frames,wind:new Map(r.wind),len,start,level:n.level,kind:m.kind,turn:n.turn,act:n.act,key:t.key,clock,
    lethal:n.coat===1,point:{x:P.x,y:P.y,z:P.z},shape:{...t}};
}
// A private pair of actors temporarily borrows the simulation functions.
// There is no island step here. Weather is sampled at the recorded time.
// All references, callbacks and the real clock return before this yields.
function hourWith(frame,body,onEvent=()=>{}){
 const p=P,book=trip,keys=IN,t=clock,sky={...SKY};
 const hit=onNoon,gift=onGift,detached=hourDetached;
 try{
    hourDetached=true;P=frame.p;IN=frame.keys;
    trip={kind:'noon',trial:-1,focus:'none',beat:frame.beat,roost:frame.roost,beaten:frame.beaten,
       noon:frame.n,thermal:frame.thermal,barrel:null,chord:null,cut:null,firefly:null,swoop:null,sun:null,
       silk:false,swallow:false,reflection:0,skimming:false,queueWind:0,queueCut:0};
    onNoon=onEvent;onGift=k=>onEvent(k,frame.n);
    clock=frame.clock;readWeather(clock);
    return body(frame.n,P,trip);
 }finally{
    P=p;trip=book;IN=keys;clock=t;Object.assign(SKY,sky);
    onNoon=hit;onGift=gift;hourDetached=detached;
 }
}
function hourFork(reel,tick=reel.start,probe=false){
 const i=clamp(Math.trunc(tick),0,reel.len-1),src=reel.frames[i];
 const frame={...src,n:hourCopyFight(src.n),p:hourCopyBody(src.p),keys:{...src.keys}};
 return {reel,at:i,from:i,frame,answer:'',end:-1,pressed:-1,events:[],ready:false,probe};
}
function hourPlayTick(run,controls=null,tap=false){
 const {frame:a,reel:r,at}=run;
 if(run.ready)return run.answer;
 const n=a.n;
 const original=r.frames[at];
 a.keys={x:0,y:0,sprint:false,nock:0,cam:0,pitch:0,...(controls||at<r.len&&original?.keys)};
 if(tap)a.keys.wing=1;
 a.clock=original&&at<r.len?original.clock:r.clock+(at-r.len+1)*STEP;
 const accept=(k,b,s)=>{
    if(k==='step'&&run.pressed<0)run.pressed=at;
    run.events.push({at,k});
    if(run.answer)return;
    const same=b.act===r.act&&b.turn===r.turn&&s?.key===r.key;
    if(k==='hurt'||k==='lost'){
       run.answer='hit';
       if(k==='hurt'&&!run.probe){
          // Keep the shadow's own contact shape. A defeat clears it on
          // the next line of the fight, before the next paint.
          run.stop=hourInstant(b);
          if(run.stop.n.move)run.stop.n.move.hit&=~(1<<s.key);
       }
    }
    else if(same&&k==='parry')run.answer='returned';
    else if(same&&k==='dodge')run.answer='slipped';
    else if(k==='won'||k==='turn')run.answer='broken';
 };
 hourWith(a,(n,p,q)=>{
    stepPlayer(STEP,true,r.wind.get((original||r.frames[r.len]).lee));
    noonStep(STEP);
    a.beat=q.beat;a.roost=q.roost;a.beaten=q.beaten;a.thermal=q.thermal;
 },accept);
 run.at++;
 // A ring can arrive late if Tuck runs with it. Do not declare an escape
 // simply because the original impact time has passed.
 if(!run.answer&&run.at>=r.len){
    const zone=n.move&&n.act===r.act&&n.turn===r.turn&&noonPattern(n).find(x=>x.key===r.key);
    if(!zone||zone.age>zone.span||zone.spent)run.answer='clear';
 }
 if(!run.answer&&run.at>r.len+600)run.answer='late';
 if(run.answer&&run.end<0)run.end=run.at;
 if(run.end>=0){
    const tail=run.answer==='returned'?89:run.answer==='hit'?0:42;
    if(run.at>=run.end+tail||!noonActive(n))run.ready=true;
 }
 return run.answer;
}
function hourProbe(reel,at){
 if(at<0||at>=reel.len)return '';
 const b=reel.frames[at];
 if(b.n.step>0||b.p.stun>0||!['ground','glide','air'].includes(b.p.state))return '';
 const branch=hourFork(reel,at,true);
 // Only insert Slip. Leave the direction, jump, beats, aimed shots
 // and later actions as played. Bail out as soon as the blow resolves.
 // Once this dodge expires, a later press must not get the credit.
 const last=at+Math.ceil(noonRules[reel.level].grace/STEP);
 while(!branch.answer&&branch.at<last)hourPlayTick(branch,null,branch.at===at);
 if(branch.pressed!==at)return '';
 return branch.answer==='returned'?'gold':branch.answer==='slipped'?'blue':'';
}
function hourBands(probes){
 const out=[];
 for(let i=0;i<probes.length;i++){
    const tag=probes[i];if(!tag)continue;
    const last=out.at(-1);
    if(last?.tag===tag&&last.to===i)last.to++;
    else out.push({tag,from:i,to:i+1});
 }
 return out;
}
// An incremental scan. The viewer can start playback immediately even
// on a small phone. The last frame is the first candidate tested.
function hourTrace(reel){
 // A four-metre slip into the oncoming minute hand or ring can
 // meet the strike well before it would have caught the old path.
 const lead=reel.shape.speed?4.276/Math.abs(reel.shape.speed):0;
 const first=Math.max(0,reel.len-1-Math.ceil((noonRules[reel.level].grace+lead)/STEP));
 return {reel,first,next:reel.len-1,probes:new Array(reel.len).fill(''),bands:[],done:false,
    step(count=1){
       if(this.done)return;
       for(;count>0&&this.next>=first;count--,this.next--)
          this.probes[this.next]=hourProbe(reel,this.next);
       this.done=this.next<first;this.bands=hourBands(this.probes);
    }};
}
// Six strokes. Set the lion down just before a particular move in his
// normal order. He casts, winds up and hits an idle Tuck. The very same
// ring captures this demonstration, including moving waves and shadows.
// Only the demonstration is given a full sun to try a volley.
const hourStrokes=['paw','roar','ray','teeth','scythe','eclipse'];
function hourDrill(level,index){
 const kind=hourStrokes[index];
 if(!Number.isInteger(index)||!kind||!Number.isInteger(level)||!noonRules[level])return null;
 const n=freshNoon(level);
 n.act=index===5?2:index>=3?1:0;
 noonBattle(n);
 n.turn=noonOrder[n.act].indexOf(kind);
 n.next=.68;n.time=noonEntry+18.7*n.act;n.coat=1;n.charge=12;n.chimes=null;
 const start={p:JSON.parse(FRESH.P),n,keys:{x:0,y:0,sprint:false,nock:0,cam:Math.PI,pitch:.054},
    beat:0,beaten:false,roost:0,thermal:0,clock};
 return hourWith(start,()=>{
    placeNoon();
    for(let i=0;i<960&&noonActive(n);i++){
       clock+=STEP;readWeather(clock);
       hourRemember(n);stepPlayer(STEP,true);noonStep(STEP);
    }
    const reel=hourLast(n);
    return reel?.kind===kind?reel:null;
 });
}

// An example is an ordinary hand, expressed in 120 Hz inputs. Replay it
// from the same instant that Take over offers. The player can try the
// route or find another. Examples never earn a mark on the clock.
function hourExample(run){
 const t=run.at-run.from,until=run.reel.len-run.at;
 switch(run.reel.kind){
    case 'paw':return {x:+(until>54),nock:+(t<84)};
    case 'ray':return {x:until<=88&&until>1?-1:0,sprint:true};
    case 'teeth':return {x:+(until>0),sprint:true,gust:+(t===54)};
    case 'roar':return {jump:+(until===56)};
    case 'scythe':return {jump:+(until===135||until===106),grab:+(until===80)};
    case 'eclipse':return {jump:+(t===0||t===33),grab:+(t===68)};
 }
}
// Draw the first third of a second of a proposed slip in world space.
// Keep the controller direction, ceiling and colliders from that frame.
function hourPath(reel,at){
 const b=hourFork(reel,at,true),points=[];
 for(let i=0;i<=40;i++){
    if(i%4===0){
       const {x,y,z}=b.frame.p;points.push({x,y,z});
    }
    if(b.ready||i===40)break;
    hourPlayTick(b,null,!i);
 }
 return b.pressed===at?points:[];
}
