/* The Wild Post. Coordinates and attacks stay in the island frame. The
   fox's +z axis points toward its nose. The ground belongs to the same
   triangular height field as the player's boots, even mid-attack. */
const wildDens=[
 {name:'Rust',x:-44,z:164,home:'Flyleaf Beach',ink:'#a5411e',seals:5,size:1,radius:10.3,
    moves:['charge','leap','fan','charge','crest','leap'],tag:'The first letter',
    clue:'Follow the orange prints west of Flyleaf launch. A letter is caught under his collar.'},
 {name:'Marl',x:-152,z:-3,home:'Windrow Shore',ink:'#126675',seals:7,size:1.08,radius:13.1,
    moves:['crest','wheel','leap','surge','fan','wheel','surge'],tag:'An empty envelope',
    clue:'Follow the blue prints southwest from the Spills. Jump the blue rings as they pass.'},
 {name:'Sable',x:-8,z:-146,home:'The Back Pages',ink:'#53326e',seals:9,size:1.19,radius:11.7,
    moves:['moon','leap','wheel','charge','eclipse','fan','moon','surge'],tag:'Three names in the dark',
    clue:'Look for three tails on the flat northern shore. Only the true fox wears a wax knot.'}
].map((q,index)=>({...q,index,y:groundAt(q.x,q.z),id:'den'+index,title:q.name,type:'den',icon:'✧',hint:q.clue}));
const wildCount=n=>Number.isSafeInteger(n)&&n>0?Math.min(n,999999):0;
function readWildBook(v){
 const marks=wildDens.map((q,i)=>{
    const m=v?.marks?.[i];
    if(!wildCount(m?.wins)||!Number.isFinite(m.best)||m.best<=0||m.best>86400)return null;
    return {wins:wildCount(m.wins),best:m.best,perfect:Math.min(wildCount(m.perfect),9999),dry:m.dry===true};
 });
 return {marks,seen:Math.min(wildCount(v?.seen),7)|marks.reduce((s,m,i)=>s|(m?1<<i:0),0),
    fetched:wildCount(v?.fetched),rescues:wildCount(v?.rescues),calm:v?.calm===true,pet:v?.pet!==false};
}
const wildFreed=(book=journal)=>+!!book.wild.marks[0]+!!book.wild.marks[1]+!!book.wild.marks[2];
const wildNear=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wildAim=(f,q=P)=>Math.atan2(q.x-f.x,q.z-f.z);
const wildAvailable=()=>trip.kind==='minute'||canFace()&&isAdventure()&&!isSailing()&&!onLibrary()&&!inChoir();
const wildBusy=w=>w&&w.phase!=='roam'&&w.phase!=='free'&&w.phase!=='shy';
const wildEngaged=()=>!!wildBusy(trip.wild);
// A binding only opens once between two attacks. The resting fox
// presents its back, allowing a throw as soon as the last hit lands.
const wildOpen=w=>!!w&&w.left>0&&w.cut<=0&&!w.bound&&
    (w.phase==='rest'||w.phase==='prowl'||w.help&&(w.phase==='wind'||w.phase==='strike'));
const wildFurious=w=>w.left<=Math.ceil(w.den.seals*.5);
const wildPoint=(x,y,z)=>({x,y,z});
const wildPin=(w,x,z,r=w.den.radius)=>{
 const d=Math.hypot(x-w.den.x,z-w.den.z),k=d>r?r/d:1;
 return atLand(w.den.x+(x-w.den.x)*k,w.den.z+(z-w.den.z)*k);
};
const wildFrom=(f,u,h,d)=>wildPoint(f.x+f.c*u+f.s*d,f.y+h,f.z-f.s*u+f.c*d);
let onWild=()=>{};
function clearWild(landing=true){
 trip.wild=trip.wing=trip.kit=null;trip.kitLight=0;
 trip.waxTime=trip.waxGuard=trip.waxFlash=trip.waxCharge=trip.waxPulse=0;
 if(landing)trip.waxVault=trip.kitSpent=0;
 IN.wing=0;
}
function makeFox(den){
 const yaw=wildAim(den);
 const w={den,x:den.x,y:den.y,z:den.z,yaw,s:Math.sin(yaw),c:Math.cos(yaw),vx:0,vz:0,
   phase:'roam',span:0,age:0,t:0,real:0,light:0,lift:0,lean:0,crouch:0,ears:0,
   paw:null,turn:0,rise:0,flinch:0,move:'',number:0,cycle:0,miss:0,far:0,bound:false,
   left:journal.wild.marks[den.index]?0:den.seals,coat:4,cut:0,streak:0,perfect:0,hits:0,grace:0,
   cracks:[],rays:[],waves:[],clones:[],cue:'',cueT:0,last:'',lastAt:0};
 stepPaws(w,0);
 return w;
}
function wildPhase(w,phase,span){
 w.phase=phase;w.age=0;w.span=span;
}
function wildCue(w,s,t=1.3){
 w.cue=s;w.cueT=t;
}
function nearWild(){
 const w=trip.wild;
 return !!w&&!wildBusy(w)&&wildAvailable()&&P.fade<=0&&P.stun<=0&&P.burning<=0&&!P.carry&&P.match<=0&&
    P.state==='ground'&&!P.on&&!activeDelivery()&&!pickupTarget()&&Math.abs(P.y-w.y)<8&&wildNear(P,w.den)<17.5&&
    (w.phase==='roam'||w.phase==='shy'&&w.age>.52||w.phase==='free'&&w.age>3);
}
function inviteWild(skip=false){
 if(!nearWild())return false;
 const prev=trip.wild,w=trip.wild=makeFox(prev.den);
 Object.assign(w,{x:prev.x,y:prev.y,z:prev.z,yaw:prev.yaw,s:prev.s,c:prev.c,paw:prev.paw,light:prev.light,
   left:w.den.seals,coat:journal.wild.calm?7:4,help:journal.wild.calm});
 trip.wing=null;trip.waxFlash=trip.waxGuard=trip.waxCharge=trip.waxTime=0;
 journal.wild.seen|=1<<w.den.index;
 wildPhase(w,'meet',skip||prev.phase==='shy'?.16:3.65);
 onWild('meet',w);return true;
}
function wildRetire(w,why){
 w.cracks.length=w.rays.length=w.waves.length=w.clones.length=0;
 w.lift=0;w.y=groundAt(w.x,w.z);w.move='';trip.wing=null;
 w.left=journal.wild.marks[w.den.index]?0:w.den.seals;
 wildPhase(w,why==='fray'?'shy':'roam',why==='fray'?7:0);
 trip.waxGuard=trip.waxCharge=trip.waxFlash=0;
 w.last=why;onWild(why,w);
}
function wildFinish(w){
 const book=journal.wild,id=w.den.index,old=book.marks[id];
 book.marks[id]={wins:wildCount((old?.wins||0)+1),best:Math.min(w.real,old?.best||86400),
    perfect:Math.max(w.perfect,old?.perfect||0),dry:!!old?.dry||!w.hits};
 w.first=!old;w.skipFilm=false;w.clones.length=w.rays.length=w.waves.length=0;
 w.move='';w.landing=w.lift;wildPhase(w,'free',7.4);
 if(trip.focus===w.den.id)trip.focus=wildDens.find(q=>!book.marks[q.index])?.id||(STAT.done?'none':'lamp');
 onWild('free',w);
}
/* The moving knot sits at the nape. Its center is shared between the
   knot mesh, the projected reticle, the blade and its collision sweep. */
function waxKnot(w){
 const r=w.den.size;
 return wildFrom(w,1.19*r,(2.884+w.rise-.49*w.crouch)*r,.311*r);
}
function wildCut(w,wing,hot=false){
 if(!wildBusy(w)||w.phase==='meet'||wing.scored)return;
 wing.scored=true;
 const before=wildFurious(w),p=waxKnot(w),double=hot&&wing.charged&&w.streak>=2;
 if(!wildOpen(w)){
    wildCue(w,'Shield up',.64);onWild('guard',w,p);return;
 }
 w.bound=true;
 w.left=Math.max(0,w.left-(double?2:1));w.cut=.73;w.flinch=.41;w.miss=0;
 w.cracks.push({...p,age:0,idx:w.left,hot});
 wildCue(w,double?'Twin cut':hot?'Clean cut':'Knot cut',.74);onWild(double?'double':'cut',w,p);
 if(!w.left){wildFinish(w);return;}
 if(!before&&wildFurious(w)){
    w.clones.length=w.rays.length=w.waves.length=0;
    w.landing=w.lift;wildPhase(w,'split',1.62);onWild('change',w);
 }else if(double&&w.phase==='wind'){
    w.clones.length=0;wildPhase(w,'rest',1.34);onWild('break',w);
 }
}
function wildHurt(w,kind,tx,tz){
 if(w.grace>0||!wildBusy(w)||w.phase==='meet'||P.fade>0)return;
 if(trip.waxGuard>0||P.tumble>0||rollPose()>0){
    w.grace=.47;w.streak++;trip.waxCharge=1;
    wildCue(w,'Paper shield',.78);onWild('parry',w);return;
 }
 w.hits++;w.coat--;w.grace=w.help?2.24:1.43;w.streak=0;w.lastHit=kind;w.lastAt=w.real;
 // Avoid displacing the courier into a fire, off a page or over a ledge.
 // The impact changes the coat here, never the adventure's recovery point.
 wildCue(w,kind==='wave'?'Jump the ring':kind==='ink'?'Cut the ink':'Step out of the red',1.27);
 onWild('hurt',w,{x:tx,y:P.y+.83,z:tz});
 if(w.coat<=0)wildRetire(w,'fray');
}

// Choose all impact points before the tell shows. A charge can miss even
// if the player runs back through the trail a fraction of a second later.
const wildTells={
 charge:['Red line',1.36],leap:['Pounce',1.04],fan:['Three sparks',1.19],
 crest:['Breakwater',1.14],wheel:['Ink wheel',1.04],surge:['Double tide',1.16],
 moon:['Two moons',1.41],eclipse:['Eclipse',1.53]
};
function wildChord(w,target,u,v){
 const q=wildPin(w,target.x,target.z,w.den.radius-.78);
 const x=q.x-w.den.x,z=q.z-w.den.z,proj=u*x+v*z;
 const root=Math.sqrt(Math.max(0,proj*proj+w.den.radius*w.den.radius-x*x-z*z));
 const tip=h=>atLand(q.x+u*h,q.z+v*h);
 return [tip(Math.min(14,root-proj)),tip(Math.max(-14,-root-proj))];
}
function wildAttack(w){
 const {den}=w,n=den.index,enraged=wildFurious(w);
 const m=w.move=den.moves[w.number++%den.moves.length];
 const k=enraged?.84:1,dist=wildNear(P,w),ang=wildAim(w);
 const dot=(q,d)=>wildPin(w,q.x+d*Math.sin(ang),q.z+d*Math.cos(ang));
 w.source=wildPoint(w.x,w.y,w.z);
 w.target=m==='leap'?wildPin(w,P.x+clamp(P.vx*.18,-1,1),P.z+clamp(P.vz*.18,-1,1)):
   m==='charge'?dot(P,4.8):dot(w,Math.min(dist,2.6));
 w.bearing=ang;w.traced=false;w.salvo=0;
 w.clones.length=0;
 if(m==='moon'||m==='eclipse'){
    const count=m==='moon'?2:3;
    for(let i=0;i<count;i++){
       const a=ang+(i===0?1:i===1?-1:0)*1.27,u=Math.sin(a),v=Math.cos(a);
       const [start,end]=wildChord(w,P,u,v);
       w.clones.push({...start,start,end,heading:wildAim(start,end),wait:.51*i,alpha:0});
    }
 }
 const time=wildTells[m][1]*k*(1-.046*n)*(w.help?1.21:1);
 wildPhase(w,'wind',time);onWild('tell',w);
}
function wildAct(w){
 const m=w.move,d=wildNear(w.source,w.target);
 const span=m==='charge'?clamp(d/23,.41,1.05):m==='leap'?.76:
   m==='wheel'?1.61:m==='moon'?1.4:m==='eclipse'?1.95:m==='surge'?1.16:.51;
 wildPhase(w,'strike',span);onWild('strike',w);
}
function wildRing(w,p,speed,high=false){
 w.waves.push({x:p.x,y:p.y,z:p.z,r:.35,speed,high,hit:false});
 onWild('ring',w,p);
}
function wildFan(w,n,arc,a){
 for(let i=0;i<n;i++){
    const b=a+arc*(i-(n-1)/2),s=Math.sin(b),c=Math.cos(b),v=(w.help?7.4:9.8)+w.den.index*.7;
    const r=w.den.size*1.5;
    w.rays.push({x:w.x+s*r,y:w.y+1.44,z:w.z+c*r,age:0,vx:v*s,vz:v*c,spent:false});
 }
 onWild('spit',w);
}
function wildStrike(w,t){
 const m=w.move,enraged=wildFurious(w),r=w.den.size,speed=w.help?8.6:11;
 if(m==='charge'||m==='leap'){
    const leap=m==='leap',k=lerp(t,ss(0,1,t),.43);
    w.x=lerp(w.source.x,w.target.x,k);w.z=lerp(w.source.z,w.target.z,k);
    w.lift=leap?5.04*4*t*(1-t):.185*Math.sin(t*Math.PI);
    if(leap&&t>=.93&&!w.salvo++){
       wildRing(w,w,speed*.92);
    }
    const y=groundAt(w.x,w.z)+w.lift;
    if(t>.07&&wildNear(P,w)<r*(leap?2.13:1.79)&&P.y<y+1.45*r&&P.y+1.76>y){
       wildHurt(w,m,w.x,w.z);
    }
    return;
 }
 if(m==='moon'||m==='eclipse'){
    for(const q of w.clones){
       const u=sat((w.age-q.wait)/.8);
       q.x=lerp(q.start.x,q.end.x,u);q.z=lerp(q.start.z,q.end.z,u);q.y=groundAt(q.x,q.z);
       q.alpha=1-ss(.79,1,u);
       if(u>0&&u<.92&&wildNear(P,q)<1.63&&P.y<q.y+1.33)wildHurt(w,'shadow',q.x,q.z);
    }
    if(m==='eclipse'&&w.age>.53&&!w.salvo++)wildRing(w,w,speed);
    return;
 }
 if(m==='fan'&&!w.salvo++)wildFan(w,enraged?5:3,.29,w.bearing);
 if(m==='wheel'&&w.age>=w.salvo*.19&&w.salvo<9)wildFan(w,3,TAU/3,w.bearing+w.salvo++*.56);
 if(m==='crest'&&!w.salvo++)wildRing(w,w,speed);
 if(m==='surge'&&w.age>=w.salvo*1.08&&w.salvo<2){
    wildRing(w,w,speed*(w.salvo?.94:1));w.salvo++;
 }
}
function wildInk(w,dt){
 for(let i=w.rays.length-1;i>=0;i--){
    const a=w.rays[i];a.age+=dt;
    a.x+=a.vx*dt;a.z+=a.vz*dt;
    a.y=damp(a.y,groundAt(a.x,a.z)+1.06,14,dt);
    if(!a.spent&&wildNear(P,a)<.83&&Math.abs(P.y+.83-a.y)<1.26){
       a.spent=true;wildHurt(w,'ink',a.x,a.z);
       if(!wildBusy(w))return;
    }
    if(a.spent||a.age>3.62||wildNear(a,w.den)>28)w.rays.splice(i,1);
 }
 for(let i=w.waves.length-1;i>=0;i--){
    const a=w.waves[i];a.r+=dt*a.speed;
    if(!a.hit&&Math.abs(wildNear(P,a)-a.r)<.53&&P.y-groundAt(P.x,P.z)<.64){
       a.hit=true;wildHurt(w,'wave',a.x,a.z);
       if(!wildBusy(w))return;
    }
    if(a.r>33)w.waves.splice(i,1);
 }
}
function wildStride(w,q,dt,speed,rate=5.7){
 const d=wildNear(w,q),aim=wildAim(w,q);
 if(d<.09)return;
 const turn=clamp(angDiff(aim,w.yaw),-rate*dt,rate*dt);
 w.yaw+=turn;
 const step=Math.min(d,speed*dt*(.065+.935*ss(-.31,.9,Math.cos(aim-w.yaw))));
 w.x+=step*(q.x-w.x)/d;w.z+=step*(q.z-w.z)/d;
}
function wildStalk(w,first=false){
 const k=wildFurious(w),rise=w.number%2?1:-1;
 const a=wildAim(w,P)+Math.PI+rise*(.6+1.2*hash2(w.number,19+w.den.index));
 w.poi=wildPin(w,P.x+9.6*Math.sin(a),P.z+9.6*Math.cos(a));
 w.move='';w.clones.length=0;
 wildPhase(w,'prowl',first?(w.den.index===0?3.93:2.56):(k?1.02:1.31)-w.den.index*.1);
}
function wildRoam(w,dt){
 const a=w.t*.363+w.den.index,b=wildNear(P,w.den);
 if(b>17||w.left<=0){
    const go=wildPin(w,w.den.x+4.18*Math.sin(a),w.den.z+3.1*Math.sin(2*a+.6));
    if(b>8)wildStride(w,go,dt,2.34,1.72);
    else w.yaw+=clamp(angDiff(wildAim(w),w.yaw),-dt*1.33,dt*1.33);
 }else{
    if(wildNear(w,P)<4.25){
       const q=wildPin(w,w.x-3*w.s,w.z-3*w.c);
       if(wildNear(q,w)>.15){w.x-=dt*w.s*1.61;w.z-=dt*w.c*1.61;}
    }
    w.yaw+=clamp(angDiff(wildAim(w),w.yaw),-dt*2.33,dt*2.33);
 }
}

function wildBody(w,dt){
 const phase=w.phase,t=w.span?sat(w.age/w.span):0,done=w.age>=w.span;
 const look=(k=4.3)=>{w.yaw+=clamp(angDiff(wildAim(w),w.yaw),-dt*k,dt*k);};
 if(phase==='roam')wildRoam(w,dt);
 if(phase==='meet'){
    look();
    if(done){wildStalk(w,true);onWild('open',w);}
 }else if(phase==='prowl'){
    if(w.number||wildNear(w,P)<4.5||w.bound)wildStride(w,w.poi,dt,wildFurious(w)?6.4:4.63);
    else look();
    if(done||!w.number&&w.bound&&w.age>1.65)wildAttack(w);
 }else if(phase==='wind'){
    const a=w.move==='leap'||w.move==='charge'?wildAim(w,w.target):w.bearing;
    w.yaw+=clamp(angDiff(a,w.yaw),-dt*7.55,dt*7.55);
    for(const q of w.clones)q.alpha=ss(.04,.48,t);
    if(done)wildAct(w);
 }else if(phase==='strike'){
    if(w.move==='wheel')w.yaw+=3.41*dt;
    wildStrike(w,t);
    if(w.phase===phase&&done){
       w.lift=0;w.clones.length=0;w.bound=false;
       wildPhase(w,'rest',(wildFurious(w)?1.67:2.03)+(w.help?.57:0));onWild('open',w);
    }
 }else if(phase==='rest'){
    look(2.41);
    if(done)wildStalk(w);
 }else if(phase==='split'||phase==='free'){
    w.lift=w.landing*(1-ss(0,.4,w.age));
    if(phase!=='free'||!w.first||w.skipFilm||w.age>2.96)look(2.14);
    if(done)phase==='split'?wildAttack(w):wildPhase(w,'roam',0);
 }else if(phase==='shy'){
    if(done)wildPhase(w,'roam',0);
 }
 const squat=phase==='wind'?.81*ss(.02,.7,t):phase==='split'?Math.sin(t*Math.PI)*.92:
   phase==='free'?ss(.33,1.15,w.age)*(1-ss(3.11,5.18,w.age)):
   phase==='strike'&&w.move==='charge'?.35:phase==='rest'?.56*(1-ss(0,1,t)):0;
 w.crouch=damp(w.crouch,squat+sat(w.flinch/.41)*.54,13,dt);
 w.ears=damp(w.ears,phase==='wind'||phase==='strike'||w.flinch>0?1:phase==='shy'?.45:0,9,dt);
}
function wildStep(dt){
 if(!wildAvailable()){
    if(trip.wild||trip.wing||IN.wing||trip.waxGuard||trip.waxCharge||trip.waxFlash)clearWild(false);
    return;
 }
 let w=trip.wild;
 if(!w){
    const den=wildDens.find(q=>Math.abs(q.x-P.x)<68&&Math.abs(q.z-P.z)<68&&wildNear(P,q)<64);
    if(den)w=trip.wild=makeFox(den);
 }
 if(!w){waxStep(dt);return;}
 if(wildBusy(w)){
    const exit=wildNear(P,w.den)>26||Math.abs(P.y-w.den.y)>24;
    w.far=exit?w.far+dt:0;
    if(w.far>2.44||P.fade>0||wildNear(P,w.den)>56)wildRetire(w,'left');
 }
 if(wildNear(P,w.den)>75){trip.wild=null;waxStep(dt);return;}
 if(wildNear(P,w.den)<18)journal.wild.seen|=1<<w.den.index;
 w.t+=dt;w.age+=dt;w.flinch=Math.max(0,w.flinch-dt);w.cut=Math.max(0,w.cut-dt);
 w.cueT=Math.max(0,w.cueT-dt);w.grace=Math.max(0,w.grace-dt);
 if(wildBusy(w)&&w.phase!=='meet')w.real+=dt;
 // Fade back through the same sky the player left. The time of day,
 // forecast and gameplay clocks continue normally under the lanterns.
 w.light=sat(w.light+dt*(wildBusy(w)||w.phase==='free'&&w.age<1.5?.92:-.391));
 for(let i=w.cracks.length-1;i>=0;i--)if((w.cracks[i].age+=dt)>1.57)w.cracks.splice(i,1);
 const ox=w.x,oz=w.z,yaw=w.yaw;
 wildBody(w,dt);
 w.s=Math.sin(w.yaw);w.c=Math.cos(w.yaw);w.y=groundAt(w.x,w.z)+w.lift;
 w.vx=(w.x-ox)/dt;w.vz=(w.z-oz)/dt;
 w.turn=damp(w.turn,clamp(angDiff(w.yaw,yaw)/dt,-6,6),10,dt);
 stepPaws(w,dt);
 waxStep(dt);
 if(wildBusy(w))wildInk(w,dt);
}
