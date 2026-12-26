/* The roof lights are tiny folded envelopes. The same instance buffer
   steers the lit paper and its luminous air, including in the canal
   reflection. Stopping the tide clock stops the procession as well. */
function crewProcessionOrigins(f){
 const seeds=[];
 function launch(x,y,z,ward,lanes,height,width,late=false){
    for(let i=0;i<lanes;i++){
       const index=seeds.length+337;
       const phi=TAU*(hash2(38,index)+i/lanes);
       const side=width*(.3+hash2(54,index)*.7);
       const px=x+Math.sin(phi)*side,pz=z+Math.cos(phi)*side;
       seeds.push({x:px,y:y+.49,z:pz,ward,late,phi,
          heat:hash2(index,67),lag:hash2(47,index),dist:Math.hypot(px,pz+288.77),
          size:.498+hash2(82,index)*.711,colour:hash2(25,index),
          height:height*(.831+.372*hash2(191,index))});
    }
 }
 for(const p of f.houses)launch(p.x,p.y+(p.tip||0),p.z,CREW_WARD_AT[p.town],3,65,p.w*.264);
 for(const p of f.towers)launch(p.x,p.y+p.h+2,p.z,CREW_WARD_AT[p.town],2,80,1.14);
 for(const s of f.stops)launch(s.x,s.y+5.741,s.z,CREW_WARD_AT[s.id],4,57,3.5);
 // A high ring around the crown makes several lanterns pass the
 // company as the camera finishes the last sentence.
 for(let i=0;i<12;i++){
    const a=i*TAU/12;
    launch(9+20*Math.sin(a),67,-195+17*Math.cos(a),-1,2,57,3.81,true);
 }
 launch(12.141,97.543,-217.463,-1,8,9.361,3.226,true);
 if(f.address?.house){
    const h=f.address.house;
    launch(h.x,h.y+7,h.z,-1,11,43,4.741);
 }
 return seeds;
}
function crewProcessionPaper(){
 const S=new CrewMason();
 // Inks mark the chimney, pleated body, paper foot and the red seal.
 S.lathe([[-.541,.241,.241],[-.479,.22,.22]],6,0x6c1514);
 S.lathe([[-.48,.221,.221],[-.111,.463,.463],[.336,.489,.489],
    [.531,.345,.345],[.592,.268,.268]],6,(j,i)=>[0xff8321,0xffdc76,0xff9b27,0xe95917][j%4],.083,.034);
 S.lathe([[.586,.276,.276],[.661,.284,.284]],6,0x93271c);
 S.rod([0,-.521,0],[0,-.732,0],.032,.041,0xffab32,3);
 S.jewel(0,-.74,0,.084,.141,.081,0xda3018,4,2);
 S.tri([-.055,-.824,0],[.079,-.804,0],[.17,-1.227,.088],0xee591b);
 return S;
}
const crewParadeVertex=`
 attribute vec4 rise;
 attribute vec4 shape;
 varying vec3 ink;
 varying vec2 point;
 varying float distanceFoil;
 void main(){
    vec3 p=position;
    vec4 at=modelViewMatrix*vec4(rise.xyz,1.);
    float far=smoothstep(54.,397.,-at.z);
    float size=rise.w*(1.+far*2.069);
    #ifdef GOLD_AIR
       point=p.xy;
       at.xy+=p.xy*size*2.238;
       at.z+=.126;
       ink=mix(vec3(1.,.24,.046),vec3(1.,.558,.118),shape.z)*shape.w;
    #else
       point=vec2(0.);
       p.y+=p.x*shape.y;
       p.xz=mat2(cos(shape.x),sin(shape.x),-sin(shape.x),cos(shape.x))*p.xz;
       at.xyz+=mat3(modelViewMatrix)*(p*size);
       vec3 candle=mix(vec3(1.17,.638,.376),vec3(1.042,1.123,.862),shape.z);
       ink=color*candle*shape.w*(2.27+2.09*far);
    #endif
    distanceFoil=1.-.81*smoothstep(112.,620.,-at.z);
    gl_Position=projectionMatrix*at;
 }`;
const crewParadeFragment=`
 varying vec3 ink;
 varying vec2 point;
 varying float distanceFoil;
 void main(){
    #ifdef GOLD_AIR
       float light=1.-smoothstep(.034,1.,length(point));
       gl_FragColor=vec4(ink*1.2,light*light*.469*distanceFoil);
    #else
       gl_FragColor=vec4(ink*distanceFoil,1.);
    #endif
    #include <colorspace_fragment>
 }`;
function crewProcessionBuild(v){
 const seeds=crewProcessionOrigins(v.field);
 const attribute=()=>new THREE.InstancedBufferAttribute(new Float32Array(seeds.length*4),4).setUsage(THREE.DynamicDrawUsage);
 const rise=attribute(),shape=attribute();
 const make=air=>{
    const g=new THREE.InstancedBufferGeometry();
    if(!air){
       const printed=crewTownGeometry(crewProcessionPaper());
       g.setAttribute('position',printed.attributes.position);
       g.setAttribute('color',printed.attributes.color);
    }else{
       g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0],3));
    }
    g.setAttribute('rise',rise);g.setAttribute('shape',shape);
    g.instanceCount=0;
    const m=new THREE.ShaderMaterial({vertexShader:crewParadeVertex,fragmentShader:crewParadeFragment,
       side:THREE.DoubleSide,transparent:air,defines:air?{GOLD_AIR:1}:{},vertexColors:!air,
       depthWrite:!air,blending:air?THREE.AdditiveBlending:THREE.NormalBlending});
    m.forceSinglePass=true;
    const mesh=new THREE.Mesh(g,m);
    mesh.name=air?'Bellwater glow':'The names we carried';
    mesh.renderOrder=air?27:0;mesh.frustumCulled=false;mesh.visible=false;
    v.sc.add(mesh);
    return mesh;
 };
 return {seeds,rise,shape,paper:make(false),air:make(true)};
}
function crewProcession(v,q,wave,seconds=0,calm=CALM){
 const c=q.port.log,ending=Number.isFinite(wave);
 if(!c.sent&&!c.read&&!ending&&!v.parade)return 0;
 const a=v.parade||(v.parade=crewProcessionBuild(v));
 const t=calm?15.732:q.clock*CREW_DT+seconds;
 const wind=q.climate||{};
 const scale=v.level===0&&!ending?.741:1;
 const dx=calm?1.44:wind.windX||0,dz=calm?-1.51:wind.windZ||0;
 let n=0;
 for(const h of a.seeds){
    if(h.heat>scale)continue;
    const arrived=h.ward>=0&&crewBit(c.sent,h.ward);
    const reach=ending?wave-h.dist:c.read?660:-100;
    if(ending?reach<-.01:!arrived&&!c.read)continue;
    const flight=reach>140||!ending?1:ss(-.01,66,reach);
    let u=(t*(.017+h.heat*.012)+h.lag)%1;
    if(ending&&flight<1)u*=flight;
    const visibility=ss(0,.082,u)*ss(1,.803,u);
    if(visibility<.017)continue;
    const sway=h.phi+1.093*t+h.lag*5.22;
    const y=h.y+u*h.height+Math.sin(sway)*.317;
    const x=h.x+u*(.78*dx+Math.sin(sway*.231)*3.063)+Math.sin(sway)*.472;
    const z=h.z+u*(.81*dz+Math.cos(sway*.317)*3.411)+Math.cos(sway)*.29;
    const s=h.size*visibility*(h.late?1.51:1);
    a.rise.setXYZW(n,x,y,z,s);
    a.shape.setXYZW(n,h.phi+.521*t,Math.sin(sway)*.182,h.colour,.943+.15*Math.sin(sway*2.15));
    n++;
 }
 a.rise.needsUpdate=true;a.shape.needsUpdate=true;
 a.paper.geometry.instanceCount=a.air.geometry.instanceCount=n;
 a.paper.visible=n>0;a.air.visible=n>0&&(v.level!==0||ending);
 return n;
}
