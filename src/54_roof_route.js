/* The Rooftop Express. The three sea posts keep their own rules.
   A crossing takes you to a post. Only its instrument earns the note.
   No progress on a roof is needed for the original sea voyage. */
const roofStations=['bell','glass','rook','hush'];
const roofLetters={
 bell:[11,6,2],glass:[12,8,1],rook:[9,7,3],hush:[13,6,5],lamp:[10,8,2]
};
const roofLamp={id:'lamp',name:'Mount Quire',x:MX-8.8,z:MZ+7.2};
const roofStop=id=>id==='lamp'?roofLamp:seaStop(id);
const onRoofs=()=>isPassage('roofs')&&passage.stage==='run';
function roofNext(from,log=journal.sea){
 if(from==='hush')return 'lamp';
 for(const id of roofStations){
    if(!log.chimes[id]&&id!==from)return id;
 }
 // Once the whole post is awake, its books can be replayed in order.
 if(log.chimes.hush)return roofStations[roofStations.indexOf(from)+1];
 return 'hush';
}
function roofMoor(id){
 const q=roofStop(id);
 const [x,z]=id==='lamp'?[q.x,q.z]:homeward(q,9.107,0);
 return {x,y:groundAt(x,z),z};
}
function roofLight(){
 return canUseGifts()&&tideOpen();
}
function roofClear(p){
 return p.state==='ground'&&!p.on&&!p.carry&&!p.fade&&p.stun<=0&&p.tumble<=0&&
    !p.match&&!p.burning&&!p.tired&&p.stam>0;
}
function roofFromLamp(){
 if(!roofLight()||!roofClear(P)||horiz(P,roofLamp)>2.74||
    !northFree()||isHeronZone()||activeDelivery()||pickupTarget()||streetTalker()||nearWild())return false;
 return Math.abs(P.y-groundAt(P.x,P.z))<.381;
}
function roofFromPost(p){
 return !!(p&&p===passage&&roofLight()&&roofStations.includes(p.id)&&
    (p.stage==='won'||p.stage==='offer')&&ringing(p.id)&&roofClear(p.anchor)&&
    horiz(p.anchor,seaStop(p.id))<12.71);
}
const roofMount=394,roofLand=519,roofDesk=15;
const roofOff=76.51,roofOn=71.09;
function roofFace(id,a){
 const s=id==='lamp'?LAMP:roofStop(id);
 return Math.atan2(a.x-s.x,a.z-s.z);
}
function roofChart(start,id){
 const end=roofMoor(id),dx=end.x-start.x,dz=end.z-start.z;
 const span=Math.hypot(dx,dz);
 const sign=id==='rook'||id==='hush'?-1:1;
 return {end,facing:roofFace(id,end),span,fx:dx/span,fz:dz/span,sway:sign*Math.min(span*.154,83)};
}
// Sample a point and its tangent on the mail road. A held approach
// lets a player walk back to any of the books before leaving the deck.
function roofWhale(p){
 const {end,span,fx,fz,sway}=p.chart;
 const t=p.tick*STEP,k=p.progress;
 const length=span-roofOff-roofOn;
 const left=span-roofOff-length*k;
 const a=Math.PI*k,wide=sway*Math.sin(a),curve=Math.PI*sway*Math.cos(a)/length;
 const x=end.x-fx*left+fz*wide,z=end.z-fz*left-fx*wide;
 const dx=fx+fz*curve,dz=fz-fx*curve;
 // Keep the stern clear of Quire, even on the long crossing from
 // Glasswake to the Rookery. Lower over the last stretch of water.
 const harbour=point=>Math.max(78,point.y+61);
 const tide=lerp(harbour(p.start),harbour(end),ss(0,1,k));
 const ridge=ss(291,94,Math.hypot(x-MX,z-MZ));
 const y=lerp(tide,168,ridge)+1.77*Math.sin(t*1.237);
 const yaw=Math.atan2(dx,dz);
 const pitch=.062*Math.cos(t*1.237)+.094*ss(0,.14,k)*ss(.38,.149,k)-.105*ss(.661,.903,k);
 const roll=.071*Math.sin(t*.974)+.082*Math.sin(a)*Math.sign(sway);
 return {x,y,z,yaw,pitch,roll};
}
// The second half of each breath turns silver. A well-timed answer
// carries the whole library. There is no minimum number to reach land.
const roofPulse=182,roofSilver=83,roofClose=143;
function roofLeft(p){
 return (1-p.progress)*(p.chart.span-roofOff-roofOn);
}
function roofCall(p){
 if(!p.leaving||p.launch)return null;
 const age=p.tick-p.depart,round=Math.floor(age/roofPulse);
 const at=age-round*roofPulse;
 const open=p.answer!==round&&at>=roofSilver&&at<=roofClose;
 if(!p.stanza||at>roofClose)return null;
 return {open,at,round};
}
function roofAnswer(p){
 const age=p.tick-p.depart;
 if(age%roofPulse===0)p.stanza=roofLeft(p)>Math.max(51,p.speed*1.19);
 if(p.boost>0)p.boost--;
 const q=roofCall(p);
 if(!q)return;
 if(q.at===roofSilver)onChime('inhale',p);
 if(q.open&&(p.grab||p.jump)){
    p.answer=q.round;p.strokes++;p.boost=215;onChime('answer',p);
 }
}
function roofSail(p){
 // A page gives the whale another reach of sky. Approach a hold
 // smoothly, and never require waiting for a cycle to come around.
 const goal=Math.min(1,.301+p.stamp*.247);
 const span=p.chart.span-roofOff-roofOn;
 const brake=p.strokes?37.14:19.06,left=Math.max(0,goal-p.progress)*span;
 const cruise=p.boost?87.71:p.leaving?42.68:31.24;
 const pace=Math.min(cruise,Math.sqrt(2*brake*left));
 p.speed+=clamp(pace-p.speed,-brake*STEP,brake*STEP);
 if(left<=p.speed*STEP+1e-6){p.progress=goal;p.speed=0;}
 else p.progress+=p.speed*STEP/span;
 p.body=roofWhale(p);
}
// Local +z points along the library toward its brass compass. The
// courier is facing the same way, so the right-hand roofs have -x.
function roofWorld(p,out={}){
 const b=p.body;
 const {x,y,z}=p.runner;
 libraryPoint(b,x,y,z,out);
 out.yaw=b.yaw+Math.PI+p.runner.heading;
 if(p.tick<roofMount){
    const t=p.tick/roofMount,u=ss(.326,.992,t),h=ss(0,.673,t);
    const a=p.start;
    out.x=lerp(a.x,out.x,u);out.z=lerp(a.z,out.z,u);
    out.y=lerp(a.y,out.y,h)+Math.sin(Math.PI*t)*14.271;
    out.yaw=a.yaw+angDiff(out.yaw,a.yaw)*ss(.04,.683,t);
 }else if(p.launch>0){
    // Curl out past the sextant while the letter is still climbing.
    const t=p.launch/roofLand,k=ss(0,1,t),f=p.chart.end;
    const turn=Math.sign(p.chart.sway)*5.72*ss(0,.328,t)*ss(1,.321,t);
    out.x=lerp(out.x,f.x,k)+Math.cos(b.yaw)*turn;
    out.z=lerp(out.z,f.z,k)-Math.sin(b.yaw)*turn;
    out.y=lerp(out.y,f.y,ss(.32,1,t))+Math.sin(t*Math.PI)*7.923;
    const yaw=Math.atan2(-p.chart.fx,-p.chart.fz);
    out.yaw+=angDiff(yaw,out.yaw)*ss(0,.51,t);
    out.yaw+=angDiff(p.chart.facing,out.yaw)*ss(.544,.986,t);
 }
 return out;
}
