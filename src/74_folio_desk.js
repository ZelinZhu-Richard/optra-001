/* A writing table under a lamp. The book is the only prop that turns.
   A pocket compass, a fountain pen and a sealed packet give it scale. */
function folioDesk(v){
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(142,142),new THREE.MeshPhongMaterial({color:0x25424b,specular:0x130e0a,shininess:6}));
 floor.rotation.x=-Math.PI/2;floor.position.y=-.789;floor.receiveShadow=true;v.sc.add(floor);
 floor.material.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying vec2 vLeather;`).replace('#include <color_fragment>',`#include <color_fragment>
      vec2 cell=vLeather*206.;
      float tooth=.5+.5*cos(cell.x)*cos(cell.y);
      float n=fract(52.982*fract(.06711*cell.x+.00583*cell.y))-.5;
      diffuseColor.rgb*=.82+.28*tooth+.17*n;`).replace('#include <opaque_fragment>',`
      float lamp=1.-smoothstep(2.,12.7,length(vLeather*vec2(.9,1.)-vec2(3.,3.)));
      float fall=1.-smoothstep(4.,13.4,length(vLeather*vec2(.876,1.116)));
      outgoingLight=mix(vec3(.0035,.006,.014),outgoingLight,.145+.855*fall);
      outgoingLight+=vec3(.228,.089,.029)*lamp*lamp;
      #include <opaque_fragment>`);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vLeather;')
       .replace('#include <begin_vertex>','#include <begin_vertex>\nvLeather=position.xy;');
 };
 const S=new CrewClay(),gold=crewGold,ink=0x162938,g=crewOld;
 for(let i=0;i<2;i++){
    S.at(-7.782,-.772+.058*i,-.829+i*.926,-.217+i*.575);
    S.box(0,.015,0,3.366,.042,2.327,folioTan,0xe9c78d);
    S.tri([-1.67,.043,-1.151],[0,.056,.412],[1.67,.043,-1.151],folioCream);
    S.line([[-1.67,.046,-1.151],[0,.062,.412],[1.67,.046,-1.151]],.018,0xb98156);
    for(let j=0;j<10;j++)S.box(1.526,.048,-.921+j*.187,.049,.008,.083,j%2?0x973239:0x237488);
    S.lathe([[.051,.256],[.122,.249],[.124,.197],[.105,.187]],24,0xba2119);
    S.hoop([0,.128,0],[0,1,0],.158,.011,gold,20);
    S.tri([-.117,.136,-.017],[.104,.136,-.079],[.006,.136,.117],gold);
 }
 S.at(7.182,-.758,1.462,-.625);
 S.lathe([[0,.93],[.04,.99],[.166,1],[.232,.942],[.279,.861],[.228,.82],[.179,.82]],32,g);
 S.disc(48,.844,.191,0x0f293b);
 for(let i=0;i<64;i++){
    const a=i*TAU/64;
    S.rod([.803*Math.cos(a),.206,.803*Math.sin(a)],[(i%8?.73:.629)*Math.cos(a),.206,(i%8?.73:.629)*Math.sin(a)],.009,.009,gold,4);
 }
 for(const r of [.474,.543,.617,.968])S.hoop([0,r<.83?.214:.196,0],[0,1,0],r,.012,gold,48);
 for(const s of [-1,1]){
    S.tri([0,.233,.114],[.728*s,.237,0],[0,.233,-.114],s===1?0xc92c1c:0xffebbc);
    S.tri([0,.245,0],[.728*s,.245,0],[0,.244,-.114],s===1?0xff6447:gold);
 }
 S.jewel(0,.249,0,.096,.068,.096,gold,9);
 S.hoop([0,.158,-1.159],[0,1,0],.215,.042,gold);
 S.at(7.366,-.626,-2.158,-.708);
 S.rod([0,0,-2.389],[0,0,2.034],.142,.084,ink,12);
 for(const z of [-2.39,-2.06,-1.012,-.941,1.675,1.971]){
    S.rod([0,0,z],[0,0,z+.032],z>0?.109:.154,z>0?.109:.154,gold,12);
 }
 S.rod([0,.137,-2.163],[0,.151,-1.246],.026,.04,gold,7);
 S.rod([0,0,2.019],[0,0,2.442],.094,0,gold,5);
 S.plate([-.109,.065,2.143],[0,.046,2.447],[.109,.065,2.143],.012,gold);
 // A smattering of gilt stars from the perforating punch.
 const seed=rng(871);
 S.reset();
 for(let i=0;i<91;i++){
    const x=(seed()-.5)*21,z=(seed()-.5)*16;
    if(Math.abs(x)<5.924&&Math.abs(z)<3.994)continue;
    S.at(x,-.769,z,seed()*TAU);
    const r=.024+seed()*.067;
    S.disc(5,r,0,i%3===0?crewOld:gold);
 }
 folioSculpt(v,S,v.sc);
}
function folioLight(v){
 const sun=v.sun=new THREE.DirectionalLight(0xffe3ba,2.683);
 sun.position.set(4.27,7.735,-3.517);sun.castShadow=true;
 sun.shadow.mapSize.setScalar(v.small?1024:2048);
 Object.assign(sun.shadow.camera,{left:-8.31,right:8.31,top:8.31,bottom:-8.31,near:.36,far:23.6});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00041;sun.shadow.normalBias=.012;
 const back=new THREE.DirectionalLight(0xb2e5ff,1.37);
 back.position.set(-4.88,3.91,5.736);
 v.sc.add(sun,back,new THREE.HemisphereLight(0xfff1dd,0xffbaa2,1.659));
 const dist=new Float32Array(444),rnd=rng(43319);
 for(let i=0;i<dist.length;i+=3){
    dist[i]=17*rnd()-8.5;dist[i+1]=.045+4.88*rnd();dist[i+2]=10*rnd()-5;
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(dist,3));
 const m=new THREE.PointsMaterial({size:.023,transparent:true,depthWrite:false,color:0xffdd84,opacity:.65,blending:THREE.AdditiveBlending});
 v.dust=new THREE.Points(g,m);v.sc.add(v.dust);
}
function folioFree(root,stock){
 const mats=new Set(),geo=new Set();
 root.traverse(o=>{
   if(o.material&&o.material!==stock)mats.add(o.material);
   if(o.geometry&&!o.isSprite)geo.add(o.geometry);
   if(o.isInstancedMesh)o.dispose();
   if(o.isSkinnedMesh)o.skeleton.dispose();
 });
 for(const g of geo)g.dispose();
 for(const m of mats)m.dispose();
 root.removeFromParent();root.clear();
}
function folioDispose(v){
 if(!v)return;
 folioFree(v.sc,v.stock);
 for(const t of v.prints.values())t.dispose();
 v.prints.clear();v.stock.dispose();v.sun.shadow.dispose();
}
