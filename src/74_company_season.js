/* One moving box of paper and rain. Particles live in world space and
   wrap at its outer edge, so a pan never glues the rain to the lens. */
const crewWrap=(p,half)=>p-2*half*Math.floor((p+half)/(2*half));
function crewBreeze(fx,v,q){
 const {add,paint,level}=fx;
 if(level<1||CALM)return;
 const camera=v.cam,eye=camera.position,axis=camera.getWorldDirection(crewV());
 const {windX:x,windZ:z,night=0,rain}=q.climate;
 const time=fx.time;
 if(rain>.01){
    const n=Math.floor(rain*(level===2?526:217));
    const lower=crewV();
    for(let j=0;j<n;j++){
       const speed=11+hash2(j,130)*7.7;
       const a=crewWrap(20*hash2(114,j)+x*time*.491-eye.x,10);
       const b=crewWrap(20*hash2(417,j)+z*time*.491-eye.z,10);
       const y=crewWrap(12*hash2(j,526)-speed*time-eye.y,6);
       if(a*axis.x+y*axis.y+b*axis.z<1.166)continue;
       const k=.011+hash2(j,55)*.021;
       const pt=crewV(eye.x+a,eye.y+y,eye.z+b);
       lower.set(pt.x+x*k*.529,pt.y-speed*k,pt.z+z*k*.529);
       add.dash(pt,lower,.012,0xadbff2,.027,.176+.071*rain);
    }
    if(level>1){
       for(let j=0;j<39*rain;j++){
          const age=(time*1.866+hash2(77,j))%1;
          const px=eye.x+crewWrap(24*hash2(j,19)-eye.x,12);
          const pz=eye.z+crewWrap(24*hash2(j,29)-eye.z,12);
          const p=crewPrintAt(fx,px,pz,.009);
          if(fx.flat&&Math.hypot(px,pz)>q.field.radius)continue;
          crewArc3D(add,p,.15*age,.15*age+.016,0xe1edff,.29*(1-age),0,Math.PI,0,6);
       }
    }
 }
 const k=level===2?1:.47;
 for(let j=0;j<262*k;j++){
    const seed=hash2(j,124),a=time*(.177+seed*.243)+j*1.819;
    const dx=crewWrap(23*hash2(126,j)+x*time*.232+Math.cos(a)*1.27-eye.x,11.5);
    const dz=crewWrap(23*hash2(41,j)+z*time*.232+Math.sin(a)*1.578-eye.z,11.5);
    const y=crewWrap(15*hash2(41,j+352)-.321*time+.466*Math.sin(a)-eye.y,7.5);
    const facing=dx*axis.x+y*axis.y+dz*axis.z;
    if(facing<1.27||facing>12)continue;
    const mid=crewV(dx+eye.x,y+eye.y,dz+eye.z);
    if(fx.flat&&mid.y<0)continue;
    const t=ss(1.27,2.22,facing)*ss(11.92,7.71,facing)*(.297+.277*Math.cos(a*3))*(1-.754*rain);
    if(j%4||seed<.217){
       const r=.011+hash2(j,82)*.067;
       add.card(mid,r,r,j%5||night<.65?0xffde8e:0x92ccff,t);
    }else{
       const w=seed*.057+.008,theta=a*3.71+seed;
       const up=crewV(Math.cos(theta),Math.sin(theta),0);
       const local=crewV(-up.y*Math.cos(a),up.x*Math.cos(a),Math.sin(a));
       paint.card(mid,w,w*.625,[0xffe7a6,0xe85d42,0xfffbea][j%3],t,0,theta,up,local);
    }
 }
 // Three groups of folded terns, just above and below the aqueduct.
 if(q.field.key!=='court')return;
 for(let i=0;i<15;i++){
    const t=time*.149+Math.floor(i/5)*2.019+i%5*.047;
    const r=42.873+6*Math.cos(i*1.713+time*.267);
    const h=8.176+Math.floor(i/5)*2.679+1.143*Math.cos(i*2.243)+2.004*Math.sin(t*3);
    const base=crewV(r*Math.sin(t),h,r*Math.cos(t));
    const forward=crewV(Math.cos(t),0,-Math.sin(t)),lateral=crewV(Math.sin(t),0,Math.cos(t));
    const flap=Math.cos(9.483*time+i*2.174)*ss(.129,.56,Math.sin(i+time*.748));
    for(const d of [-1,1]){
       const elbow=base.clone().addScaledVector(lateral,d*.416);
       elbow.y+=.312*flap+.17;
       const tip=elbow.clone().addScaledVector(lateral,d*.461).addScaledVector(forward,-.191);
       tip.y+=.39*flap-.151;
       const rear=base.clone().addScaledVector(forward,-.456);
       paint.face(base,elbow,rear,0x2f4148,.866);
       paint.face(rear,elbow,tip,0x253745,.898);
    }
 }
}
