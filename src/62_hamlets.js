/* Separate the small fittings into local batches. The raised roof seams
   and windows form a continuous skyline, even on the other side of the bay. */
{
 const lots=new Map();
 for(const home of HOMES){
   const lane=Math.floor((home.x+186)/79)+7*Math.floor((home.z+180)/79);
   if(!lots.has(lane))lots.set(lane,new Sheet(false));
   dressHome(lots.get(lane),home);
 }
 const stock=paper({crease:.13});
 for(const lane of lots.values()){
   const mesh=new THREE.Mesh(sheetGeo(lane),stock);
   mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh);
 }
}
const monitorGlass=(()=>{
 const p=[],u=[],index=[],seeds=[];
 for(let j=0;j<WINDOWS.length;j++){
    const a=p.length/3;
    for(let k=0;k<4;k++){
       p.push(...WINDOWS[j][k]);u.push(k===1||k===2?1:0,k>=2?1:0);
       seeds.push(hash2(j,8),hash2(j,60));
    }
    index.push(a,a+1,a+2,a,a+2,a+3);
 }
 const g=new THREE.BufferGeometry();
 for(const [name,array,len] of [['position',p,3],['uv',u,2],['aRoom',seeds,2]])g.setAttribute(name,new THREE.Float32BufferAttribute(array,len));
 g.setIndex(index);
 const aprons={
   ...U,uFar:{get value(){return scene.fog.far;}},uHaze:{value:scene.fog.color}
 };
 const windows=new THREE.Mesh(g,new THREE.ShaderMaterial({
   uniforms:aprons,side:THREE.DoubleSide,
   vertexShader:`
    attribute vec2 aRoom;
    varying vec2 coord,room;
    varying float metres;
    void main(){
      coord=uv; room=aRoom;
      vec4 q=modelViewMatrix*vec4(position,1.);
      metres=-q.z;
      gl_Position=projectionMatrix*q;
    }`,
   fragmentShader:`
    uniform float uTime,uDusk,uFar;
    uniform vec3 uSky1,uHaze;
    varying vec2 coord,room;
    varying float metres;
    void main(){
      vec2 v=coord;
      float wave=.014*sin(uTime*1.61+room.x*35.)+.017*sin(uTime*3.41+room.y*33.);
      float lit=smoothstep(.26,.68,room.x+.39*uDusk+wave);
      vec3 inside=mix(vec3(1.,.36,.063),vec3(1.,.88,.41),v.y+.15);
      float sides=min(v.x,1.-v.x);
      float hem=.081+.141*v.y+.04*sin(v.y*4.41+room.y*6.);
      float cloth=(1.-smoothstep(hem-.01,hem+.01,sides))*step(.22,room.y);
      inside*=mix(vec3(1.),vec3(.77,.46,.33),cloth);
      float shelf=step(.72,room.y)*step(v.y,.118+.147*fract(sin(floor(v.x*7.2)*31.023+room.x)*117.));
      inside*=1.-shelf*.7*(1.-smoothstep(11.,35.,metres));
      inside*=.84+wave*1.64+uDusk*.49;
      vec3 sky=mix(vec3(.024,.056,.082),vec3(.25,.48,.54)+.078*uSky1,v.y);
      float gleam=(1.-smoothstep(.026,.034,abs(v.y-.28*v.x-.52)))*.12;
      sky+=gleam;
      vec3 c=mix(sky,inside,lit);
      float edge=min(sides,min(v.y,1.-v.y));
      c*=.53+.47*smoothstep(.0,.098,edge);
      c=mix(c,uHaze,smoothstep(38.,max(uFar*(1.+.7*uDusk),110.),metres));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
 }));scene.add(windows);
 // All 114 lanterns share a single draw. Depth testing keeps each on
 // its own side of the wall, even when flying straight over a village.
 const lamps=new THREE.BufferGeometry();
 lamps.setAttribute('position',new THREE.Float32BufferAttribute(eaveLamps.flat(),3));
 const lampsMat=new THREE.ShaderMaterial({
   uniforms:{...aprons,uHeight:{value:840}},depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,
   vertexShader:`
     uniform float uDusk,uHeight;varying float shine;
     void main(){
       vec4 q=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*q;
       gl_PointSize=clamp(uHeight*1.46/max(.75,-q.z),2.,210.);
       shine=(.25+.76*uDusk)*(1.-smoothstep(104.,266.,-q.z))*smoothstep(.32,2.,-q.z);
     }`,
   fragmentShader:`
     varying float shine;
     void main(){
       float radius=length(gl_PointCoord-.5)*2.;
       float light=pow(max(0.,1.-radius),3.5);
       gl_FragColor=vec4(1.,.52,.084,light*shine);
       #include <colorspace_fragment>
     }`
 });
 const gems=new THREE.Points(lamps,lampsMat);gems.renderOrder=2;scene.add(gems);
 return ()=>{lampsMat.uniforms.uHeight.value=renderer.domElement.height;};
})();
