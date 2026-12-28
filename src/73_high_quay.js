/* A lancet cut into four leaded sheets. The interior lines come from
   the facets themselves. The blue ground and the two parts of each
   corner key are hung on different planes in the same lens. */
const quayGlass={
 midnight:0x101934,plum:0x502d64,royal:0x284a8b,sky:0x458ebd,pool:0x20c8c5,
 moss:0x189372,teal:0x0d5c67,surf:0xb3fff1,cream:0xfff2c2,topaz:0xffcc57,
 citrus:0xf8812e,poppy:0xe54232,blush:0xff9097,brick:0x9b303f,grape:0x7853b6,
 lead:0x102c43,brass:0xae5529,foam:0xdeffff
};
function quayFacet(s,points,col,d=0){
 const p=points.map(([x,y])=>[x,y,d]);
 if(p.length===4)s.quad(...p,col);else s.tri(...p,col);
}
function quayRosette(sheets){
 const c=quayGlass;
 for(let i=0;i<16;i++){
    const a=i*TAU/16,d=i%4===0,h=i%2===0;
    const p=(u,r)=>[r*Math.sin(a+u),r*Math.cos(a+u)];
    const s=sheets[h?i%4?1:0:i%4===1?2:3];
    const root=p(0,.823),tip=p(0,d?4.07:h?3.682:2.716);
    const raised=p(0,1.893),l=p(-.197,1.397),r=p(.197,1.397);
    quayFacet(s,[tip,l,raised],h?c.cream:c.pool);
    quayFacet(s,[r,tip,raised],h?c.topaz:c.royal);
    quayFacet(s,[raised,l,root],h?c.citrus:c.sky);
    quayFacet(s,[root,r,raised],h?c.poppy:c.surf);
    quayFacet(s,[p(-.197,1.397),p(0,.811),p(-.394,.812)],h?c.blush:c.grape);
 }
 for(let j=0;j<12;j++){
    const p=i=>[.899*Math.sin(TAU*i/12),.899*Math.cos(TAU*i/12)];
    quayFacet(sheets[2],[[0,0],p(j),p(j+1)],j%2?c.cream:c.topaz,.036);
 }
}
function quayGull(sheets){
 const c=quayGlass;
 for(const d of [-1,1]){
    const wing=sheets[d<0?1:2],a=[d*.66,.379],tip=[d*3.944,2.643],wrist=[d*2.38,1.799],base=[d*.052,-.991];
    quayFacet(wing,[a,wrist,base],c.cream);
    quayFacet(wing,[a,wrist,[d*1.989,2.096]],c.foam);
    quayFacet(wing,[wrist,tip,[d*1.989,2.096]],c.surf);
    for(let j=0;j<5;j++){
       const end=[d*(4.02-j*.407),j?2.617-j*.616:2.68];
       const joint=[d*(3.721-j*.373),1.928-j*.549];
       const inner=[d*(1.066-.04*j),.308-j*.157];
       quayFacet(wing,[wrist,end,joint],j%2?c.sky:c.surf,.021*j);
       quayFacet(wing,[wrist,joint,inner],j%2?c.cream:c.foam,.021*j);
       quayFacet(wing,[inner,joint,[d*(.197+.111*j),-.82-j*.023]],j%2?c.surf:c.pool,.019*j);
    }
    const tail=sheets[3];
    quayFacet(tail,[base,[.51*d,-.852],[1.446*d,-3.332],[.012*d,-2.527]],d>0?c.surf:c.foam);
    quayFacet(tail,[[.617*d,-1.378],[1.893*d,-3.126],[1.446*d,-3.332]],c.pool,.01);
 }
 const body=sheets[0];
 quayFacet(body,[[0,-2.014],[-.572,-.744],[-.451,.935],[.392,.723]],c.cream);
 quayFacet(body,[[0,-2.014],[.613,-.673],[.392,.723]],c.pool);
 quayFacet(body,[[-.491,.667],[-.128,1.32],[.484,1.146],[.395,.35]],c.foam,.028);
 quayFacet(body,[[.474,1.151],[1.277,.618],[.408,.642]],c.citrus);
 jewel(body,.243,.956,.041,.137,.117,.072,c.midnight,c.lead,5);
}
function quaySloop(sheets){
 const c=quayGlass;
 const [mast,port,starboard,sea]=sheets;
 // A three-fold, bottle-green sail and the red flag in the letter.
 quayFacet(mast,[[-.493,-1.69],[-.38,3.581],[-.256,3.581],[-.221,-1.69]],c.topaz);
 quayFacet(mast,[[-.371,3.642],[1.133,3.386],[.639,3.024],[-.371,2.963]],c.poppy,.064);
 quayFacet(mast,[[.636,3.022],[1.133,3.386],[1.993,2.762]],c.blush,.063);
 const clew=[-.161,-1.102],tip=[-.219,2.817],throat=[1.651,1.076];
 quayFacet(starboard,[clew,tip,throat],c.moss);
 quayFacet(starboard,[throat,[3.674,-.736],[1.946,-.397],clew],c.pool);
 quayFacet(starboard,[throat,tip,[2.397,1.213],[3.674,-.736]],c.teal);
 quayFacet(starboard,[tip,[2.397,1.213],[.076,2.68]],c.surf,.029);
 quayFacet(starboard,[[.477,.316],[1.056,1.513],[1.583,.419],[.962,-.259]],c.cream,.037);
 quayFacet(starboard,[[.477,.316],[.962,-.259],[1.056,1.513]],c.topaz,.068);
 const a=[-3.673,-.676],b=[-.573,-1.079],joint=[-1.617,.449];
 quayFacet(port,[a,joint,[-.53,2.091]],c.cream);
 quayFacet(port,[a,b,joint],c.sky);
 quayFacet(port,[joint,b,[-.53,2.091]],c.surf);
 quayFacet(mast,[[-3.581,-1.332],[3.641,-1.201],[2.192,-2.094],[-2.328,-2.123]],c.brick);
 quayFacet(mast,[[-3.853,-1.09],[3.886,-.921],[3.412,-1.438],[-3.406,-1.544]],c.citrus,.083);
 for(let j=-2;j<=2;j++)jewel(mast,j*.794,-1.746,.184,.131,.151,.045,c.cream,c.topaz,6);
 for(let j=-3;j<=3;j++){
    const x=.85*j,y=-2.222-.177*Math.cos(j*2.711);
    quayFacet(sea,[[x-.55,y],[x+.246,y+.357],[x+.58,y],[x,y-.558]],j%2?c.pool:c.sky);
    quayFacet(sea,[[x-.55,y],[x+.157,y-.376],[x,y-.557]],j%2?c.surf:c.foam,.03);
    if(Math.abs(j)<2)quayFacet(sea,[[x-.614,-2.791],[x,-3.542],[x+.654,-2.823]],j%2?c.royal:c.pool);
 }
}

function quayMedallion(){
 const s=new Sheet(false),c=quayGlass;
 const p=(a,r,z=0)=>[Math.sin(a)*r,Math.cos(a)*r,z];
 for(let j=0;j<32;j++){
    const a=TAU*j/32,b=a+TAU/32;
    const mix=(j%4===0)?c.teal:j%2?c.midnight:c.royal;
    const line=(r,t,z,ink)=>s.quad(p(a,r,z),p(a,t,z),p(b,t,z),p(b,r,z),ink);
    s.tri([0,0,-.32],p(a,5.256,-.32),p(b,5.256,-.32),j%2?0x122642:0x183259);
    s.tri(p(a,5.268,-.208),p(b,5.268,-.208),p((a+b)/2,3.888,-.234),0x1d5271);
    line(5.212,5.486,-.069,c.cream);line(5.432,6.35,-.17,mix);line(6.281,6.481,-.016,c.topaz);
    const k=(a+b)*.5;
    s.quad(p(a,5.984,.038),p(k,6.31,.096),p(b,5.984,.038),p(k,5.459,.054),j%2?c.pool:c.royal);
    if(j%2)continue;
    const r=j%8===0?7.261:6.952;
    s.tri(p(a-.09,6.407,-.192),p(a+.09,6.407,-.192),p(a,r,-.11),c.brass);
    s.tri(p(a-.061,6.439,-.158),p(a,6.42,-.139),p(a,r,-.068),c.cream);
    s.tri(p(a+.061,6.439,-.158),p(a,6.427,-.139),p(a,r,-.068),c.topaz);
    const [x,y]=p(a,5.93);
    jewel(s,x,y,.116,.236,.246,.163,c.citrus,c.topaz,6);
 }
 return s;
}
function quayKeys(s,near){
 const c=quayGlass;
 for(let i=0;i<4;i++){
    const [x,y]=quayJoints[i],v=x/4.37,u=y/4.37;
    const pt=(r,d)=>[x+r*v+d*u,y+r*u-d*v];
    const l=pt(0,-.389),h=pt(0,.389),top=pt(.59,0),end=pt(-.51,0);
    if(near){
       quayFacet(s,[h,l,end],c.cream,.11);
       quayFacet(s,[h,pt(0,0),end],c.topaz,.141);
    }else{
       quayFacet(s,[l,top,h],c.surf,.118);
       quayFacet(s,[l,top,pt(0,0)],c.pool,.149);
       quayFacet(s,[l,pt(-.632,0),h],c.midnight,.086);
    }
 }
}
// Slight variations in glass thickness catch the light along each
// fragment edge. Geometry controls alignment even with the light still.
function quayMaterial(){
 return new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,
    uniforms:{uTime:{value:0},uMend:{value:0}},
    vertexShader:`
    attribute vec3 aDist;
    varying vec3 lead, tint, cutAt;
    void main(){
       lead=aDist; tint=color; cutAt=position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`
    varying vec3 lead, tint, cutAt;
    uniform float uTime, uMend;
    void main(){
       vec3 width=max(fwidth(lead),vec3(.00001));
       vec3 seams=smoothstep(.06*width,1.77*width,lead);
       float glass=min(seams.x,min(seams.y,seams.z));
       vec2 v=cutAt.xy;
       float f=.53*sin(8.4*v.x+3.91*v.y+sin(v.y*14.62));
       f+=.22*sin(v.y*29.5+v.x*8.51+.39*sin(7.19*v.y));
       float bubbles=sin((v.x-f*.006)*561.18+3.6*cos(v.y*334.));
       float polish=pow(max(0.,sin(1.61*v.x-.7*v.y-uTime*.59+f*.087)),23.);
       vec3 sky=tint*(1.16+.202*f+.051*bubbles+.263*uMend);
       sky+=vec3(.74,.85,.91)*polish*.33*sqrt(tint);
       sky+=vec3(1.,.81,.49)*pow(1.-glass,4.)*.02;
       gl_FragColor=vec4(mix(vec3(.006,.014,.048),sky,glass),1.);
       #include <colorspace_fragment>
    }`});
}
function makeQuayLenses(parent){
 const root=branch(parent),material=quayMaterial();
 const mesh=(s,g)=>{
    const m=new THREE.Mesh(sheetGeo(s),material);
    g.add(m);return m;
 };
 const back=mesh(quayMedallion(),root);
 const pieces=quayPlates.map((q,i)=>{
    const layers=Array.from({length:4},()=>new Sheet(false));
    [quayRosette,quayGull,quaySloop][i](layers);
    quayKeys(layers[0],true);quayKeys(layers[3],false);
    return layers.map((s,k)=>({m:mesh(s,root),scale:[quayFront,.606,.784,.989][k]}));
 });
 return {root,material,back,pieces};
}
