/* A tiny return flight over the real burning wick. The bird belongs to
   the shot and never moves the swallow leading a trail on the island. */
let summitStage=null;
function summitBuild(){
 const root=branch(scene),bird=swallow.root.clone();
 root.add(bird);bird.visible=true;
 const aura=bird.children.find(o=>o.isSprite);
 aura.material=aura.material.clone();aura.material.depthTest=true;
 return {root,bird,aura,banks:summitClouds(root),lines:chaseInk(root,11,1816),shine:chaseGlows(root,12,232)};
}
function summitRise(v,t,f,d){
 const {bird:b,aura,lines,shine}=v;
 const h=f.bird,k=ss(5.674,5.167,t);
 const lift=ss(1.351,2.424,t),reach=ss(2.47,4.072,t);
 const scale=(.78+1.18*lift+.561*reach)*k;
 b.position.set(h.x,h.y,h.z);
 b.visible=k>0;b.scale.setScalar(scale);
 const wave=Math.sin(12.81*t-.93);
 b.rotation.set(.166+.393*Math.sin(3.712*t)*(1-reach)+reach*.861,
    f.a+Math.PI+d*(.724*ss(0,.698,t)-.79*ss(.72,1.329,t)+2.56*ss(2.49,4.239,t)),
    -.274*d*Math.sin(3.137*t),'YXZ');
 const flap=.153+.798*wave;
 b.children[0].rotation.z=-flap;b.children[1].rotation.z=flap;
 aura.material.opacity=.29+.1*wave;
 const flare=ss(.11,1.084,t);
 shine.dot(h.x,h.y,h.z,3.479*scale,0xffa12e,k*.436);
 lines.star(h.x,h.y,h.z,.023*scale,.25*scale,0xffffba,k*.72,1.921*t);
 for(const s of [-1,1]){
    let p=h;
    for(let i=1;i<=64;i++){
       const u=i/64,g=t-u*(.513+.478*lift),lag=summitBird(g,LAMP,f.a,d);
       const hot=ss(0,.11,g)*ss(1,.23,u)*ss(5.7,5.098,g);
       const x=Math.sin(u*17.66+g*2.613)*s*u*.582;
       const a={x:lag.x+x,y:lag.y+u*.21*Math.cos(t*3+41*u+s),z:lag.z-.385*u*s};
       const r=(.021+lift*.039+reach*.034)*(1-u);
       if(hot>.004){
          wickStitch(v,p,a,r*1.146,r,s<0?0xffb32b:0xffe399,hot*.889);
          if(!(i%5))shine.dot(a.x,a.y,a.z,r*22,0xffb344,hot*.391);
       }
       p=a;
    }
 }
 const light=ss(1.542,4.678,t);
 halo.material.opacity=.074*flare+.027+.109*light;
 beaconCore.scale.setScalar(5+19*light);
 beaconCore.material.opacity=.144+.492*light;
}
function summitPrint(){
 const on=mode==='ignite'&&isAdventure()&&!CALM;
 if(!on){if(summitStage)summitStage.root.visible=false;return;}
 const v=summitStage||(summitStage=summitBuild()),t=filmT;
 const fall=journal.wick?.fall,d=fall?.side||1;
 const f=summitLens(t,P,LAMP,d,camera.aspect);
 v.root.visible=true;v.lines.clear();v.shine.clear();
 camera.updateMatrixWorld(true);
 v.banks({t,side:d},camera);
 summitRise(v,t,f,d);
 summitVault(v,t,f,fall,d);
 const stair=summitReturn(journal);
 summitEscort(v,t,f,fall?.side,stair);
 summitClapper(v,t,f,d,stair);
 v.lines.finish();v.shine.finish();
}
