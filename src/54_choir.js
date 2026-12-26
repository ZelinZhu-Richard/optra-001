/* Kites held up by the pressure of the Rookery organ. Each vibrating skin
   throws a courier back into the wind. Once airborne, keep the real glider,
   weather and collision solver. The player's hands always steer the letter. */
const inChoir=()=>isPassage('rook')&&passage.stage==='run';
const choirPath=[
 // Local right, towards home, altitude, radius, sway, optional gold target
 [0,18,60,8.8,0,0],
 [2,46,66,10.17,.9,0],
 [35,53,75,9.62,2.75,1],
 [62,32,85,9.38,2.07,0],
 [65,-7,94,9.74,3.69,2],
 [47,-39,105,9.18,2.81,0],
 [12,-56,115,9.62,4.82,4],
 [-22,-37,125,11.27,3.26,0]
].map(([u,v,y,r,sway,gem],i)=>{
 const m=postSite(rookGap,u,v);
 return {x:m.x,y,z:m.z,r,sway,i,gem};
});
function liftedKite(i,t,out={}){
 const k=choirPath[i];
 const a=k.i*2.36+t*(.619+.051*(k.i%3));
 out.x=k.x+k.sway*Math.cos(a);
 out.z=k.z+k.sway*.786*Math.sin(.772*a);
 out.y=k.y+(i?1.068*Math.sin(t*.935+1.472*i):0);
 out.r=k.r;out.gem=k.gem;out.i=i;
 return out;
}
const kiteAim=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
function aimKite(p){
 liftedKite(p.stamp+1,p.elapsed,p.target);
 p.compass=kiteAim(P,p.target);
 p.gap=horiz(P,p.target);
 p.height=P.y-p.target.y;
}
function choirHeading(p,calm=false){
 const correction=angDiff(p.compass,p.chase);
 return p.chase+clamp(correction,-.62,.62)*ss(8.2,26,p.gap)*(calm?.32:.63);
}
function kiteLaunch(p,miss=false){
 const q=liftedKite(p.stamp,p.elapsed);
 Object.assign(P,{x:q.x,z:q.z,y:q.y+.07,state:'ground',vy:0,vx:0,vz:0,
   px:q.x,py:q.y,pz:q.z,wet:0,stam:P.max,tired:false,speed:0,bank:0,flare:0,
   ny:1,nx:0,nz:0,dive:0,fade:0,cool:0,airT:0,jbuf:0,coy:.08,on:null,stun:0});
 Object.assign(p,{target:{},launch:q,ready:true,flight:0,outside:0,swoop:0,
    tail:0,drop:false,crest:false,still:0,timeout:miss?.83:0});
 aimKite(p);
 IN.cam=P.yaw=p.chase=p.compass;
 IN.x=IN.y=0;IN.sprint=false;clearHandPress();
 if(miss){p.resets++;onChime('relaunch',p);}
}
function soundKite(p){
 p.ready=false;p.started=true;p.flight=0;p.swoop=0;p.drop=false;
 p.tail=1.119;p.crest=false;p.still=0;
 aimKite(p);
 P.yaw=p.chase=p.compass;
 const impulse=(p.stamp?13.42:10.85);
 P.vx=-Math.sin(P.yaw)*impulse;P.vz=-Math.cos(P.yaw)*impulse;
 P.vy=p.stamp?22.42:21.16;P.dive=P.coy=P.jbuf=P.airT=0;
 P.jumped=1;P.stam=P.max;P.tired=false;P.rest=1;
 setState('glide');onChime('chord',p);
}
function choirInput(p){
 const walk=Math.hypot(IN.x,IN.y),hit=IN.jump||IN.use;
 if((IN.grab||IN.drop)&&p.timeout<=0&&!p.ready){
    kiteLaunch(p,true);return;
 }
 if(p.ready){
    if(hit||walk>.078)soundKite(p);
 }else if(hit&&p.flight>.48){
    // Fold the wingtips. Steering remains possible during the fall.
    p.drop=true;p.tail=0;
    onChime('dive',p);
 }
 IN.sprint=false;
 clearHandPress();IN.gust=IN.slash=0;
}
function choirLift(dt,air,walk){
 const p=passage;
 if(!inChoir()||p.ready)return;
 p.flight+=dt;p.tail=Math.max(0,p.tail-dt);
 // The vibrating instrument shelters the paper from most of the
 // cross-wind. The remaining drift is the day's actual forecast.
 const lift=ss(.03,.744,p.tail);
 const k=ss(.01,.84,p.flight);
 const flow=(1-k)*5.21+p.tail*1.79;
 air.x=air.x*.211-Math.sin(P.yaw)*flow;
 air.z=air.z*.211-Math.cos(P.yaw)*flow;
 // Relax the stick to hover. Braking is independent of rendering rate.
 if(p.flight>.56&&walk<.13){
    const slow=Math.exp(-4.03*dt);
    P.vx*=slow;P.vz*=slow;
    air.x+=Math.sin(P.yaw)*1.53;
    air.z+=Math.cos(P.yaw)*1.53;
 }
 p.swoop=damp(p.swoop,p.drop?1:0,9.41,dt);
 air.lift=21.33*lift;
 air.y=air.lift-1.37*(1-lift)-p.swoop*12.37;
 P.vy-=dt*11.19*p.swoop;
}
function choirStep(p,dt){
 if(p.ready){
    const q=liftedKite(p.stamp,p.elapsed,p.launch);
    Object.assign(P,{x:q.x,y:q.y+.04,z:q.z,state:'ground',wet:0,vx:0,vy:0,vz:0,on:null,airT:0,ny:1,stam:P.max});
    aimKite(p);
    return;
 }
 const m=p.target;
 aimKite(p);
 p.crest=P.vy<=0||p.crest;
 p.outside=p.gap>64?p.outside+dt:0;
 const below=P.y<m.y-1.67&&p.flight>.72&&P.vy<0;
 if(p.outside>1.41||below||P.fade>0||P.stun>0||P.state!=='glide'||p.flight>22){
    kiteLaunch(p,true);return;
 }
 const high=P.y-m.y;
 if(P.vy>0||p.gap>m.r||high>.132||high<-.89)return;
 const medal=m.gem&&p.gap<3.48;
 if(medal)p.marks|=m.gem;
 p.launch={...m};
 p.last={x:P.x,y:m.y,z:P.z,at:p.elapsed,seal:!!medal};
 p.stamp++;p.flash=1.28;p.timeout=.33;P.y=m.y+.14;
 if(p.stamp===choirPath.length-1){
    Object.assign(P,{vx:0,vy:0,vz:0,speed:0,yaw:kiteAim(P,rookGap),state:'ground'});
    onChime('land',p);finishCall();return;
 }
 soundKite(p);
}
seaCalls.set('rook',{
 post:rookGap,name:'The Sky Choir',start:kiteLaunch,input:choirInput,step:choirStep,
 call:'Play the wind organ',hint:'Climb to the brass nest and fly from kite to kite.'
});
