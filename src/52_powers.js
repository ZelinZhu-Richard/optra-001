
/* Gifts work in the persistent adventure only. Count feathers spent, not
   feathers available, so winning on a mountainside grants the gift at once. */
const windSpan=1.58,quillSpan=.628,quillLaunch=.097,quillImpact=.288;
const islandFlight=()=>!!(trip.sling||trip.redStar||trip.wish||trip.stair||trip.north||trip.star||trip.hawk);
const canUseGifts=()=>isAdventure()&&trip.trial<0;
const hasGift=id=>canUseGifts()&&!!journal.duels[id];
const maxGusts=()=>hasGift('wyrm')?2:hasGift('kite')?1:0;
const feathersLeft=()=>Math.max(0,maxGusts()-trip.spent);
const guardiansHome=GUARDIANS.map(({shrine:[x,z]})=>({x,z,y:groundAt(x,z)}));
const nearestGuardian=()=>{
 if(!canUseGifts()||P.state!=='ground'||P.burning||P.carry||P.match>0||P.fade||P.stun>0||activeDelivery())return -1;
 return guardiansHome.findIndex(q=>Math.hypot(q.x-P.x,q.y-P.y,q.z-P.z)<3.24);
};
let onGift=()=>{};
function resetGifts(){
 clearSilk();clearMirror();trip.beat=trip.roost=0;trip.beaten=false;
 trip.firefly=null;IN.fan=0;
 Object.assign(trip,{spent:0,tailwind:0,resting:0,cut:null,queueWind:0,queueCut:0});
 trip.classRun=trip.redStar=trip.wish=trip.stair=trip.north=trip.star=trip.sling=trip.hawk=null;
 trip.sun=trip.swoop=trip.brush=trip.chord=trip.barrel=null;IN.roll=IN.gust=IN.slash=0;
}
function callTailwind(){
 if(P.state!=='glide'||P.stam<=0||P.burning>.3||trip.tailwind>.11||!feathersLeft())return false;
 trip.spent++;trip.tailwind=windSpan;
 P.vy=Math.max(P.vy,5.61);
 const a=IN.cam;
 P.vx-=Math.sin(a)*3.72;P.vz-=Math.cos(a)*3.72;
 onGift('wind');
 return true;
}
/* Use a dot product on the ground so a player looking up at the hanging
   parcel can still aim. The string itself must be visible past the fold. */
function canSnip(rope,x,y,z,yaw){
 if(!rope||rope.cut||!rope.t.letter||rope.t.gone)return false;
 const t=rope.t;
 const dx=t.x-x,dz=t.z-z,flat=Math.hypot(dx,dz);
 if(flat>16||flat>1.45&&(-dx*Math.sin(yaw)-dz*Math.cos(yaw))<flat*.65)return false;
 return Math.abs(t.y-y)<14&&clearLine(x,y,z,t.x,t.y+.42,t.z);
}
function quillTarget(x=P.x,y=P.y+1.26,z=P.z,yaw=IN.cam){
 const rope=ROPES.find(q=>canSnip(q,x,y,z,yaw));
 if(rope)return {rope,pieces:[]};
 const pieces=[];
 for(const h of PLANTS){
    if(h.kind!=='thicket'||h.gone)continue;
    const dx=h.x-x,dz=h.z-z,r=Math.hypot(dx,dz);
    if(r>10.27||Math.abs(h.y-y)>3.81||r>1.42&&-dx*Math.sin(yaw)-dz*Math.cos(yaw)<r*.611)continue;
    const length=Math.hypot(dx,h.y-y,dz);
    // Allow for the crumpled outer edge of the thicket itself.
    if(length>h.r*1.6&&rayHit(x,y,z,dx/length,(h.y-y)/length,dz/length,length)<length-h.r*1.58)continue;
    pieces.push(h);
 }
 return pieces.length?{rope:null,pieces}:null;
}
function cutGoal(target,cut){
 if(!target)return null;
 if(target.rope){
   const t=target.rope.t;
   return {x:t.x,y:t.y+.64,z:t.z};
 }
 const h=target.pieces.reduce((a,b)=>horiz(a,cut)<horiz(b,cut)?a:b);
 return {x:h.x,y:h.y+.24,z:h.z};
}
function cutNow(cut){
 const target=quillTarget(cut.x,cut.y,cut.z,cut.yaw);
 if(!target)return;
 const {rope,pieces}=target;
 cut.to=cutGoal(target,cut);
 if(rope){
    rope.cut=1;rope.heat=rope.lit=0;poke(rope.t);
    sfx('snap',cut.to.x,cut.to.y,cut.to.z);puff(cut.to.x,cut.to.y,cut.to.z,12,'scrap');
    onGift('rope');return;
 }
 for(const h of pieces){
    Object.assign(h,{burning:0,heat:0,hot:0,fuel:0,gone:1,goneT:0});
    h.onAsh();puff(h.x,h.y+.24,h.z,13,'scrap');
 }
 onGift('thorns');
}
function useGifts(dt){
 const gust=IN.gust,slash=IN.slash;
 IN.gust=IN.slash=0;
 if(!canUseGifts()){
   trip.queueWind=trip.queueCut=0;
   return;
 }
 if(P.state==='ground'&&P.fade<=0&&!P.on){
   if(trip.spent&&trip.resting<1.46){
     trip.resting+=dt;
     if(trip.resting>=1.45){trip.spent=0;onGift('ready');}
   }
 }else trip.resting=0;
 if(P.state!=='glide')trip.tailwind=0;
 else trip.tailwind=Math.max(0,trip.tailwind-dt);
 const free=!P.carry&&!P.fade&&P.stun<=0&&P.match<=0;
 // Accept a press just before the glider opens or the boots land.
 // No buffering while stunned, carrying a parcel or already swinging.
 const flying=P.state==='glide',air=P.state==='air',land=P.state==='ground';
 trip.queueWind=free&&(air||flying)&&feathersLeft()&&trip.tailwind<=.11?
   (gust?.166:Math.max(0,trip.queueWind-dt)):0;
 trip.queueCut=free&&(air||land)&&!trip.cut&&hasGift('seal')?
   (slash?.166:Math.max(0,trip.queueCut-dt)):0;
 if(trip.queueWind&&flying){
   callTailwind();trip.queueWind=0;
 }
 if(trip.queueCut&&land){
   trip.queueCut=0;
   const cut=trip.cut={age:0,yaw:IN.cam,x:P.x,y:P.y+1.27,z:P.z,to:null};
   cut.to=cutGoal(quillTarget(cut.x,cut.y,cut.z,cut.yaw),cut);
   onGift('blade');
 }
 const q=trip.cut;
 if(!q)return;
 if(!free||P.state!=='ground'){trip.cut=null;return;}
 if(q.age<quillImpact&&q.age+dt>=quillImpact)cutNow(q);
 q.age+=dt;
 if(q.age>=quillSpan)trip.cut=null;
}
function windForce(dt,air){
 if(!trip.tailwind||!canUseGifts())return;
 const k=ss(0,.72,trip.tailwind)*ss(0,.22,windSpan-trip.tailwind+.064);
 const a=IN.cam;
 // A dive turns much of the lift into forward speed.
 const forward=(8.35+P.dive*11.61)*k;
 air.x-=Math.sin(a)*forward;
 air.z-=Math.cos(a)*forward;
 const updraft=Math.max(0,14.27*k-air.y);
 air.y+=updraft;air.lift+=updraft;
}


/* Run a finger along the warm fold. Holding the sprint key bleeds the
   stored heat into speed. Keep the letter open and ease off to save some.
   A single hold can never turn into a dive at the end of the burst. */
const bankSeconds=3.85;
const hasEmbers=()=>P.state==='glide'&&(P.bank>=.185||P.flare>.12);
function rideEmbers(dt,air,moving){
 if(trip.trial>=0){P.flare=P.bank=0;P.feathered=false;return 0;}
 if(!IN.sprint)P.feathered=false;
 const fire=ss(4.81,10.58,air.fire);
 const burn=IN.sprint&&moving>.1&&(P.bank>=.185||P.feathered&&P.bank>0);
 if(burn){
   if(!P.feathered)sfx('flare');
   P.feathered=true;
   P.bank=Math.max(0,P.bank-dt);
 }else if(!P.feathered&&!IN.sprint&&fire>0){
   const before=P.bank;
   P.bank=Math.min(bankSeconds,P.bank+dt*fire*1.282);
   if(before<.185&&P.bank>=.185)sfx('warm');
 }
 const share=burn?ss(0,.44,P.bank):0;
 P.flare=damp(P.flare,share,burn?9:7,dt);
 if(P.flare<.001)P.flare=0;
 if(P.flare>0){
   const heat=Math.max(0,3.64*P.flare-air.y)*P.flare;
   air.hot+=heat;air.y+=heat;
 }
 return P.flare;
}
