/* Low sea mist follows the contours. Translucent slips use separate lit and shaded
   edges. Their near fade keeps a wall or handhold legible while climbing. */
const gauze=(()=>{
 const R=rng(446),slots=[];
 function bank(x,y,z,w,h,opacity){
   slots.push([x,y,z,w,h,opacity,R(),R()]);
 }
 for(let i=0;i<41;i++){
  const a=TAU*(i/41),r=186+R()*165;
  bank(Math.cos(a)*r,5+R()*26,Math.sin(a)*r,72+R()*92,14+R()*23,.24+R()*.4);
 }
 for(let i=0;i<28;i++){
   const a=TAU*i/28,d=R(),r=d<.48?96:d<.78?71:55;
   bank(Math.cos(a)*r,(r===96?42:r===71?65:90)+R()*12,Math.sin(a)*r+MZ,36+R()*57,4.6+R()*8,.38+R()*.39);
 }
 for(let j=0;j<21;j++){
   const x=R()*280-140,z=R()*145+28;
   bank(x,groundAt(x,z)+R()*7+1,z,32+R()*42,4+R()*5,.29+R()*.32);
 }
 const quad=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();
 g.index=quad.index;g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv);
 for(let j=0;j<2;j++)g.setAttribute('sheet'+j,new THREE.InstancedBufferAttribute(new Float32Array(slots.flatMap(p=>p.slice(4*j,4*j+4))),4));
 g.instanceCount=slots.length;
 const mat=new THREE.ShaderMaterial({
  uniforms:{...U,uRoll:{value:0}},depthWrite:false,transparent:true,side:THREE.FrontSide,
  vertexShader:`attribute vec4 sheet0,sheet1;
    varying vec2 coord;varying vec4 v;varying float noon,heightAt;
    uniform float uTime,uRoll;uniform vec3 uSun,uWind;
    void main(){
      coord=uv;
      vec3 base=sheet0.xyz;
      float phase=sheet1.z*46.+uRoll*.06;
      base.xz+=uWind.xy*11.*sin(phase);
      base.y+=2.*sin(phase*1.42);
      vec4 q=modelViewMatrix*vec4(base,1.);
      vec3 ray=normalize(base-cameraPosition);
      noon=pow(max(0.,dot(normalize(ray.xz),normalize(uSun.xz))),4.);
      v=vec4(sheet1.yzw,smoothstep(15.,84.,-q.z));
      // A view-facing slip can extend below sea level, especially
      // when the horizon tilts. Fade its base before it cuts the water.
      vec2 stretch=position.xy*vec2(sheet0.w,sheet1.x);
      heightAt=base.y+dot(stretch,viewMatrix[1].xy);
      q.xy+=stretch;
      gl_Position=projectionMatrix*q;
    }`,
  fragmentShader:`varying vec2 coord;varying vec4 v;varying float noon,heightAt;
    uniform vec3 uSky0,uSky1,uSunCol;uniform float uDusk,uRoll;uniform sampler2D uNoise;
    void main(){
     vec2 p=coord*2.-1.;
     float dome=1.-dot(p,p);if(dome<0.||v.w<=0.)discard;
     vec2 uv=vec2(coord.x*.39,coord.y*.098)+v.yz+vec2(uRoll*.00065,0.);
     float n=texture2D(uNoise,uv).a*.39+texture2D(uNoise,uv*vec2(2.7,2.)).g*.4+texture2D(uNoise,uv*5.).g*.21;
     float field=dome+(n-.49)*1.94-.28;
     float alpha=smoothstep(-.25,.45,field)*smoothstep(0.,.28,dome)*v.x*v.w*smoothstep(.97,8.46,heightAt);
     vec3 shadow=mix(vec3(.34,.4,.52),vec3(.056,.074,.16),uDusk);
     vec3 light=mix(vec3(.95,.95,1.),vec3(1.,.57,.25),noon*.89);
     light=mix(light,vec3(.26,.25,.55),uDusk);
     float top=smoothstep(.14,1.,coord.y+(n-.5)*.75);
     vec3 c=mix(shadow,light,top)*(.92+.12*n)+noon*.51*vec3(1.,.56,.21)*top*(1.-uDusk);
     c=mix(c,uSky0,.18);
     gl_FragColor=vec4(c,alpha);
     #include <colorspace_fragment>
    }`
 });
 const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=1;scene.add(m);return m;
})();
/* The lantern house. A bell-shaped gilded crown, eave papers and a ring of six
   empty hooks. Every home that answers lights one lantern in the keeper's rafters. */
const watchLanterns=[];
{
 const s=new Sheet(false).at(LAMP.x,LAMP.y-2.4,LAMP.z,.2);
 const gold=0xffbe4b,umber=0x8b3120;
 s.ring(10,6.4,6.05,6.4,6.32,0x8d3b20,gold);
 s.ring(10,6.44,6.34,6.44,6.48,gold);
 s.ring(10,3.55,8.42,3.56,8.7,0xf68b28,gold);
 s.ring(10,2.81,9.36,2.79,10.28,umber,0xef7c2a);
 s.ring(10,4.88,10.14,1.01,13.26,0xb3221b,0xcd491b,.18);
 s.ring(10,5,9.96,5,10.21,gold,0xe66b1c);
 s.ring(10,1.08,13,.38,14.31,0xd9962d,gold);
 s.ring(10,.69,14.18,.18,14.88,0xec6721,gold);
 for(let i=0;i<10;i++){
   const a=TAU*i/10+.2;
   s.at(LAMP.x,LAMP.y-2.4,LAMP.z,a);
   s.box(0,5.88,5.46,.33,.58,.33,gold);
   s.tri([0,6.16,6.23],[.3,6.16,6.23],[0,7.55,7.29],umber);
   s.tri([-.3,6.16,6.23],[0,6.16,6.23],[0,7.55,7.29],gold);
   s.at(LAMP.x,LAMP.y-2.4,LAMP.z,a,0,.16*Math.cos(a*7));
   s.box(0,5.02,5.78,.39,1.35,.062,0xe12920);
   s.box(0,4.73,5.82,.28,.15,.02,gold);
   s.box(0,4.5,5.82,.28,.055,.02,gold);
 }
 for(let i=0;i<6;i++){
   const a=i*TAU/6+.24;
   s.at(LAMP.x,LAMP.y-2.4,LAMP.z,a);
   s.box(0,5.62,4.23,.066,1.38,.066,0x583029);
   s.box(0,4.93,4.17,.075,.072,.3,gold);
   s.box(0,5.07,4.03,.075,.33,.075,gold);
   const lantern=model(lanternShape());
   lantern.position.set(...s.T([0,4.22,4.04]));lantern.scale.setScalar(1.38);
   lantern.material.emissive.setHex(0xff6613);
   const aura=gleam(0xff8d22,7,.88);aura.position.copy(lantern.position);
   watchLanterns.push({lantern,aura,m:MAIL[i]});
 }
 for(const x of [-2.75,2.75])for(const z of [-2.75,2.75]){
   s.at(LAMP.x,LAMP.y-2.4,LAMP.z,.2);
   for(const h of [1,1.5,4.76,5.52])s.box(x,h,z,.61,.24,.61,gold);
 }
 model(s,{crease:.3});
}
function breathe(t){
 gauze.material.uniforms.uRoll.value=CALM?1:t;
 gauze.visible=mode!=='route'&&(mode!=='festival'||filmT<5);
 for(const {m,lantern,aura} of watchLanterns){
   lantern.visible=aura.visible=completed(m.id);lantern.rotation.y=t*.22;
 }
}

