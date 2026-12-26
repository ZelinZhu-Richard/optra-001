/* Minnow. A postman's mechanical moth, held together with brass eyelets.
   A spun paper pressure hull, a hemispherical bell and a little fin of
   sealing wax. All lengths in metres, bow towards local -z. */
const mSun=0xffbe2e,mOchre=0xe78b1b,mRed=0xe83c22,mRust=0x962c23;
const mOil=0x153443,mGlass=0x11718d,mGold=0xffde81,mKeel=0x442331,mIvory=0xffefce;
function minnowShell(S){
 const sections=[
    [-1.506,.095,-.181,.14],[-1.45,.466,-.126,.396],[-1.24,.735,-.12,.595],
    [-.97,.89,-.063,.739],[-.54,1.02,-.06,.812],[.04,1.02,-.06,.78],
    [.596,.904,-.048,.716],[1.063,.638,-.056,.538],[1.393,.392,-.034,.362],[1.45,.311,-.044,.289]
 ];
 const count=20,point=(v,j,w=1)=>{
    const a=(.5+j)*TAU/count;
    return [Math.cos(a)*v[1]*w,Math.sin(a)*v[3]*w+v[2],v[0]];
 };
 for(let j=0;j<count;j++){
    for(let i=1;i<sections.length;i++){
       if(j>=1&&j<=7&&i>=3&&i<=6)continue;
       const a=sections[i-1],b=sections[i];
       const col=i===1?mOil:i===2?mOchre:i===8?mRed:i===9?mKeel:j<9||j===19?mSun:j===9||j===18?mIvory:j===10||j===17?mRed:mOil;
       S.quad(point(a,j),point(a,j+1),point(b,j+1),point(b,j),col);
       if(i===3||i===7){
          const lip=[b[0]-.061,...b.slice(1).map((n,k)=>lerp(n,a[k+1],.061/(b[0]-a[0])))];
          S.quad(point(b,j,1.012),point(b,j+1,1.012),point(lip,j+1,1.021),point(lip,j,1.021),j%2?mGold:mOchre);
       }
    }
 }
 // Collar the dome and join it to the curved hull.
 const crownY=.425,center=-.291,radius=.898;
 S.at(0,0,center);
 S.ring(16,.847,.12,radius,crownY,mOchre,mSun);
 S.ring(16,radius,crownY-.071,radius+.051,crownY+.014,mOil);
 S.ring(16,radius+.051,crownY+.014,radius+.051,crownY+.088,mGold,mOchre);
 S.ring(16,radius+.051,crownY+.088,radius-.042,crownY+.118,mGold,mSun);
 S.ring(16,radius-.042,crownY+.118,radius-.05,.096,mOil);
 S.disc(32,.858,.183,mKeel);
 for(let i=0;i<16;i++){
    S.at(0,crownY,center,i*TAU/16);
    S.box(0,.051,.942,.046,.04,.033,mKeel,mGold);
 }
 // A floodlight and two green enamel cheek plates. Tiny bars across
 // each side window keep the silhouette legible at three metres.
 S.at(0,-.15,-1.379,0,-Math.PI/2);
 S.ring(11,.378,0,.303,.23,mRed,mRust).ring(11,.303,.23,.335,.29,mGold,mOchre);
 S.ring(11,.335,.29,.332,.35,mKeel,mOil).disc(22,.332,.35,mOil);
 S.ring(11,.286,.352,.192,.41,seaGlint).disc(22,.192,.41,pearlPaint(0xfffbe0));
 for(const side of [-1,1]){
    const q=side;
    S.at(.925*q,.046,-.424,.15*q,0,-q*Math.PI/2);
    S.ring(9,.351,-.127,.343,.11,mRed,mRust).ring(9,.343,.11,.305,.188,mOchre,mGold);
    S.ring(9,.305,.188,.249,.188,mGold).disc(18,.256,.185,mOil);
    S.disc(18,.214,.189,mGlass);
    S.tri([-.16,.193,-.122],[.16,.193,-.121],[.08,.193,-.176],0xb6fffe);
    for(let i=0;i<8;i++){
       const a=TAU*i/8;
       S.box(.28*Math.cos(a),.19,.28*Math.sin(a),.023,.014,.023,mKeel);
    }
    S.m=null;
    spar(S,[.58*q,-.58,-.85],[.583*q,-.934,-.932],.061,mRed,mRust);
    spar(S,[.548*q,-.415,.674],[.583*q,-.934,.753],.061,mRed,mRust);
    S.box(.583*q,-.934,-.084,.119,.123,1.854,mKeel,mOchre);
    spar(S,[.583*q,-.935,-1.01],[.567*q,-.816,-1.177],.061,mRed,mGold);
    S.at(q*.846,.036,.371,0,0,-q*Math.PI/2);
    S.ring(8,.258,-.063,.254,.23,mOil).ring(8,.25,.204,.214,.288,mRed,mRust);
    S.disc(16,.214,.288,mGold);
    S.at(q*.673,.197,.929,q*.83,Math.PI/2);
    S.ring(6,.19,-.165,.165,.019,mOil,mKeel).disc(12,.164,.019,mRed);
    S.disc(12,.133,.022,pearlPaint(q===1?0x51ffc6:0xff4623));
 }
 S.at(0,-.042,1.41,0,Math.PI/2);
 S.ring(12,.334,0,.279,.153,mSun,mGold).ring(10,.24,.153,.266,.248,mKeel,mOil);
 S.ring(10,.266,.248,.216,.266,seaLagoon).disc(20,.216,.267,mRed);
 formHoop(S,16,.612,.239,.064,.19,mRed,mOil);
 formHoop(S,16,.613,.397,.064,.043,mGold,mOchre);
 for(const i of [0,1,2]){
    const a=i*TAU/3;
    spar(S,[.18*Math.cos(a),.208,.18*Math.sin(a)],[.56*Math.cos(a),.264,.56*Math.sin(a)],.042,mOil,mGold);
 }
 // A red letter on the spine, fins swept back past the propeller.
 S.at(0,.416,.931,-Math.PI*.5);
 S.slab([[-.511,-.114],[-.28,.323],[.55,.713],[.482,.179],[.734,-.042],[.019,-.31]],.135,mRed,mRust);
 S.quad([-.258,.328,.072],[.552,.718,.072],[.541,.567,.072],[-.304,.208,.072],mSun);
 S.quad([-.258,.328,-.072],[.552,.718,-.072],[.541,.567,-.072],[-.304,.208,-.072],mSun);
 for(const side of [-1,1]){
    S.at(.077*side,.716,.987,side*Math.PI*.5,0,-side*.358);
    S.box(0,0,0,.411,.279,.016,mIvory);
    S.tri([-.205,.14,.01],[.205,.14,.01],[0,-.028,.022],mGold);
    S.box(0,-.021,.018,.066,.067,.024,mRed);
 }
 S.m=null;
}
function minnowPropeller(S){
 S.at(0,0,0,0,Math.PI*.5);
 S.ring(8,.148,-.09,.147,.139,mRed,mRust).ring(8,.147,.139,.072,.201,mGold,mSun);
 S.disc(16,.072,.201,seaLagoon);
 for(let k=0;k<4;k++){
    S.at(0,0,0,0,0,TAU*k/4);
    const a=[.108,-.026,-.052],b=[.128,.057,.078],c=[.478,-.162,.013],d=[.492,.042,.046],e=[.384,.104,.103];
    S.tri(a,c,b,mSun);S.tri(c,d,b,mGold);S.tri(b,d,e,mOchre);
    S.tri(c,[.519,-.031,.02],d,mRed);
 }
}
function minnowFin(side){
 const S=new Sheet(false);
 const point=(i,t,h=0)=>{
    const a=TAU*(i/10-.065);
    const v=[1.43,1.584,1.56,1.45,1.236,1.2,1.08,.91,.83][i];
    const yaw=.26+1.19*i/8;
    return [side*(.015+(Math.cos(yaw)*v+.096)*t),.056*Math.sin(a)+.083*(i%2)*t+.138*t*t+h,
       -.156+.041*i+t*(Math.sin(yaw)*v-.46)];
 };
 for(let i=0;i<8;i++){
    const strip=(a,b,c)=>S.quad(point(i,a),point(i,b),point(i+1,b),point(i+1,a),c);
    strip(0,.46,i%2?mOil:mGlass);
    strip(.46,.59,mGold);
    strip(.59,.873,i%2?mSun:mOchre);
    strip(.873,1,i%2?mRed:mRust);
    if(i%2===0)spar(S,point(i,.1,.018),point(i,1.004,.018),.02,mGold,mIvory);
 }
 spar(S,point(8,0),point(8,1),.022,mRed,mRust);
 return S;
}
// Reuse the same paper pieces, with the ink in the dome's colour space.
// No meshes are moved out of the active surface world.
function littlePilot(s,parent){
 const root=branch(parent,0,.009,-.384);
 root.scale.setScalar(.944);
 const J={},v=new THREE.Color();
 for(const key of ['torso','head','hat','bag','aL','eL','aR','eR']){
    const old=TK.j[key],source=old.children[0];
    const match=key==='torso'?root:key==='hat'?J.head:key[0]==='e'?J['a'+key[1]]:J.torso;
    const g=J[key]=branch(match);
    if(key!=='torso')g.position.copy(old.position);
    const geo=source.geometry,art=new Sheet(false);
    art.p=Array.from(geo.attributes.position.array);
    for(let i=0;i<geo.attributes.color.count;i+=3){
       art.c.push(v.fromBufferAttribute(geo.attributes.color,i).getHex());
    }
    bathMesh(s,art,g,s.enamel).scale.copy(source.scale);
 }
 J.torso.position.y=.142;
 J.aL.rotation.x=J.aR.rotation.x=.646;
 J.eL.rotation.x=J.eR.rotation.x=1.29;
 J.eL.rotation.z=.26;J.eR.rotation.z=-.26;
 J.hat.rotation.x=-.128;
 J.bag.rotation.x=-.14;
 return J;
}
function bubbleRoof(s,parent){
 const shader=new THREE.ShaderMaterial({uniforms:s.u,transparent:true,depthWrite:false,
    vertexShader:`
       varying vec3 vPoint,vFace;
       void main(){
          vPoint=(modelMatrix*vec4(position,1.)).xyz;
          vFace=normalize(mat3(modelMatrix)*normal);
          gl_Position=projectionMatrix*viewMatrix*vec4(vPoint,1.);
       }`,
    fragmentShader:waterGlass+`
       varying vec3 vPoint,vFace;
       uniform float uFadeBoat;
       void main(){
          vec3 d=normalize(vPoint-uEye);
          vec3 m=normalize(vFace);
          float rim=pow(max(0.,1.+dot(m,d)),2.61);
          vec3 r=reflect(d,m);
          vec3 pool=mix(vec3(.036,.296,.458),vec3(.73,.981,1.),.67+.324*r.y);
          float high=pow(max(0.,dot(r,uSunward)),29.)+.57*pow(max(0.,dot(r,vec3(-.499,.82,.278))),56.);
          float lace=shimmer((vPoint.xz+r.xz*5.)*.86);
          float top=smoothstep(.23,.244,r.y)-smoothstep(.309,.316,r.y);
          float a=.094+.65*rim+.86*high+.064*lace+.178*top;
          gl_FragColor=vec4(pool*.77+.4*high,uFadeBoat*min(.94,a));
       }`});
 const bubble=new THREE.Mesh(new THREE.SphereGeometry(.87,28,12,0,TAU,0,Math.PI*.49),shader);
 bubble.position.set(0,.486,-.291);parent.add(bubble);return bubble;
}
function drawMinnow(s){
 const root=branch(s.live),hull=new Sheet(false),screw=new Sheet(false);
 minnowShell(hull);minnowPropeller(screw);
 bathMesh(s,hull,root,s.enamel);
 const prop=branch(root,0,-.042,1.753);
 bathMesh(s,screw,prop,s.enamel);
 const fins=[-1,1].map(side=>{
    const fin=branch(root,side*1.003,.047,.314);
    bathMesh(s,minnowFin(side),fin,s.enamel);
    return fin;
 });
 s.minnow={root,fins,prop,dome:bubbleRoof(s,root),pilot:littlePilot(s,root)};
}
function pivotMinnow(s,q,t){
 const {p}=q,{root,prop,fins,pilot}=s.minnow;
 const roll=CALM?0:.023*Math.sin(1.87*t);
 root.position.set(p.x,p.y+.027*Math.sin(2.54*t),p.z);
 root.rotation.set(p.pitch,-p.yaw,p.bank+roll,'YXZ');
 prop.rotation.z=p.prop;
 for(let k=0;k<2;k++){
    const h=k*2-1;
    const trim=.136*Math.sin(t*3.14-1.27)+.23*p.pitch;
    fins[k].rotation.set(.09-p.pitch*.59+h*p.turn*.14,h*.116*p.jets,h*trim-.22*p.turn,'YXZ');
 }
 pilot.head.rotation.y=-.073*Math.sin(t*1.38)-p.turn*.213;
 pilot.head.rotation.x=.085*Math.sin(t*2.14)-p.pitch*.45;
 pilot.torso.rotation.z=-p.bank*.33;
}
