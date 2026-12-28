/* Four separate leaves of the night. Each translucent pattern, raised
   vein and ocellus shares skin weights with the paper beneath it. The
   distal panel twists behind the shoulder instead of rotating as a card. */
const moraInk={
 abyss:0x0d0b29,coal:0x151336,midnight:0x231844,eggplant:0x492053,violet:0x5f317c,
 lilac:0xaf83ec,lake:0x244580,blue:0x3960ae,iris:0x483ca3,royal:0x7353cc,
 kingfisher:0x128899,sea:0x3ed3ce,glass:0x87ffed,frost:0xe4fffd,
 blood:0x811443,rose:0xe72d5d,peony:0xff867a,light:0xfff0c1,honey:0xffc63c,
 copper:0xd56121,tan:0xb83f32,snow:0xfff8e1
};
const moraLustre=`
 float satin=.5+.5*cos(vL.x*.91+vL.y*.44+vL.z*1.9+vFx.w*17.);
 vec3 dusk=vec3(.091,.137,.221)*(.21+.81*satin);
 float lustre=max(c.r,max(c.b,c.g));
 float gold=smoothstep(.4,.93,c.r)*smoothstep(.25,.78,c.g);
 float teal=smoothstep(.4,.87,c.g)*smoothstep(.31,.73,c.b);
 c=mix(c,c.bgr*.49+c*.5,vFx.y*.27);
 glow+=c*(.14+vFx.z*.33+.22*satin)+dusk*lustre*.67;
 glow+=c*(gold+teal)*(.181+.235*satin+vFx.z*.38);
`;
function moraOcellus(s,p,x,y,r,fore){
 const c=moraInk,n=32;
 const radial=(i,l,z)=>p(x+Math.sin(i*TAU/n)*l*r,y+Math.cos(i*TAU/n)*l*r,z);
 const rings=fore?[
    [1.144,c.abyss],[1.066,c.copper],[1,c.light],[.937,c.royal],[.769,c.iris],[.72,c.midnight],
    [.566,c.honey],[.519,c.kingfisher],[.439,c.glass],[.35,c.abyss],[.133,c.frost]
 ]:[
    [1.13,c.abyss],[1.039,c.rose],[.931,c.peony],[.81,c.honey],[.65,c.eggplant],[.519,c.lilac],[.433,c.abyss],[.226,c.frost]
 ];
 for(let j=0;j<rings.length;j++){
    const [outer,col]=rings[j],inner=rings[j+1]?.[0]||0,h=.148+.023*j;
    for(let i=0;i<n;i++){
       const a=radial(i,outer,h),b=radial(i+1,outer,h);
       const l=radial(i,inner,h+.023),m=radial(i+1,inner,h+.023);
       if(!inner)s.tri(a,b,l,col);else s.quad(a,b,m,l,col);
    }
 }
 for(let i=0;i<n;i++){
    if(fore){
       s.tri(radial(i-.43,.914,.319),radial(i+.43,.914,.319),
          radial(i,i%4?.826:.721,.324),i%4?c.lilac:c.snow);
       if(!(i%4))s.tri(radial(i-.46,1.086,.274),radial(i,1.351,.235),radial(i+.46,1.086,.269),c.light);
    }else if(!(i%2)){
       s.tri(radial(i-.612,1.314,.262),radial(i,1.056,.263),radial(i+.514,1.377,.262),i%4?c.rose:c.honey);
    }
 }
 const centre=p(x,y,.441);
 for(const [i,l] of [[4,.654],[22,.467]]){
    const point=radial(i,l,.464);
    spar(s,centre,point,fore?.047:.029,c.light,c.honey);
 }
 jewel(s,...centre,.094*r,.094*r,.047*r,c.snow,c.honey);
}
function moraFeather(s,fore,d){
 const c=moraInk;
 // A slightly sprung airfoil. Troughs at the radial ribs are pressed
 // into the wing, while the foil along the scalloped edge stands proud.
 const p=(x,y,z=0)=>[d*x,y,.174*Math.sin(x*.82)+.072*Math.sin(y*1.38)-.107*x+z];
 const upper=[
    [0,.284,-.441],[1.468,1.746,-1.041],[3.366,2.943,-1.294],[5.245,4.487,-1.199],
    [7.188,5.832,-.824],[9.402,6.693,-.169],[11.47,7.109,.914],[13.131,6.906,2.874],[14.16,6.127,5.252]
 ];
 const lower=[
    [0,.423,-.48],[1.194,.067,-2.633],[2.737,-.323,-4.284],[4.277,-.608,-5.46],
    [5.542,-.812,-6.132],[6.615,-.981,-5.771],[7.667,-1.214,-4.936],[8.446,-1.484,-3.74],[8.946,-1.88,-2.167]
 ];
 const data=fore?upper:lower;
 const colours=fore?[c.light,c.coal,c.iris,c.lake,c.kingfisher,c.sea,c.abyss,c.royal,c.lake,c.abyss,c.honey]:
    [c.honey,c.violet,c.royal,c.eggplant,c.blood,c.rose,c.abyss,c.iris,c.lilac,c.coal,c.peony];
 const split=[0,.022,.119,.318,.527,.61,.697,.747,.826,.942,.982,1];
 for(let j=0;j<8;j++){
    const [x,h,l]=data[j],[X,H,L]=data[j+1];
    const pt=(u,v,z=0)=>p(lerp(x,X,u)+v*.283,
       lerp(lerp(h,H,u),lerp(l,L,u),v)+(u===.5?-.374*v*v+.117:0),
       z+(u===.5?.136:0)+Math.sin(v*Math.PI)*.117);
    for(let i=0;i<split.length-1;i++){
       const v=split[i],V=split[i+1];
       const a=pt(0,v),b=pt(.5,v),e=pt(1,v),A=pt(0,V),B=pt(.5,V),E=pt(1,V);
       const ink=colours[i],f=i===3?(fore?c.blue:c.violet):i===8?(fore?c.midnight:c.violet):ink;
       s.tri(a,b,A,ink).tri(b,B,A,f).tri(b,e,B,f).tri(e,B,E,ink);
    }
    for(const v of [0,1]){
       spar(s,pt(0,v,.048),pt(.5,v,.048),.036,v?c.honey:c.light,c.copper);
       spar(s,pt(.5,v,.048),pt(1,v,.048),.036,v?c.honey:c.light,c.copper);
    }
    spar(s,pt(0,.018,.054),pt(0,.955,.053),.031,c.honey,c.coal);
    s.tri(pt(.05,.929,.083),pt(.956,.929,.081),pt(.5,.766,.227),c.abyss);
    s.tri(pt(.247,.909,.173),pt(.753,.909,.168),pt(.5,.817,.263),fore?c.glass:c.honey);
    s.tri(pt(.163,.036,.168),pt(.837,.036,.168),pt(.5,.107,.234),c.glass);
    if(j<1)continue;
    const seed=pt(.472,.661,.269);
    jewel(s,...seed,.111,.169,.068,c.snow,fore?c.glass:c.honey,6);
    const off=fore?1.62:1.29,root=pt(.5,.977,.092);
    const tip=p((x+X)*.5+.338,root[1]-off*(j%3?.52:.803),root[2]+x*.107-.23);
    s.tri(pt(.169,.963,.063),root,tip,c.royal).tri(root,pt(.853,.969,.057),tip,fore?c.iris:c.eggplant);
    jewel(s,...tip,.058,.188,.074,c.honey,c.copper,5);
 }
 if(fore){
    moraOcellus(s,p,8.413,3.363,1.794,true);
    moraOcellus(s,p,12.068,4.796,.612,false);
 }else moraOcellus(s,p,5.071,-3.133,1.427,false);
}

function moraWing(parent,fore,d,material){
 const s=new Sheet(false);
 moraFeather(s,fore,d);
 const geo=sheetGeo(s);
 const n=s.p.length/3,ix=new Uint16Array(n*4),wt=new Float32Array(n*4);
 const span=fore?14:8.91;
 for(let i=0;i<n;i++){
    const k=Math.abs(s.p[3*i])/span,j=i*4;
    ix[j]=0;ix[j+1]=1;ix[j+2]=2;
    wt[j]=1-ss(.156,.554,k);wt[j+2]=ss(.546,.917,k);
    wt[j+1]=1-wt[j]-wt[j+2];
 }
 geo.setAttribute('skinIndex',new THREE.BufferAttribute(ix,4));
 geo.setAttribute('skinWeight',new THREE.BufferAttribute(wt,4));
 const mesh=new THREE.SkinnedMesh(geo,material);
 mesh.frustumCulled=false;
 mesh.name=(fore?'Forewing':'Hindwing')+(d<0?' left':' right');
 parent.add(mesh);
 const bones=[],rest=[];
 let prior=[0,0,0];
 for(const [x,y] of [[0,0],[span*.364,fore?1.728:-1.167],[span*.716,fore?3.74:-2.347]]){
    const b=new THREE.Bone(),z=-.107*x;
    (bones.at(-1)||mesh).add(b);
    b.position.set(x*d-prior[0],y-prior[1],z-prior[2]);
    bones.push(b);rest.push(new THREE.Matrix4().makeTranslation(-x*d,-y,-z));
    prior=[x*d,y,z];
 }
 mesh.bind(new THREE.Skeleton(bones,rest),new THREE.Matrix4());
 mesh.position.set(.477*d,fore?.83:.426,fore?-.624:-1.088);
 return {mesh,bones,d,fore};
}
function moraWingBeat(w,phase,spread,dive,lower,calm){
 const {d,fore,bones}=w;
 const a=phase-(fore?0:.552);
 const amp=calm?.137:.712-dive*.446;
 const fold=(1-spread)*(fore?1.191:1.283);
 const pull=amp*Math.sin(a);
 const back=amp*Math.sin(a-.922);
 const twist=amp*Math.sin(a-1.943);
 const [base,wrist,tip]=bones;
 base.rotation.set((fore?-.162:.071)+.095*pull+.414*lower,
    d*(fold+.281+pull*.872+dive*.281),
    d*((fore?.068:-.057)+(fore?.065:.162)*pull-.244*lower-.124*dive),'ZYX');
 wrist.rotation.set((fore?.177:.09)+.23*back,d*(.611*back-.207*pull+.244*dive),d*(.084*back-.112*lower),'YXZ');
 tip.rotation.set(.175*twist,d*(.448*twist-.176*back+.447*lower),d*(-.064+.127*twist-.169*dive),'YXZ');
}
