/* Three folded ridgelines, rendered between the sky and the water.
   Depth stays clear for the short-range lens, but the observer inside
   each cylinder still sees a different silhouette from every roof. */
function crewDistantRange(band){
 const n=384,vertices=[],ink=[],salt=band*77+817;
 const scale=[2772,1652,1057][band],unit=TAU/n;
 const noise=(i,p,seed)=>{
    const t=i/p,k=Math.floor(t);
    return lerp(hash2(k,seed),hash2((k+1)%(n/p),seed),t-k);
 };
 const row=(i)=>{
    i=i%n;
    const a=unit*i,r=hash2(i,salt),l=hash2(i+295,salt);
    const ridge=.42*noise(i,32,salt+193)+.516*noise(i,8,salt+77)+.41*noise(i,4,salt)+.186*r;
    const arc=.68+.27*Math.sin(a*4+1.672*band)-.29*Math.cos(a*3+band*1.336);
    const t=Math.max(-.054,ridge*arc-.098);
    const lift=[.331,.173,.104][band];
    const y=t*lift;
    const knot=(offset,u,h)=>[
       scale*Math.sin(a+offset*unit)*u,scale*h,-scale*Math.cos(a+offset*unit)*u];
    const foot=knot((r-.5)*.8,.81-.126*r,-.147);
    const hem=knot((l-.5)*1.62,.949-.111*r,y*(.377+l*.253)-.012);
    const snip=knot((r-.5)*.57,.985-.086*l,y*(.664+.246*l));
    const top=knot(0,1+.027*r,y);
    return [foot,hem,snip,top];
 };
 const tri=(a,b,c,lit,top)=>{
    vertices.push(...a,...b,...c);
    for(const p of [a,b,c])ink.push(lit,p[1]/scale,top);
 };
 let last=row(0);
 for(let i=1;i<=n;i++){
    const next=row(i);
    const snow=band===0?ss(.126,.218,Math.max(last[3][1],next[3][1])/scale):0;
    for(let j=0;j<3;j++){
       const a=last[j],b=last[j+1],c=next[j+1],d=next[j];
       const lit=.75*(c[1]>b[1]?1:0)+.25*hash2(i+9,salt);
       tri(a,b,c,lit,j===2?snow:0);
       tri(a,c,d,.714*lit+.189*hash2(i,salt),j===2&&hash2(i+481,salt)>.45?snow*.84:0);
    }
    last=next;
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.setAttribute('aFacet',new THREE.Float32BufferAttribute(ink,3));
 return g;
}
function crewHills(v){
 for(let i=0;i<3;i++){
    const m=new THREE.ShaderMaterial({
       uniforms:{...v.sky,layer:{value:i}},
       depthWrite:false,side:THREE.DoubleSide,
       vertexShader:`attribute vec3 aFacet;
          varying vec3 stamp,sight;
          void main(){
             stamp=aFacet;sight=position-cameraPosition;
             vec4 clip=projectionMatrix*viewMatrix*vec4(position,1.);
             gl_Position=clip.xyww;
          }`,
       fragmentShader:`varying vec3 stamp,sight;
          uniform float layer,tick,night,storm;
          uniform sampler2D paper;
          uniform vec3 airColor,direction;
          void main(){
             vec3 ray=normalize(sight);
             float light=pow(max(dot(ray,direction),0.),6.);
             vec3 base=mix(vec3(.128,.322,.538),vec3(.039,.232,.328),layer*.44);
             vec3 col=mix(base,vec3(.427,.617,.629),.36*stamp.x+.134*light);
             col=mix(col,vec3(.579,.673,.786)+vec3(.417,.281,.113)*stamp.x,.83*stamp.z);
             col+=vec3(.684,.278,.061)*light*(.437+stamp.x*.386);
             col=mix(col,col*vec3(.127,.119,.24)+vec3(.014,.014,.063),night);
             float haze=mix(.68,.425,.5*layer);
             vec2 uv=vec2(ray.x*1.28+.913*ray.z+tick*.0012,stamp.y*13.43);
             float veil=texture2D(paper,uv).g;
             float y=stamp.y+veil*.034;
             float mist=1.-smoothstep(.007,.088, y);
             float fold=1.-smoothstep(.001,.014,abs(.043+.024*layer-y));
             haze+=mist*.748+smoothstep(.44,.664,veil)*fold*.331;
             col=mix(col,airColor,clamp(haze+storm*.273,0.,1.));
             gl_FragColor=vec4(col,1.);
             #include <colorspace_fragment>
          }`
    });
    const mesh=new THREE.Mesh(crewDistantRange(i),m);
    mesh.name=['Far snows','Folded hills','Reed coast'][i];mesh.frustumCulled=false;
    mesh.renderOrder=-116+i;
    v.sc.add(mesh);
 }
}
