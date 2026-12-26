/* Loose leaves and seed husks cost one draw call. They sample the same
   world wind, showers, thermal columns and land as the letter glider. */
const fallLeaves=(()=>{
 const limit=TOUCHY?75:148;
 const s=new Sheet(false);
 sprig(s,[-.54,0,0],0,1.08,.315,.06,0xffffff,0xefdfb6);
 s.tri([-.73,0,0],[-.36,.012,.04],[-.41,.01,-.04],0x89572f);
 const m=flock(s,limit,{crease:.18,shadow:false}),c=new THREE.Color();
 m.setColorAt(0,c);m.instanceColor.setUsage(THREE.DynamicDrawUsage);
 m.count=0;
 const R=rng(1217),bits=[],local=[];
 let rustle=0,beat=0,step=0,check=0,x0=0,z0=0;
 function loose(x,y,z,vx,vy,vz,ink,size){
   if(bits.length>=limit)return;
   bits.push({x,y,z,vx,vy,vz,ink,size,age:0,life:3.4+R()*6.7,
    phase:TAU*R(),sink:.74+R()*.72,spin:R()*5-2.5,pitch:0,yaw:R()*TAU,roll:R()-.5,rest:false});
 }
 function clear(){
    bits.length=0;m.count=0;rustle=step=beat=check=0;
 }
 function aroundEye(dt){
   const v=camera.position;
   check-=dt;
   if(check>0&&Math.abs(v.x-x0)+Math.abs(v.z-z0)<12)return;
   check=.55;x0=v.x;z0=v.z;local.length=0;
   for(let k=0;k<woodland.length;k++){
     if(k===0||k===4)continue;
     for(const tree of woodland[k].members){
       const d=(tree.x-v.x)**2+(tree.y-v.y)**2+(tree.z-v.z)**2;
       if(d>34*34)continue;
       local.push([tree,k]);
     }
   }
 }
 function shake(dt){
   beat-=dt;
   if(beat<=0&&local.length){
     const [b,k]=local[Math.floor(R()*local.length)];
     const angle=TAU*R(),c=treePalette[k][R()<.78?6:7];
     loose(b.x+Math.cos(angle)*b.r*.255,b.y+b.r*.34,b.z+Math.sin(angle)*b.r*.255,
       SKY.dx*1.5,R()*.3,SKY.dz*1.5,c,(k===3?.075:.107)+R()*.092);
     const rate=(.65+Math.min(7,local.length*.245))*(.61+SKY.u*.068);
     beat+=Math.max(.068,1/rate)*(CALM?2.8:1);
   }else if(!local.length)beat=0;
   if(!CALM&&mode==='play'&&turnAir.count&&P.speed>5.34){
      rustle-=dt;
      if(rustle<=0){
         // Only peel leaves off a crown the flying corner actually grazes.
         const tips=turnAir.tip.p;
         branches: for(const [b,k] of local)for(let i=0;i<=3;i+=3){
            const dx=tips[i]-b.x,dy=tips[i+1]-b.y-b.r*.34,dz=tips[i+2]-b.z;
            if(dx*dx+dy*dy+dz*dz>(.4*b.r+.72)**2)continue;
            for(let n=0;n<6;n++){
               const x=tips[i]+R()-.5,z=tips[i+2]+R()-.5;
               loose(x,tips[i+1]+R()-.5,z,P.vx*.183+R()-.5,.21+R(),P.vz*.183+R()-.5,
                 treePalette[k][R()>.31?6:7],.11+.14*R());
            }
            rustle=.148;break branches;
         }
      }
   }
   if(mode!=='play'||P.state!=='ground'||P.speed<2.1||CALM)return;
   step+=dt*P.speed;
   if(step<1.53)return;
   step%=1.53;
   const j=cellOf(P.x,P.z),mat=cMat[j];
   if(mat!==M_TURF&&mat!==M_STRAW&&mat!==M_BLOT||cFire[j]>.08||cChar[j]>.6||cWet[j]>.35)return;
   const f=mat===M_STRAW?0xffd961:mat===M_BLOT?0xbfd79b:0xb9ce53;
   const num=P.speed>7?4:2;
   for(let i=0;i<num;i++){
      loose(P.x+R()*.58-.29,P.y+.05,P.z+R()*.58-.29,
         R()*2-1-P.vx*.13,1.23+R()*1.76,R()*2-1-P.vz*.13,f,.04+R()*.084);
   }
 }
 function draw(dt,t){
   m.visible=mode==='play'||mode==='postcard'||mode==='photo'||mode==='ferry'||mode==='delivery';
   if(!m.visible)return;
   if(dt>0){
      aroundEye(dt);shake(dt);
      for(let i=bits.length-1;i>=0;i--){
        const b=bits[i];if(!moveFolioLeaf(b,dt,t,drawSlipstream.stir(b)))bits.splice(i,1);
      }
   }
   m.count=0;
   for(const b of bits){
      const d=camera.position;
      const distance=Math.hypot(d.x-b.x,d.y-b.y,d.z-b.z);
      const size=b.size*ss(0,.13,b.age)*ss(0,.96,b.life-b.age)*ss(.5,2.3,distance)*(1-ss(28,44,distance));
      if(size<.005)continue;
      Q4.setFromEuler(E3.set(b.pitch,b.yaw,b.roll));
      setInst(m,m.count,b.x,b.y,b.z,Q4,size);
      m.setColorAt(m.count++,c.setHex(b.ink));
   }
   m.visible=m.count>0;
   if(m.visible)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
 }
 return {draw,clear,hide:()=>m.visible=false};
})();
