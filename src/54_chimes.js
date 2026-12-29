/* The three calls are optional, replayable stories in the same stretch
   of sea. The rest of the island keeps its sky and clock during a run.
   An interrupted challenge always reopens on safe land at the post. */
const seaCalls=new Map();
let passage=null,onChime=()=>{};
const isPassage=id=>!!passage&&passage.id===id;
const sailingCourse=()=>isPassage('bell')&&passage.stage==='run';
const ringing=id=>!!journal?.sea?.chimes?.[id];
const callCount=()=>['bell','glass','rook'].filter(ringing).length;
const bestCall=id=>journal.sea.chimes[id]||null;
const countSeals=mask=>+(!!(mask&1))+(!!(mask&2))+(!!(mask&4));
function readCalls(old,log){
 if(!old||typeof old!=='object')return;
 for(const id of log.stations){
   const r=old[id];if(!r||!Number.isSafeInteger(r.wins)||r.wins<1||!Number.isFinite(r.time)||r.time<=0)continue;
   const n=q=>Number.isInteger(q)?clamp(q,0,7):0;
   log.chimes[id]={wins:Math.min(999999,r.wins),time:Math.min(1e9,r.time),seals:n(r.seals),stars:Math.min(3,n(r.stars))};
   if(id==='hush')log.chimes.hush.lights=Number.isInteger(r.lights)?clamp(r.lights,0,nightStars.length):0;
   if(id==='glass'&&Number.isSafeInteger(r.turns)&&r.turns>=9)log.chimes[id].turns=Math.min(999999,r.turns);
 }
 if(!['bell','glass','rook'].every(id=>log.chimes[id]))delete log.chimes.hush;
}
function callAtPost(){
 if(passage||!tideOpen()||P.state!=='ground'||P.fade>0||P.stun>0||P.match>0||
    P.burning>0||P.carry||P.on||Math.hypot(P.x,P.z)<256)return null;
 for(const [id,call] of seaCalls){
   if(call.available&&!call.available())continue;
   const q=call.post;
   if(horiz(P,q)<12.7&&P.y>q.h-.86&&P.y<q.h+2.27&&journal.sea.stations.includes(id))return call;
 }
 return null;
}
function openCall(){
 const call=callAtPost();if(!call)return false;
 const anchor={...P,vx:0,vy:0,vz:0,match:0,speed:0,air:{...P.air},safe:[[P.x,P.y,P.z]]};
 passage={id:call.post.id,post:call.post,call,anchor,stage:'offer',round:0,elapsed:0,marks:0,
    started:false,origin:IN.cam,stamp:0};
 clearHandPress();onChime('offer',passage);return true;
}
function restAtPost(q){
 resetSkiff();resetGifts();
 const a=q.anchor;trip.thermal=0;
 Object.assign(P,a,{air:{...a.air},safe:[[a.x,a.y,a.z]],safeT:1,px:a.x,py:a.y,pz:a.z,
   cool:0,jbuf:0,stun:0,good:null,good2:null,squash:0});
 IN.cam=q.origin;
 IN.x=IN.y=0;IN.sprint=false;clearHandPress();
}
function beginCall(){
 const p=passage;if(!p||p.call.available&&!p.call.available())return false;
 restAtPost(p);p.round++;
 Object.assign(p,{stage:'run',result:null,elapsed:0,marks:0,started:false,stamp:0,flash:0,
    resets:0,timeout:0,still:0});
 p.call.start(p);
 onChime('start',p);
 return true;
}
function finishCall(){
 const p=passage;
 if(!p||p.stage!=='run')return false;
 const r=bestCall(p.id),time=Math.max(.01,Math.round(p.elapsed*1000)/1000);
 const stars=countSeals(p.marks);
 const result=p.result={time,stars,newTime:!r||time<r.time,first:!r,added:p.marks&~(r?.seals||0)};
 journal.sea.chimes[p.id]={wins:Math.min(999999,(r?.wins||0)+1),time:result.newTime?time:r.time,
   seals:p.marks|(r?.seals||0),stars:Math.max(stars,r?.stars||0)};
 if(p.id==='hush'){
   result.newTime=false;result.newBest=!!r&&p.caught>(r.lights||0);
   journal.sea.chimes.hush.lights=Math.max(r?.lights||0,p.caught);
   if(result.first)journal.sea.aurora=true;
 }
 if(p.id==='glass'){
    result.newBest=!r?.turns||p.turns<r.turns;
    journal.sea.chimes.glass.turns=Math.min(r?.turns||999999,p.turns);
 }
 p.stage='won';
 clearHandPress();onChime('win',p);
 return true;
}
function leaveCall(){
 if(!passage)return false;
 const p=passage;
 if(p.stage!=='offer')restAtPost(p);
 passage=null;
 onChime('leave',p);
 return true;
}
function callBeforeInput(){
 if(!passage)return IN.grab&&(openCall()||roofBoard());
 if(passage.stage!=='run')return true;
 passage.call.input(passage);
 return false;
}
function callStep(dt){
 const p=passage;if(!p||p.stage!=='run')return;
 if(p.started)p.elapsed+=dt;
 if(p.flash>0)p.flash=Math.max(0,p.flash-dt);
 if(p.timeout>0)p.timeout=Math.max(0,p.timeout-dt);
 p.call.step(p,dt);
}
