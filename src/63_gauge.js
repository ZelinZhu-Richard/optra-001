/* A two-sided compass. North is the top of each dial, just like the
   island chart. Its arrow points downwind at the surface forecast. */
const windDial=(()=>{
 const s=new Sheet(false),spine=[0,0,.064];
 for(const sign of [1,-1]){
    const tip=[0,sign*(sign===1?2.51:1.49),.032];
    s.tri([-sign*.363,-sign*.28,0],tip,spine,sign>0?0xfd7841:0x96c4bb);
    s.tri(spine,tip,[sign*.363,-sign*.28,0],sign>0?0xffc979:0xf5f4d4);
 }
 s.at(0,0,.072,0,Math.PI*.5).ring(12,.419,0,.278,.101,0xbc5926,0xffd475,.067)
  .disc(12,.278,.101,0xffde77);
 const needle=flock(s,2,{crease:.24,shadow:false});
 const at=new Sheet(false).at(DOGEAR.x,DOGEAR.y,DOGEAR.z,DOGEAR.yaw);
 const centers=[1,-1].map(side=>at.T([-1.08,21.89,2.576*side]));
 return function(){
    needle.visible=Math.hypot(camera.position.x-DOGEAR.x,camera.position.z-DOGEAR.z)<233;
    if(!needle.visible)return;
    const turn=-Math.atan2(SKY.dx,-SKY.dz);
    for(const [i,b]of centers.entries()){
       Q4.setFromEuler(E3.set(0,DOGEAR.yaw+Math.PI*i,turn,'YXZ'));
       setInst(needle,i,b[0],b[1],b[2],Q4,1);
       needle.fx.setXYZW(i,0,0,.19+((journal.silk&1)?.43:0),0);
    }
    needle.instanceMatrix.needsUpdate=needle.fx.needsUpdate=true;
 };
})();
