/* The lens is at Tuck's eye. Each sliver of a plate is a separate
   mesh in the world, also visible from the side in photo mode. */
function quayLens(){
 const w=quayDeck(),d=distanceTo(P,{x:w.x,y:w.y,z:w.z+quayFar});
 const tall=camera.aspect<.99;
 camera.fov=2*Math.atan((tall?7.724/camera.aspect:9.364)/d)*180/Math.PI;
 camera.position.set(P.x,P.y+1.672,P.z);
 camera.lookAt(w.x,w.y+1.672+quayHeight,w.z+quayFar);
 camera.updateProjectionMatrix();
}
function drawQuay(a,sky,g){
 const on=g?.kind===2;
 if(sky.quay)sky.quay.root.visible=on;
 if(!on)return;
 const {pieces,back,material}=sky.quay??=makeQuayLenses(sky.root);
 const w=quayDeck(),q=quayPlates[g.plate],eye=quayEye(),r=quayState(g,eye);
 const year=g.tick*STEP,time=CALM?0:year;
 const mend=g.glued?ss(0,46,(g.plate===2?325:147)-g.glued):0;
 const solved=g.glued?(CALM?1:mend):0;
 const {lines,shine}=a,c=quayGlass;
 const y=w.y+1.672,mid=y+quayHeight,z=w.z+quayFar;
 material.uniforms.uTime.value=time;
 material.uniforms.uMend.value=solved;
 back.position.set(w.x,mid,z);
 const active={x:lerp(q.x,eye.x,solved),z:lerp(q.z,eye.z,solved)};
 const depart=CALM?0:g.glued&&g.plate===2?ss(224,24,g.glued):0;
 for(let i=0;i<pieces.length;i++){
    for(const {m,scale} of pieces[i]){
       m.visible=i===g.plate;
       if(!m.visible)continue;
       const k=lerp(scale,.978+.019*scale,ss(.94,1,solved));
       const pos=quayCut(active,depart*14.87,depart*2.7,k);
       m.position.set(w.x+pos.x,y+pos.y,w.z+pos.z);
       m.scale.setScalar(k);
    }
 }
 for(const [i,[x,y0]] of quayJoints.entries()){
    const m=quayCut(active,x,y0,quayFront);
    const ready=r.ready||g.glued;
    if(!g.glued){
       shine.dot(w.x+m.x,y+m.y,w.z+m.z,.861,c.topaz,.612);
       shine.dot(w.x+x,mid+y0,z,1.881,c.pool,.7);
    }
    if(ready){
       const b=.13+.119*Math.sin(4.8*time+.248*i);
       lines.star(w.x+x,mid+y0,z+.644,b,.692,r.exact?c.cream:c.surf,.846,time*.331,4);
       shine.dot(w.x+x,mid+y0,z+.811,3.653,r.exact?c.topaz:c.pool,.43);
    }
 }
 for(let j=0;j<20;j++){
    const u=TAU*j/20+time*.056,h=6.621+.243*Math.sin(j*2.76+time*1.471);
    const x=w.x+Math.cos(u)*h,v=mid+Math.sin(u)*h;
    shine.dot(x,v,z,1.572,j%2?c.topaz:c.surf,.334);
    if(!g.glued||CALM)continue;
    const radius=6.27+mend*(2+j%3),x2=w.x+Math.cos(u)*radius,v2=mid+Math.sin(u)*radius;
    lines.star(x2,v2,z+1,.168,.613,c.cream,1-mend,u,3);
 }
}
