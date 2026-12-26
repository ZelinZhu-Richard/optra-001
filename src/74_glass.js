/* A working brass heliograph and its midnight-blue silk. The light, glass
   and courier are all in the world. The only flat controls over the view
   are invisible buttons following the pivots and a request for a hint. */
function weaveSilk(){
 const s=new Sheet(false),deep=0x132141,teal=0x114e62,copper=0xa95628,brass=0xf0a548;
 const edge=loomSpacing*7.33;
 // A shallow rolled edge and a stitched gold binding.
 s.box(0,-.078,0,edge*2,.221,edge*2,0x833128,deep);
 for(let i=0;i<4;i++){
    s.at(0,0,0,i*TAU*.25);
    s.box(0,.022,edge-.228,2*edge,.186,.44,0x90343b,copper);
    s.box(0,.081,edge-.396,2*edge,.117,.068,brass);
    s.box(0,.059,edge-.71,2*edge-1.3,.047,.028,brass);
    for(let j=-7;j<8;j++){
      const x=j*loomSpacing;
      s.box(x,.129,edge-.188,.173,.041,.31,0xaa6030,0xfebf68);
    }
    for(let j=-6;j<=6;j++){
      const x=j*loomSpacing,h=edge-.455;
      s.tri([x-.063,.092,h],[x+.063,.092,h],[x,.092,h-.199],seaGold);
    }
 }
 // The old folds beneath the dark lacquer are still visible.
 s.at(0,0,0);
 for(let i=-6;i<6;i++)for(let j=-6;j<6;j++){
    const v=(a,b)=>[(i+a)*loomSpacing,.047+(i%2===0?a:1-a)*.007+(j%2===0?b:1-b)*.009,(j+b)*loomSpacing];
    const ink=(i+j)%2===0?0x133756:0x122f50;
    s.tri(v(0,0),v(1,1),v(0,1),ink);
    s.tri(v(0,0),v(1,0),v(1,1),i%2?0x103859:0x1b3956);
 }
 for(let j=-6;j<=6;j++){
   const z=j*loomSpacing,r=j%2===0?.027:.014;
   for(const a of [0,TAU*.25]){
     s.at(0,0,0,a);
     s.quad([-7.917,.065,z-r],[7.917,.065,z-r],[7.917,.065,z+r],[-7.917,.065,z+r],j%2===0?0x4f8286:teal);
   }
   for(let i=-6;i<=6;i++){
     const active=j%2===0&&i%2===0;
     s.at(i*loomSpacing,0,z);
     s.disc(4,active?.119:.058,.072,active?0xe4b665:0x58939b);
   }
 }
 for(let i=0;i<4;i++){
   const a=TAU*i/4;
   const x=(edge-.68)*(Math.sin(a)+Math.cos(a)),z=(edge-.68)*(Math.cos(a)-Math.sin(a));
   s.at(x,0,z,a);
   s.box(0,.093,0,1.41,.29,1.41,0xb46024,brass);
   s.disc(8,.627,.242,deep);
   formHoop(s,12,.532,.256,.064,.065,brass,copper);
   for(let k=0;k<8;k++){
      s.at(x,0,z,a+k*TAU/8);
      s.tri([-.081,.276,0],[.081,.276,0],[0,.292,.452],k%2?0x42b9bd:seaGold);
   }
 }
 return s;
}
function silverPlate(){
 const s=new Sheet(false);
 // Upright mirror with folded silver backing. The bright ridge marks its tangent.
 s.box(0,.448,0,2.22,.533,.23,0x35739c,0x73cddc);
 s.box(0,.724,0,2.27,.089,.356,0x87e8f2,0xa1fbfd);
 s.box(0,.804,0,2.121,.074,.151,0xf4ffff);
 s.box(0,.259,0,2.37,.078,.333,0x74432a,0xf7ba45);
 for(const k of [-1,1]){
   s.at(k*1.086,0,0);
   s.ring(6,.141,.19,.132,.904,seaBrass,0xec7c31);
   s.ring(6,.175,.828,.119,.987,0xfff091,seaBrass).disc(6,.119,.988,seaGold);
   s.at(0,0,0,k<0?Math.PI:0);
   for(let j=0;j<7;j++){
     const x=-.94+j*.261;
     s.tri([x,.31,.126],[x+.261,.31,.126],[x+.22,.683,.126],j%2?0xc6f6fe:0x69d0d7);
   }
 }
 return s;
}
function prismDial(kind){
 const s=new Sheet(false);
 const brass=0xf9aa41,light=0x91ede8,night=0x0b243f;
 const solar=kind==='sun',crescent=kind==='moon',seal=kind==='diamond';
 const k=solar?0xff821f:seal?0xffbc23:0x6fe7fe;
 const r=seal?.72:solar?1.121:1.24;
 s.ring(20,r,.08,r*.962,.184,seaBrass,0xb16227).ring(20,r*.962,.184,r*.867,.26,0x183449,night);
 s.disc(20,r*.867,.26,night);
 if(solar||crescent){
    formHoop(s,28,r,.194,.092,.108,k,brass);
    s.ring(20,r*.861,.267,r*.814,.317,solar?0xd45b26:0x4f78b4);
 }
 if(solar){
    for(let i=0;i<12;i++){
       s.at(0,0,0,TAU*i/12);
       s.tri([-.127,.427,.56],[0,.368,.92],[.127,.427,.56],i%2?seaGold:k);
    }
    s.at(0,0,0);
    s.ring(16,.53,.338,.474,.66,0xff971f,0xffce40).disc(16,.478,.662,0xffeba2);
 }else if(crescent){
    // Two elliptical arcs meet at the horns.
    const lip=(i,d)=>{
       const a=i/24*Math.PI;
       return [.305-.519*d*Math.sin(a)-.38*Math.sin(2*a)*.18,.539-.127*(d===1),.896*Math.cos(a)];
    };
    for(let i=0;i<24;i++){
       s.quad(lip(i,2.04),lip(i+1,2.04),lip(i+1,.68),lip(i,.68),i%2?light:0xadeaff);
    }
    s.at(.411,0,0);s.disc(4,.232,.468,0xfaffd4);
    s.at(.61,0,-.332);s.disc(4,.111,.434,seaGold);
 }else if(seal){
    s.ring(4,.9,.27,.58,.522,k,brass);
    s.disc(4,.582,.524,0x8d3b18);
    s.ring(4,.436,.53,.051,.784,0xffed77,seaGold);
 }else{
    formHoop(s,16,r*.78,.295,.051,.073,0x6da8bb);
    for(let i=0;i<12;i++){
       s.at(0,0,0,TAU*i/12);
       s.box(0,.29,r*.87,.063,.052,i%3?.082:.193,i%3?0x69a5a6:seaGold);
    }
    s.at(0,0,0);s.disc(12,.347,.306,brass);
 }
 return s;
}
function loomThread(){
 const path=new THREE.Group(),beam=new Sheet(false);
 const sheet=(x,y,z,X,Z,c)=>beam.quad([-x,y,z],[x,y,z],[X,y,Z],[-X,y,Z],c);
 // Bands radiate across the ground below the brilliant core.
 for(let i=-1;i<2;i+=2){
    beam.quad([0,.197,0],[i*.27,.128,0],[i*.27,.128,1],[0,.197,1],i===1?0xff7915:0xfe4323);
    beam.quad([0,.24,0],[i*.162,.218,0],[i*.162,.218,1],[0,.24,1],i===1?0xffdc54:0xff991b);
 }
 sheet(.056,.36,0,.056,1,0xfff3c6);
 const core=model(beam,{crease:0,extra:`
    float beat=smoothstep(.7,1.,sin(vL.z*8.-uTime*5.7));
    glow+=c*(1.129+.76*beat);`},path);
 core.castShadow=core.receiveShadow=false;
 const aura=new THREE.PlaneGeometry(1.18,1);
 aura.rotateX(-Math.PI/2);aura.translate(0,.494,.5);
 const veil=new THREE.Mesh(aura,new THREE.ShaderMaterial({
   transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;void main(){float k=1.-abs(2.*v.x-1.);gl_FragColor=vec4(1.,.51,.08,k*k*.52);}`
 }));
 path.add(veil);return path;
}

function makeGlassRig(){
 const q=glassPost;
 const carton=new THREE.Group();
 carton.rotation.y=q.yaw;carton.position.set(q.x,q.h,q.z);scene.add(carton);
 const mat=model(weaveSilk(),{crease:.077,extra:'glow+=c*.25;'},carton);
 mat.position.z=loomAxis;mat.castShadow=false;
 const under=new THREE.Group();under.position.y=.135;carton.add(under);
 const fold=()=>new THREE.Group();
 const jewels={};
 for(const [name,type] of [['sun','source'],['moon','moon'],['diamond','sigil']]){
    const m=model(prismDial(name),{crease:.034,extra:'glow+=c*.83;'},under);
    const shine=gleam(name==='sun'?0xffa833:name==='moon'?0x7effff:0xff8a1b,name==='sun'?6.6:4.7,.53,m);
    shine.position.y=.694;
    jewels[type]={m,shine};
 }
 const base=model(prismDial('plate'),{crease:.043,extra:'glow+=c*.32;'},under);
 const pane=model(silverPlate(),{crease:.04,extra:`
    glow+=c*(.48+.26*smoothstep(.68,.772,vL.y));
 `},under);
 const blush=new THREE.Mesh(new THREE.RingGeometry(1.31,1.432,48),new THREE.MeshBasicMaterial({
    color:0xffdc52,depthWrite:false,side:THREE.DoubleSide,transparent:true
 }));
 blush.rotation.x=-Math.PI/2;
 const link=new Sheet(false);
 for(const sign of [-1,1]){
    link.at(0,0,1.01*sign);
    link.ring(4,.324,.331,.233,.52,0xe63846,0xf55945).disc(4,.233,.521,0xff7267);
    link.disc(4,.107,.534,0xffffd1);
 }
 const clasp=model(link,{crease:.06,extra:'glow+=c*.79;'},under);
 const dials=Array.from({length:9},()=>{
    const group=fold(),a=base.clone(),r=pane.clone(),c=clasp.clone(),h=blush.clone();
    h.material=blush.material.clone();
    h.position.y=.237;
    group.add(a,r,c,h);under.add(group);
    const spot=gleam(0xffb74c,4.2,.42,group);spot.position.y=.862;
    return {group,a,r,c,h,spot};
 });
 under.remove(base,pane,clasp);
 const sample=loomThread();
 const threads=Array.from({length:20},()=>{
    const light=sample.clone(),bead=gleam(0xffdb82,2.58,.88,under);under.add(light);
    return {light,bead};
 });
 const sunLine=new THREE.Mesh(new THREE.CylinderGeometry(.084,.03,1,7),new THREE.MeshBasicMaterial({
    color:0xfff0c7,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending
 }));
 under.add(sunLine);
 const up=new THREE.Vector3(0,1,0);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),dir=new THREE.Vector3();
 const ray=(from,to)=>{
    sunLine.position.lerpVectors(from,to,.5);
    dir.subVectors(to,from);
    sunLine.scale.y=dir.length();
    sunLine.quaternion.setFromUnitVectors(up,dir.normalize());
 };
 function drawLoom(p,t){
   const {loom,woven}=p;
   const lit=sat(p.lit/.346),win=p.stage==='won';
   const show=win?1-ss(1.327,2.921,p.filmT):1;
   under.scale.y=show;
   const calm=CALM?0:1;
   const blink=.5+.5*calm*Math.sin(t*4.08);
   for(const [type,{m,shine}] of Object.entries(jewels)){
      const pos=loom[type],sun=type==='source',moon=type==='moon';
      m.position.set(pos.u,0,pos.v);
      if(sun){
         m.rotation.y=t*.29*calm;
         shine.material.opacity=.7+.194*blink;
      }else if(moon){
         shine.material.opacity=.34+.21*blink+lit;
         m.scale.setScalar(1+calm*.08*lit);
      }else{
         const got=p.marks&(1<<Math.min(2,p.stamp));
         m.visible=!got||p.flash>0;
         if(!m.visible)continue;
         const tick=got?sat((1.37-p.flash)*1.74):0;
         m.position.y=calm*(.168*blink+tick*1.67);
         m.scale.setScalar(1-tick*tick);
         m.visible=tick<1;
         shine.material.opacity=.39+.34*blink;
      }
   }
   const signal=p.lit>.213||win;
   // The great lens receives its last ray on the third moon.
   const hit=signal?loom.moon:loom.source;
   a.set(hit.u,.613,hit.v);
   b.set(0,14.03,-6.43);
   sunLine.visible=mode==='tideCut'||mode==='callCard'||mode==='photo';
   if(sunLine.visible)ray(a,b);
   const turn=CALM?0:ss(.001,.224,p.turning);
   const count=loom.mirrors.length;
   for(let i=0;i<dials.length;i++){
      const d=dials[i];d.group.visible=i<count;
      if(i>=count)continue;
      const pos=loom.mirrors[i];
      d.group.position.set(pos.u,0,pos.v);
      const bit=1<<i,hand=(p.mask&bit)?-1:1;
      d.r.rotation.y=hand*Math.PI*.25*(p.last>=0&&(flipPlate(loom,p.last)&bit)?1-2*turn:1);
      d.c.visible=!!(loom.link&bit);
      d.spot.visible=woven.trace.includes(i);
      const near=i===p.near,tip=p.helpT>0&&p.highlight===i,walking=p.reach[0]===i;
      d.h.visible=!(signal||win)&&(near||tip||walking);
      if(d.h.visible){
         d.h.material.color.setHex(tip?0xffb324:walking?0xff852a:0xf7fff9);
         d.h.material.opacity=.8+blink*.2;
         d.h.scale.setScalar(tip?1+blink*.16:1);
      }
   }
   const pts=woven.path;
   for(let i=0;i<threads.length;i++){
      const {light,bead}=threads[i];
      light.visible=i<pts.length-1&&p.spool<=0;
      bead.visible=light.visible&&!CALM;
      if(!light.visible)continue;
      const v=pts[i],w=pts[i+1],dx=w.u-v.u,dz=w.v-v.v;
      const len=Math.hypot(dx,dz);
      light.position.set(v.u,.279,v.v);light.rotation.y=Math.atan2(dx,dz);
      light.scale.set(1+lit*.52,1,len);
      const step=(t*9.3/len+i*1.12)%1;
      bead.position.set(v.u+dx*step,.776,v.v+dz*step);
   }
 }
 return {carton,drawLoom};
}
const drawPrisms=(()=>{
 let rig;
 const star=gleam(0x7afffa,22,.754);
 return t=>{
    const q=glassPost,b=q.optic,p=passage;
    star.visible=(ringing('glass')||isPassage('glass'))&&horiz(camera.position,b)<296;
    if(star.visible){
       star.position.set(b.x+q.cos*1.4,b.y,b.z+q.sin*1.4);
       const active=p?.id==='glass'&&(p.lit||p.stage==='won');
       star.material.opacity=(.43+.10*Math.cos(t*3.39))*(active?1.56:1);
    }
    const active=isPassage('glass')&&p.loom&&(p.stage==='run'||p.stage==='won'&&p.filmT<2.91);
    if(!active){if(rig)rig.carton.visible=false;return;}
    if(!rig)rig=makeGlassRig();
    rig.carton.visible=true;rig.drawLoom(p,t);
 };
})();
