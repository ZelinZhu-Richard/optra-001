/* These state changes run in the simulation, independent of any display or sound. */
let trip={kind:'adventure',silk:false,swallow:false,firstPost:false,focus:'lamp',pin:null,trial:-1,thermal:0,gate:0,result:null,armed:false,returning:false};
const currents=[
 {site:GRATE,heat:0,high:61,width:7.1,strength:15},
 {site:UPDRAFT,unlock:'spindle',high:65,width:7.6,strength:14},
 {site:lanternLaunch,unlock:'parcel',high:48,width:5.5,strength:12},
 {site:clerkLaunch,unlock:'loft',high:60,width:5.8,strength:14},
 {site:LOFT_HEAT,heat:0,high:23,width:2.25,strength:10}
];
let onPost=()=>{},onGate=()=>{},onVent=()=>{},onFinishTrial=()=>{};
const isAdventure=()=>trip.kind==='adventure';
const activeDelivery=()=>isAdventure()&&P.stun<=0&&P.fade<=0&&MAIL.find(m=>inBag(m.id)&&distanceTo(P,m)<3.35);
const currentStrength=v=>v.unlock?mailFor(v.unlock).openness:sat(v.heat);
function foldProgress(m,k){
 m.openness=k;
 for(const p of pathParts)if(p.id===m.id)groupOn[p.group]=+(k>=1);
}
function restorePaths(){
 if(highOpen())openHighLand();
 for(const m of MAIL)foldProgress(m,completed(m.id)?1:0);
}
function clearJourney(){
 trip.noon=null;noonRelease();solarClear();closeHighLand();highClear();
 passage=null;resetGifts();resetSkiff();clearWild();forgetThought();lineClear();
 for(const m of MAIL)foldProgress(m,0);
 for(const v of currents)if(!v.unlock)v.heat=0;
 trip.slip=null;
 Object.assign(trip,{kind:'adventure',silk:false,swallow:false,firstPost:false,focus:'lamp',pin:null,trial:-1,thermal:0,gate:0,result:null,armed:false,returning:false});
 groupOn[trialDeck]=0;
}
function deliver(m){
 if(!isAdventure()||P.fade>0||P.stun>0||!m||!inBag(m.id)||distanceTo(P,m)>3.36)return false;
 // A host pats out embers before taking the letter. A fire spreading
 // outside the porch must never interrupt a handoff or its recovery point.
 if(P.burning>0){sfx('hiss',P.x,P.y,P.z);puff(P.x,P.y+.85,P.z,6,'scrap');}
 P.heat=P.scorch=P.burning=0;
 if(P.state==='ground'&&P.ny>.8&&!P.on){
    P.safe=[[P.x,P.y,P.z]];P.safeT=1;
 }
 STAT.delivered.push(m.id);
 trip.focus=STAT.found.find(inBag)||(STAT.done?(MAIL.find(l=>!completed(l.id))?.id||'none'):'lamp');
 onPost(m);
 return true;
}
function readyGrate(){
 if(P.carry||P.state!=='ground')return null;
 return currents.find(v=>!v.unlock&&v.heat<=0&&distanceTo(P,v.site)<(v.site===GRATE?6.8:2.5))||null;
}
function lightGrate(){
 const site=readyGrate();if(!site)return false;
 // The grate can take a live ember from Tuck or a lit match.
 // Only a cold start spends another match.
 const source=P.burning>0?'coat':P.match>0?'hand':'case';
 if(source==='case'){
   if(!P.matches){hint('nomatch');return true;}
   P.matches--;STAT.struck++;sfx('strike');
 }else{
   P.match=0;P.heat=P.burning=P.scorch=0;
   sfx('hiss',P.x,P.y,P.z);
 }
 site.heat=36;onVent(site,source);
 return true;
}
function liftByVent(x,y,z,air){
 if(trip.trial>=3&&foldWind(air))return;
 if(trip.trial===0){air.x=2.7;air.z=0;air.lift=.03;air.hot=0;return;}
 for(const site of currents){
   const strength=currentStrength(site);
   if(!strength)continue;
   const q=site.site,h=y-q.y;
   if(h<-1.5||h>site.high)continue;
   const r=site.width+Math.min(h*.085,3),dx=x-q.x,dz=z-q.z;
   if(Math.abs(dx)>r||Math.abs(dz)>r)continue;
   const f=(1-ss(.58,1,Math.hypot(dx,dz)/r))*(1-ss(site.high*.75,site.high,h))*strength;
   const k=site.unlock?'lift':'hot';
   air[k]=Math.max(air[k],f*site.strength);
   air.x*=1-.96*f;air.z*=1-.96*f;
   if(site.site===LOFT_HEAT&&f>.45){
     air.x=clamp(-dx*2,-2.8,2.8);
     air.z=clamp(1.6-(dz-.38)*2,-1.7,3.3);
   }
 }
}
function prepareTrial(index){
 const trial=TRIALS[index];if(!trial)throw new Error('Unknown trial');
 Object.assign(trip,{kind:'trial',trial:index,gate:0,result:null,armed:false,focus:'trial'});
 groupOn[trialDeck]=+(index===1);
 if(trial.fold){prepareFold(trial);return;}
 [P.x,P.y,P.z]=trial.start;P.y+=.07;P.yaw=IN.cam=trial.yaw;
 if(!index){P.state='glide';P.vx=10;P.vy=-1.5;P.airT=1;}
 if(index===2)currents[4].heat=60;
}
function finishTrial(success){
 if(trip.result!==null)return;
 trip.result=success;
 onFinishTrial(success);
}
function runTrial(){
 if(trip.result!==null||!trip.armed)return;
 const n=trip.trial,trial=TRIALS[n],g=trial.gates[trip.gate];
 if(trial.fold)return runFold(trial,g);
 const error=Math.hypot(P.x-g[0],P.y-g[1],P.z-g[2]);
 if(P.fade>0||P.burning>0||clock>55||P.state==='swim')return finishTrial(false);
 if(n===0&&(P.state==='ground'||P.state==='climb'||P.x>g[0]+6||P.y<g[1]-10))return finishTrial(false);
 if(n===1&&(P.y<13.41||P.state==='glide'||P.state==='climb'||Math.abs(P.z+45)>5))return finishTrial(false);
 if(n===2&&(P.z>POST.z+3||P.y>POST.y+19||P.y>POST.y+3&&Math.abs(P.x-POST.x)>2.5))return finishTrial(false);
 const pass=n===1?(P.state==='ground'&&error<trial.radius):error<trial.radius;
 if(pass){trip.gate++;onGate(trip.gate);if(trip.gate>=trial.gates.length)finishTrial(true);}
}
function journeyStep(dt){
 if(trip.thermal>0)trip.thermal=P.state==='glide'?Math.max(0,trip.thermal-dt):0;
 for(const s of currents)if(s.heat>0)s.heat=Math.max(0,s.heat-dt);
 if(trip.classRun||P.state==='glide')firstClassStep(dt);
 if(trip.trial>=0){runTrial();return;}
 for(const m of MAIL)if(completed(m.id)&&m.openness<1)foldProgress(m,Math.min(1,m.openness+dt/(m.id==='tarn'?2.9:1.7)));
 /* Keep the postcard compact during multi-session play. Retain significant turns
    and changes of transport, dropping the least visible intermediate samples. */
 if(!STAT.done&&STAT.track.length>=12000){
   STAT.track=STAT.track.filter((p,i,a)=>{
     if(i===0||i===a.length-1||i%2===0)return true;
     const b=a[i-1],c=a[i+1];
     return p[4]||c[4]||(b[3]!==p[3]||p[3]!==c[3]||Math.hypot(b[0]+c[0]-2*p[0],b[2]+c[2]-2*p[2])>2)&&i%4===1;
   });
   // Repeated crossings can leave a track made almost entirely of
   // protected breaks. Carry any discarded break to the next retained
   // sample, keeping both ends and bounding the save even in that case.
   if(STAT.track.length>10000){
      let skip=false;
      STAT.track=STAT.track.filter((point,i,all)=>{
         if(i%2&&i<all.length-1){skip=!!point[4];return false;}
         if(skip){point[4]=1;skip=false;}
         return true;
      });
   }
   STAT.trim=(STAT.trim||0)+1;
 }
}
