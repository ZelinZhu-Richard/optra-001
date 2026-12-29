/* A pop-up cloud sea. Each patch has a real height, a wind vector and a
   torn, backlit upper edge. The two banks frame the dive. The lower strata
   break across the couriers' shipping lanes well below the turning point. */
function sparkBanks(root){
 const banks=[];
 const put=(x,y,z,w,h,weight=1)=>{
    const i=banks.length,g=hash2(i,261);
    banks.push({x,y,z,w,h,weight,g,eye:0});
 };
 // The lee bank is below the camera on the outbound leg. The layers
 // separate when we pitch into the first star.
 for(let i=0;i<122;i++){
    const u=hash2(i,981),a=i*2.39996,d=210+hash2(i,831)*387;
    const x=Math.sin(a)*d,z=Math.cos(a)*d-107;
    const y=72-27*(z/300)+u*94;
    put(x,y,z,62+46*u,14+23*hash2(i,14),.64+.253*hash2(i,90));
 }
 for(let i=0;i<45;i++){
    const d=i%2?1:-1,b=sparkBasis(i*.39-1,i%4>=2?-1:1);
    const wide=20+45*hash2(i,14);
    const p=sparkPoint(b,d*(wide+18+36*hash2(i,93)),-14-21*hash2(i,776),0);
    put(p.x,p.y,p.z,wide,.153*wide+5.67*hash2(i,629),.732);
 }
 for(let i=0;i<19;i++){
    const z=-200+i*13.2;
    put((i%2?-1:1)*(23+32*hash2(i,761)),124+hash2(i,587)*20,z,18+hash2(i,821)*14,4+hash2(i,473)*7,.46);
 }
 return sparkCloudSheet(root,banks);
}
function sparkCloudSheet(root,banks,watch=false){
 const plane=new THREE.PlaneGeometry(2,2),g=new THREE.InstancedBufferGeometry();
 g.setIndex(plane.index);g.setAttribute('position',plane.attributes.position);
 const centres=new THREE.InstancedBufferAttribute(new Float32Array(4*banks.length),4).setUsage(THREE.DynamicDrawUsage);
 const dips=new THREE.InstancedBufferAttribute(new Float32Array(4*banks.length),4).setUsage(THREE.DynamicDrawUsage);
 g.setAttribute('centre',centres);g.setAttribute('dip',dips);
 const color={value:new THREE.Color()},rim={value:new THREE.Color()};
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{paper:U.uNoise,light:U.uSun,clock:{value:0},pastel:color,rim},
    vertexShader:`
       attribute vec4 centre,dip;
       varying vec3 uvw;
       varying vec3 fall;
       uniform vec3 light;
       uniform float clock;
       void main(){
         vec3 axis=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));
         vec2 p=position.xy;
         vec3 pt=centre.xyz+axis*p.x*dip.x+vec3(0.,dip.y*(p.y+dip.w*p.x),0.);
         vec4 eye=viewMatrix*vec4(pt,1.);
         gl_Position=projectionMatrix*eye;
         uvw=vec3(p,centre.w);
         float forward=dot(normalize(pt-cameraPosition),light);
         fall=vec3(dip.z*smoothstep(10.,28.,-eye.z)*(1.-smoothstep(428.,790.,-eye.z)),
           .42+.58*smoothstep(.351,1.,forward),dot(axis,light));
       }`,
    fragmentShader:`
       varying vec3 uvw;
       varying vec3 fall;
       uniform vec3 pastel,rim;
       uniform float clock;
       uniform sampler2D paper;
       void main(){
         vec2 p=uvw.xy;
         float belly=1.-p.x*p.x;
         if(belly<.002||abs(p.y)>belly*.66+.33)discard;
         vec2 uv=p*vec2(.375,.143)+vec2(uvw.z,uvw.z*7.1)+.001*vec2(-clock,clock*.36);
         vec3 rag=texture2D(paper,uv).gba;
         float plume=dot(vec3(.51,.32,.17),vec3(rag.r,texture2D(paper,uv*2.53).g,texture2D(paper,uv*6.47).g))-.48;
         float top=belly*(.523+plume*1.676)-p.y;
         float fleck=texture2D(paper,uv*4.572-vec2(.021,.003)*clock).r;
         float edge=top+.062*(fleck-.51);
         float thick=smoothstep(-.057,.106,edge)*smoothstep(-.043,.273,p.y+.42*belly+.46*plume);
         float alpha=fall.x*thick*smoothstep(.0,.321,belly);
         if(alpha<.003)discard;
         float silk=smoothstep(.0,.221,edge)*(1.-smoothstep(.0,.896,edge));
         float lit=.67+.3*fall.y+.12*fall.z*p.x;
         float ridge=exp(-max(0.,edge)*12.)+.284*exp(-abs(edge-.147-rag.g*.214)*13.);
         vec3 c=mix(pastel,rim,clamp(ridge*.537+silk*.843+plume*.56+.112,0.,1.))*lit;
         c+=rim*(.39*ridge+.047*fleck)*fall.y;
         gl_FragColor=vec4(c,alpha);
         #include <colorspace_fragment>
       }`});
 mat.forceSinglePass=true;
 const m=new THREE.Mesh(g,mat);root.add(m);m.frustumCulled=false;m.renderOrder=-3;
 return (q,c)=>{
    const t=q.t,blue=+(q.side<0)*(watch?1:ss(8.41,12.4,t)),veil=q.overCourt?1:watch?ss(2.61,5.253,t):ss(18.77,12.712,t);
    m.visible=veil>0;
    if(!m.visible)return;
    color.value.setHex(watch?0x4d2447:0xad7e84).lerp(tmpB.setHex(watch?0x192146:0x6c76a6),blue);
    rim.value.setHex(watch?0xffb27c:0xffedd1).lerp(tmpB.setHex(watch?0x91ceff:0xffeff7),blue);
    mat.uniforms.clock.value=t;
    const e=c.matrixWorldInverse.elements;
    for(const item of banks)item.eye=item.x*e[2]+item.y*e[6]+item.z*e[10]+e[14];
    banks.sort((a,b)=>a.eye-b.eye);
    let n=0;
    for(const b of banks){
       if(b.eye>10)break;
       centres.setXYZW(n,b.x+(b.g+.23)*t,b.y+Math.sin(.7*t+TAU*b.g)*.814,b.z,b.g);
       dips.setXYZW(n,b.w,b.h,b.weight*veil*(.28+.72*ss(340,95,-b.eye)),(b.g-.5)*.219);
       n++;
    }
    g.instanceCount=n;centres.needsUpdate=dips.needsUpdate=true;
 };
}
