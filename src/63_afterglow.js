/* A short exposure behind the brightest birds. Each row of the ring
   stores the positions at one instant. Time, fall and taper live on the
   GPU so drawing the next row never copies the entire history. */
const swiftExposure=(()=>{
 let points=null,at=0,flight=null,time=-1;
 const slots=26,n=swiftTotal/2;
 const uniforms={uAge:{value:0},uLens:{value:1},uShine:{value:0}};
 let p;
 function prepare(){
   const g=new THREE.BufferGeometry(),cap=slots*n;
   p=new THREE.BufferAttribute(new Float32Array(cap*4),4);
   p.setUsage(THREE.DynamicDrawUsage);
   g.setAttribute('flight',p);
   const tone=new THREE.BufferAttribute(new Float32Array(cap*3),3);
   const ink=[[1,.57,.19],[.17,.93,.92],[1,.34,.167]];
   const random=rng(59311);
   for(let i=0;i<cap;i++){
      const k=Math.floor((i%n)*2/swiftFamily),c=ink[k],m=.69+random()*.31;
      tone.setXYZ(i,c[0]*m,c[1]*m,c[2]*m);
      p.setW(i,-10);
   }
   g.setAttribute('position',tone);
   const film=new THREE.ShaderMaterial({
     uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
     vertexShader:`
      uniform float uAge,uLens,uShine;
      attribute vec4 flight;
      varying vec3 dye;
      varying float opacity;
      void main(){
         float t=clamp((uAge-flight.w)*1.264,0.,1.);
         float life=(1.-t)*(1.-t);
         vec3 loc=flight.xyz-vec3(.0,t*t*3.,.0);
         vec4 view=viewMatrix*vec4(loc,1.);
         dye=position;
         float size=2.4+9.67*life;
         opacity=uShine*life;
         gl_Position=projectionMatrix*view;
         gl_PointSize=clamp(uLens*size/max(43.,-view.z),1.,74.);
         if(opacity<.002)gl_Position=vec4(2.,2.,2.,1.);
      }`,
     fragmentShader:`
      varying vec3 dye;
      varying float opacity;
      void main(){
         vec2 r=gl_PointCoord*2.-1.;
         float d=max(0.,1.-dot(r,r));
         float w=d*d;
         gl_FragColor=vec4(dye,opacity*w*w*(.095+.084*w*w));
      }`
   });
   points=new THREE.Points(g,film);
   points.frustumCulled=false;points.renderOrder=3;scene.add(points);
 }
 return function(b,flock){
   const t=b?.answer;
   if(!t||CALM||t<3.75||t>14.7){
      if(points)points.visible=false;
      flight=null;return;
   }
   if(!points)prepare();
   if(flight!==b||t<time||t-time>.32){
      at=0;flight=b;time=-1;
      points.geometry.setDrawRange(0,0);
   }
   if(t-time>=.033-.00001){
      const head=at*n;
      for(let i=0;i<n;i++){
         const f=flock.list[i*2];
         p.setXYZW(head+i,f.x,f.y,f.z,t);
      }
      p.addUpdateRange(head*4,n*4);p.needsUpdate=true;
      points.geometry.setDrawRange(0,Math.max(head+n,points.geometry.drawRange.count));
      at=(at+1)%slots;time=t;
   }
   uniforms.uLens.value=canvas.height*.5*camera.projectionMatrix.elements[5];
   // The side view looks through all three flocks at once. Ease the
   // exposure there and open it again for the overhead reveal.
   const density=1-.67*ss(5.75,6.46,t)*(1-ss(7.21,8.34,t));
   uniforms.uShine.value=ss(3.79,6.22,t)*(1-ss(13.91,14.62,t))*density*(.9-.42*flock.twin);
   uniforms.uAge.value=t;
   points.visible=true;
 };
})();
