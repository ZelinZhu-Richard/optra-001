/* The old landing. These lights, waves and headlands all belong to
   the island as Tuck remembers it. The adventure stays at its own hour. */
function memoryTide(set){
 const day={value:0},disk={value:new THREE.Vector3(.215,.131,-1).normalize()};
 const sky=new THREE.Mesh(new THREE.SphereGeometry(241,48,32),
    new THREE.ShaderMaterial({
      side:THREE.BackSide,depthWrite:false,uniforms:{now:day,ray:disk,grain:{value:noiseTex}},
      vertexShader:`varying vec3 p;
        void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float now;uniform vec3 ray;uniform sampler2D grain;varying vec3 p;
        void main(){
           vec3 w=normalize(p);
           float y=max(w.y,0.);
           float r=length(w-ray);
           vec3 c=mix(vec3(1.,.465,.183),vec3(.683,.149,.128),smoothstep(.06,.32,y));
           c=mix(c,vec3(.085,.121,.312),smoothstep(.196,.56,y));
           c=mix(c,vec3(.017,.032,.137),smoothstep(.518,.92,y));
           float cloud=texture2D(grain,vec2(w.x+.06*w.z-.004*now,3.4*y+.077*w.z)).g;
           float f=texture2D(grain,vec2(w.x*.7-.003*now,1.3*y)).a;
           float band=smoothstep(.043,.28,y)*(1.-smoothstep(.35,.72,y));
           float edge=smoothstep(.51,.64,.6*cloud+.4*f);
           c=mix(c,vec3(.307,.139,.283),band*edge*.67);
           c+=vec3(.609,.339,.102)*edge*(1.-smoothstep(.61,.683,.6*cloud+.4*f))*band;
           c+=vec3(.93,.483,.094)*exp(-3.63*r);
           c+=vec3(1.,.735,.225)*exp(-10.43*r);
           c=mix(c,vec3(1.,.972,.714),1.-smoothstep(.074,.077,r));
           float weave=texture2D(grain,w.xy*6.78).r-.5;
           c*=1.+weave*.103;
           gl_FragColor=vec4(c,1.);
           #include <colorspace_fragment>
        }`
    }));
 sky.renderOrder=-10;sky.frustumCulled=false;set.add(sky);
 const body=new THREE.PlaneGeometry(1,1,161,117).rotateX(-Math.PI/2);
 const pos=body.attributes.position;
 for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getZ(i),a=u+.0019*hash2(i,4),b=v+.0029*hash2(i,9);
    pos.setXYZ(i,a*(56+749*a*a),0,21*b+711*b*b*b);
 }
 const water=new THREE.Mesh(body,new THREE.ShaderMaterial({
    side:THREE.DoubleSide,uniforms:{now:day,ray:disk,grain:{value:noiseTex}},
    vertexShader:`varying vec3 p;uniform float now;
      void main(){
         p=position;
         float a=sin(1.126*p.z-.652*p.x+now*1.644);
         float b=sin(2.668*p.z+.687*p.x+now*2.314);
         float w=.147*a+.09*b+.031*sin(p.x*7.41+p.z*9.486-now*2.973);
         p.y=-.847+w;
         gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`uniform float now;uniform vec3 ray;uniform sampler2D grain;varying vec3 p;
      void main(){
         vec3 eye=normalize(p-cameraPosition);
         vec3 n=normalize(cross(dFdx(p),dFdy(p)));
         n*=sign(n.y);
         float fine=texture2D(grain,vec2(p.x*.273,p.z*.741+now*.138)).r;
         n.x+=(fine-.5)*.106;
         vec3 r=reflect(eye,n);
         float glint=pow(max(0.,dot(ray,r)),174.);
         float path=abs(eye.x-ray.x+.53*n.x);
         float heat=exp(-6.31*path);
         vec3 c=mix(vec3(.014,.057,.126),vec3(.098,.318,.384),clamp(.536+1.62*n.z+.46*n.x,0.,1.));
         c=mix(c,vec3(.774,.329,.204),.51*heat+.173);
         c+=vec3(.438,.262,.037)*heat*.69;
         c+=vec3(.973,.591,.226)*pow(heat,8.)*smoothstep(.26,.76,fine);
         c+=vec3(1.,.79,.341)*glint*.856;
         float fleck=texture2D(grain,vec2(.191*p.x,.576*p.z-.16*now)).g;
         c+=vec3(.443,.238,.063)*smoothstep(.753,.918,fleck)*heat;
         c=mix(c,vec3(.978,.432,.213),smoothstep(19.,110.,length(cameraPosition-p))*.75);
         c*=.965+.069*fine;
         gl_FragColor=vec4(c,1.);
         #include <colorspace_fragment>
      }`
 }));
 water.frustumCulled=false;set.add(water);
 return (t,eye)=>{
    day.value=t;
    sky.position.copy(eye.position);
    disk.value.set(.225-.0063*t,.139-.0037*t,-1).normalize();
 };
}
function memoryHeadlands(set){
 const s=new Sheet(false),c=clockInk;
 for(let f=0;f<4;f++){
    const radius=[91,67,48,34][f];
    const base=[0x8c5874,0x795369,0x583949,0x273453][f];
    const edge=[0xfb9467,0xcd745d,0xaa6458,0x674257][f];
    const v=(i,h,d=1)=>{
       const a=i*.029-1.979;
       const gap=ss(.039+.133*f,.517+.117*f,Math.abs(a-.224));
       const v=hash2(i+33,6*f+17),u=hash2(i,88-f);
       const cut=.5+.38*Math.sin(6.137*a+f*2.414)+.132*Math.sin(16.21*a+f);
       const shape=(.044+.212*cut+.025*v)*gap*(1.123-f*.154);
       const rim=h>0?.894+.037*u+.065*h:.809+u*.061;
       const r=radius*rim*d;
       return [Math.sin(a)*r,h<0?-1.718:Math.max(-1.05,shape*radius*h-.661),-Math.cos(a)*r];
    };
    for(let i=0;i<136;i++){
       const a=v(i,1),b=v(i+1,1),p=v(i,.916),q=v(i+1,.916),l=v(i,-1),r=v(i+1,-1);
       const shade=a[1]>b[1]?edge:base;
       s.tri(a,p,q,shade).tri(a,q,b,edge);
       s.tri(l,q,p,a[0]+a[2]>b[0]+b[2]?base:shade).tri(l,r,q,base);
       if(f===3&&a[1]>-.219&&hash2(i,103)>.276){
          const x=p[0],z=p[2],y=p[1]-.084;
          const h=.346+1.192*hash2(i,17),w=h*.176;
          s.tri([x-w,y-.28,z],[x,y+h,z],[x+w,y-.28,z],base);
          if(i%4===1)s.tri([x-.42,y-.28,z],[x-.247,y+h*.6,z],[x,y-.28,z],base);
       }
    }
 }
 flatModel(s,set);
 const shore=new Sheet(false),rock=0x273353,kind=0x9c4751;
 const beacon=branch(set,-11.7,-.93,-20.27);
 for(let j=0;j<15;j++){
    const a=hash2(9,j)*TAU,r=hash2(19,j)*7.3;
    jewel(shore,Math.cos(a)*r,.17,Math.sin(a)*r*.5,1.486+hash2(j,4),.913+hash2(j,7)*1.43,1.641,rock,0x4b3854,7,j);
 }
 shore.ring(14,4.131,-.31,2.718,1.529,0x463452,0x774455)
    .disc(14,2.718,1.536,0x7c463f)
    .ring(13,1.007,1.53,.885,2.49,kind,c.rose)
    .ring(13,.884,2.491,.8,3.58,c.linen,c.snow)
    .ring(13,.808,3.581,.694,4.681,kind,c.red)
    .ring(13,.695,4.681,.568,5.84,c.linen,c.snow)
    .ring(13,.514,5.83,1.067,6.14,c.night,c.shade)
    .ring(13,1.084,6.136,1.084,6.21,c.gilt,c.linen)
    .disc(13,1.086,6.212,c.honey);
 for(let i=0;i<8;i++){
    const a=i*TAU/8;
    shore.box(.512*Math.cos(a),6.82,.512*Math.sin(a),.071,1.362,.072,c.night);
 }
 shore.ring(8,.919,7.414,.12,8.37,c.deep,c.teal)
    .ring(8,.11,8.352,.03,9.53,c.gilt,c.night);
 shore.tri([0,9.49,0],[1.22,9.17,.13],[0,8.91,0],c.red);
 for(const x of [-4,-2.771,1.631,3.09,4.491])clockCypress(shore,x,-.28,2.92+hash2(x,4)*2.3,0x253d4e,5);
 model(shore,{crease:.067},beacon);
 const flame=new Sheet(false);jewel(flame,0,6.821,0,.447,.592,.447,0xffe365,0xffffc7);
 flatModel(flame,beacon);
 const halo=gleam(0xffa945,6.43,.87,beacon);halo.position.y=6.81;
 const spark=gleam(0xffffcf,1.871,.94,beacon);spark.position.y=6.81;
 return t=>{halo.material.opacity=.58+.386*Math.sin(t*3.122);};
}
function memoryPier(set){
 const s=new Sheet(false),brass=0xc87c3e,dark=0x372134;
 const board=[0x8e5140,0xb76849,0xc97e55,0x965441,0x884339];
 for(let j=0;j<32;j++){
    const z=-2.257+j*.434,v=j*13+1;
    s.at(.032*hash2(v,2),-.079,z,(hash2(v,10)-.5)*.023);
    s.box(0,0,0,4.034+hash2(v,5)*.13,.156,.417,0x4c2831,board[(j*3)%5]);
    for(let i=0;i<6;i++){
       const x=-2+3.1*hash2(i,v+24);
       s.box(x,.0791,.371*(hash2(v,i)-.5),.23+.975*hash2(v,i+31),.005,.006+.019*hash2(i*v,7),i%2?0x704440:0xdb9161);
    }
    for(const side of [-1,1]){
       s.at(side*1.724,.004,z+.043).disc(8,.03,.006,dark);
    }
 }
 for(const side of [-1,1]){
    s.at(side*1.571,-.24,4.064).box(0,0,0,.3,.28,13.598,0x623341,0x975448);
    for(let i=0;i<5;i++){
       const x=side*1.947,z=i*3.112-2.214;
       s.at(x,0,z).ring(8,.172,-1.98,.143,.534,dark,0x723438)
          .ring(8,.156,.481,.163,.556,0x62353f,brass)
          .disc(8,.162,.562,0xda9755);
       for(let j=0;j<3;j++)s.ring(8,.157,.167+.063*j,.157,.225+.063*j,0xe3a655,brass);
       if(i===4)continue;
       const p=j=>[0,.237-.211*Math.sin(Math.PI*j/11),j*3.112/11];
       for(let j=0;j<11;j++)spar(s,p(j),p(j+1),.019,0xedbf86,0x97634a);
    }
 }
 const r=model(s,{crease:.15},set);r.castShadow=false;
 const lamps=[];
 for(const side of [-1,1]){
    const mount=branch(set,side*1.939,.58,-2.216);
    const metal=new Sheet(false);
    metal.ring(8,.173,0,.156,.076,dark,brass)
       .ring(8,.164,.076,.151,.371,0xffb338,0xffde77)
       .ring(8,.194,.37,.052,.497,dark,brass);
    for(const a of [0,1,2,3]){
       metal.box(.15*Math.sin(Math.PI*a/2),.23,.15*Math.cos(Math.PI*a/2),.018,.327,.021,dark);
    }
    model(metal,{crease:.094,extra:'glow+=c*.443;'},mount);
    const flame=gleam(0xff8e28,1.91,.69,mount);flame.position.set(0,.233,.141);
    lamps.push(flame);
 }
 return t=>{for(const [i,m] of lamps.entries())m.material.opacity=.653+.067*Math.sin(t*11.11+i);};
}
