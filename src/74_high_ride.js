/* A soft chase over the player's own island. Sample ahead of the seat
   so the next turn is visible before the courier has to lean. */
function nightFrame(r){
 const t=nightTime(r),d=r.back?-1:1;
 const m=nightTrack(t+51*d),fly=nightFade(t);
 const tall=ss(1.43,.491,camera.aspect);
 const back=lerp(5.487,13.34+4.871*tall,fly);
 const pull=CALM?0:nightLift(r);
 const yaw=Math.atan2(-m.dx*d,-m.dz*d);
 const slope=clamp(m.rise*d,-.442,.431)*fly;
 const turn=CALM?0:r.turn*.116*fly;
 const lamp=r.back&&supperBook().home&&nightLamps.find(a=>r.tick>=a.begin-47&&r.tick<=a.end+28);
 const s=Math.sin(yaw),c=Math.cos(yaw),height=lerp(2.62,4.897+1.47*tall,fly);
 let x=P.x+s*back+c*turn,z=P.z+c*back-s*turn;
 let y=P.y+height-slope*back-pull*1.283;
 const look=lerp(4.331,14.13,fly);
 const q={x:P.x-s*look,y:P.y+lerp(1.42,-1.213,fly)+slope*look,z:P.z-c*look};
 if(lamp){
    const b=nightLampLook(r,lamp,tall);
    const {k}=b;
    x=lerp(x,b.x,k);y=lerp(y,b.y,k);z=lerp(z,b.z,k);
    q.x=lerp(q.x,b.aim.x,k);q.y=lerp(q.y,b.aim.y,k);q.z=lerp(q.z,b.aim.z,k);
 }
 if(!CALM&&r.tick<nightEase&&(!r.back||r.tick>170)){
    const pass=ss(256,2,r.tick)*(r.back?ss(170,215,r.tick):1);
    x+=pass*c*3.142;z-=pass*s*3.142;y+=2.188*pass;
 }
 const fov=lerp(59,67.45+13.112*tall,fly)+3.37*pull;
 camera.position.set(x,y,z);camera.lookAt(q.x,q.y,q.z);
 if(!CALM)camera.rotateZ(-r.turn*.0041);
 if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
 CAM.yaw=P.yaw;CAM.pitch=-.147;CAM.idle=1;
 CAM.tx=P.x;CAM.ty=P.y+1.178;CAM.tz=P.z;CAM.dist=back;
}
// Frame the courier and the actual lantern in one shot. Build a
// shoulder boom perpendicular to the sightline so the lower lamps
// clear the moth's wings, even as Mora climbs past the train.
function nightLampLook(r,lamp,tall){
 const caught=r.sent&1<<lamp.i;
 const after=caught&&r.last===lamp.i?ss(26,125,r.flash):caught?0:1;
 const k=ss(lamp.begin-47,lamp.begin+72,r.tick)*ss(lamp.end+28,lamp.end-62,r.tick)*after;
 const p=nightLamp(lamp,r.tick);
 const x=p.x-P.x,y=p.y-P.y-1,z=p.z-P.z,d=Math.hypot(x,y,z),ground=Math.hypot(x,z);
 const dx=x/ground,dz=z/ground,up=y/d;
 const side=3.613-1.314*tall,back=7.764+tall*3.371,lift=4.786+Math.max(0,up)*3.18+tall*.561;
 const run=-(ground/d*back+lift*up);
 return {k:CALM?0:k,x:P.x+dx*run-dz*side,y:P.y+1-back*up+lift*ground/d,z:P.z+dz*run+dx*side,
    aim:{x:P.x+x*12/d,y:P.y+1+y*12/d,z:P.z+z*12/d}};
}
function supperDusk(){
 if(!supperOpen()||!['play','photo','pause'].includes(mode)||islandCompany)return 0;
 if(nightFlying())return ss(0,679,nightTime(nightFlying()));
 return ss(104,49,distanceTo(P,supper));
}
function nightLight(u){
 const r=nightFlying(),a=r?nightTime(r):nightSpan;
 const evening=ss(893,2541,a),moon=ss(2920,5142,a);
 const hue=(key,apricot,rose,blue)=>{
    tmpA.setHex(apricot).lerp(tmpB.setHex(rose),evening).lerp(tmpB.setHex(blue),moon);
    key.lerp(tmpA,u);
 };
 hue(U.uSky0.value,0xffd892,0xff9362,0xe9929a);
 hue(U.uSky1.value,0xe87376,0x95306e,0x435394);
 hue(U.uSky2.value,0x28608d,0x372665,0x151941);
 hue(scene.fog.color,0xeeb890,0xf68069,0x70518d);
 hue(sun.color,0xffe8bc,0xffd491,0xffd1a5);
 hue(hemi.color,0xe9dbff,0xd0baff,0xaca7ea);
 hue(hemi.groundColor,0xffb974,0xdd827e,0xa26481);
 sun.intensity=lerp(sun.intensity,3.781-1.229*moon,u);
 hemi.intensity=lerp(hemi.intensity,1.641,u);
 scene.fog.near=lerp(scene.fog.near,47,u);
 scene.fog.far=lerp(scene.fog.far,521,u);
 U.uSun.value.lerp({x:.712,y:.396,z:.549},u).normalize();
 polarInk.value=Math.max(polarInk.value,u*moon*.545);
}
function nightArc(a,r,star){
 const {lines,shine}=a,c=moraInk;
 const until=nightUntil(r,star);
 if(until>1184||until<-136)return;
 const p=nightHoop(star),t=CALM?0:r.tick/120;
 const u=ss(1184,677,until)*ss(-137,-51,until);
 const got=r.caught&1<<star.i;
 const bright=star.high?c.glass:c.light,col=star.high?c.sea:c.honey;
 const scale=3.117+(got?3.64*ss(0,-86,until):0);
 const point=(theta,rad)=>{
    const offset=rad*Math.sin(theta);
    return [p.x-p.dz*offset,p.y+rad*Math.cos(theta),p.z+p.dx*offset];
 };
 const step=TAU/54;
 for(let j=0;j<54;j++){
    const i=j*step+t*.293;
    const A=point(i,scale),B=point(i+step,scale);
    lines.line(...A,...B,.347,.328,col,.947*u);
    lines.line(...A,...B,.064,.064,bright,u);
    if(!(j%3)){
       const tip=point(i,scale*(j%9?1.144:1.446));
       lines.line(...A,...tip,.157,.019,bright,u);
       if(!(j%9))shine.dot(...A,3.642,col,.773*u);
    }
    if(j%9<6)lines.line(...point(i,scale*.854),...point(i+step,scale*.854),.068,.063,bright,.81*u);
 }
 if(star.high)for(const h of [1.47,2.18]){
    const top=[p.x,p.y-h,p.z];
    for(const d of [-1,1]){
       const x=d*p.dz*1.391,z=-d*p.dx*1.391;
       lines.line(p.x+x,p.y-h-1.04,p.z+z,...top,.053,.237,c.glass,u);
    }
 }
 lines.star(p.x,p.y,p.z,.31,1.681,bright,u,t,3);
 shine.dot(p.x,p.y,p.z,8.176,bright,.654*u);
 if(got)for(let j=0;j<18;j++){
    const x=point(j*2.39+t,scale*((j%6)*.311+.713));
    lines.star(...x,.096,.61,bright,u,j*.713,2);
 }
}
function nightTrackInk(a,r){
 const {lines,shine}=a,c=moraInk;
 const t=nightTime(r),sign=r.back?-1:1,up=nightLift(r);
 for(const star of supperStars)nightArc(a,r,star);
 for(const d of [-1,1]){
    let prior;
    for(let i=0;i<48;i++){
       const v=t+sign*(i-6)*16.41;
       if(v<0||v>nightSpan)continue;
       const q=nightTrack(v);
       const offset=(10.261+.427*Math.sin(v*.0127))*nightBank(v)*d;
       const pt=[q.x-q.dz*offset,q.y-1.649,q.z+q.dx*offset];
       const u=ss(48,19,i)*ss(0,4,i)*nightBank(v);
       if(prior)lines.line(...prior,...pt,.061,.068,c.light,.602*u);
       if(i%3===0){
          lines.star(...pt,.109,.449,c.light,u,v,2);
          if(i<30)shine.dot(...pt,3.6,c.honey,u*.46);
       }
       prior=pt;
    }
 }
 if(!CALM)for(let j=0;j<35;j++){
    const along=(r.tick*(.004+j%4*.00071)+j*.618034)%1;
    const m=nightTrack(t+sign*(274-347*along));
    const angle=j*2.3911,q=Math.sin(angle)*(j%11+3.71);
    const x=m.x-m.dz*q,y=m.y+Math.cos(angle)*(j%9+4.1),z=m.z+m.dx*q;
    const tail=sign*(.817+up*2.971);
    lines.line(x,y,z,x+m.dx*tail,y+tail*m.rise,z+m.dz*tail,.084,0,j%3?c.light:c.glass,moraFlourish(along)*.775,0);
 }
 if(r.aim)solarWake(r.aim,true);
 if(r.shot)solarWake(r.shot);
}
