/* All of the aerial tracks, motion lines, sparks and lightning share
   a strip of dynamic paper. No effect depends on the render frame rate
   or an unrecorded random number, so the reel can run backwards. */
function chaseInk(parent,order,capacity=1536,top=false,lens=camera){
 const n=capacity*4,g=new THREE.BufferGeometry();
 const a=new THREE.BufferAttribute(new Float32Array(n*3),3);
 const c=new THREE.BufferAttribute(new Float32Array(n*4),4);
 a.setUsage(THREE.DynamicDrawUsage);c.setUsage(THREE.DynamicDrawUsage);
 const ids=new Uint16Array(capacity*6);
 for(let i=0;i<capacity;i++){
    const v=i*4;
    ids.set([v,v+1,v+2,v,v+2,v+3],i*6);
 }
 g.setAttribute('position',a);g.setAttribute('color',c);
 g.setIndex(new THREE.BufferAttribute(ids,1));
 const m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true,transparent:true,
    forceSinglePass:true,depthWrite:false,depthTest:!top,fog:false});
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=order;
 parent.add(mesh);
 let size=0;
 const palette=new Map(),eye=new THREE.Vector3(),stamp={},last={},p={};
 function clear(){
    size=0;
    parent.worldToLocal(eye.copy(lens.position));
 }
 function finish(){
    g.setDrawRange(0,size*6);
    mesh.visible=size>0;
    if(!size)return;
    a.needsUpdate=c.needsUpdate=true;
 }
 function paint(hex){
    if(!palette.has(hex))palette.set(hex,lin(hex));
    return palette.get(hex);
 }
 function quad(x,y,z,X,Y,Z,h,u,v,width,end,col,alpha,fade=alpha){
    if(size>=capacity)return;
    const b=4*size++;
    a.setXYZ(b,x-width*h,y-width*u,z-width*v);
    a.setXYZ(b+1,x+width*h,y+width*u,z+width*v);
    a.setXYZ(b+2,X+end*h,Y+end*u,Z+end*v);
    a.setXYZ(b+3,X-end*h,Y-end*u,Z-end*v);
    const ink=paint(col);
    c.setXYZW(b,ink[0],ink[1],ink[2],alpha);c.setXYZW(b+1,ink[0],ink[1],ink[2],alpha);
    c.setXYZW(b+2,ink[0],ink[1],ink[2],fade);c.setXYZW(b+3,ink[0],ink[1],ink[2],fade);
 }
 function line(x,y,z,X,Y,Z,w,r,col,alpha,fade=alpha){
    const ax=X-x,ay=Y-y,az=Z-z;
    const dx=eye.x-x,dy=eye.y-y,dz=eye.z-z;
    const u=dy*az-dz*ay,v=dz*ax-dx*az,t=dx*ay-dy*ax;
    const len=Math.hypot(u,v,t);
    if(len<.0001)return;
    quad(x,y,z,X,Y,Z,u/len,v/len,t/len,w,r,col,alpha,fade);
 }
 function trail(sample,m,thickness,col,alpha){
    for(let j=0;j<=m;j++){
       const t=j/m;
       sample(t,p);
       const w=(1-t)*thickness;
       const k=alpha*(1-t*t);
       if(j)line(last.x,last.y,last.z,p.x,p.y,p.z,last.w,w,col,last.k,k);
       last.x=p.x;last.y=p.y;last.z=p.z;
       last.w=w;last.k=k;
    }
 }
 function star(x,y,z,w,h,col,alpha,theta=0,spokes=2){
    for(let j=0;j<spokes;j++){
       const r=theta+Math.PI*j/spokes,a=Math.cos(r),b=Math.sin(r);
       const reach=j===0?h:h*.794;
       quad(x,y,z,x-reach*a,y-reach*b,z,-b,a,0,w,0,col,alpha,alpha*.77);
       quad(x,y,z,x+reach*a,y+reach*b,z,-b,a,0,w,0,col,alpha,alpha*.77);
    }
 }
 function circle(x,y,z,r,w,col,alpha,start=0,end=TAU,n=40){
    let ax,ay;
    for(let i=0;i<=n;i++){
       const v=lerp(start,end,i/n),b=x+Math.cos(v)*r,d=y+Math.sin(v)*r;
       if(i)line(ax,ay,z,b,d,z,w,w,col,alpha);
       ax=b;ay=d;
    }
 }
 // The tip of a forecast is drawn at a slight bias in front of the
 // player but remains pinned to the same pixel at every camera angle.
 function project(x,y,z,depth=-.05){
    const k=depth/(eye.z-z||1);
    stamp.x=x+(eye.x-x)*k;stamp.y=y+(eye.y-y)*k;stamp.z=z+depth;
    return stamp;
 }
 return {mesh,clear,finish,line,star,trail,circle,eye,project,used:()=>size};
}
function chaseGlows(parent,order,max=124){
 const geo=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1));
 const pos=new THREE.InstancedBufferAttribute(new Float32Array(4*max),4);
 const color=new THREE.InstancedBufferAttribute(new Float32Array(4*max),4);
 pos.setUsage(THREE.DynamicDrawUsage);color.setUsage(THREE.DynamicDrawUsage);
 geo.setAttribute('anchor',pos);geo.setAttribute('hue',color);
 const material=new THREE.ShaderMaterial({
    depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,
    vertexShader:`attribute vec4 anchor,hue;
       varying vec4 tint;varying vec2 pt;
       void main(){
          pt=2.*position.xy;tint=hue;
          vec4 p=modelViewMatrix*vec4(anchor.xyz,1.);
          p.xy+=position.xy*anchor.w;
          gl_Position=projectionMatrix*p;
       }`,
    fragmentShader:`varying vec4 tint;varying vec2 pt;
       void main(){
          float v=clamp(1.-length(pt),0.,1.);
          gl_FragColor=vec4(tint.rgb,tint.a*v*v*v);
          #include <colorspace_fragment>
       }`
 });
 const mesh=new THREE.Mesh(geo,material);
 mesh.frustumCulled=false;mesh.renderOrder=order;parent.add(mesh);
 const c=new THREE.Color();
 let n=0;
 return {
    clear(){n=0;},
    finish(){
       geo.instanceCount=n;mesh.visible=n>0;
       pos.needsUpdate=color.needsUpdate=true;
    },
    dot(x,y,z,w,hue,alpha){
       if(n===max||alpha<.005)return;
       pos.setXYZW(n,x,y,z,w);c.setHex(hue);
       color.setXYZW(n++,c.r,c.g,c.b,alpha);
    }
 };
}
