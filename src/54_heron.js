/* The Unsent. Three pieces of one letter are caught in the rigging.
   A map visit borrows only the courier. Keep an independent return berth
   so a save on a moving wing can always put the player back on the island. */
const wingLetters=[
 {key:'port',name:'Jade wing',task:'Ride the jade wing',part:'port3',t:.824,side:-1,bit:1,
  x:.1,y:47.1,z:-58.12,r:4.22,ink:0x35c991,color:'#126966',symbol:'Ⅰ',
  words:'“You always drew your birds with one wing.”'},
 {key:'starboard',name:'Red wing',task:'Catch the red seal',part:'starboard3',t:.824,side:1,bit:2,
  x:.1,y:61.8,z:48.2,r:4.655,ink:0xff5729,color:'#a23822',symbol:'Ⅱ',
  words:'“You said the reader could draw the other.”'},
 {key:'neck',name:'Crown',task:'Glide past the beak',part:'crown',t:.54,side:0,bit:4,
  x:94,y:34.4,z:0,r:6.28,ink:0x7c9df9,color:'#405186',symbol:'Ⅲ',
  words:'“I have been drawing mine for thirty years.”'}
];
const unsent={};
let onWingEvent=()=>{};
const wingLetter=key=>wingLetters.find(l=>l.key===key);
const sealedWing=q=>!!(q&&(unsent.mask&q.bit));
const isHeronZone=()=>paperBird.borrowed||unsent.aboard;
const featherSpot=q=>midSheet(paperBird.byName[q.part],q.t);
const heartSpot=()=>midSheet(paperBird.byName.breast);
function floatingLetter(q){
 const p=paperBird.byName.breast;
 const k=sheetSpot(p,q.x,0,q.z);k.y=q.y;
 return k;
}
function clearHeronLog(){
 delete unsent.crossing;
 resetReturnPost();
 Object.assign(unsent,{race:null,rival:null,mask:0,aboard:false,elapsed:0,solved:false,film:0,
     recall:'shore',tip:'',intent:'port',climbed:false,tipTime:0,soaked:0,
     bank:0,recover:0,hoist:0,side:'',returnTo:null});
 paperBird.borrowed=false;
}
function markLetter(q){
 if(!q||sealedWing(q))return;
 unsent.mask|=q.bit;unsent.recall='heart';unsent.tip='';unsent.intent=wingLetters.find(l=>!sealedWing(l))?.key||'';
 unsent.bank=2.46;
 P.stam=P.max;P.tired=false;
 if(unsent.mask===7){
    unsent.recall='heart';
    unsent.hoist=3.4;
 }
 onWingEvent('letter',q);
}
function apron(q){
 return q?.part==='crown'?finchYaw:q?.side?finchYaw-q.side*Math.PI*.5:finchYaw;
}
function standAtFinch(name='shore',yaw){
 const q=wingLetter(name);
 const p=name==='heart'?paperBird.byName.breast:q?paperBird.byName[q.part]:null;
 const a=p?midSheet(p,q?q.t:.50,P.r+.0004):onFinch(-2,finch.h+P.r+.0004);
 const cap=P.max,match=P.matches;
 if(P.carry)letGo(0);
 P.good=P.good2=null;P.goodT=P.badT=P.wedge=P.pin=0;
 Object.assign(P,JSON.parse(FRESH.P),a,{y:a.y-P.r,max:cap,stam:cap,matches:match,state:'ground',yaw:yaw??apron(q),
   coy:.1,airT:.16,safe:[[finch.x,finch.h,finch.z]],safeT:2,px:a.x,py:a.y-P.r,pz:a.z});
 if(p)Object.assign(P,{nx:p.nx,ny:p.ny,nz:p.nz});
 Object.assign(IN,{x:0,y:0,jump:0,drop:0,use:0,grab:0,slash:0,gust:0,cam:P.yaw,sprint:false});
 unsent.recall=name;unsent.aboard=true;unsent.soaked=0;unsent.tip='';
 trip.tailwind=trip.thermal=trip.beat=trip.reflection=trip.roost=0;trip.cut=null;trip.beaten=false;
 resetSkiff();
}
function callToFinch(){
 if(!isAdventure()||trip.trial>=0||passage||paperBird.borrowed)return 'Finish this crossing first.';
 if(P.burning>0||P.match>0||P.carry||P.on)return 'Put down what you’re holding and stand on the ground.';
 if(P.state!=='ground'||P.fade>0||P.stun>0||P.ny<.64||trip.cut||stoodOnSheet())return 'Stand on steady ground to leave for Pale Finch.';
 return '';
}
function borrowFlight(){
 if(callToFinch())return false;
 const {x,y,z,yaw,max,stam,matches,wet}=P;
 unsent.returnTo={x,y,z,yaw,max,stam,matches,wet,vx:0,vy:0,vz:0,dive:0,state:'ground',safe:P.safe.slice(-3)};
 paperBird.borrowed=true;
 standAtFinch(unsent.mask?'heart':'shore');
 if(unsent.mask===7&&!unsent.solved)unsent.hoist=1.3;
 return true;
}
function closeFinch(){
 if(!paperBird.borrowed||!unsent.returnTo)return false;
 if(paperBird.flight)moorHeron();
 const a=unsent.returnTo;
 delete unsent.crossing;
 if(P.carry)letGo(0);
 const floor=groundAt(a.x,a.z);
 Object.assign(P,JSON.parse(FRESH.P),a,{good:null,good2:null,goodT:0,badT:0,wedge:0,pin:0,
      y:Math.max(a.y,floor),coy:.12,airT:.16,px:a.x,py:a.y,pz:a.z});
 if(P.y-floor>.36&&rayHit(a.x,P.y+.25,a.z,0,-1,0,.82)>.8)P.state='air';
 IN.cam=P.yaw;unsent.returnTo=null;paperBird.borrowed=false;
 unsent.aboard=false;unsent.bank=unsent.hoist=unsent.soaked=0;
 trip.tailwind=trip.thermal=trip.beat=trip.reflection=0;trip.cut=null;
 return true;
}
function recallWing(name=unsent.recall,instant=false){
 if(!isHeronZone())return false;
 if(paperBird.flight)return seizeHelm();
 const q=wingLetter(name);
 if(!q&&name!=='heart')name='shore';
 // Return an unfinished launch leaf to rest. The other wings keep their folds.
 if(q&&!sealedWing(q))setCreasePose(crease[q.key],0);
 if(name==='shore')setCreasePose(crease.tail,1);
 poseHeron();
 standAtFinch(name);
 unsent.recover=instant?0:.41;
 if(q&&!sealedWing(q))unsent.intent=q.key;
 onWingEvent('return',q);
 return true;
}
function foldedLetterInput(){
 if(!isHeronZone()||(!paperBird.borrowed&&P.y<.12))return false;
 if(!IN.drop||P.fade>0||P.carry||P.state==='climb'||canDouse()||P.stun>0)return false;
 IN.drop=0;
 return recallWing();
}
function setCreasePose(b,t){
 b.t=b.target=t;b.value=ss(0,1,t);b.rate=0;
}
function aboveHeron(){
 if(!nearFinch(P.x,P.z))return false;
 const [u,v]=alongFinch(P.x,P.z);
 return u>-12&&u<177&&Math.abs(v)<82;
}
function onHeron(dt){
 if(!isAdventure()||passage||trip.trial>=0)return;
 const h=unsent,travel=paperBird.borrowed;
 if(!travel&&!tideOpen())return;
 const foot=stoodOnSheet();
 if(!h.aboard&&!travel){
    if(!foot)return;
    h.aboard=true;h.recall='shore';if(h.mask===7&&!h.solved)h.hoist=1.3;onWingEvent('enter');
 }
 if(!travel&&(isSailing()||P.state==='swim'||!aboveHeron())){
    h.aboard=false;h.soaked=0;return;
 }
 if(travel&&(P.y<.62||!aboveHeron())){
    h.soaked+=dt;if(h.soaked>.64)recallWing();
 }else h.soaked=0;
 if(P.fade>0)return;
 if(h.mask!==7)h.elapsed+=dt;
 if(h.bank>0)h.bank=Math.max(0,h.bank-dt);
 if(h.recover>0)h.recover=Math.max(0,h.recover-dt);
 if(foot){
    const p=foot.p,q=wingLetter(p.sector);
    if(q&&!sealedWing(q))h.intent=q.key;
    if(p.name==='breast'){h.recall='heart';h.climbed=true;}
    if(q&&!sealedWing(q)&&q.part===p.name&&Math.abs(foot.u/p.span-q.t)<.244)h.recall=p.sector;
    if(p.name==='pier')h.recall='shore';
 }
 if(h.mask!==7){
    for(const q of wingLetters){
       if(sealedWing(q))continue;
       const pos=floatingLetter(q);
       if(Math.hypot(P.x-pos.x,P.y+.85-pos.y,P.z-pos.z)<q.r)markLetter(q);
    }
 }else if(h.hoist>0){
    h.hoist=Math.max(0,h.hoist-dt);
    if(h.hoist===0&&!h.solved){
       if(P.carry)letGo(0);
       finishHeron();
    }
 }
}
function finishHeron(){
 if(unsent.mask!==7||unsent.solved||!isHeronZone())return false;
 unsent.solved=true;unsent.hoist=0;unsent.recall='heart';
 return leavePerch();
}
function bowWind(x,y,z,o){
 if(crease.neck.value<.26||y<20||y>64)return;
 const b=paperBird.byName.bill;
 const u=(x-b.x)*b.f+(z-b.z)*b.r,v=(z-b.z)*b.f-(x-b.x)*b.r;
 const k=ss(.26,.99,crease.neck.value)*ss(.38,11,u)*(1-ss(33,49,u))*
    (1-ss(6.5,16.5,Math.abs(v)))*ss(20,29,y)*(1-ss(45,64,y));
 if(k<=0)return;
 const strength=3.24+.52*SKY.u;
 o.x=lerp(o.x,b.f*strength-b.r*clamp(-v*.46,-5,5),k);
 o.z=lerp(o.z,b.r*strength+b.f*clamp(-v*.46,-5,5),k);
 o.lift+=k*clamp((29.4-y)*.31,-1.08,3.2);
}
function heronRecord(){
 const h=unsent;if(!h.aboard&&!h.mask&&!h.elapsed&&!paperBird.borrowed&&!paperBird.joints.some(b=>b.target||b.t))return null;
 const r={mask:h.mask,solved:h.solved,elapsed:h.elapsed,fly:migrationRecord(),reply:replyRecord(),
     visiting:paperBird.borrowed,aboard:h.aboard,recall:h.recall,intent:h.intent,
     folds:paperBird.joints.map(b=>[b.t,b.target,b.rate])};
 if(h.race)r.race={...h.race,trace:copyWingTrace(h.race.trace)};
 const k=h.crossing?null:stoodOnSheet();
 if(k&&h.aboard&&k.p.ny>.62)r.foot=[k.p.name,k.u,k.v,P.yaw,k.h];
 return r;
}
function readHeronRecord(s,lit){
 if(!s||typeof s!=='object')return null;
 const mask=Number.isInteger(s.mask)&&s.mask>=0&&s.mask<=7?s.mask:0;
 const r={mask,solved:s.solved===true&&mask===7,elapsed:usableNumber(s.elapsed,0,1e9),visiting:s.visiting===true,
   aboard:s.visiting===true||!!lit&&s.aboard===true,recall:['shore','heart','port','starboard','neck'].includes(s.recall)?s.recall:'shore',
   intent:wingLetter(s.intent)&&!(mask&wingLetter(s.intent).bit)?s.intent:wingLetters.find(l=>!(mask&l.bit))?.key||'',
   folds:paperBird.joints.map((_,i)=>{
     const f=s.folds?.[i];
     return [usableNumber(f?.[0],0,1),+(f?.[1]===1),Number.isFinite(f?.[2])?clamp(f[2],-1,1):0];
   })};
 r.reply=readReply(s.reply,r.solved);
 if(r.solved)r.race=readWingRace(s.race);
 if(r.aboard&&r.solved){
    r.fly=readMigration(s.fly);
    if(r.fly?.answer&&(!r.fly.walk||r.reply.mask!==7))r.fly.answer=0;
 }
 const f=s.foot,p=Array.isArray(f)&&typeof f[0]==='string'&&paperBird.byName[f[0]];
 if(p&&[f[1],f[2],f[3]].every(Number.isFinite)){
    // A round boot can overhang the corner of the trapezoid. Use the
    // same contact tolerance as stoodOnSheet on a streamed save.
    const t=sat(f[1]/p.span),h=Number.isFinite(f[4])?f[4]:P.r+.0004;
    const dv=Math.max(0,Math.abs(f[2]-p.sweep*t)-lerp(p.b0,p.b1,t));
    if(Math.hypot(f[1]-t*p.span,dv,h-P.r)<.175&&Math.abs(f[3])<1e5)r.foot=[p.name,f[1],f[2],f[3],h];
 }
 return r;
}
function restoreBirdShape(s){
 if(!s)return;
 Object.assign(returnPost,s.reply);
 Object.assign(unsent,{race:s.race||null,mask:s.mask,solved:s.solved,intent:s.intent,elapsed:s.elapsed,
     hoist:s.mask===7&&!s.solved?1.42:0,recall:s.recall});
 for(const [i,b] of paperBird.joints.entries()){
    [b.t,b.target,b.rate]=s.folds[i];b.value=ss(0,1,b.t);
    if(b.t!==b.target)paperBird.turning=true;
 }
 poseHeron();
}
function restoreVisit(s,x,y,z){
 if(!s?.aboard)return;
 if(s.visiting){
    // The beach solver can nudge the courier a fraction sideways on load.
    // Keep the validated return berth independent of those adjustments.
    const {yaw,max,stam,matches,wet}=P;
    unsent.returnTo={x,y,z,yaw,max,stam,matches,wet,vx:0,vy:0,vz:0,dive:0,state:'ground',safe:P.safe.slice(-3)};
    paperBird.borrowed=true;
 }
 standAtFinch(s.recall);
 if(s.fly&&leavePerch(s.fly)){
    if(!paperBird.flight.walk)return;
    if(s.fly.relay){enterWingRelay(paperBird.flight,s.fly.relay);return;}
    if(!s.foot&&paperBird.flight.answer<=0)paperBird.flight.walk=false;
    if(paperBird.flight.answer){
       const b=paperBird.flight,k=s.foot;
       b.signed=k&&k[0]==='pier'?{u:k[1],v:k[2],h:k[4]}:{u:5,v:0,h:P.r+.0004};
       signTail(b);return;
    }
 }
 if(!s.foot)return;
 const [key,u,v,yaw,h]=s.foot;
 const p=paperBird.byName[key];if(p.ny<.62)return;
 const a=sheetSpot(p,u,h,v);
 if(nearSurface(a.x,a.y+.78,a.z,.338))return;
 Object.assign(P,a,{y:a.y-P.r,yaw,nx:p.nx,ny:p.ny,nz:p.nz,px:a.x,py:a.y-P.r,pz:a.z});
 IN.cam=yaw;
}
