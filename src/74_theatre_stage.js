function toyShade(v){
 const m=toyPart(v,v.floor,s=>{
    s.rod([0,-.006,0],[0,0,0],.294,.294,0x170c2b,17);
 });
 m.material=new THREE.MeshBasicMaterial({color:0x1e1933,transparent:true,opacity:.283,depthWrite:false});
 m.geometry.scale(1.25,1,.671);return m;
}
function toyLetter(v){
 return toyPart(v,v.floor,s=>{
    s.box(0,0,0,.646,.405,.046,0xc46c35,toyCream);
    s.box(0,.01,.023,.638,.41,.038,0xf4be74);
    s.tri([-.317,-.19,.049],[.317,-.19,.049],[0,.044,.065],0xffdf9e);
    s.tri([-.314,.213,.046],[.314,.213,.046],[0,-.073,.071],0xfffad5);
    for(let d of [-1,1]){
       for(let j=0;j<6;j++)s.box(d*.282,.157-j*.058,.054,.012,.032,.011,j%2?toyRed:toyInk);
    }
    s.gilt(.294);toyDisk(s,0,-.033,.075,.089,.031,toyRed,12);
    s.at(0,-.033,.094,0,Math.PI*.5);stampWax(s,MAIL[v.i].seal,.071,0,toyFoil);
 });
}
function toyFind(v,t,x,y,z,pick,scale=1){
 const l=v.post,p=v.tuck.root.position;
 const a=ss(0,.66,t-pick);
 const strength=1+.511*ss(.33,.76,a);
 l.scale.setScalar(scale*strength);
 l.rotation.set(-.197,.126+.263*Math.sin(t*2.341)+a*TAU,-.061+.281*Math.sin(1.514*t));
 const up=Math.sin(a*Math.PI)*.417;
 const point=l.position.set(lerp(x,p.x,a),lerp(y,p.y+1.492*v.tuck.root.scale.y,a)+up+.067*Math.sin(3.17*t),lerp(z,p.z,a));
 v.shine.dot(point.x,point.y,point.z+.12,2.02*strength,0xffb737,.322+.23*a);
 const tips=5+Math.floor(a*5);
 for(let i=0;i<tips;i++){
    const u=t*.733+i*TAU/tips,q=.493+.148*a+.052*Math.sin(i*8+t*4);
    const k=.5+.4*Math.sin(t*5.827+i*2.413);
    v.lines.star(point.x+q*Math.cos(u),point.y+q*Math.sin(u)*.835,point.z,.015*k,.265*k,toyFoil,.972,u);
 }
}
function toyLand(v,hue,shore,wet=false){
 const s=new CrewClay(),rand=rng(34153+v.i);
 for(let j=0;j<279;j++){
    const x=(rand()-.5)*6.31,z=(rand()-.5)*3.09;
    s.at(x,.039,z,rand()*(wet?.213:3.16));
    if(wet){
       s.box(0,.003,0,rand()*.311+.032,.007,rand()*.017+.005,rand()<.132?toyCream:hue);
    }else{
       const k=rand()*.11+.064;
       s.tri([-k,0,.02],[.076,0,k],[0,.006,0],rand()<.5?hue:shore);
       if(j%4||x> -1.47&&x<2&&z<1.424)continue;
       for(let d=-1;d<=1;d++)s.tri([-.056,0,.01],[.05,0,.01],[d*.12,.049+k*(1+.385*Math.cos(d*2.07)),.016],d===0?hue:shore);
    }
 }
 for(const d of [-1,1]){
    s.at(d*3.107,.056,0);
    s.gilt(.58).box(0,0,0,.025,.014,3.159,toyGold);s.gilt(.042);
 }
 folioSculpt(v,s,v.board,false);
}

/* Tilt the book and wind its clock in a separate scene. The stage fits
   the live page, without touching either the island or its camera. */
function toyStage(i,lit){
 const v={i,lit,colors:toySkies[i].map(c=>Number('0x'+c.slice(1))),
    sc:new THREE.Scene(),cam:new THREE.PerspectiveCamera(31,1,.15,146),stock:folioStock()};
 const sun=new THREE.DirectionalLight(0xffe2b8,2.75);sun.position.set(-3,7,4.8);
 const rim=new THREE.DirectionalLight(0x94f2ff,1.86);rim.position.set(4,4,-5.2);
 v.spot=new THREE.PointLight(0xffa333,1.34,4,1.59);
 v.sc.add(sun,rim,new THREE.HemisphereLight(0xf7deef,0x8b91bd,1.26));
 wickBackdrop(v);
 v.board=branch(v.sc);
 toyBinding(v);
 v.floor=branch(v.board);
 v.floor.add(v.spot);
 v.art=toySet(v);
 v.lines=chaseInk(v.floor,7,540,false,v.cam);
 v.shine=chaseGlows(v.floor,9,128);
 return v;
}
function toyOffstage(v){
 if(!v)return;
 folioFree(v.sc,v.stock);v.stock.dispose();
}
function toyWindow(v,rect,w,h){
 const c=v.cam;
 const cx=(rect.left+rect.width*.5)/w,cy=(rect.top+rect.height*.5)/h;
 const span=Math.max(6.541*h/rect.height,8.755*h/rect.width),d=span*.5/Math.tan(c.fov*DEG*.5);
 const angle=.256;
 c.position.set(0,1.149+d*Math.sin(angle),d*Math.cos(angle));
 c.lookAt(0,1.149,0);
 c.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h);
 c.updateMatrixWorld();
 v.tint.uMid.value.set(cx,1-cy);v.tint.uRatio.value=w/h;
}
function toyDress(v,t,open,turn,nod){
 const f=ss(0,.814,open),arrive=ss(.094,1,open);
 v.horizon.position.y=-.026-3.824*(1-f);
 v.floor.position.y=-3.61*(1-arrive);
 v.board.rotation.set(.027+nod,turn-.194*(1-arrive),0,'YXZ');
 // The closest corner sweeps a longer arc than the centre. Raise
 // the plinth into the spare headroom instead of shrinking the toys.
 const edge=1-Math.cos(turn),tilt=Math.max(0,nod);
 const lift=.96*edge+.688*tilt;
 const fit=1-.337*edge-.143*tilt;
 v.board.position.set(0,lift+1.149*(1-fit)+.129*(1-arrive),0);
 v.board.scale.setScalar(fit);
 v.gears.forEach((g,j)=>g.rotation.z=[1,-5/3,-5/3,1][j]*(3*t+arrive*1.37));
 v.tint.uHour.value=t;
 v.sc.updateMatrixWorld();
 v.table.value.copy(v.board.matrixWorld).invert();
 v.lines.clear();v.shine.clear();
 v.art(t,arrive);
 if(arrive<.999){
    v.lines.clear();v.shine.clear();v.shade.visible=false;
    if(v.water)v.water.visible=false;
    v.spot.intensity=0;
 }else if(v.water)v.water.visible=true;
 v.shine.finish();v.lines.finish();
 renderer.render(v.sc,v.cam);
}
function toySet(v){
 const grounds=[0x739145,0xc57b37,0x2a9d94,0x416fa1,0x1c8c95,0x284461];
 toyPart(v,v.board,s=>s.box(0,.003,0,6.469,.068,3.214,grounds[v.i]));
 toyLand(v,...[
    [0x459445,0xe2b13e],[0xf7ab38,0x943a1b],[0x60e1ce,0x3997aa,true],
    [0x758db8,0x51709a,true],[0x79c3c2,0x1f7789,true],[0x427081,0x22505d]
 ][v.i]);
 // As the crank begins to turn, the background and foreground rise
 // independently through the brass slots. The spine stays in place.
 v.table={value:new THREE.Matrix4()};
 v.installation=v.stock;v.stock=folioStock();
 const ink=v.stock.onBeforeCompile;
 v.stock.onBeforeCompile=shader=>{
    ink(shader);
    shader.uniforms.uTable=v.table;
    shader.vertexShader='uniform mat4 uTable; varying float vStage;\n'+shader.vertexShader
       .replace('#include <project_vertex>','#include <project_vertex>\nvStage=(uTable*modelMatrix*vec4(transformed,1.)).y;');
    shader.fragmentShader='varying float vStage;\n'+shader.fragmentShader
       .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vStage<.038)discard;');
 };
 toyHorizon(v);
 toyPart(v,v.floor,s=>{
    for(const d of [-1,1])for(let j=0;j<5;j++){
       s.at(d*(2.437+j*.137),.046,j*.261-.577,j*.582);
       folioTree(s,.696+(j%3===1?.59:.1)+.273*Math.cos(j),j%2?0x217060:0x22666c,j%2===0);
    }
 });
 v.tuck=toyCourier(v);v.post=toyLetter(v);v.shade=toyShade(v);
 const pieces=[toyHedge,toyArch,toyPool,toyInkwell,toySpire,toyLoft];
 const play=pieces[v.i](v);
 return t=>{
    v.shade.visible=true;
    v.spot.intensity=0;
    play(t);
    const p=v.tuck.root.position;
    v.shade.position.set(p.x,.065,p.z);
    v.shade.scale.setScalar(clamp(1-p.y*.534,.012,1));
 };
}
