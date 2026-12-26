/* A circuit around South Bell. Move the gate centre across the line
   between its buoys, never the terrain beneath. All positions here are
   in the same coordinates used by the boat, the camera and the chart. */
const belfry=seaStop('bell');
const bellCourse=[
 [-86,88,2],[-59,98,4],[-31,89,3],[0,86,5],
 [32,92,6],[66,114,5],[94,109,3],[124,85,6],
 [154,81,4],[186,93,6],[216,101,4],[244,91,5]
].map(([deg,r,swing],i)=>{
 const a=deg*DEG;
 return {x:belfry.x+r*Math.cos(a),z:belfry.z+r*Math.sin(a),swing,
    n:i,medal:i%4===2?1<<(i>>2):0,r:i<3?12.62:i%4===2?11.34:10.72};
});
for(const [i,q] of bellCourse.entries()){
 const a=bellCourse.at(i-1),b=bellCourse[(i+1)%bellCourse.length];
 const yaw=Math.atan2(a.x-b.x,a.z-b.z);
 q.yaw=yaw;q.dx=-Math.sin(yaw);q.dz=-Math.cos(yaw);
}
function bellGate(i,t,out={}){
 const q=bellCourse[i];
 const h=t*(.71+.027*i)+i*1.37;
 const d=q.swing*(Math.sin(h)*.74+Math.sin(h*.42)*.26);
 out.x=q.x-q.dz*d;out.z=q.z+q.dx*d;
 out.y=seaLevel(out.x,out.z);out.yaw=q.yaw;
 out.r=q.r;out.medal=q.medal;out.n=i;
 return out;
}
function bellLaunch(p,missed=false){
 const i=p.stamp,q=bellGate(i,p.elapsed);
 const prev=bellGate(i===0?bellCourse.length-1:i-1,p.elapsed);
 // A reset goes all the way back to the last gate. It cannot skip
 // the turn and shorten the course, even on the final leg.
 const u=missed?0:.066;
 const stamina=missed?P.stam:P.max;
 const x=lerp(prev.x,q.x,u),z=lerp(prev.z,q.z,u);
 const yaw=Math.atan2(x-q.x,z-q.z);
 Object.assign(P,{x,z,y:0,yaw,vx:0,vy:0,vz:0,fade:0,stun:0,wet:.02,
   stam:stamina,tired:stamina<=0,cool:0,on:null,carry:null,match:0,state:'swim',rest:1});
 IN.cam=yaw;IN.sprint=false;IN.y=IN.x=0;clearHandPress();
 setSail(true);
 p.timeout=missed?1.26:.12;p.still=0;p.outside=0;
 p.target=bellGate(i,p.elapsed);
 p.from={x:P.x,y:P.y,z:P.z,yaw:P.yaw};
 if(missed){
   p.resets++;
   onChime('relaunch',p);
 }
}
function bellInput(p){
 if(IN.grab||IN.drop){
    if(p.timeout<=0)bellLaunch(p,true);
    clearHandPress();
 }
 if(skiff.catching){
    // During a lap the hull always reopens under the courier on landing.
    IN.jump=0;IN.use=0;
 }
 if(!p.started&&IN.y>.025)p.started=true;
}
function bellStep(p,dt){
 const i=p.stamp,q=bellCourse[i],a=bellGate(i,p.elapsed,p.target);
 const dx=P.x-a.x,dz=P.z-a.z,along=q.dx*dx+q.dz*dz,cross=dx*q.dz-dz*q.dx;
 const dist=Math.hypot(dx,dz);
 const sailing=isSailing()||skiff.catching&&P.state==='air';
 p.outside=!sailing||dist>106? p.outside+dt:0;
 if(p.outside>(sailing?1.65:.27)||P.fade>0){bellLaunch(p,true);return;}
 if(!p.started||!sailing)return;
 p.still=skiff.speed<1.4||along>2.48||dist>63?p.still+dt:0;
 if(Math.abs(along)>2.26||Math.abs(cross)>q.r+.16)return;
 const seal=q.medal&&Math.abs(cross)<5.91&&P.state==='air'&&P.y>a.y+1.11;
 if(seal)p.marks|=q.medal;
 p.last={...a,at:p.elapsed,seal:!!seal};
 p.stamp++;p.flash=.92;p.still=0;p.outside=0;
 P.stam=Math.min(P.max,P.stam+(seal?40:16));
 if(P.stam>.29*P.max)P.tired=false;
 onChime('gate',p);
 if(p.stamp===bellCourse.length){finishCall();return;}
 bellGate(p.stamp,p.elapsed,p.target);
}
seaCalls.set('bell',{
 post:belfry,name:'The Bronze Run',start:bellLaunch,input:bellInput,step:bellStep,
 objective:'Sail through the twelve festival gates around South Bell.',
 call:'Ring the bronze bell',hint:'Visit the belfry for a race through the tide gates.'
});
