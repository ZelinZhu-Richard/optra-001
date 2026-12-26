/* Fine grit in a cube anchored in world space, and air trapped in
   the folds. Each propeller bubble is born on a recorded pose. */
function drawAirBelow(s){
 const n=3376,jets=146,seed=rng(4503);
 const a=new Float32Array((n+jets)*3);
 const attr=new Float32Array((n+jets)*3);
 for(let i=0;i<n+jets;i++){
    for(let k=0;k<3;k++)a[3*i+k]=seed();
    attr[i*3]=i<n?0:1;
    attr[i*3+1]=seed();
    attr[i*3+2]=seed();
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(a,3));
 g.setAttribute('aBubble',new THREE.BufferAttribute(attr,3));
 const steps=32;
 s.u.uThrottle={value:Array.from({length:steps},()=>new THREE.Vector4())};
 s.u.uFoamTime={value:0};
 const shader=new THREE.ShaderMaterial({uniforms:s.u,
    depthWrite:false,transparent:true,
    vertexShader:`
       uniform float uTime,uJet,uFoamTime,uSmall;
       uniform vec2 uPixel;
       uniform vec4 uThrottle[32];
       uniform vec3 uEye,uHull;
       attribute vec3 aBubble;
       varying vec3 vLight;
       varying float vGlass,vAlpha;
       void main(){
          vec3 p;
          float size;
          float r=aBubble.y,v=aBubble.z;
          if(aBubble.x<.5){
             float span=58.;
             p=position*span;
             p.y+=uTime*(.21+1.234*v*v*v);
             p.x+=sin(uTime*.886+position.z*97.)*.543+uTime*.45;
             p.z+=sin(uTime*.312+position.x*213.)*.83;
             p=mod(p-uEye+span*.5,span)-span*.5+uEye;
             vGlass=step(.87,v);
             float fade=1.-smoothstep(11.,28.,length(uEye-p));
             vAlpha=(.146+.37*v)*fade;
             size=.021+.111*r*r*(.42+vGlass);
             vLight=mix(vec3(.36,.826,.968),vec3(1.,.867,.394),step(.868,r)*step(.52,v));
          }else{
             float age=fract(uFoamTime*.83+position.x);
             float idx=age*29.;
             vec4 b=mix(uThrottle[int(idx)],uThrottle[int(idx)+1],fract(idx));
             float a=position.y*6.283+age*2.35;
             float span=.118+.229*v+age*(.63+1.12*r);
             p=b.xyz+vec3(cos(a),sin(a),sin(a*4.))*span;
             p.y+=age*age*2.936;
             size=.036+r*r*.134;
             vLight=vec3(.55,.95,1.);
             vGlass=1.;
             vAlpha=min(1.,.086+1.1*b.w)*(1.-smoothstep(.02,.95,age))*smoothstep(0.,.071,age);
          }
          vAlpha*=smoothstep(.754,3.24,distance(uEye,p))*smoothstep(.017,.276,-p.y);
          vec4 eye=viewMatrix*vec4(p,1.);
          gl_PointSize=clamp(size*projectionMatrix[1][1]/(2.*uPixel.y*max(.12,-eye.z)),1.,38.);
          gl_Position=projectionMatrix*eye;
       }`,
    fragmentShader:`
       varying vec3 vLight;
       varying float vGlass,vAlpha;
       void main(){
          vec2 xy=gl_PointCoord-.5;
          float r=length(xy)*2.;
          if(r>=1.)discard;
          float rim=smoothstep(.51,.86,r)*(1.-smoothstep(.85,1.,r));
          float spec=pow(max(0.,1.-length(xy-vec2(.174,-.232))*3.64),2.);
          float glass=mix(1.-r*r,.115+rim*.533+spec,vGlass);
          gl_FragColor=vec4(vLight+spec*.52,vAlpha*glass);
       }`});
 const fx=new THREE.Points(g,shader);
 fx.frustumCulled=false;fx.renderOrder=6;s.live.add(fx);
 s.droplets={last:-1,spot:new THREE.Vector3(),stamp:0};
}
function stirAir(s,d,t){
 const {p}=d.q,h=s.droplets,poses=s.u.uThrottle.value;
 const sec=d.q.tick/120;
 const v=h.spot.set(0,0,2.1).applyQuaternion(s.minnow.root.quaternion).add(s.minnow.root.position);
 const id=Math.floor(sec*24);
 const reset=h.ref!==d||id<h.last||id-h.last>=32||h.spot.distanceTo(poses[0])>9;
 if(reset){
    for(const point of poses)point.set(v.x,v.y,v.z,0);
    h.last=id;h.ref=d;
 }else if(id>h.last){
    const n=id-h.last;
    for(let j=poses.length-1;j>=n;j--)poses[j].copy(poses[j-n]);
    for(let j=0;j<n;j++){
       const u=j/n;
       poses[j].set(v.x,v.y,v.z,p.jets).lerp(poses[n],u);
    }
    h.last=id;
 }
 s.u.uFoamTime.value=sec%3600;
}
