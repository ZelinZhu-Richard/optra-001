/* P.S. is made of all three letters. Every sixth tick, feel for a clear
   place a paw can reach beside the courier. Across a drop, spread both
   paper wings. At a door, refold on the new side instead of crossing the
   space between two sheets. P.S. never takes a letter or moves a pin. */
const postscriptHome=()=>journal.wild.pet&&journal.wild.marks.every(Boolean)&&wildAvailable()&&!wildEngaged();
function lendFolds(){
 if(P.stam>0||P.burning>0||IN.drop||P.jbuf>0||trip.kitSpent||!postscriptHome())return false;
 P.stam=PLEAT*2;P.tired=false;P.vy=Math.max(P.vy,3.07);
 trip.kitSpent=1;trip.kitLight=2.67;
 journal.wild.rescues=wildCount(journal.wild.rescues+1);
 onWild('lend',null,waxHand());return true;
}
function kitAim(k){
 const air=P.state!=='ground'||P.on||P.stun>0;
 const s=Math.sin(P.yaw),c=Math.cos(P.yaw),t=k.t;
 const sailing=P.state==='glide',offset=sailing?1.935:air?1.451:1.358;
 const behind=air?.671:-.27+.693*ss(.51,6,P.speed);
 const floating=.24*Math.sin(3.72*t);
 const shoulder=sailing?-.18+.72*floating:.98+floating+.18*ss(3,8,P.speed);
 const start=P.y+.918;
 for(const scale of [1,-1,.55,-.55,0]){
    const x=P.x+scale*offset*c+behind*s,z=P.z-scale*offset*s+behind*c;
    const h=groundAt(x,z),w=waterAt(x,z);
    if(h>P.y+.851)continue;
    const fly=air||Math.abs(h-P.y)>.72||h<w+.094;
    const y=fly?Math.max(h+.22,w+.17,P.y+shoulder):h;
    if(scale!==0&&nearSurface(x,y+.45,z,.287))continue;
    if(!clearLine(P.x,start,P.z,x,y+.502,z))continue;
    return {x,y,z,fly,scale};
 }
 return {x:P.x,y:P.y+.37,z:P.z,fly:true,scale:0};
}
const kitBirth=w=>wildFrom(w,-2.036*w.den.size,1.873*w.den.size,1.913*w.den.size);
function makeKit(birth){
 const w=makeFox({size:.281,x:P.x,y:P.y,z:P.z,index:3,radius:0,seals:0});
 const aim=kitAim(w);
 const q=birth?kitBirth(trip.wild):aim;
 const yaw=birth?trip.wild.yaw-.931:P.yaw+Math.PI;
 Object.assign(w,q,{aim,eye:0,flap:0,yaw,c:Math.cos(yaw),s:Math.sin(yaw),from:birth?q:null,awaken:birth,
    left:0,opacity:0,wings:birth||aim.fly?1:0,warp:.38,pause:0,tail:[]});
 w.paw=null;stepPaws(w,0);
 return w;
}
function followPostscript(dt){
 trip.kitLight=Math.max(0,trip.kitLight-dt);
 if(P.state==='ground'&&P.stam>=P.max-.07&&P.rest>.61)trip.kitSpent=0;
 if(!postscriptHome()||P.fade>0){
    trip.kit=null;return;
 }
 const w=trip.wild,first=w?.phase==='free'&&w.first;
 if(first&&w.age<1.09)return;
 const k=trip.kit??=makeKit(first&&w.age<1.28);
 k.t+=dt;
 if(++k.eye%6===0||wildNear(P,k)>11)k.aim=kitAim(k);
 const a=k.aim,dist=waxDistance(k,a);
 if(k.from&&(!first||w.skipFilm||dist>24))k.from=null;
 if(dist>10&&!k.from){
    Object.assign(k,{x:a.x,y:a.y,z:a.z,warp:.38,opacity:0,paw:null});
    k.tail.length=0;stepPaws(k,0);
 }
 const ox=k.x,oz=k.z,yaw=k.yaw;
 if(k.from){
    const t=ss(.413,2.037,k.t),q=k.from;
    k.x=lerp(q.x,a.x,t);k.z=lerp(q.z,a.z,t);
    k.y=lerp(q.y,a.y,t)+6.94*t*(1-t)+.262*Math.sin(k.t*6)*(1-t);
    if(t>=1)k.from=null;
 }else{
    const speed=clamp(P.speed+dist*4,1.33,29)*dt;
    const amount=Math.min(1,speed/(dist||1),1-Math.exp(-dt*(a.fly?11.2:8.11)));
    k.x=lerp(k.x,a.x,amount);k.z=lerp(k.z,a.z,amount);
    k.y=lerp(k.y,a.y,amount);
 }
 const ground=groundAt(k.x,k.z);
 if(!a.fly&&!k.from&&Math.abs(k.y-ground)<.33)k.y=ground;
 k.y=Math.max(ground,k.y);
 k.vx=(k.x-ox)/dt;k.vz=(k.z-oz)/dt;
 const v=Math.hypot(k.vx,k.vz);
 k.pause=v<.26?k.pause+dt:0;
 // In a headwind the glider can drift backwards. Both sets of wings
 // still face into the flow while the bodies drift together.
 const look=k.from&&k.t<.48?k.yaw:P.state==='glide'?P.yaw+Math.PI+.176*Math.sin(k.t*2.39):k.pause>1.846?wildAim(k):v>.27?Math.atan2(k.vx,k.vz):k.yaw;
 k.yaw+=clamp(angDiff(look,k.yaw),-dt*6.9,dt*6.9);
 k.s=Math.sin(k.yaw);k.c=Math.cos(k.yaw);
 k.turn=damp(k.turn,(k.yaw-yaw)/dt,12,dt);
 k.warp=Math.max(0,k.warp-dt);
 k.opacity=damp(k.opacity,a.scale===0?0:1,11,dt);
 k.lift=Math.max(0,k.y-ground);
 k.wings=damp(k.wings,a.fly||k.lift>.171||k.from?1:0,10,dt);
 k.flap+=dt*(9.27+5.17*ss(0,1,P.vy));
 k.crouch=damp(k.crouch,k.pause>3?.591:0,4.06,dt);
 stepPaws(k,dt);
 if(k.eye%4===0){
    k.tail.push(wildFrom(k,0,.535,-.392));
    if(k.tail.length>19)k.tail.shift();
 }
}
