/* The folded bands accent the strata on steep cliffs. Close to the water
   line the paper changes colour as the tide laps against it. */
const distantIsles=new THREE.Group();scene.add(distantIsles);
const cliffInk=paper({crease:.14,extra:`
   vec2 point=vL.xz;
   float bed=vL.y;
   float scale=length(fwidth(vL));
   float lip=bed+2.3*nW.a+.087*sin(point.x*.84+point.y*.62);
   float band=fract(lip*.73);
   float ridge=min(band,1.-band);
   float column=step(.73,fract(nW.g*9.));
   float cut=1.-smoothstep(.37,.81,al.y);
   float clarity=1.-smoothstep(.27,1.3,scale);
   vec3 stone=c*mix(.75,1.17,smoothstep(.25,.73,nW.a));
   stone*=1.-(.35-(column*.18))*clarity*(1.-smoothstep(.04,.08+scale,ridge));
   stone+=vec3(.085,.071,.063)*smoothstep(.88,.95,band)*clarity;
   vec3 turf=c*mix(.77,1.24,smoothstep(.25,.7,nW.a));
   turf+=.045*step(.68,nB.g);
   c=mix(turf,stone,cut);
   float damp=1.-smoothstep(.3,.56,bed+(nW.g-.5)*.37);
   c*=mix(vec3(1.),vec3(.49,.73,.78),damp);
   c+=vec3(.14,.23,.28)*exp(-abs(bed-.06)*6.);
`});
const cliffFaces=ISLES.map((q,i)=>{
 const land=new THREE.Mesh(sheetGeo(q.sheet),cliffInk);
 land.castShadow=land.receiveShadow=true;
 const objects=new THREE.Group();objects.add(land);
 const tower=q.tower?.p.length?model(q.tower,{crease:.31},objects):null;
 if(q.chime){
   const {x,y,z}=q.chimePivot;
   const chime=model(q.chime,{crease:.19},objects);chime.position.set(x,y,z);
   chime.rotation.order='YXZ';chime.rotation.y=q.yaw;q.chimeModel=chime;
 }
 distantIsles.add(objects);
 if(q.instrument){
   const {x,y,z}=q.optic;
   const wheel=model(q.instrument,{crease:.25},objects);
   const center=model(q.iris,{crease:.364,extra:`glow+=c*(.39+.24*sin(uTime*2.9));`},objects);
   for(const m of [wheel,center]){m.position.set(x,y,z);m.rotation.order='YXZ';m.rotation.y=q.yaw;}
   q.wheelModel=wheel;q.irisModel=center;
 }
 if(q.rook){
   model(q.reeds,{crease:.14},objects);
   const rook=model(q.rook,{crease:.29},objects);
   rook.position.set(q.roost.x,q.roost.y,q.roost.z);
   rook.rotation.y=q.yaw;
   for(const w of q.flightWings){
      w.mesh=model(w.wing,{crease:.25},rook);
      w.mesh.position.set(...w.joint);
   }
 }
 return {q,objects,land,tower};
});
function placeIsles(lens=camera){
 if(!distantIsles.visible)return;
 drawReeds(U.uTime.value);heronPrint.draw();
 const eye=lens.position;
 for(const {q,objects} of cliffFaces){
    if(q.rook){
      const phase=U.uTime.value*.62;
      const finale=isPassage('rook')&&passage.stage==='won'&&mode==='tideCut';
      const t=finale?passage.filmT:0;
      const joy=finale?ss(.63,2.47,t)*(1-ss(3.1,5.42,t)):0;
      const awake=ringing('rook')&&(!finale||t>2.25);
      const angle=lerp(awake?-.119:-.402,.314,joy);
      const sway=CALM?0:(awake?.115:.047)*(Math.sin(phase)+.63*Math.sin(phase*1.35))*(1-joy);
      for(const {mesh,d} of q.flightWings)mesh.rotation.z=d*(angle+sway);
    }
    if(q.wheelModel){
       q.wheelModel.rotation.z=CALM?0:U.uTime.value*.066;
       q.irisModel.rotation.z=CALM?0:-U.uTime.value*.212;
    }
    if(q.chimeModel)bellSwing(U.uTime.value);
    const range=scene.fog.far*1.28+q.extent;
    objects.visible=(q.x-eye.x)**2+(q.z-eye.z)**2<range*range;
 }
}

const drawReeds=(()=>{
 const root=cliffFaces.find(f=>f.q===rookGap).objects;
 const stream=new THREE.Group();root.add(stream);
 const n=TOUCHY?64:116;
 const g=new THREE.BufferGeometry();
 const v=new THREE.BufferAttribute(new Float32Array(n*6*3),3).setUsage(THREE.DynamicDrawUsage);
 const rgb=new THREE.BufferAttribute(new Float32Array(n*6*3),3);
 for(let i=0;i<n;i++){
   const gold=i%4===0;
   for(let j=0;j<6;j++){
     const m=j<3?1:.62;
     rgb.setXYZ(i*6+j,gold?1.52:.72*m,gold?.84*m:1.23*m,gold?.18*m:1.65*m);
   }
 }
 g.setAttribute('position',v);g.setAttribute('color',rgb);
 const leaves=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));
 leaves.frustumCulled=false;stream.add(leaves);
 const base=gleam(0x48eeff,11,.65,stream);
 base.position.set(pipeMouth.x,pipeMouth.y+.49,pipeMouth.z);
 const crown=gleam(0xffac38,6,.59,stream);
 crown.position.set(rookGap.entry.x,rookGap.entry.y+.32,rookGap.entry.z);
 // Three spiral threads, torn at the top and centre, delineate the updraft.
 const bands=34;
 const line=new THREE.BufferGeometry(),spokes=[];
 for(let i=0;i<bands;i++)spokes.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);
 const p=new THREE.BufferAttribute(new Float32Array(2*(bands+1)*3*3),3).setUsage(THREE.DynamicDrawUsage);
 const index=[];
 for(let i=0;i<3;i++)for(const s of spokes)index.push(s+i*2*(bands+1));
 line.setIndex(index);line.setAttribute('position',p);
 const rib=new THREE.Mesh(line,new THREE.MeshBasicMaterial({color:0xb3fff1,transparent:true,opacity:.462,side:THREE.DoubleSide,depthWrite:false}));
 rib.frustumCulled=false;stream.add(rib);
 return t=>{
   stream.visible=tideOpen()&&distanceTo(P,pipeMouth)<232&&mode!=='title';
   if(!stream.visible)return;
   const rate=t*(CALM?.54:1);
   const q=rookGap;
   const look=ss(4,19,horiz(P,pipeMouth));
   base.material.opacity=.268+.136*look+.066*Math.sin(4.5*t);
   crown.material.opacity=.14+.52*ss(60,67,P.y);
   rib.material.opacity=.17+.29*look;
   let a=0;
   for(let j=0;j<3;j++)for(let i=0;i<=bands;i++){
     const ratio=i/bands,y=1.19+66*ratio;
     const theta=2.43*j+1.45*rate-15.24*ratio;
     const r=2.15+ratio*3.63;
     const w=(.053+.31*look)*Math.sin(Math.PI*ratio)*(.64+.43*Math.cos(17*ratio-4*rate));
     const u=flueDepth(y),x=q.x+q.cos*u+r*Math.cos(theta),z=q.z+q.sin*u+r*Math.sin(theta);
     p.setXYZ(a++,x,y-w,z);p.setXYZ(a++,x,y+w,z);
   }
   let m=0;
   for(let i=0;i<n;i++){
      const j=(i/n*15.63+rate*.173)%1,theta=i*4.217-rate*1.36+j*4.81;
      const y=pipeMouth.y+.34+j*65.5;
      const r=(2.73+j*4.32)*(.56+.44*hash2(i,27));
      const u=flueDepth(y);
      const x=q.x+q.cos*u+r*Math.cos(theta),z=q.z+q.sin*u+r*Math.sin(theta);
      const tilt=theta*2.33+t;
      const b=Math.min(.32,1.8*(1-j))*(.72+hash2(i,15)*.88)*(.73+.472*look);
      const dx=Math.cos(tilt)*b,dz=Math.sin(tilt)*b;
      v.setXYZ(m++,x,y+.96*b,z);v.setXYZ(m++,x-dx,y-.48*b,z-dz);v.setXYZ(m++,x,y-.075*b,z);
      v.setXYZ(m++,x,y+.96*b,z);v.setXYZ(m++,x+dx,y-.61*b,z+dz);v.setXYZ(m++,x,y-.075*b,z);
   }
   v.needsUpdate=p.needsUpdate=true;
 };
})();
