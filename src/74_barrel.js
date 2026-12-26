/* Each thread starts at an actual corner of the deforming letter.
   Store the two edges in world space so a crosswind can pull them apart.
   Clock time makes a paused photo hold both trails absolutely still. */
const turnInk=chaseInk(scene,7,316),paintTurn=(()=>{
 const a=letter.mesh.geometry.attributes.position;
 const tips=[-1,1].map(side=>{
   let index=0;
   for(let j=0;j<a.count;j++)if(side*a.getX(j)+a.getZ(j)>side*a.getX(index)+a.getZ(index))index=j;
   return {index,trail:Array.from({length:66},()=>new THREE.Vector3()),color:side===1?0xffd074:0x7ef6e2};
 });
 const ticks=new Float64Array(66);
 const before=new THREE.Vector3(),after=new THREE.Vector3(),r=new THREE.Vector3(),s=new THREE.Vector3();
 let last=null,n=0;
 turnInk.mesh.visible=false;
 return ()=>{
    const b=trip.barrel;
    if(!b||b.tick>turnTicks+54||P.state!=='glide'||mode!=='play'&&mode!=='photo'){
       turnInk.mesh.visible=false;
       last=null;n=0;return;
    }
    if(b!==last||n&&clock<ticks[n-1]){last=b;n=0;}
    if(b.tick<=turnTicks&&n<66){
       // Trim the oldest few samples in a high-refresh session.
       if(n>62){
          for(const w of tips)w.trail.push(...w.trail.splice(0,8));
          ticks.copyWithin(0,8);n-=8;
       }
       if(n&&clock===ticks[n-1])n--;
       for(const w of tips)w.trail[n].fromBufferAttribute(a,w.index).applyMatrix4(letter.mesh.matrixWorld);
       ticks[n++]=clock;
    }
    turnInk.clear();
    const span=CALM?.228:.441;
    for(const w of tips){
       for(let i=n-1;i>0;i--){
          const age=clock-ticks[i],t=age/span;
          if(t>=1)break;
          const p=w.trail[i],q=w.trail[i-1],dt=ticks[i]-ticks[i-1];
          if(p.distanceToSquared(q)>23||dt<=0)break;
          // Fit both tangents in seconds. A missed frame must not put
          // a corner into the paper or accelerate one end of a segment.
          const a=Math.min(i+1,n-1),b=Math.max(0,i-2);
          before.subVectors(q,w.trail[a]).multiplyScalar(dt/(ticks[a]-ticks[i-1]));
          after.subVectors(w.trail[b],p).multiplyScalar(dt/(ticks[i]-ticks[b]));
          const m=Math.max(1,Math.min(11,Math.round(dt*120))),f=CALM?.4:.92;
          let h=1-t;
          r.copy(p);
          for(let j=1;j<=m;j++){
             const u=j/m,mid=ss(0,1,u),l=sat(1-(age+u*dt)/span);
             s.copy(p).lerp(q,mid).addScaledVector(before,u*(1-u)*(1-u)).addScaledVector(after,(u-1)*u*u);
             turnInk.line(r.x,r.y,r.z,s.x,s.y,s.z,.112*h,.112*l,w.color,.39*h*f,.39*l*f);
             turnInk.line(r.x,r.y,r.z,s.x,s.y,s.z,.043*h,.043*l,0xfff5cd,h*f,l*f);
             r.copy(s);h=l;
          }
       }
    }
    turnInk.finish();
 };
})();
