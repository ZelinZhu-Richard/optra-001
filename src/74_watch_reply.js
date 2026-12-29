/* Six lights, one per torn scale. They leave the wick independently
   and gather on the clapper of the same bell that reached for Tuck
   on the flight north. One last small flame glows even after a rescue. */
function summitClapper(v,t,f,side,stair){
 if(v.reply)v.reply.root.visible=false;
 if(!stair||t<7.471)return;
 const h=summitApproach(t,camera.aspect,side);
 const b=v.reply??=northMakeDragon(v.root);
 const {root,body,bell,skull,jaw,spine}=b;
 const p=summitPoint(LAMP,f.az,h.z,h.y,h.x);
 root.visible=true;
 root.position.copy(p);root.rotation.set(h.pitch,f.az+h.yaw,h.bank,'YXZ');
 root.scale.setScalar(h.size);
 b.move({b:{move:'wait',state:'wind'}},t*.568,
    {wind:h.breath*.264,attack:h.bow*.128,phase:0,release:0,intro:0,breakdown:0});
 body.position.y=0;
 skull.rotation.z+=side*.119*h.bow;
 skull.rotation.y*=.46;skull.rotation.x-=.081*h.bow;
 jaw.rotation.x+=.127*h.warm;
 b.mane.rotation.copy(skull.rotation);
 // Roll back into the clouds on the outside of the lantern ring.
 let x=0,y=0,z=0;
 for(const [i,bone] of spine.entries()){
    const u=i/23;
    const yaw=side*(.494+.94*Math.sin(7.941*u-t*1.392));
    const pitch=-.146+.69*Math.sin(6.76*u+.706*t);
    const len=.721-.179*u;
    x+=len*Math.sin(yaw)*Math.cos(pitch);
    y-=len*Math.sin(pitch);z+=len*Math.cos(yaw)*Math.cos(pitch);
    bone.position.set(x,y,z);
    bone.rotation.set(pitch,yaw,.218*Math.cos(t*1.13-5.2*u),'YXZ');
 }
 const chime=ss(10.423,10.942,t)*ss(13.751,11.001,t);
 bell.position.x=side*1.924;
 bell.rotation.set(-.219,0,side*(.147+.126*Math.cos(2.33*t)+chime*.714*Math.sin((t-10.612)*8.236)));
 root.updateMatrixWorld(true);
 const goal=bell.localToWorld(crewV(0,-1.53,0));
 const colour=side<0?0x95fcff:0xffc442;
 const start=summitPoint(LAMP,f.az,0,1.784);
 const peak=summitPoint(LAMP,f.az,1.426,18.166);
 const pulse=h.warm*(.876+.121*Math.sin(t*4.895));
 if(chime>.001){
    for(let i=0;i<28;i++){
       const a=i*2.4+chime*.8;
       const phase=(i*.319+t*.827)%1;
       const reach=(phase+.17)*(3.241+hash2(i,17)*3.121);
       const x=reach*Math.cos(a),y=reach*Math.sin(a);
       const dot=summitPoint(goal,f.az,0,y,x);
       const end=summitPoint(goal,f.az,0,y*.817,x*.817);
       const r=(1-phase)*chime;
       v.lines.line(dot.x,dot.y,dot.z,end.x,end.y,end.z,r*.043,.012,i%3?0xffc726:0xfff3c5,r);
    }
 }
 v.shine.dot(goal.x,goal.y,goal.z,h.size*(1.325+1.954*pulse),0xffb133,.189*h.close+.775*pulse);
 if(pulse>0)v.lines.star(goal.x,goal.y,goal.z,.166*pulse,(2.286+.763*chime)*pulse,0xffffdc,pulse,.121*t,5);
 for(let j=0;j<6;j++){
    if(!(stair.lit&(1<<j)))continue;
    const age=t-summitFireAt(j);
    if(age<=0||age>=1.723)continue;
    const u=age/1.72,gold=stair.gold&(1<<j);
    const ink=gold?0xffb129:colour;
    const path=k=>{
       const r=ss(0,.97,k),height=ss(0,.761,k);
       const theta=TAU*k+j*2.399;
       const wide=Math.sin(Math.PI*k)*(3.44-1.56*h.narrow);
       const a=summitPoint(LAMP,f.az,3.81+wide*Math.cos(theta),10.7,
          h.x*r*.63+wide*Math.sin(theta));
       return {x:lerp(a.x,goal.x,r),y:lerp(lerp(start.y,peak.y,height),goal.y,r)+Math.sin(k*Math.PI)*4.541,
          z:lerp(lerp(start.z,a.z,ss(0,.212,k)),goal.z,r)};
    };
    let tip=path(u);
    const k=ss(0,.119,u)*ss(1,.85,u);
    const r=gold?.826:.629;
    v.shine.dot(tip.x,tip.y,tip.z,r*6.139,ink,.898*k);
    v.lines.star(tip.x,tip.y,tip.z,r*.229,r,0xfff8be,k,t*3.761,4);
    for(let i=1;i<=26;i++){
       const a=i/26,next=path(Math.max(0,u-a*.316));
       const w=(1-a)*.094;
       v.lines.line(tip.x,tip.y,tip.z,next.x,next.y,next.z,w+.004,w,ink,k*(1-a));
       tip=next;
    }
 }
}
