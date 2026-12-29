/* The post office as the clerk remembers it. A mountain of torn sheets,
   the six lit windows and, higher up, one house in the dark. */
function wickBackdrop(v){
 const mat=new THREE.ShaderMaterial({
    uniforms:{uMid:{value:new THREE.Vector2(.25,.5)},uRatio:{value:1},uHour:{value:0}},
    depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 coord;
       void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`varying vec2 coord;uniform float uRatio,uHour;uniform vec2 uMid;
     float grit(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
     void main(){
       vec2 p=(coord-uMid)*vec2(uRatio,1.);
       float k=.22*sin(p.x*6.4-p.y*4.6+uHour*.12)+.17*cos(p.x*14.4+p.y*6.9)+.13*sin(p.x*11.7+p.y*11.);
       vec3 cold=mix(vec3(.024,.045,.124),vec3(.018,.244,.332),.34+.38*k+.3*coord.y);
       float depth=length(p*vec2(1.,1.3));
       vec3 c=cold+vec3(.072,.166,.188)*(1.-smoothstep(.16,.58,depth));
       c=mix(c,vec3(.51,.184,.12),.83*(1.-smoothstep(.0,.425,depth)));
       c*=.53+.47*(1.-smoothstep(.41,.83,depth));
       c+=.019*(grit(gl_FragCoord.xy)-.5);
       gl_FragColor=vec4(c,1.);
     }`});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);m.frustumCulled=false;m.renderOrder=-100;
 v.sc.add(m);v.tint=mat.uniforms;
}
function wickVillage(v){
 const s=new CrewClay(),random=rng(1951);
 s.gilt(.046);
 const coast=Array.from({length:64},(_,i)=>{const t=i*TAU/64;return [2.37*Math.cos(t)*(1+.063*Math.sin(7*t)),1.63*Math.sin(t)];});
 folioBank(s,coast,-.386,0,0x266472,0xb44a29,true);
 // A gilt star chart with the front door at its centre.
 s.reset().gilt(.55);
 // A dozen thin sheets, gilt at their deckled edges.
 for(let i=0;i<coast.length;i++){
    const a=coast[i],b=coast[(i+1)%coast.length];
    for(const y of [-.111,-.171,-.23,-.292]){
       s.rod([a[0]*1.021,y,a[1]*1.021],[b[0]*1.021,y,b[1]*1.021],.006,.006,0xd9984e,3,false);
    }
 }
 for(let j=0;j<3;j++)s.hoop([0,.028,0],[0,1,0],.838+.067*j,.012,wickGold,54,4);
 for(let i=0;i<42;i++){
    const a=i*TAU/42,r=1.854+.276*random();
    s.at(r*Math.sin(a),.027,r*.642*Math.cos(a),a);
    folioTree(s,.142+random()*.317,[0xf98c2e,0x177473,0x0b3d52,0x19a59a][i%4],i%3===0);
 }
 for(let i=0;i<6;i++){
    const a=(i+.55)*TAU/6,x=1.762*Math.sin(a),z=1.015*Math.cos(a);
    s.at(x,.031,z,.433*Math.cos(a));folioHouse(s,.462,i?0xffcd81:0xffeed6,i%2?0xcb2c1d:0x244a6e,.56);
    s.at(x,.034,z+.209,.37*Math.sin(a));
    for(let j=0;j<5;j++)s.box(0,.016,.083*j,.078,.012,.032,wickGold);
 }
 s.reset();
 s.lathe([[.022,.786],[.142,.776],[.201,.701]],20,0x1b4454);
 s.gilt(.73).lathe([[.147,.788],[.178,.779]],20,wickGold);
 s.at(0,.201,.063,.29);
 folioHouse(s,.775,0xffe3ae,0xb32920,.591);
 // The missing light. A tall transom set into the north sorting house.
 s.box(0,.292,.306,.219,.232,.027,0x722b28);
 s.box(0,.29,.325,.167,.181,.023,0x12243c);
 s.box(0,.29,.346,.017,.192,.018,0xca7732);
 s.box(0,.292,.347,.188,.016,.019,0xca7732);
 for(const d of [-1,1]){
    s.box(.159*d,.292,.3,.066,.228,.016,0x1d5452);
    s.box(.26*d,.153,.302,.034,.312,.031,0x783022);
 }
 s.box(0,.167,.334,.298,.025,.055,0xb33f24);
 s.box(0,.072,.293,.117,.155,.045,0x7f3124);
 s.box(0,.028,.342,.328,.033,.122,0xd79157);
 s.at(0,0,0);
 const base=folioSculpt(v,s,v.board);
 return base;
}
function wickWheel(v){
 const s=new CrewClay().gilt(.87);
 const p=(a,r,z=0)=>[r*Math.cos(a),r*Math.sin(a),z];
 for(let j=0;j<3;j++)s.hoop([0,0,0],[0,0,1],[2.44,2.381,2.17][j],j===0?.013:.006,0xed9731,136,4);
 for(let i=0;i<96;i++){
    const a=i*TAU/96;
    s.rod(p(a,2.384),p(a,i%4?2.325:2.222),.007,.006,wickGold,4);
    if(i%8)continue;
    s.jewel(...p(a,2.174),.076,.076,.038,wickGold,6,4);
    s.tri(p(a-.027,2.174),p(a,1.876),p(a+.027,2.174),wickBrass);
    s.tri(p(a-.029,2.173),p(a,2.366),p(a+.029,2.173),wickGold);
 }
 const wheel=folioSculpt(v,s,v.board,false);
 wheel.position.set(0,1.806,-1.616);return wheel;
}
function wickDust(v){
 const a=[],s=new CrewClay().gilt(.95),dice=rng(590);
 for(let i=0;i<1140;i++){
    const x=22*dice()-11,y=13*dice()-5,z=-2-10*dice();
    a.push(x,y,z);
    if(i%8)continue;
    const h=dice()*.095+.021,w=h*.44;
    s.at(x,y,z,0,0,(dice()-.5)*.56);
    for(const d of [-1,1]){
       s.tri([-w,0,0],[w,0,0],[0,h*d,0],i%3?0xffd672:0xa2fcff);
       s.tri([0,-w*.71,0],[0,w*.71,0],[d*h*.843,0,0],0xffd58b);
    }
 }
 const glow=new THREE.PointsMaterial({size:.027,sizeAttenuation:true,color:0xffedac,transparent:true,opacity:.66});
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(a,3));
 const dots=new THREE.Points(geo,glow);v.board.add(dots);
 return {dots,cuts:folioSculpt(v,s,v.board,false)};
}
function wickStarlight(v,t,open,lit,done){
 const lights=v.glow;
 lights.clear();
 const l=v.lamp.root,a=v.village.rotation.y,c=Math.cos(a),s=Math.sin(a);
 const window=(x,y,z,k,i)=>{
    const b=.68+.187*Math.sin(t*1.724+i*.864);
    const h=v.village.position.y+y*v.village.scale.y;
    lights.dot(x*c+z*s,h,z*c-x*s,k*.38,0xffef99,b);
    lights.dot(x*c+z*s,h,z*c-x*s,k,0xff952d,b*.63);
 };
 for(let i=0;i<6;i++){
    const q=(i+.55)*TAU/6;
    window(1.762*Math.sin(q)+.09*Math.cos(q),.191,1.015*Math.cos(q)+.217,.68,i);
 }
 if(done)window(.096,.476,.406,1.36,9);
 lights.dot(0,l.position.y,0,5.39,lit?0xff9e2a:0x47e8ff,.197*open);
 lights.dot(0,l.position.y+.144,1.226,2.57,0xffb742,(lit?.124:.058)*open);
 // Notches in the dial answer one another clockwise.
 for(let i=0;i<12;i++){
    const f=i*TAU/12+v.wheel.rotation.z;
    const y=2.174*Math.sin(f);
    const k=Math.max(0,Math.cos(t*1.385-i*TAU/12))**8;
    lights.dot(2.174*Math.cos(f),1.806+y*.992,-1.616-y*.126,.683+k*.452,0xffbf46,.134+.623*k);
 }
 for(let i=0;i<21;i++){
    const u=(i*.38197+t*.106)%1,a=i*2.188+t*.631;
    const r=1.34+.562*Math.sin(3*u+i)+.588*Math.sin(Math.PI*u);
    const x=r*Math.sin(a),z=r*Math.cos(a),y=u*4.54-.117;
    const b=Math.sin(Math.PI*u)**2*(.57+.36*Math.sin(t*2.34+8*i));
    lights.dot(x,y,z,.426,0xffbe44,.571*b);
    lights.dot(x,y,z,.075,0xfffdd2,b);
 }
 lights.finish();
}
function wickStage(d){
 const v={sc:new THREE.Scene(),cam:new THREE.PerspectiveCamera(33,1,.15,72),board:new THREE.Group(),
    stock:folioStock(),prints:new Map(),small:Q.small||Q.far<.77,paint:null};
 v.sc.add(v.board);
 const moon=new THREE.DirectionalLight(0xd9ffff,2.038);moon.position.set(-6,5,-3.6);
 const fill=new THREE.DirectionalLight(0xffc68f,1.62);fill.position.set(4,3,5);
 v.heart=new THREE.PointLight(0xff9d2e,7.1,5,1.74);
 v.sc.add(moon,fill,v.heart,new THREE.HemisphereLight(0xffe9d6,0x87dcff,1.12));
 wickBackdrop(v);v.glow=chaseGlows(v.sc,42,82);
 v.sky=wickDust(v);v.village=wickVillage(v);v.wheel=wickWheel(v);v.lamp=wickLamp(v,v.board);
 return v;
}
function wickStageFrame(d){
 const v=d.view,c=v.cam,w=innerWidth,h=innerHeight;
 const t=CALM?1.382:d.age,open=CALM?1:ss(-.05,.941,t);
 const s=$('wickWindow').getBoundingClientRect();
 const width=s.width||w*.51,height=s.height||h*.89,cx=(s.x+width*.5)/w,cy=(s.y+height*.5)/h;
 v.tint.uMid.value.set(cx,1-cy);v.tint.uRatio.value=w/h;v.tint.uHour.value=t;
 // Move the projection centre. The pane facets stay undistorted on
 // either side of the page, even in a half-height landscape window.
 const span=Math.max(5.59*h/height,5.862*h/width);
 const distance=span*.5/Math.tan(16.5*DEG);
 const center=1.882,tilt=.126;
 c.position.set(0,center+distance*Math.sin(tilt),distance*Math.cos(tilt));
 c.lookAt(0,center,0);
 c.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h);
 v.wheel.rotation.z=t*.03+.091*d.turn;v.wheel.rotation.x=-tilt;
 v.sky.dots.position.y=Math.sin(t*.414)*.27;v.sky.cuts.rotation.z=t*.021;
 v.village.rotation.y=-.336+.19*Math.sin(t*.356)+d.turn*.26;
 v.village.scale.y=.144+.856*open;
 v.village.position.y=.101-.261*open;
 const bulb=v.lamp.root;
 bulb.position.set(0,2.658+.063*Math.sin(t*1.411)-1.68*(1-open),0);
 bulb.rotation.set(.046*Math.sin(t*1.271),d.turn+.117*Math.cos(.963*t)-.108-.736*(1-open),.053*Math.sin(t*1.237),'YXZ');
 bulb.scale.setScalar(.34+.66*open);
 v.lamp.knot.rotation.z=Math.sin(t*2.23)*.214;
 v.heart.position.set(.26,bulb.position.y-.97,.51);
 v.heart.intensity=3.6+1.694*Number(d.lit)+1.762*Number(d.ready)+.413*Math.sin(t*3.517)+(CALM?0:d.flare*3);
 const paint=d.names.join('/')+(d.browse?d.index:'');
 if(v.paint!==paint){
    const candidate=d.browse?wickVoices[d.index]?.id:null;
    const focus=candidate||d.names[Math.floor(d.names.length/2)];
    const rest=d.names.filter((id,i)=>id!==focus&&(!d.browse||d.names.includes(focus)||i!==d.slot));
    wickLightPanes(v,v.lamp,[rest[0],focus,rest[1]],d.lit);
    v.paint=paint;
 }
 wickStarlight(v,t,open,d.lit,!!journal.wick.sent);
 renderer.render(v.sc,v.cam);
}
function wickClearStage(v){
 if(!v)return;
 folioFree(v.sc,v.stock);v.stock.dispose();
 for(const t of v.prints.values())t.dispose();
 v.prints.clear();
}
