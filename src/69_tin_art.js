/* Lithographs for the outside and inside of the little tin. Generated
   once at first opening. The sea below is a changing triangular surface. */
function tinPrint(inside){
 const cv=document.createElement('canvas');cv.width=1920;cv.height=1200;
 const b=cv.getContext('2d'),R=rng(inside?416:1394);
 const arc=(x,y,r,c,w=1)=>{
    b.beginPath();b.arc(x,y,r,0,TAU);b.strokeStyle=c;b.lineWidth=w;b.stroke();
 };
 const fill=(x,y,r,c)=>{b.beginPath();b.arc(x,y,r,0,TAU);b.fillStyle=c;b.fill();};
 const poly=(xy,color)=>{
    b.beginPath();for(let i=0;i<xy.length;i+=2)b[i?'lineTo':'moveTo'](xy[i],xy[i+1]);
    b.closePath();b.fillStyle=color;b.fill();
 };
 const star=(x,y,r,c)=>{
    const a=[];for(let i=0;i<8;i++){
       const t=i/8*TAU;a.push(x+Math.cos(t)*r*(i%2?.239:.64),y+Math.sin(t)*r*(i%2?.294:1));
    }
    poly(a,c);
 };
 const a=b.createLinearGradient(0,0,0,1200);
 a.addColorStop(0,inside?'#0f193d':'#194f61');
 a.addColorStop(.39,inside?'#163f62':'#0d3b4a');
 a.addColorStop(.68,inside?'#3e8197':'#132e47');
 a.addColorStop(1,inside?'#ffb97c':'#061828');
 b.fillStyle=a;b.fillRect(0,0,1920,1200);
 const gold='#ffcf75',silver='#fff0c6',x=inside?697:960,y=inside?467:415;
 for(let i=0;i<566;i++){
   const u=R()*1920,v=R()*1200;
   if(!inside&&(u-960)**2/716**2+(v-618)**2/429**2<1)continue;
   const r=.98+R()**5*3.44;
   if(i%10===1)star(u,v,r*3,silver);
   else fill(u,v,r,i%3?'#fff1c58e':'#faac5494');
 }
 b.save();b.translate(x,y);
 if(inside){
    const m=b.createRadialGradient(0,0,62,0,0,428);
    m.addColorStop(0,'#fff4b292');m.addColorStop(.56,'#ffdfa01f');m.addColorStop(1,'#efdeaa00');
    b.fillStyle=m;b.fillRect(-456,-456,912,912);
    for(const r of [146,159,162,221,339])arc(0,0,r,'#e5eab45d',1.23);
    for(let j=0;j<68;j++){
       b.rotate(TAU/68);
       poly([-1.4,166,0,181+(j%2?0:11),1.4,166],'#ffe8a980');
    }
    fill(0,0,133,'#ffdf95');fill(-11,-11,116,'#fff1bc');fill(-18,-15,93,'#fff7d5');
    for(let i=0;i<33;i++){
       const a=R()*TAU,l=111*R();
       fill(l*Math.cos(a),l*Math.sin(a),2+R()*13,'#e9ae561f');
    }
    b.restore();
    for(const [u,v] of [[1305,425],[376,567],[1700,733]]){
       b.beginPath();
       for(let j=0;j<6;j++){
          const ox=u+(j-3)*61,oy=v-R()*166;
          b[j?'lineTo':'moveTo'](ox,oy);
       }
       b.strokeStyle='#edf5e242';b.lineWidth=1.75;b.stroke();
    }
 }else{
    for(const r of [209,215,241])arc(0,0,r,gold,2.46);
    fill(0,0,196,'#14465c');
    for(let j=0;j<88;j++){
       b.rotate(TAU/88);poly([-2,222,0,j%2?233:249,2,222],gold);
    }
    fill(9,-75,81,'#ffd27d');fill(32,-91,65,'#14465c');
    poly([-158,30,155,30,83,100,-82,100],'#e45335');
    poly([-158,30,0,52,-82,100],'#ee8750');
    poly([-2,28,-2,-107,-107,28],silver);poly([7,-18,7,26,117,26],gold);
    star(78,-85,30,silver);
    for(let j=0;j<3;j++){
       b.beginPath();for(let i=-143+j*23;i<143-j*23;i++){
          b.lineTo(i,116+j*24+Math.sin(i*.074)*7);
       }
       b.lineWidth=5;b.strokeStyle=gold;b.stroke();
    }
    b.restore();
    b.textAlign='center';b.fillStyle=silver;
    b.font='600 166px Deck, Georgia, serif';b.fillText('The Tin Boat',960,879,1450);
    b.font='italic 600 63px Book, Georgia, serif';b.fillStyle=gold;b.fillText('A story in three letters',960,981);
    for(const side of [-1,1]){
       star(960+side*552,958,21,gold);
       poly([960+side*389,964,960+side*389,958,960+side*500,961],gold);
    }
 }
 for(const pad of [22,31,55]){
    b.strokeStyle=pad===55?'#e0bd7767':gold;b.lineWidth=pad===22?7:2.4;
    b.strokeRect(pad,pad,1920-2*pad,1200-2*pad);
 }
 for(const u of [0,1920])for(const v of [0,1200]){
    b.save();b.translate(u,v);b.scale(u?-1:1,v?-1:1);
    poly([30,30,218,30,130,51,45,51,51,128,30,219],gold);
    star(93,92,36,gold);star(153,81,12,gold);star(81,153,12,gold);b.restore();
 }
 for(let i=0;i<132000;i++){
    b.fillStyle=i%2?'#f9ddb608':'#0a161711';
    b.fillRect(R()*1920,R()*1200,2+R()*3,1+R()*2);
 }
 const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;
 map.anisotropy=4;
 return new THREE.Mesh(new THREE.PlaneGeometry(19.12,11.95),new THREE.MeshBasicMaterial({map}));
}

function makeTinWater(parent){
 const xw=84,zw=52,v=[],f=[],rnd=rng(214);
 for(let z=0;z<=zw;z++)for(let x=0;x<=xw;x++){
    const a=zw-z,b=xw-x;
    v.push(18.92*(x+(b*x?(rnd()-.5)*.64:0))/xw-9.46,0,11.75*(z+(a*z?(rnd()-.5)*.64:0))/zw-5.875);
    if(z&&x){
       const k=z*(xw+1)+x;
       if(rnd()<.5)f.push(k-1,k,k-xw-2,k,k-xw-1,k-xw-2);
       else f.push(k-1,k,k-xw-1,k-1,k-xw-1,k-xw-2);
    }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(f);
 const u={phase:{value:0},dawn:{value:0},pool:{value:new THREE.Vector3()},hull:{value:new THREE.Vector3()},gate:{value:new THREE.Vector3()},grain:{value:noiseTex}};
 const m=new THREE.ShaderMaterial({
    uniforms:u,
    vertexShader:`
    varying vec3 v;
    uniform float phase;
    void main(){
      float x=position.x,z=position.z;
      float y=.168*sin(x*1.517+z*.809-phase*1.53)+.113*cos(x*.724-z*1.423+phase*2.16)+.049*cos(x*2.134+z*1.923-phase*3.38);
      v=vec3(x,y,z);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
    }`,
    fragmentShader:`
    varying vec3 v;
    uniform vec3 pool,hull,gate;
    uniform float dawn,phase;
    uniform sampler2D grain;
    void main(){
       vec3 n=normalize(cross(dFdx(v),dFdy(v)));
       vec3 l=normalize(vec3(-.85,.7,-1.15));
       float g=texture2D(grain,v.xz*.42).r;
       float wave=.4+dot(n,l)*.44;
       float height=smoothstep(-.19,.41,v.y+.148*wave);
       float blue=clamp(.57*height+.13*wave+.19-.03*v.z+.083*g,0.,1.);
       vec3 dark=mix(vec3(.005,.035,.098),vec3(.011,.152,.178),dawn);
       vec3 c=mix(dark,mix(vec3(.041,.398,.49),vec3(.41,.679,.519),dawn),blue*blue);
       c+=vec3(.07,.131,.114)*smoothstep(.266,.31,v.y);
       float spread=smoothstep(.1,1.,abs(v.x+2.7+n.x*3.21)/3.);
       float sky=(1.-spread)*.78;
       float shine=pow(max(dot(reflect(-l,n),normalize(cameraPosition-v)),0.),37.);
       c+=mix(vec3(.57,.751,.651),vec3(1.,.47,.14),dawn)*(sky*sky*(.05+.185*height)+shine*.63);
       float ripple=sin(v.z*15.86+3.4*v.y-.64*phase);
       float path=smoothstep(.887,1.18,ripple+v.y*.973+g*.104)*sky;
       c+=vec3(.99,.738,.336)*path;
       float wake=length((v.xz-hull.xy)*vec2(.849,1.562));
       c*=.56+.44*smoothstep(.35,1.175,wake);
       c+=vec3(.23,.41,.44)*smoothstep(.59,1.,sin(15.*wake-6.*phase))*(1.-smoothstep(.87,1.99,wake));
       c+=vec3(.877,.403,.07)*hull.z/(1.+38.*dot(v.xz-hull.xy-vec2(-.653,.398),v.xz-hull.xy-vec2(-.653,.398)));
       float rim=length((v.xz-pool.xy)*vec2(.7,.61));
       c+=vec3(.885,.596,.22)*pool.z*(1.-smoothstep(.1,1.09,rim))*(.51+v.y);
       float lights=length(vec2(abs(v.x-gate.x)-1.623,v.z-gate.y));
       c+=vec3(1.,.448,.083)*gate.z/(1.+lights*lights*2.65);
       float house=abs(fract((v.x+.751+n.x*.783)*.695)-.5);
       float horizon=(1.-smoothstep(-2.28,.75,v.z))*(1.-smoothstep(.016,.179,house));
       c+=vec3(.959,.331,.064)*horizon*smoothstep(.27,.975,sin(v.z*16.+n.y*g*2.6));
       c*=.88+.23*g;
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
    }`
 });
 const sea=new THREE.Mesh(g,m);parent.add(sea);
 return (q,amount,light,dawn)=>{
    u.phase.value=q.tide;u.dawn.value=dawn;
    u.pool.value.set(q.pan*tinRange,tinTrack(q),light);
    u.hull.value.set(tinX(q),tinTrack(q),q.stage===0?q.sweep:.85);
    u.gate.value.set(tinTarget(q)*tinRange,tinGateZ(q),q.stage===1&&q.gate<3?1:0);
    sea.position.y=-.635*(1-amount);sea.scale.y=amount;
 };
}
function embossTin(make){
 const s=new Sheet(false);
 // The base has rolled lips, a pin on either side and an engraved wave on its face.
 for(const d of [-1,1]){
    s.at(d*9.58,-.381,0).box(0,0,0,.317,.97,12.41,0x144556,0xf1b057);
    s.box(.159*d,.284,0,.044,.082,12.486,0xd69a41);
    s.at(0,-.381,6.063*d).box(0,0,0,19.23,.97,.357,0x184354,0xfac149);
    for(const y of [-.741,-.075])s.box(0,.381+y,.182*d,19.14,.036,.02,0xfac965);
    s.at(9.49*d,.114,-6.043,0,0,Math.PI/2).ring(14,.364,-.53,.361,.53,0xc57d3b,0xe7aa41);
    s.disc(28,.359,.531,0xf5cd6b).disc(28,.359,-.531,0xf5cd6b,-1);
 }
 s.at(0,-.848,0).box(0,0,0,19.3,.171,12.271,0x163147);
 for(let j=-11;j<=11;j++){
    const x=j*.756;
    s.at(x,-.39,6.262).tri([-.342,-.082,0],[0,.087,.002],[.103,-.08,0],0xf5c05e);
    s.tri([.103,-.081,0],[0,.087,.002],[.334,-.046,.001],0x67a39b);
 }
 s.at(0,-.348,6.277).box(0,0,0,1.436,.595,.179,0xa4692d,0xffcf5b)
  .box(0,0,.094,1.327,.49,.021,0xf0bd60)
  .box(0,.04,.111,.75,.169,.045,0x293147);
 make(s);
}
function tinLid(group,make){
 const root=group(null,0,.115,-6.045);
 const shell=new Sheet(false).at(0,0,6.134);
 shell.box(0,0,0,19.58,.426,12.465,0x11304a,0x184a62);
 for(const d of [-1,1]){
    shell.box(d*9.694,0,0,.204,.504,12.448,0xc58a47,0xeeb659);
    shell.box(0,0,d*6.181,19.41,.496,.137,0xcc974e,0xefbb6d);
    shell.box(d*9.57,0,0,.058,.45,12.274,0xecba53);
 }
 make(shell,root);
 const outside=tinPrint(false);outside.position.set(0,.219,6.132);outside.rotation.x=-Math.PI/2;root.add(outside);
 const inside=tinPrint(true);inside.position.set(0,-.219,6.132);inside.rotation.x=Math.PI/2;root.add(inside);
 const hasp=new Sheet(false).at(0,.227,11.981);
 hasp.box(0,.048,.466,1.51,.143,.69,0xc28b3b,0xeab461).box(0,.145,.466,.441,.067,.301,0xfad36d);
 make(hasp,root);
 return root;
}
