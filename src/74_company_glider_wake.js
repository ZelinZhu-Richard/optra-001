/* Sample both wingtips at the same hinge angles used by the skinned
   mesh. The probe has no material or geometry. This lets a 30 Hz
   display follow both bends of a turn between frames. */
function crewGliderProbe(){
 const j={},mesh=new THREE.Object3D(),root=new THREE.Object3D();
 mesh.add(root);root.add(j.kite=new THREE.Object3D());
 for(const d of [-1,1]){
    const fan=j['fan'+d]=new THREE.Object3D();
    j.kite.add(fan);
    const flap=j['flap'+d]=new THREE.Object3D();
    fan.add(flap);flap.position.x=1.119*d;
    fan.add(j['pin'+d]=new THREE.Object3D());
 }
 return {j,mesh,root,show:new THREE.Vector4()};
}
const crewGliderTips=[null,[1.967,.35,-.666],[1.922,.119,-.273],
   [.386+Math.cos(-1.14+3*.417)*(1.316+.194*Math.sin(2.118*3)),.342,
      Math.sin(-1.14+3*.417)*(1.316+.194*Math.sin(2.118*3))*.991],
   [1.771,.37,-1.423]];
function crewGliderMark(fx,q){
 const a=crewLead(q),wake=fx.sailWake;
 while(wake.length&&q.t-wake[0].at>42)wake.shift();
 const i=q.book?.pleat?.wing;
 if(!i||!a.glide||a.sail<15||!crewGliderAccess(q)||wake.length&&wake.at(-1).at>q.t-2)return;
 const w=fx.windRig??=crewGliderProbe();
 w.i=a.slot;w.wing=i;crewSailFold(w,a,q.clock*CREW_DT);
 w.mesh.updateMatrixWorld(true);
 const [x,y,z]=crewGliderTips[i];
 const tips=[-1,1].map(d=>crewV(x*d,y,z).applyMatrix4(w.j['flap'+d].matrixWorld));
 wake.push({at:q.t,i,slot:a.slot,tips});
}
function crewGliderInk(fx,q){
 const {paint,add,sailWake:wake}=fx;
 for(let j=1;j<wake.length;j++){
    const p=wake[j-1],b=wake[j];
    if(p.slot!==b.slot||p.i!==b.i||b.at-p.at>3)continue;
    const age=q.t-b.at,w=ss(42,1,age),t=age/120,h=CREW_GLIDERS[b.i].ink;
    for(const k of [0,1]){
       const tip=b.tips[k],from=p.tips[k];
       if(tip.distanceToSquared(from)>3.24)continue;
       paint.dash(from,tip,.019*w,h,w*.881);
       add.dash(from,tip,.087*w,h,w*.481);
       if(!(Math.floor(b.at/2)%4)){
          const o=tip.clone();
          o.y+=t*Math.sin(7.49*b.at+k)*.71;
          o.x+=(k-.5)*.137*t;
          paint.card(o,.028+.019*t,.031+t*.129,crewFoil,w*.813,1,t*3.97+k*3);
       }
       if(age<2)add.card(tip,.308,.317,h,.489);
    }
 }
 const e=q.glider;
 if(!e)return;
 const ticks=q.t-e.at,opacity=ss(0,9,ticks)*ss(e.span,e.span-51,ticks);
 if(e.i===1)crewPetrelWhirl(fx,e,ticks,opacity);
 if(e.i===2)crewCrimsonBlades(fx,e,ticks);
 if(e.i===3)crewLilyField(fx,e,ticks,opacity);
 if(e.i===4)crewMothDance(fx,q,e,ticks,opacity);
}
