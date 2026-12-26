/* The lanterns are mariners' signals. Their paper pivots from the
   outer eaves while the cages stay bolted to the bends in the roof. */
function vermLantern(s){
 const {navy,pine,light,gold,honey,ox,red,scarlet,fire,peach}=vermInk;
 s.ring(6,.048,-.39,.051,.03,honey,red)
  .ring(6,.29,-.49,.271,-.34,navy,pine)
  .ring(6,.53,-.551,.36,-.428,gold,honey);
 const rings=[[.39,-.512],[.723,-.836],[.885,-1.29],[.791,-1.886],[.47,-2.173]];
 for(let i=0;i<4;i++)s.ring(9,...rings[i],...rings[i+1],
     [red,scarlet,fire,red][i],[ox,peach,scarlet,ox][i],.093);
 s.ring(9,.877,-1.46,.884,-1.357,light,gold,.093)
  .ring(9,.861,-1.568,.878,-1.496,gold,honey,.093)
  .ring(9,.853,-1.129,.828,-1.08,gold,light,.093);
 s.ring(6,.389,-2.248,.514,-2.127,honey,gold)
  .ring(6,.288,-2.378,.336,-2.231,navy,pine);
 jewel(s,0,-2.53,0,.176,.219,.176,light,gold,6);
 s.ring(5,.207,-3.51,.064,-2.67,scarlet,red,.35);
 s.ring(5,.204,-3.5,.218,-3.617,honey,gold,.35);
 return s;
}
function vermSignal(s){
 const {navy,gold,light,honey,pine,jade,red,ox,mint}=vermInk;
 for(const d of [-1,1]){
    const rail=[[0,-1.42,3.15*d,.224],[0,-1.19,4.51*d,.262],[0,.78,5.585*d,.156],
       [0,1.77,6.131*d,.127],[0,2.22,6.582*d,.153],[0,2.397,7.261*d,.076]];
    vermRod(s,rail,[gold,pine,jade,honey],6);
    vermRod(s,[[0,-1.36,3.42*d,.127],[0,-.7,5.59*d,.179],[0,.52,5.913*d,.112],[0,1.23,5.81*d,.091]],
      [red,ox,gold],5);
    jewel(s,0,1.873,6.23*d,.288,.367,.279,light,gold,6);
    jewel(s,0,-.787,5.509*d,.221,.385,.191,mint,jade,6);
    vermPlume(s,[0,-1.249,4.71*d],[-1.79,-1.19,5.49*d],[-4.148,.22,6.146*d],
      .497,.28*d,[pine,navy,gold,jade]);
 }
}
function vermSignals(parent,m){
 const frame=new Sheet(false);vermSignal(frame);
 const posts=vermBatch(parent,m,frame,10),lights=vermBatch(parent,m,vermLantern(new Sheet(false)),20);
 const halo=chaseGlows(parent,11,86),a=new THREE.Matrix4(),b=new THREE.Matrix4(),c=new THREE.Matrix4(),p=new THREE.Vector3();
 const v={},spin=new THREE.Euler();
 return (bed,t)=>{
    halo.clear();
    const dusk=U.uDusk.value;
    for(let i=0;i<10;i++){
       const q=bed.joints[i];vermMatrix(a,q);
       posts.setMatrixAt(i,a);
       const bank=CALM?0:q.bank;
       for(let j=0;j<2;j++){
          const d=j?1:-1,n=i*2+j;
          const angle=CALM?-.241:-.286-.121*Math.sin(t*2.97+i*.83+j*.61);
          b.makeRotationFromEuler(spin.set(-bank*.817+.046*Math.sin(t*1.43+i*.58),t*.361+n,angle,'ZXY'));
          b.setPosition(0,2.31,7.051*d);
          c.multiplyMatrices(a,b);
          lights.setMatrixAt(n,c);
          p.set(0,-1.42,0).applyMatrix4(c);
          const bright=.38+dusk*.45+.16*Math.sin(2.4*t+i*.67);
          const same=i<4?0:i<7?1:2;
          const lit=burningBanks()>>same&1;
          lights.fx.setZ(n,bright*(lit?.78:.317));
          const dx=camera.position.x-p.x,dy=camera.position.y-p.y,dz=camera.position.z-p.z;
          const r=Math.hypot(dx,dy,dz);
          if(r<2.1||r>241)continue;
          const k=.96/r;
          const dist=1-ss(112,237,r),heat=(lit?.93:.73)*bright*dist;
          halo.dot(p.x+dx*k,p.y+dy*k,p.z+dz*k,6.14,0xff741c,heat);
          halo.dot(p.x,p.y,p.z,10.7,0xff7322,heat*.47);
       }
    }
    for(const q of bed.cars){
       const dx=camera.position.x-q.x,dy=camera.position.y-q.y,dz=camera.position.z-q.z;
       const far=1-ss(101,213,Math.hypot(dx,dy,dz));
       if(far<.01)continue;
       const d=dx*q.rx+dy*q.ry+dz*q.rz>0?1:-1;
       const hot=burningBanks()>>Math.floor(bed.cars.indexOf(q)/3)&1;
       for(let i=-2;i<=2;i++){
          lineOffset(q,i*2.59,4.154*d,-3.55,v);
          halo.dot(v.x,v.y,v.z,7.241,0xffab36,(.147+.234*dusk)*far*(hot?1.629:.588));
       }
    }
    halo.finish();
    posts.instanceMatrix.needsUpdate=lights.instanceMatrix.needsUpdate=lights.fx.needsUpdate=true;
 };
}
