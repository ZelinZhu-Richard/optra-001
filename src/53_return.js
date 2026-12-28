/* The Reply · three flights of stationery, each led by a small gold swift.
   The leads fly world-space paths. The post can touch either wing of the
   articulated heron. Neither rule depends on camera or frame rate. */
const lostFlocks=[
 {id:'stove',index:0,bit:1,title:'Chimney swifts',label:'Chimneys',
  x:21,z:53,y:243,rx:32,rz:26,vy:8,phase:.16,rate:.245,
  ink:0xffad29,seal:'#a65b15',words:'“I kept the half with the crooked wing.”'},
 {id:'glass',index:1,bit:2,title:'Glass swifts',label:'Glasswake',
  x:251,z:-105,y:158,rx:36,rz:48,vy:15,phase:2.12,rate:-.212,
  ink:0x42d7c6,seal:'#176864',words:'“The small thumbprint is mine.”'},
 {id:'snow',index:2,bit:4,title:'Snow swifts',label:'Snowline',
  x:-202,z:-166,y:301,rx:45,rz:35,vy:12,phase:-1.34,rate:.261,
  ink:0xff785c,seal:'#b83e2b',words:'“The big one still smells of lamp oil.”'}
];
const returnPost={},replyTime=18.34,wingCall=39;
let onReturnPost=()=>{};
function emptyReturnPost(){
 return {mask:0,tips:0,pin:0,quiet:false,read:false,companion:true};
}
function resetReturnPost(){
 Object.assign(returnPost,emptyReturnPost());
}
function replyRecord(){
 const {mask,tips,pin,quiet,read,companion}=returnPost;
 return {mask,tips,pin,quiet,read,companion};
}
function readReply(s,solved){
 if(!s||!solved)return emptyReturnPost();
 const bits=v=>Number.isInteger(v)&&v>=0&&v<=7?v:0;
 const mask=bits(s.mask),tips=bits(s.tips)&mask;
 const q=Number.isInteger(s.pin)?lostFlocks[s.pin]:null;
 const pin=q&&!(mask&q.bit)?q.index:lostFlocks.find(a=>!(mask&a.bit))?.index??-1;
 return {mask,tips,pin,quiet:s.quiet===true,read:mask===7&&s.read===true,companion:s.companion!==false};
}
const swiftWon=q=>!!(q&&returnPost.mask&q.bit);
const swiftCount=()=>lostFlocks.reduce((n,q)=>n+Number(swiftWon(q)),0);
const sendingReply=()=>!!paperBird.flight?.answer;
function swiftPath(q,t,out={}){
 const u=t*q.rate+q.phase,c=Math.cos(u),s=Math.sin(u);
 const m=u*2+.52,spire=Math.sin(m),h=u*3-.35;
 out.x=q.x+q.rx*c;
 out.z=q.z+q.rz*s;
 out.y=q.y+q.vy*(.74*spire+.26*Math.sin(h));
 out.vx=-q.rx*q.rate*s;
 out.vz=q.rz*q.rate*c;
 out.vy=q.rate*q.vy*(1.48*Math.cos(m)+.78*Math.cos(h));
 return out;
}
// Squared distance to a closed trapezoid. A clamp to the chord alone
// overestimates the distance when the nearest edge runs diagonally.
function swiftDistance(p,k,out){
 const v=fromSheet(p,k.x,k.y,k.z,out),t=v.u/p.span;
 v.nearU=v.u;v.nearV=v.v;
 let d=0;
 if(t<0||t>1||Math.abs(v.v-t*p.sweep)>lerp(p.b0,p.b1,t)){
    d=Infinity;
    for(let i=0;i<4;i++){
       const a=p.local[i],b=p.local[(i+1)&3];
       const x=b[0]-a[0],z=b[2]-a[2],u=v.u-a[0],w=v.v-a[2];
       const f=sat((u*x+w*z)/(x*x+z*z)),dx=u-x*f,dz=w-z*f;
       const gap=dx*dx+dz*dz;
       if(gap<d){d=gap;v.nearU=a[0]+x*f;v.nearV=a[2]+z*f;}
    }
 }
 return d+v.h*v.h;
}
const swiftProbe={};
function closestPage(k,out={},wings=false){
 let d=Infinity,page=null;
 for(const p of paperBird.pages){
   if(wings&&!p.side)continue;
   const x=Math.max(0,p.x0-k.x,k.x-p.x1),y=Math.max(0,p.y0-k.y,k.y-p.y1),z=Math.max(0,p.z0-k.z,k.z-p.z1);
   if(x*x+y*y+z*z>=d)continue;
   const v=swiftDistance(p,k,swiftProbe);
   if(v<d){page=p;d=v;}
 }
 out.dist=Math.sqrt(d);out.page=page;
 return out;
}
function newAirPost(b){
 b.leads=lostFlocks.map(q=>({flock:q,page:null,dist:Infinity}));
 b.pursuit=false;b.notice=0;b.answer=0;b.replay=false;
 b.meet=[-999,-999,-999];b.holdTurn=0;
}
function lookForFlocks(b){
 for(const k of b.leads){
    if(swiftWon(k.flock))continue;
    swiftPath(k.flock,b.age,k);
    if(b.age<riseSpan||b.walk)continue;
    const x=k.x-b.x,y=k.y-b.y,z=k.z-b.z;
    const d=Math.sqrt(x*x+y*y+z*z);
    if(d>148){k.dist=d;k.page=null;}
    else closestPage(k,k,true);
 }
}
const nearestSwift=b=>b.leads.find(k=>!swiftWon(k.flock)&&k.dist<=wingCall);
function swiftTarget(b){
 if(!b||b.walk||b.age<riseSpan||returnPost.quiet||returnPost.mask===7)return null;
 return nearestSwift(b)||b.leads[returnPost.pin]||null;
}
function acceptSwift(b,k){
 const a=returnPost,q=k.flock;
 if(swiftWon(q)||b.walk||b.age<riseSpan||k.dist>wingCall)return;
 const name=k.page.name,tip=name==='port3'||name==='starboard3';
 a.mask|=q.bit;
 if(tip)a.tips|=q.bit;
 b.meet[q.index]=b.age;
 b.notice=3.8;
 b.pursuit=false;b.holdTurn=0;
 if(a.pin===q.index)a.pin=lostFlocks.find(x=>!swiftWon(x))?.index??-1;
 onReturnPost('collect',k,tip);
}
function setSwiftPin(i){
 const b=paperBird.flight,q=Number.isInteger(i)?lostFlocks[i]:null;
 if(!b||b.age<riseSpan||b.answer||!q||swiftWon(q))return false;
 returnPost.pin=q.index;returnPost.quiet=false;
 b.pursuit=false;b.holdTurn=b.notice=0;
 return true;
}
function followSwifts(){
 const b=paperBird.flight,q=swiftTarget(b);
 if(!q||b.answer)return false;
 b.pursuit=!b.pursuit;b.holdTurn=0;
 if(b.pursuit)returnPost.pin=q.flock.index;
 return true;
}
const tailSign=()=>midSheet(paperBird.byName.pier,.283,.082);
function canReply(){
 const b=paperBird.flight;
 if(!b?.walk||b.answer||returnPost.mask!==7||returnPost.read||returnPost.quiet)return false;
 const f=stoodOnSheet();
 return f?.p.name==='pier'&&f.u<11.8;
}

// Flight assistance is a pilot, using only the same bank and climb
// inputs as the player. Re-estimate arrival time in the changing wind.
// Allow a wide second approach if a flock has already passed overhead.
const swiftAim={},swiftControls={};
function interceptSwift(b){
 const q=lostFlocks[returnPost.pin];
 if(!b.pursuit)return null;
 if(!q||swiftWon(q)||returnPost.quiet||b.walk||Math.hypot(IN.x,IN.y)>.15){
    b.pursuit=false;b.holdTurn=0;return null;
 }
 const m=b.leads[q.index],wind=SKY.u*.396;
 const d=Math.hypot(m.x-b.x,m.z-b.z),speed=Math.max(24,b.speed*Math.cos(b.pitch));
 let time=d/speed,dx,dz,angle;
 for(let i=0;i<3;i++){
    const a=swiftPath(q,b.age+time,swiftAim);
    dx=a.x-b.x-wind*SKY.dx*time;
    dz=a.z-b.z-wind*SKY.dz*time;
    angle=angDiff(Math.atan2(dz,dx),b.heading);
    const bank=Math.abs(angle);
    time=clamp(Math.hypot(dx,dz)/speed+.51*bank*bank,0,18);
 }
 const height=swiftAim.y-b.y;
 const f=1-ss(1.4,2.58,Math.abs(angle));
 let helm=clamp(angle*1.98-.51*b.roll,-1,1);
 if(!b.holdTurn&&Math.abs(angle)>2.29)b.holdTurn=Math.sign(angle);
 if(b.holdTurn){
    if(Math.abs(angle)<1.44||m.dist<wingCall)b.holdTurn=0;
    else helm=b.holdTurn;
 }
 const trim=clamp(height/(b.speed*(height>0?.375:.488)*clamp(time*.53,.97,4.4))-.38*b.pitch,-1,1);
 // Commit to the crossing instead of rolling over the flock at the centre.
 const lead=ss(24,74,d);
 if(m.dist<=wingCall)helm*=lerp(1,lead,f);
 swiftControls.x=helm;swiftControls.y=trim;
 return swiftControls;
}
function advanceAirPost(b,dt){
 b.notice=Math.max(0,b.notice-dt);
 lookForFlocks(b);
 if(b.answer||b.walk||b.age<riseSpan||returnPost.quiet||returnPost.mask===7)return;
 const k=nearestSwift(b);
 if(k&&b.burst>.012)acceptSwift(b,k);
}
function sendReply(replay=false){
 const b=paperBird.flight;
 if(!b||b.answer||b.relay||returnPost.mask!==7||b.age<riseSpan||
      (replay?!returnPost.read:!canReply()))return false;
 b.pursuit=false;b.holdTurn=0;b.notice=0;
 b.answer=STEP;
 b.replay=replay;
 // Hold a point on the tail throughout the shot. A camera orbit and a
 // changing bank must not push the courier out of the scene.
 if(!b.walk)b.walk=true;
 const p=paperBird.byName.pier,f=!replay&&stoodOnSheet();
 b.signed=f?{u:f.u,v:f.v,h:f.h}:{u:p.span*.283,v:0,h:P.r+.0004};
 signTail(b);
 onReturnPost('sign');
 return true;
}
function signTail(b){
 const p=paperBird.byName.pier,a=b.signed;
 const k=sheetSpot(p,a.u,a.h,a.v);
 P.x=P.px=k.x;P.y=P.py=k.y-P.r;P.z=P.pz=k.z;
 P.nx=p.nx;P.ny=p.ny;P.nz=p.nz;
 P.yaw=angDiff(birdYaw(b)+Math.PI,0);
 P.speed=P.vx=P.vy=P.vz=0;P.state='ground';
}
function finishReply(){
 const b=paperBird.flight;
 if(!b?.answer)return false;
 returnPost.read=true;b.answer=0;b.signed=null;
 b.walk=false;b.wait=.4;standAtFinch('heart',birdYaw(b));helmsman(b,true);
 onReturnPost('answered',b.replay);
 return true;
}
