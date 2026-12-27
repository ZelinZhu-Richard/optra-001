/* Second Thought. A six-second strip of the courier, written on the
   island clock. No copy of the world is restored. A discarded branch
   becomes a second, non-interacting courier and may give back a pleat
   once the two routes have gone their separate ways and met again. */
const thoughtCapacity=721;
const thoughtFields=[
 'x','y','z','vx','vy','vz','yaw','state','coy','push','cool','leap','airT','rest','side',
 'lx','ly','nx','ny','nz','wnx','wny','wnz','mantle','hx','hy','hz','bank','flare','feathered',
 'dive','speed','step','ground','slick','moved','jumped','rainGrip','tumble','stun'
];
const thought={
 cells:[],count:0,head:0,active:false,cursor:0,age:0,
 echo:null,shine:0,release:0,cost:0
};
let onThought=()=>{};
function forgetThought(){
 if(thought.active)thoughtCancel();
 Object.assign(thought,{count:0,head:0,active:false,cursor:0,age:0,echo:null,shine:0,release:0,cost:0});
}
const knowsThought=()=>canUseGifts()&&journal.yesterday?.star===1;
function thoughtClear(){
 return knowsThought()&&!caravan.rider&&!caravan.call&&!caravan.grace&&!passage&&!airborneShoal&&!isHeronZone()&&!paperBird.turning&&!paperBird.launch&&
    !wildEngaged()&&!trip.cut&&!trip.wing&&!isSailing()&&!loftedSkiff()&&!onSilkLine()&&!skiff.catching&&
    !P.carry&&!P.on&&P.fade<=0&&P.burning<=0&&P.match<=0&&
    (P.state==='ground'||P.state==='air'||P.state==='glide'||P.state==='climb'||P.state==='swim');
}
function thoughtCell(n=0,t=thought){
 if(!Number.isInteger(n)||n<0||n>=t.count)return null;
 return t.cells[(t.head+thoughtCapacity-1-n)%thoughtCapacity];
}
function thoughtPose(to,from=P){
 for(const k of thoughtFields)to[k]=from[k];
 return to;
}
function thoughtFits(a){
 if(!a||!Number.isFinite(a.x+a.y+a.z)||a.stun>0||a.tumble>0||a.y<groundAt(a.x,a.z)-.126)return false;
 if(a.state==='swim'&&waterAt(a.x,a.z)<=groundAt(a.x,a.z)+.05)return false;
 if(a.state==='ground'&&a.y-groundAt(a.x,a.z)>.32&&rayHit(a.x,a.y+.41,a.z,0,-1,0,1.13)>=1.127)return false;
 if(nearSurface(a.x,a.y+P.r,a.z,P.r*.81))return false;
 const was=skipOneWay;skipOneWay=true;
 try{return !nearSurface(a.x,a.y+1.2,a.z,.279);}
 finally{skipOneWay=was;}
}
function thoughtMark(){
 if(!thought.active&&thoughtClear()){
    const t=thought;
    const previous=thoughtCell();
    const a=t.cells[t.head]||(t.cells[t.head]={});
    a.stride=(previous?.stride||0)+(P.speed>.4?(3.6+P.speed*1.45)*STEP:0);
    thoughtPose(a);a.cam=IN.cam;a.pitch=IN.pitch;
    a.wet=P.wet;a.stam=P.stam;a.max=P.max;a.tired=P.tired;a.clock=clock;
    t.head=(t.head+1)%thoughtCapacity;t.count=Math.min(thoughtCapacity,t.count+1);
    return true;
 }
 return false;
}
const thoughtReady=()=>thoughtClear()&&!thought.active&&thought.count>=26&&thought.cost<=0;
function thoughtStart(){
 if(!thoughtReady())return false;
 const head=thoughtCell();
 if(Math.abs(head.clock-clock)>.014||distanceTo(head,P)>.25){forgetThought();return false;}
 Object.assign(thought,{active:true,cursor:0,age:0});
 onThought('start');return true;
}
// Exact integral of a hold that eases from the first speed to the
// second. Both the island and the book rewind on the same 120 Hz clock.
function rewindTicks(age,lo,hi,speed,gain){
 const u=sat((age-lo)/(hi-lo));
 const bend=(hi-lo)*(u**3-.5*u**4)+Math.max(age-hi,0);
 return Math.floor(120*(speed*age+gain*bend)+1e-7);
}
function thoughtWind(dt){
 if(!thought.active||!(dt>0&&Number.isFinite(dt)))return;
 const t=thought;
 t.age+=dt;
 t.cursor=Math.min(t.count-1,rewindTicks(t.age,.27,1.92,.911,1.912));
}
function thoughtCancel(){
 if(!thought.active)return;
 thought.active=false;thought.cursor=0;thought.age=0;
 onThought('cancel');
}
function thoughtCheck(){
 const t=thought;
 // If a tree has grown back or a floor has moved, search on both
 // sides of the intended frame. Never place either sphere in a wall.
 for(let j=0;j<=92;j++){
    const back=t.cursor+j;
    if(back>=5&&back<t.count&&thoughtFits(thoughtCell(back)))return back;
    const near=t.cursor-j;
    if(j&&near>=5&&near<t.count&&thoughtFits(thoughtCell(near)))return near;
 }
 return -1;
}
function thoughtChoose(){
 const t=thought;
 if(!t.active)return false;
 if(!thoughtClear()||t.cursor<5){thoughtCancel();return false;}
 const back=thoughtCheck();
 if(back<5){thoughtCancel();onThought('blocked');return false;}
 // Transfer the abandoned cells to the echo. The ring reuses its
 // other slots, and can never overwrite a pose the echo still owns.
 const route=[];
 for(let i=back;i>=0;i--){
    route.push(thoughtCell(i));
    t.cells[(t.head+thoughtCapacity-1-i)%thoughtCapacity]=undefined;
 }
 const a=route[0],gliding=a.state==='glide';
 thoughtPose(P,a);
 P.stam=clamp(a.stam+Math.max(0,P.max-a.max),0,P.max);
 P.tired=a.tired&&P.stam<P.max*.42;
 if(gliding&&(P.stam<=0||P.tired))P.state='air';
 P.px=P.x;P.py=P.y;P.pz=P.z;
 P.good=P.good2=[P.x,P.y,P.z];
 P.pin=P.wedge=P.badT=P.safeT=P.jbuf=P.squash=0;P.goodT=.1;
 airAt(P.x,P.y+1.4,P.z,P.air);
 trip.swoop=trip.brush=null;
 // The air keeps its seals. Moving back in the letter must never count
 // the straight line from the old pose to the new pose as a crossing.
 if(trip.classRun?.gates){
    if(P.state==='glide')Object.assign(trip.classRun.prev,{x:P.x,y:P.y,z:P.z});
    else trip.classRun=null;
 }
 if(trip.barrel)trip.barrel.tick=Math.max(turnTicks,trip.barrel.tick);
 trip.thermal=trip.tailwind=trip.beat=trip.reflection=0;
 trip.queueCut=trip.queueWind=0;
 IN.cam=a.cam;IN.pitch=a.pitch;
 IN.jump=IN.use=IN.grab=IN.drop=IN.roll=IN.cast=IN.wing=IN.gust=IN.slash=0;
 if(!STAT.done){STAT.breakLine=true;STAT.trackT=0;}
 Object.assign(t,{count:0,head:0,active:false,cursor:0,age:0,
   echo:{route,tick:0,apart:false,met:false},shine:0,cost:1.14,release:.79});
 thoughtMark();onThought('branch',a,back);
 return true;
}
function thoughtTick(dt){
 const t=thought;
 if(!t.count&&!t.echo&&!knowsThought())return;
 if(!thoughtClear()){
    if(t.count||t.echo||t.shine||t.cost)forgetThought();
    return;
 }
 t.cost=Math.max(0,t.cost-dt);t.shine=Math.max(0,t.shine-dt);t.release=Math.max(0,t.release-dt);
 const e=t.echo;
 if(e){
    const last=e.route.length-1;
    e.tick++;
    if(e.tick>last+93)t.echo=null;
    else if(!e.met){
       const a=e.route[Math.min(last,e.tick)],gap=distanceTo(P,a);
       if(gap>3.08)e.apart=true;
       else if(e.apart&&gap<1.96&&e.tick>41&&(gap<.0001||clearLine(P.x,P.y+.853,P.z,a.x,a.y+.853,a.z))){
          e.met=true;t.shine=1.163;
          P.stam=Math.min(P.max,P.stam+PLEAT);
          if(P.stam>P.max*.42)P.tired=false;
          onThought('met',a);
       }
    }
 }
 thoughtMark();
}
