/* A single draw for an atlas of wind threads. Each edge is extruded in
   pixels, with soft nibs and a travelling highlight measured in seconds.
   Heat and lift are sampled from the same volume used at the letter. */
function makeWindAtlas(capacity=160,segments=19){
 const floats=6,columns=segments+1,total=capacity*columns;
 const samples=new Float32Array(columns*floats);
 const geom=new THREE.BufferGeometry(),idx=new Uint16Array(capacity*segments*6);
 const attr=(k,n)=>{
   const b=new THREE.BufferAttribute(new Float32Array(total*2*n),n);
   b.setUsage(THREE.DynamicDrawUsage);geom.setAttribute(k,b);return b;
 };
 const p=attr('position',3),dir=attr('slope',3),uv=attr('swatch',4);
 let h=0;
 for(let l=0;l<capacity;l++){
   for(let i=0;i<segments;i++){
     const j=(l*columns+i)*2;
     idx[h++]=j;idx[h++]=j+1;idx[h++]=j+2;idx[h++]=j+1;idx[h++]=j+2;idx[h++]=j+3;
   }
 }
 geom.setIndex(new THREE.BufferAttribute(idx,1));
 const u={
   uClock:{value:0},uAlpha:{value:1},uInk:{value:1},uView:{value:new THREE.Vector2(960,540)}
 };
 const material=new THREE.ShaderMaterial({
  uniforms:u,transparent:true,depthTest:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:`
    attribute vec3 slope;
    attribute vec4 swatch;
    uniform vec2 uView;
    uniform float uInk;
    varying vec4 vStroke;
    void main(){
      vec4 here=modelViewMatrix*vec4(position,1.);
      vec4 next=modelViewMatrix*vec4(position+slope*.05,1.);
      vec4 a=projectionMatrix*here,b=projectionMatrix*next;
      vec2 edge=(b.xy*a.w-a.xy*b.w)*uView;
      vec2 crosswind=vec2(-edge.y,edge.x)/max(length(edge),.00001);
      // Narrow filaments of ambient breeze and wider ribbons of buoyancy.
      float w=mix(2.31,3.56,abs(swatch.z))*uInk;
      a.xy+=crosswind*swatch.x*w*a.w*2./uView;
      vStroke=vec4(swatch.xyz,swatch.w*smoothstep(1.85,6.1,-here.z));
      gl_Position=a;
    }`,
  fragmentShader:`
    uniform float uClock,uAlpha;
    varying vec4 vStroke;
    void main(){
      float a=abs(vStroke.x);
      float heat=max(0.,vStroke.z),ridge=max(0.,-vStroke.z)*1.88;
      float phase=fract((vStroke.y-uClock)/1.84);
      float wave=smoothstep(.39,.925,phase)*(1.-smoothstep(.926,.976,phase));
      float flash=smoothstep(.862,.946,phase)*(1.-smoothstep(.95,.995,phase));
      float width=.159+.31*wave+.47*flash;
      float core=1.-smoothstep(width-.21,width+.16,a);
      float edge=(1.-a)*(1.-a);
      float opacity=(core*(.36+.57*wave)+edge*.36)*vStroke.w*uAlpha;
      vec3 gold=mix(vec3(.99,.411,.064),vec3(1.,.864,.418),wave);
      vec3 cloud=mix(vec3(.203,.866,.926),vec3(.619,1.,.95),wave);
      vec3 col=mix(mix(cloud,vec3(.46,1.,.639),ridge),gold,heat);
      col=mix(col,vec3(1.,.995,.864),flash*.92);
      gl_FragColor=vec4(col,opacity*mix(.739,1.,max(heat,ridge)));
    }`
 });
 const brush=new THREE.Mesh(geom,material);brush.frustumCulled=false;brush.visible=false;brush.renderOrder=17;scene.add(brush);
 let used=0;
 function stream(x,y,z,phase,delta=.131,strength=1){
    if(used===capacity)return;
    const n=brushWind(samples,0,x,y,z,phase,segments,delta);
    if(n<3)return;
    let j=(used++)*columns*2;
    for(let i=0;i<columns;i++,j+=2){
       const ix=Math.min(i,n-1),k=ix*floats,prev=Math.max(0,k-floats),after=Math.min((n-1)*floats,k+floats);
       const X=samples[k],Y=samples[k+1],Z=samples[k+2];
       const dx=samples[after]-samples[prev],dy=samples[after+1]-samples[prev+1],dz=samples[after+2]-samples[prev+2];
       const ink=ss(.34,3.3,samples[k+4])-.53*ss(.7,3.4,samples[k+5])*(1-ss(.12,.38,samples[k+4]));
       const margin=sat(Math.min(i,n-1-ix)/3.1)*strength;
       p.setXYZ(j,X,Y,Z);p.setXYZ(j+1,X,Y,Z);
       dir.setXYZ(j,dx,dy,dz);dir.setXYZ(j+1,dx,dy,dz);
       uv.setXYZW(j,-1,samples[k+3],ink,margin);uv.setXYZW(j+1,1,samples[k+3],ink,margin);
    }
 }
 function flush(){
   geom.setDrawRange(0,used*segments*6);
   for(const a of [p,dir,uv]){a.clearUpdateRanges();a.addUpdateRange(0,used*columns*2*a.itemSize);a.needsUpdate=true;}
 }
 function style(t,alpha,width=1){
    u.uView.value.set(canvas.width,canvas.height);u.uClock.value=t;u.uAlpha.value=alpha;
    u.uInk.value=clamp(canvas.height/810,.72,3.5)*width;
    brush.visible=used>0&&alpha>.002;
 }
 return {start(){used=0;},stream,flush,style,hide(){brush.visible=false;},get count(){return used;}};
}
