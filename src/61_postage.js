/* Close work for the six lost letters. Each is cut from one sheet, with
   an underside, overlapping folds and a separately rolled rim of wax.
   The stamp is struck from the same die as its entry in the journal. */
function pressEnvelope(mail,index){
 const p=[],colors=[],finish=[];
 const color=new THREE.Color();
 const cuts=[-.296,-.152,.152,.296];
 // Every triangle touching a hinge, down to the fine stripes of the
 // cord, shares that exact edge. Bending wide panels but leaving their
 // printing straight would let the two surfaces pass through each other.
 const split=(poly,k,start)=>{
    for(let j=start;j<cuts.length;j++){
       const x=cuts[j];
       if(!poly.some(v=>v[0]<x-1e-7)||!poly.some(v=>v[0]>x+1e-7))continue;
       const left=[],right=[];
       for(let n=0;n<poly.length;n++){
          const a=poly[n],b=poly[(n+1)%poly.length];
          if(a[0]<=x)left.push(a);
          if(a[0]>=x)right.push(a);
          if((a[0]-x)*(b[0]-x)<0){
             const f=(x-a[0])/(b[0]-a[0]);
             const v=[x,lerp(a[1],b[1],f),lerp(a[2],b[2],f)];
             left.push(v);right.push(v);
          }
       }
       split(left,k,j+1);split(right,k,j+1);return;
    }
    for(let i=2;i<poly.length;i++){
       p.push(...poly[0],...poly[i-1],...poly[i]);
       for(let n=0;n<3;n++){
          colors.push(color.r,color.g,color.b);finish.push(k);
       }
    }
 };
 const tri=(a,b,c,tone,l=1,k=0)=>{
    color.set(tone).multiplyScalar(l);
    split([a,b,c],k,0);
 };
 const quad=(a,b,c,d,t,l,k)=>{tri(a,b,c,t,l,k);tri(c,d,a,t,l,k);};
 const band=(a,b,r,t,l=1,k=0)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],q=r/Math.max(.00001,Math.hypot(dx,dy));
    const side=(v,d)=>[v[0]+dy*q*d,v[1]-dx*q*d,v[2]];
    quad(side(a,1),side(b,1),side(b,-1),side(a,-1),t,l,k);
 };
 const rect=(x,y,z,w,h,c,l=1,k=0)=>quad([x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],c,l,k);
 const g=0xffc247,o=0xffe698,brown=0x944525,c=mail.color;
 const r=.402,h=.251;
 const bl=[-r,-h,.005],br=[r,-h,.005],tl=[-r,h,.005],tr=[r,h,.005];
 rect(0,0,-.008,r,h,0xffecc3);
 const box=[bl,br,tr,tl];
 for(let i=0;i<4;i++){
    const a=box[i],b=box[(i+1)%4];
    quad(a,b,[b[0],b[1],-.008],[a[0],a[1],-.008],0xd8a26b);
 }
 tri(bl,[-.019,.008,.012],tl,0xf2d9a6);
 tri(br,tr,[.019,.008,.012],0xffebb9);
 const peak=[0,.061,.015];
 tri(bl,br,peak,0xf7dfaf);
 for(const v of [bl,br]){
    band(v,peak,.0034,0xb4804c);
    band([v[0],v[1]-.002,.01],[0,.055,.016],.0017,0xfff2c6);
 }
 tri(tl,[0,-.118,.021],tr,0x985728,.83);
 tri(tl,[0,-.108,.022],tr,0xce905e);
 const tip=[0,-.091,.023];
 tri(tl,tip,tr,0xfff2cf);
 for(const s of [-1,1]){
    band([s*r,.251,.007],[0,-.09,.024],.0021,0xf8c65b,1,.49);
    band([s*.394,.246,.007],[0,-.076,.024],.0018,0xc78d40,1,.27);
 }
 // Double border and airmail lozenges, cut short of the corners.
 for(const side of [-1,1]){
    for(const x of [-1,1]){
       const z=side>0?.018:-.01;
       rect(0,x*.222,z,.375,.0019,0x98643b,.88);
       rect(.372*x,0,z,.0015,.223,0xb4884e);
       for(let j=0;j<15;j++){
          const u=-.338+.0478*j;
          band([u-.011,x*.231,z],[u+.011,x*.242,z],.0056,j%2?0xc3341e:0x264066);
       }
       for(let j=0;j<9;j++){
          const y=-.191+.0478*j;
          band([x*.381,y-.011,z],[x*.392,y+.011,z],.0055,j%2?0xc3341e:0x264066);
       }
       rect(.351*x,.201,z,.006,.006,c);
       rect(.351*x,-.201,z,.006,.006,c);
    }
 }
 // Cord comes up through the central fold. A second strip is the
 // shadow in the groove of the twist.
 rect(0,-.038,.024,.399,.008,0x9b4925);
 rect(0,-.034,.025,.401,.005,0xe8ab54,1,.33);
 for(let i=0;i<38;i++){
    const x=-.391+i*.021;
    band([x-.003,-.039,.026],[x+.004,-.029,.026],.0028,0x953617);
 }
 for(let j=0;j<2;j++){
    const d=j?1:-1;
    const a=[d*.038,-.083,.028],b=[d*(j?.079:.117),-.184,.023];
    band(a,b,.023,c,.68);
    band([a[0]+.014,a[1],.029],[b[0]+.014,b[1],.024],.002,g,.96,.75);
 }
 // The low bevel catches light while the inner rim stays in relief.
 const sealY=-.018,segments=54;
 const point=(i,r,z,e=0,offset=0)=>{
    const t=TAU*i/segments;
    const a=t+index*.72;
    const radius=r*(1+e*(.048*Math.cos(5*a)+.023*Math.sin(9*t+index)+.012*Math.sin(t*16)));
    return [radius*Math.cos(t),sealY+radius*Math.sin(t)-offset,z];
 };
 const rim=(r,z,h,y,tone,shade,shine,e=0,f=e,off=0)=>{
    for(let i=0;i<segments;i++){
       const a=point(i,r,z,e,off),b=point(i+1,r,z,e,off);
       const u=point(i,h,y,f,off),v=point(i+1,h,y,f,off);
       if(h)quad(a,b,v,u,tone,shade,shine);
       else tri(a,b,u,tone,shade,shine);
    }
 };
 rim(.129,.027,.076,.027,brown,.47,0,.86,0,.009);
 rim(.128,.028,.123,.039,c,.37,.39,1,.963);
 rim(.123,.039,.117,.048,c,.98,.67,.963,.63);
 rim(.117,.048,.109,.054,c,1.17,1,.63,.242);
 rim(.109,.054,.101,.05,c,1.02,.68,.242,0);
 rim(.101,.05,.096,.046,c,.37,.39);
 rim(.096,.046,0,.046,c,.794,.298);
 rim(.094,.047,.091,.048,g,.87,.98);
 rim(.085,.047,.083,.047,o,1,1);
 for(let i=0;i<segments;i+=2)band(point(i,.088,.0479),point(i+.75,.088,.0479),.001,g,1,.83);
 for(const poly of dies[mail.seal]){
    const make=([x,y],d)=>[(x-12)*.00643,sealY+(12-y)*.00643+d*.003,.051+d*.003];
    for(const [a,b,c] of earClip(poly)){
       tri(make(poly[a],-1),make(poly[b],-1),make(poly[c],-1),0x682b21,.53);
       tri(make(poly[a],1),make(poly[b],1),make(poly[c],1),o,1.1,1);
    }
    for(let i=0;i<poly.length;i++){
       const a=poly[i],b=poly[(i+1)%poly.length];
       quad(make(a,1),make(a,-1),make(b,-1),make(b,1),0xb26b24,.89,.81);
    }
 }
 // An inset stamp on the addressed face and a circular postmark.
 rect(-.259,.115,-.011,.059,.076,c);
 rect(-.259,.115,-.012,.052,.069,o);
 rect(-.259,.115,-.013,.049,.065,c);
 tri([-.303,.074,-.014],[-.258,.142,-.014],[-.215,.074,-.014],o);
 for(const poly of dies[mail.seal]){
    const make=([x,y])=>[-.259-(x-12)*.00175,.143+(12-y)*.00175,-.015];
    for(const [a,b,d] of earClip(poly))tri(make(poly[a]),make(poly[b]),make(poly[d]),o);
 }
 for(let j=0;j<3;j++){
    const loc=i=>[-.258+i*.011,.076+.023*j+.007*Math.cos(i*.71),-.017];
    for(let i=0;i<19;i++)band(loc(i),loc(i+1),.0018,0x3e2731);
 }
 const postmark=i=>[-.149+.054*Math.cos(TAU*i/32),.127+.054*Math.sin(TAU*i/32),-.017];
 for(let i=0;i<32;i++)band(postmark(i),postmark(i+1),.002,0x3e2731);
 for(let j=0;j<2;j++){
    const y=-.046-.079*j;
    rect(.035,y-.024,-.026,.209,.001,0xba8259);
    const line=i=>[.222-i*.006,y+.009*Math.sin(i*1.57+index)+.005*Math.sin(i*.302)+.014*(i<5),-.018];
    for(let i=0;i<56-12*j;i++)if(i%13!==12)band(line(i),line(i+1),.0022,0x663523);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.setAttribute('foil',new THREE.Float32BufferAttribute(finish,1));
 geometry.computeVertexNormals();
 geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),.58);
 return geometry;
}

function envelopeArt(mail,i){
 const mat=LAMB({side:THREE.DoubleSide}),clock={value:0},fire={value:0};
 const grip=new THREE.Vector2();
 mat.userData.u={uDraft:clock,uSeal:fire,uThumb:{value:grip}};
 inject(mat,
    'attribute float foil; varying float flash; varying vec3 pulp; uniform float uDraft;',
    `pulp=position;flash=foil;
    float hand=sign(position.x);
    float u=abs(position.x);
    float a=.164*sin(uDraft+1.41*hand);
    float b=a+.211*sin(uDraft*1.443+1.14*hand);
    float r=clamp(u-.152,0.,.144),s=max(u-.296,0.);
    transformed.x=hand*(min(u,.152)+r*cos(a)+s*cos(b));
    transformed.z+=r*sin(a)+s*sin(b);`,
    'varying float flash; varying vec3 pulp; uniform float uSeal;uniform vec2 uThumb;vec3 sheen=vec3(0.);',
    `float rough=(texture2D(uNoise,pulp.xy*1.711).r-.5)*.088;
    rough+=(texture2D(uNoise,pulp.xy*vec2(.944,2.314)).g-.5)*.11;
    diffuseColor.rgb*=1.+rough;
    float hold=pulp.x<0.?uThumb.x:uThumb.y;
    if(hold>0.&&pulp.z>0.){
       vec2 pad=vec2(abs(pulp.x)-.267-.198*(1.-hold),pulp.y+.085+.009*(1.-hold));
       vec2 axis=vec2(.148,-.086);
       float dist=length(pad-axis*clamp(dot(pad,axis)/dot(axis,axis),0.,1.));
       diffuseColor.rgb*=1.-vec3(.53,.61,.66)*(1.-smoothstep(.019,.076,dist))*smoothstep(0.,.34,hold);
    }
    vec3 N=normalize(vNormal);
    vec3 eyeDir=normalize(vViewPosition);
    float gilt=abs(dot(N,normalize(eyeDir+vec3(-.681,.547,.58))));
    float wax=abs(dot(N,normalize(eyeDir+vec3(.513,-.57,.41))));
    float wick=pow(max(0.,1.-length(pulp.xy+vec2(0.,.021))/.133),.85)*uSeal;
    sheen=vec3(1.,.594,.161)*flash*(pow(gilt,36.)*.87+pow(wax,74.)*.53+.068)+
       wick*vec3(1.,.373,.057)*(.534+flash*1.341);`,
    'totalEmissiveRadiance+=sheen+diffuseColor.rgb*.229;');
 return {geometry:pressEnvelope(mail,i),mat,clock,fire,grip};
}
const smallPost=[];
function closeEnvelope(i){
 return smallPost[i]||(smallPost[i]=envelopeArt(mailFor(LETTERS[i].id),i));
}
function showEnvelope(m,i,t,near){
 if(near){
    const art=closeEnvelope(i);
    if(!m.simple)m.simple={g:m.geometry,material:m.material};
    m.geometry=art.geometry;m.material=art.mat;
    art.clock.value=t*4.185+i*2.417;art.grip.set(0,0);
    art.fire.value=mode==='dispatch'?(i===5?ss(.56,1.11,t)*ss(3.27,1.14,t)*.69+ss(2.24,2.98,t)*.85:.14):0;
 }else if(m.simple){
    m.geometry=m.simple.g;m.material=m.simple.material;
 }
}
