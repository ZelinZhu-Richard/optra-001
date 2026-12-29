/* Dip a wing into the wind. The outer threads are tracing particles,
   not copies of the main line. Gold fire and the barrel roll draw their
   own wakes in the same space. Wind Sight makes the fine threads legible. */
const turnAir=makeLeafWake();
const drawSlipstream=(()=>{
 const wake=turnAir,stream=chaseInk(scene,6,8*(vortexSamples+2));
 const eye=camera.position,scratch=new Float64Array(3);
 stream.mesh.visible=false;
 const pale=[0xdffff9,0xfff6d0],dark=[0x76eced,0xffb174];
 function clear(){
    wake.time=-1;wake.count=0;stream.mesh.visible=false;
 }
 function nearEye(x,y,z){
    const a=x-eye.x,b=y-eye.y,c=z-eye.z;
    return ss(1.54,19.4,a*a+b*b+c*c);
 }
 function draw(dt,recordOnly=false){
    if(wingGlass.active){stream.mesh.visible=false;return;}
    const c=letter.sheet;
    const play=mode==='play'||mode==='photo'||mode==='postcard';
    if(!play||!c.initialized||!TK.root.visible||P.state!=='glide'||letter.open<.75){clear();return;}
    if(dt>0||wake.time<0){
       const row=emberMargins.row;
       const strength=P.flare>.1||rollPose()>.01?.065:1;
       const tip=wake.tip,prior=wake.prev;
       shedSection(tip,c,P,letter.mesh.matrixWorld.elements,letter.mesh.geometry.attributes.position.array,
         row[0][8],row[1][8],strength*ss(.75,1,letter.open));
       const moved=Math.hypot(prior.p[0]-tip.p[0],prior.p[1]-tip.p[1],prior.p[2]-tip.p[2]);
       leaveVortices(wake,clock,moved>3.4+dt*42||dt>.15);
    }
    if(recordOnly)return;
    stream.clear();
    const bright=windSight.on&&mode==='play';
    const letterhead=!bright&&(unsent.race?unsent.race.pennant:inWingRelay());
    const home=!bright&&!letterhead&&wickOnBag();
    const bands=bright?3:CALM?1:2,calm=CALM&&!bright;
    const life=bright?1.05:calm?.285:home?.93:.68;
    const fraction=Math.max(0,wake.time-wake.next+vortexPeriod);
    for(let side=0;side<2;side++)for(let band=0;band<bands;band++){
       const j=band*6+side*3;
       const ribbon=home?wickVoice(home.names[band?1:2*side]).color:0;
       const hue=ribbon||(letterhead?(band===0?0xffec93:side?0xff6f34:0x44e3b7):
          band===0?bright?dark[side]:pale[side]:band===2?dark[side]:0xfff9e2);
       const lit=home&&!calm;
       const width=lit?(band?.026:.054):letterhead&&band===0?.045:band===0?.0208:bright?.0128:.0111;
       let x=wake.tip.p[j],y=wake.tip.p[j+1],z=wake.tip.p[j+2];
       let a=0,r=0;
       for(let n=0;n<wake.count;n++){
          const s=wakeSection(wake,n),age=s.age+fraction;
          if(age>life)break;
          const scale=lit?Math.max(s.ink,.81):bright?Math.max(s.ink,.69):s.ink;
          const q=s.p,dx=s.wind[side*3],dy=s.wind[side*3+1],dz=s.wind[side*3+2];
          const X=q[j]+dx*fraction,Y=q[j+1]+dy*fraction,Z=q[j+2]+dz*fraction;
          const taper=1-ss(.06,life,age);
          const f=scale*nearEye(X,Y,Z)*taper;
          const opacity=f*(calm?.263:band===0?.97:bright||lit?.784:.47);
          const size=width*(.78+.39*scale)*taper;
          if(opacity>.009||a>.009){
             if(band===0&&!calm)stream.line(x,y,z,X,Y,Z,r*2.61,size*2.61,ribbon||dark[side],a*.24,opacity*.24);
             stream.line(x,y,z,X,Y,Z,r,size,hue,a,opacity);
             if(lit&&!band&&opacity>.09&&(Math.round((wake.time-age)*60)+side*7)%11===0)
                stream.star(X,Y,Z,.024*taper,.172*taper,0xfff4c2,opacity,.41+age*2.67);
          }
          x=X;y=Y;z=Z;r=size;a=opacity;
       }
    }
    stream.finish();
 }
 function stir(b){
   if(!wake.count||CALM||!stirFromLetter(wake,b,scratch))return null;
   return scratch;
 }
 return {draw,clear,stir};
})();
