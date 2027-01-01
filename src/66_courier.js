/* ---------- Tuck in paper ---------- */
const TK = { root: new THREE.Group(), body: new THREE.Group(), j: {} }, tuckMat = paper({ crease: .75 });
{
  const part = (f, par, x, y, z) => { const S = new Sheet(false).at(0, 0, 0); f(S); const m = new THREE.Mesh(sheetGeo(S), tuckMat); m.castShadow = true; m.receiveShadow = true; const g = new THREE.Group(); g.position.set(x, y, z); g.add(m); par.add(g); return g; };
  const coat = 0x2f5590, coat2 = 0x25447a, skin = 0xf6dfbd, J = TK.j; scene.add(TK.root); TK.root.add(TK.body); TK.body.position.y = .76;
  J.torso = part(S => { S.ring(10, .3, -.2, .185, .08, coat, coat2, .1); S.ring(8, .185, .08, .235, .4, coat2, coat); S.ring(8, .235, .4, .1, .5, coat, coat2); S.ring(8, .2, .05, .2, .11, INK.gold, INK.straw); }, TK.body, 0, 0, 0); J.torso.children[0].scale.set(1.08, 1, .82);
  /* the mailbag: an envelope with its flap and seal, since you mostly see Tuck from behind */
  J.bag = part(S => { S.box(0, 0, 0, .46, .33, .12, INK.cream); S.tri([-.23, .165, .065], [.23, .165, .065], [0, -.05, .1], INK.paper).tri([-.23, -.165, .062], [0, .0, .075], [.23, -.165, .062], 0xe6d3ac); S.ring(8, .055, 0, .055, .001, INK.red); S.box(0, -.03, .1, .1, .1, .03, INK.red); }, J.torso, .02, .22, .225); J.bag.rotation.x = -.08;
  J.head = part(S => { S.ring(8, .08, -.02, .135, .08, skin, 0xeccfa6); S.ring(8, .135, .08, .13, .2, skin, 0xeccfa6); S.box(-.055, .105, -.128, .03, .045, .02, INK.char); S.box(.055, .105, -.128, .03, .045, .02, INK.char); S.box(0, .06, -.128, .05, .014, .02, INK.rose); }, J.torso, 0, .5, 0);
  J.hat = part(S => { const a = INK.paper, b = INK.cream, L = [-.31, .02, 0], R = [.31, .02, 0]; S.tri([-.26, .06, -.13], [.26, .06, -.13], [0, .36, 0], a).tri([.26, .06, .13], [-.26, .06, .13], [0, .36, 0], a); S.tri([.26, .06, -.13], [.26, .06, .13], [0, .36, 0], b).tri([-.26, .06, .13], [-.26, .06, -.13], [0, .36, 0], b); for (const s of [1, -1]) { S.quad([-.3, -.04, -.15 * s], [.3, -.04, -.15 * s], [.265, .085, -.14 * s], [-.265, .085, -.14 * s], b); S.quad([-.285, .015, -.152 * s], [.285, .015, -.152 * s], [.278, .04, -.15 * s], [-.278, .04, -.15 * s], INK.red); S.tri([.3, -.04, -.15 * s], [.4, .03, 0], [.265, .085, -.14 * s], a).tri([-.3, -.04, -.15 * s], [-.265, .085, -.14 * s], [-.4, .03, 0], a); } }, J.head, 0, .17, 0);
  for (const s of [-1, 1]) { const n = s < 0 ? 'L' : 'R'; J['a' + n] = part(S => S.box(0, -.12, 0, .1, .27, .11, coat, coat2), J.torso, s * .25, .4, 0); J['e' + n] = part(S => { S.box(0, -.11, 0, .085, .24, .085, coat2, coat); S.box(0, -.255, 0, .1, .1, .1, skin); }, J['a' + n], 0, -.24, 0); J['l' + n] = part(S => S.box(0, -.18, 0, .125, .38, .14, INK.plum, 0x5b3150), TK.body, s * .105, -.02, 0); J['k' + n] = part(S => { S.box(0, -.17, 0, .1, .36, .11, INK.cream, INK.bone); S.box(0, -.345, -.045, .125, .08, .23, INK.red, INK.brick); }, J['l' + n], 0, -.36, 0); }
}
/* A narrow silk bookmark with a stamped hem. The fold at each joint turns with
   the relative airflow, so it stays visible even when the wind is behind Tuck. */
function paintHem(c,bits){
 const ink='#0a3144',flax='#ffefb4',gold='#ffba36';
 const shape=(color,xy)=>{
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<xy.length;i+=2)c[i?'lineTo':'moveTo'](xy[i],xy[i+1]);
    c.closePath();c.fill();
 };
 const dot=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();};
 const brush=c.createLinearGradient(0,0,512,64);
 brush.addColorStop(0,'#1562a3');brush.addColorStop(.48,'#017f92');brush.addColorStop(1,'#083e6d');
 c.fillStyle=brush;c.fillRect(0,0,512,64);
 c.fillStyle='#77ebe0';c.fillRect(0,3,512,4);
 c.fillStyle=ink;c.fillRect(0,56,512,5);
 c.fillStyle=gold;c.fillRect(0,59,512,3);
 for(let x=0;x<485;x+=13){
    c.fillStyle=flax;c.fillRect(x,11,7,1);c.fillRect(x,52,7,1);
 }
 for(const x of [26,41,450,465]){
    c.fillStyle=ink;c.fillRect(x-1,1,6,62);
    c.fillStyle=gold;c.fillRect(x,1,4,62);
 }
 for(let k=0;k<3;k++){
   c.save();c.translate(143+107*k,32);
   if(!(bits&1<<k)){
      for(const side of [-1,1]){
         shape('#095573',[-12*side,0,0,-8,12*side,0,0,8]);
         shape('#138e9e',[-9*side,0,0,-5,9*side,0,0,5]);
      }
   }else if(!k){
      shape(flax,[-38,1,-8,-19,17,0,-6,17]);
      shape('#3baed8',[-37,1,-8,-16,17,0]);
      shape(gold,[10,0,32,-16,29,1,32,16]);
      dot(-19,-1,5,ink);dot(-20,-3,2,flax);
      shape('#187aab',[-9,-8,5,-17,2,-5]);
   }else if(k===1){
      for(const j of [-1,0,1]){
         c.save();c.translate(j*24,j===0?3:-2);
         dot(0,-12,4,flax);dot(0,11,4,flax);
         shape(gold,[-11,9,-6,-9,0,-13,6,-9,11,9]);
         c.fillStyle=flax;c.fillRect(-11,6,22,3);c.restore();
      }
   }else for(const j of [-1,0,1]){
      const xy=[],r=j?7:20;
      for(let d=0;d<8;d++){
         const a=d*Math.PI/4,l=d%2?r*.3:r;
         xy.push(28*j+l*Math.cos(a),l*Math.sin(a));
      }
      shape(j?gold:'#ffffdc',xy);
   }
   c.restore();
 }
 if(bits===7){
    c.save();c.translate(76,31);
    shape('#ff7240',[-22,3,21,3,12,13,-15,13]);
    shape(flax,[-11,0,2,-19,2,0]);
    shape(gold,[5,0,5,-14,15,0]);c.restore();
 }
}
function ribbonMat(bits=0){
 const cv=document.createElement('canvas');cv.width=512;cv.height=64;
 const c=cv.getContext('2d');
 c.fillStyle='#f62710';c.fillRect(0,0,512,64);
 c.fillStyle='#bd190a';c.fillRect(0,0,512,18);
 c.fillStyle='#ff6d2d';c.fillRect(0,61,512,3);
 c.fillStyle='#ffbd51';for(const x of [455,465])c.fillRect(x,0,4,64);
 c.fillStyle='#ffbe5a';for(let j=0;j<44;j++)c.fillRect(j*12,55,6,1);
 if(bits)paintHem(c,bits);
 c.save();c.globalCompositeOperation='destination-out';
 c.beginPath();c.moveTo(512,0);c.lineTo(512,64);c.lineTo(477,32);c.fill();c.restore();
 const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;
 return new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide,emissive:bits?0x418596:0x812207,emissiveMap:map,alphaTest:.5});
}
const SCN=20,scarf={m:new THREE.Mesh(new THREE.PlaneGeometry(1,1,SCN,1),ribbonMat()),anchor:new THREE.Vector3(),dir:.5,fall:0};
scarf.m.frustumCulled=false;scarf.m.castShadow=true;scene.add(scarf.m);
const rainRibbon=[scarf.m.material];
function hemFabric(bits){
 if(!rainRibbon[bits])rainRibbon[bits]=ribbonMat(bits);
 return rainRibbon[bits];
}
const travelSilk=makeBookmark();
const travelCloth=new THREE.PlaneGeometry(1,1,bookmarkCount,2);
const printedScarf=scarf.m.geometry;
function moveScarf(dt){
 const made=hemMask();
 scarf.m.material=hemFabric(made);
 if(made)scarf.m.material.emissiveIntensity=P.rainGrip?2.45:1;
 if(supperSitting()){supperScarf();return;}
 // The older recordings are free to seek in either direction. Keep
 // their original winding function and its two checkpoint variables.
 const live=['play','photo','dispatch','pause','noonEcho'].includes(mode)&&!inMinuteFight()&&!hillClassic;
 if(live){
    scarf.m.geometry=travelCloth;
    const torso=TK.j.torso;
    torso.updateWorldMatrix(true,false);
    const floor=P.state==='ground'&&!P.tumble?P.y+.023:-1e5;
    moveBookmark(travelSilk,torso.matrixWorld,P.air,floor,P.wet||0,dt,CALM);
    const a=travelCloth.attributes.position;
    a.array.set(travelSilk.p);a.needsUpdate=true;travelCloth.computeVertexNormals();
    return;
 }
 scarf.m.geometry=printedScarf;
 travelSilk.ready=false;

 // At the door Tuck has turned to face the recipient. The gameplay
 // bearing and approach speed can point straight through the letter.
 const giving=mode==='delivery'&&filmT<exchangeLength;
 const t=giving&&CALM?2:U.uTime.value,a=giving?hostFace:P.yaw,c=Math.cos(a),s=Math.sin(a);
 const H=TK.j.torso.localToWorld(scarf.anchor.set(.14,.46,.158));
 const W=P.air,wx=W.x-P.vx,wz=W.z-P.vz,flow=Math.hypot(wx,wz),sweep=Math.sin(t*2.2);
 const speed=giving?.27:ss(0,9,flow),drift=clamp((wx*c-wz*s)/Math.max(flow,1),-1,1);
 const side=drift<-.44?-1:1;
 scarf.dir=damp(scarf.dir,drift*.43+side*(.75-.36*speed),3.8,dt);
 scarf.fall=damp(scarf.fall,clamp((W.y-P.vy)*.07-.76+.79*speed,-.76,.32),4.2,dt);
 const v=scarf.m.geometry.attributes.position;
 let x=H.x,y=H.y,z=H.z;
 for(let i=0;i<=SCN;i++){
  const u=i/SCN,w=.086+.01*Math.sin(u*8-t*3);
  const phase=t*(4+speed*3.8)-u*7.2;
  if(i){
    const left=(giving?.274:scarf.dir)+.26*Math.sin(phase)+.08*sweep,back=.62+speed*.68+.26*Math.cos(phase);
    const down=(giving?-.539:scarf.fall)+.31*Math.sin(phase+.87)+.15*Math.sin(u*3.15);
    const len=(1.39+speed*.56)/SCN/Math.hypot(left,down,back);
    x+=(c*left+s*back)*len;z+=(c*back-s*left)*len;y+=down*len;
  }
  const tilt=.55*Math.sin(u*10-t*5)+.54*speed;
  const dy=w*Math.cos(tilt),dw=w*Math.sin(tilt);
  v.setXYZ(i,x+c*dw,y+dy,z-s*dw);
  v.setXYZ(i+SCN+1,x-c*dw,y-dy,z+s*dw);
 }
 if(mode==='firstLight'&&!CALM&&!hillClassic&&sparkFlight.q.t>=0)plungeSilk(v,SCN,H,sparkFlight.q,a);
 v.needsUpdate=true;scarf.m.geometry.computeVertexNormals();
}
/* Contact with the floor is readable even when the shadow map is distant. */
const tuckFoot=contact(scene,2.05,1.55,.9),footNormal=new THREE.Vector3();
function groundShadow(){
 const roof=caravan.awake&&!caravan.call&&lineFloor(caravan.now,P.x,P.y,P.z,4,lineLens.foot);
 const h=roof?roof.y:hillStride?.center??groundAt(P.x,P.z),height=P.y-h;
 tuckFoot.visible=!isSailing()&&mode!=='title'&&TK.root.visible&&height<4&&P.state!=='swim'&&P.state!=='climb';
 if(!tuckFoot.visible)return;
 const n=roof?footNormal.set(roof.nx,roof.ny,roof.nz):hillStride?footNormal.set(P.nx,P.ny,P.nz).normalize():footNormal.set(groundAt(P.x-.18,P.z)-groundAt(P.x+.18,P.z),.36,groundAt(P.x,P.z-.18)-groundAt(P.x,P.z+.18)).normalize();
 tuckFoot.position.set(P.x,h+.042,P.z);tuckFoot.quaternion.setFromUnitVectors(V3.set(0,0,1),n);
 tuckFoot.material.opacity=(hillStride?.61:.76)*(1-ss(.04,3.5,height));tuckFoot.scale.setScalar(1+.22*Math.max(height,0));
}

/* ---------- the letter ----------
   Tuck's glider. Its page starts almost blank; the route inks itself in as you go. */
const page = document.createElement('canvas'); page.width = page.height = 512; const pageTex = new THREE.CanvasTexture(page); pageTex.colorSpace = THREE.SRGBColorSpace; pageTex.anisotropy = 4;
const letter = (() => {
  const nx = leafNX, nz = leafNZ, W = leafWidth, D = leafChord, g = new THREE.PlaneGeometry(W, D, nx, nz).rotateX(-Math.PI / 2).toNonIndexed(), base = g.attributes.position.array.slice(), m = canopyPaper(pageTex), mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.frustumCulled = false; const grp = new THREE.Group(); grp.add(mesh); grp.position.y = 1.98; TK.root.add(grp);
  const pressure=new THREE.BufferAttribute(new Float32Array(base.length/3),1);
  g.attributes.position.setUsage(THREE.DynamicDrawUsage);
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),3.6);
  g.setAttribute('aPressure',pressure.setUsage(THREE.DynamicDrawUsage));
  return {grp,mesh,base,W,D,open:0,roll:0,pitch:0,table:leafTable(base),sheet:makeCanopy(),yaw:null,bank:0};
})();
// The four cords share one mesh. Attach one end in hand space, the
// other to a vertex of the changing canopy, including during a roll.
function makeBridle(leaf,hands,blue=false){
 const geom=new THREE.BufferGeometry(),attr=new THREE.BufferAttribute(new Float32Array(4*2*5*3),3);
 const index=[],ink=[],pins=[];
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 const u=new THREE.Vector3(),v=new THREE.Vector3(),z=new THREE.Vector3(0,0,1);
 const base=leaf.base;
 for(const side of [-1,1])for(const edge of [-1,1]){
   const x=side*leaf.W/3,y=edge*leaf.D*3/8;
   let i=0;for(;i<base.length;i+=3)if(Math.abs(base[i]-x)<.001&&Math.abs(base[i+2]-y)<.001)break;
   const j=pins.length*10;
   pins.push({hand:side<0?hands.eL:hands.eR,anchor:i/3,side,edge});
   for(let n=0;n<2;n++)for(let k=0;k<5;k++){
      ink.push(...new THREE.Color(blue?(k<3?0xfaffed:0x288dad):k===2?0xfcc956:k===3?0xffdd82:0xa96022).toArray());
      const s=j+k,t=j+(k+1)%5;
      if(!n)index.push(s,s+5,t,t,s+5,t+5);
   }
 }
 attr.setUsage(THREE.DynamicDrawUsage);
 geom.setIndex(index);geom.setAttribute('position',attr);
 geom.setAttribute('color',new THREE.Float32BufferAttribute(ink,3));
 const mesh=new THREE.Mesh(geom,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
 mesh.frustumCulled=false;leaf.grp.add(mesh);
 return (grip=null,toss=1,brass=null)=>{
   mesh.visible=leaf.open>.12;
   if(!mesh.visible)return;
   const width=(.0151-.0082*(brass?.focus||0))*ss(.12,.67,leaf.open);
   let i=0;
   for(const {hand,anchor,side,edge} of pins){
      if(hand===grip?.hand)sparkSleeve(a,hand,grip.reach);
      else hand.localToWorld(a.set(0,-.255,0));
      leaf.grp.worldToLocal(a);
      b.fromBufferAttribute(leaf.mesh.geometry.attributes.position,anchor);
      if(brass)brass.attach(a,b,hand,side,edge,anchor,hand===grip?.hand?grip.reach:0);
      // Pay out the left pair only as the far glove reaches the cords.
      if(hand===hands.eL&&toss<.253)a.lerp(b,ss(.253,.171,toss));
      c.subVectors(b,a).normalize();u.crossVectors(c,z).normalize();v.crossVectors(c,u);
      for(const point of [a,b])for(let n=0;n<5;n++){
         const p=width*Math.cos(n*TAU/5),q=width*Math.sin(n*TAU/5);
         attr.setXYZ(i++,point.x+p*u.x+q*v.x,point.y+p*u.y+q*v.y,point.z+p*u.z+q*v.z);
      }
   }
   attr.needsUpdate=true;
 };
}
const drawBridle=makeBridle(letter,TK.j);
function closeFolds(){
 const L=letter;
 clearPageLight(L.mesh.material.userData.u);
 drawSlipstream.clear();L.sheet.initialized=false;L.yaw=null;L.roll=L.pitch=L.bank=0;
}
function foldLetter(dt) {
 const L=letter,s=L.sheet;
 const want=P.state==='glide';
 const toss=mode==='firstLight'&&want&&!CALM?sparkFlight.q.t-sparkFlight.q.opened:1;
 L.open=toss<.65?ss(.003,.51,toss):want?Math.min(1,L.open+dt*5.2):Math.max(0,L.open-dt*6.5);
 L.grp.visible=L.open>.01;
 if(!L.grp.visible){closeFolds();return;}
 const o=L.open,e=o<1?1-Math.pow(1-o,3)*Math.cos(o*5):1;
 const catchQ=mode==='firstLight'&&!hillClassic&&want&&sparkClose(sparkFlight.q)?sparkFlight.q:null;
 const reach=catchQ?sparkCupAge(catchQ).reach:0;
 // The air under the lifted arm holds the canopy off the swallow.
 const approach=unsent.crossing;
 const wing=approach?beatPose(Math.max(0,beatSpan-(approach.tick-approach.stroke)*STEP)):beatPose();
 L.foldWing=reach?lerp(wing,.481+.36*wing,reach):wing;
 const a=L.mesh.geometry.attributes,beat=(L.foldWing+.443*swoopPose())*(CALM?.36:1);
 const bank=L.yaw===null||dt>.15||dt<=0?0:clamp(angDiff(P.yaw,L.yaw)/dt,-5,5);
 L.yaw=P.yaw;
 const slip=(P.vx-P.air.x)*Math.cos(P.yaw)-(P.vz-P.air.z)*Math.sin(P.yaw);
 const instant=dt>.15||!s.initialized;
 const g=instant?1:dt;
 L.bank=damp(L.bank,bank,6.3,g);
 const roll=.105*L.bank+.024*slip+(s.initialized?.012*s.draft:0);
 L.roll=damp(L.roll,clamp(roll,-.57,.57)*(CALM?.46:1),7.93,g);
 L.pitch=damp(L.pitch,clamp(.241-P.dive*.694-P.flare*.269+P.vy*.011+swoopPose()*.129,-.57,.492),5.16,g);
 L.grp.rotation.set(L.pitch,0,L.roll);
 if(dt>0||!s.initialized){
    L.grp.updateWorldMatrix(true,false);
    readCanopy(s,L.grp.matrixWorld.elements,P,airAt,CALM);
    advanceCanopy(s,dt);
 }
 const surface=wingGlass.active?wingGlass.study.sheet:s;
 pressLeaf(surface,L.table,a.position.array,toss<.65?1:e,beat,inChoir()?passage.swoop:0);
 if(toss<.65)sparkUnseal(toss,L,a.position.array);
 for(let i=0;i<L.table.length;i++)a.aPressure.array[i]=surface.load[L.table[i]/3];
 a.position.needsUpdate=a.aPressure.needsUpdate=true;
 const stock=L.mesh.material.userData.u;
 stock.uPageWeather.value.set(surface.soak,ss(0,12,P.air.hot),P.flare,ss(4,25,s.airspeed));
 clearPageLight(stock);
 const fit=mode==='firstLight'&&want&&!hillClassic&&!CALM&&L.open>.136;
 if(L.brass)L.brass.root.visible=fit;
 const fittings=fit?(L.brass??=sparkBrass(L)).pose(sparkFlight.q,toss):null;
 drawBridle(reach?{hand:catchQ.side>0?TK.j.eR:TK.j.eL,reach}:null,toss,fittings);
 sparkStars(L);
 if(mode==='firstLight'&&sparkStage?.root.visible){
    sparkWakes(sparkStage,sparkFlight.q,L,roundFilm.bird,camera);
    eddaThreads(sparkStage,sparkFlight.q,sparkFlight.spray);
    sparkOffering(sparkStage,sparkFlight.q,camera,stock);
    replyLights(sparkStage,sparkFlight.q,sparkFlight.pair,camera);
 }
}

/* ---------- posing ---------- */
const POSE = { a: {}, ph: 0, cph: 0, sq: 0, land: 0 };
const jointKeys = ['tx', 'tz', 'ty', 'hx', 'hy', 'aLx', 'aLz', 'aRx', 'aRz', 'eL', 'eR', 'lLx', 'lLz', 'lRx', 'lRz', 'kL', 'kR', 'bx', 'by', 'bz']; for (const k of jointKeys) POSE.a[k] = 0;
function poseTuck(dt, t) {
  const st = P.state, A = POSE.a, w = {}; for (const k of jointKeys) w[k] = 0; const sp = P.speed, S = Math.sin, C = Math.cos; let rate = 14;
  w.aLz = -.12; w.aRz = .12; w.eL = w.eR = .25;
  if (st === 'ground') {
    if (sp > .4) { POSE.ph += dt * (3.6 + sp * 1.45); const p = POSE.ph, m = clamp(sp / 6, .35, 1.35); w.lLx = S(p) * .85 * m; w.lRx = -S(p) * .85 * m; w.kL = -(.25 + .95 * Math.max(0, C(p))) * m; w.kR = -(.25 + .95 * Math.max(0, -C(p))) * m; w.aLx = -S(p) * .8 * m; w.aRx = S(p) * .8 * m; w.eL = w.eR = .5 + .7 * sat(m - .5); w.tx = -.1 - .2 * m; w.ty = S(p) * .12 * m; w.by = Math.abs(C(p)) * .06 * m - .03; w.hx = .1 * m; } else { w.by = S(t * 1.8) * .012 - .012; w.tx = -.02; w.aLx = S(t * 1.8) * .05; w.aRx = -S(t * 1.8) * .05; w.hy = S(t * .6) * .3 * (S(t * .23) > .3 ? 1 : 0); w.kL = w.kR = -.06; }
    if (P.tired) { w.tx -= .4; w.hx -= .2; w.aLx += .4; w.aRx += .4; }
  } else if (st==='air'&&moraMounted()){
    nightPose(w,moraMounted());rate=24;
  } else if (st==='air'&&onSilkLine()){
    rate=18;
    const lean=clamp(sp/26,0,1),flex=S(t*4.1)*.18;
    w.aRx=2.74;w.aRz=.41;w.eR=.16;w.aLx=-.3-flex;w.aLz=-.93-.43*lean;
    w.bx=-.29*lean;w.bz=.12+flex*.334;w.hx=.38+lean*.145;
    w.lLx=.586-lean*.47+flex;w.lRx=-.441+flex*.47;
    w.kL=-.68;w.kR=-1.19;
  } else if (st === 'air') { const up = P.vy > 0; w.lLx = up ? .9 : .5 + S(t * 9) * .3; w.lRx = up ? -.1 : .1 - S(t * 9) * .3; w.kL = -1; w.kR = -.7; w.aLz = up ? -.7 : -1.7 + S(t * 12) * .2; w.aRz = up ? .7 : 1.7 - S(t * 12) * .2; w.tx = up ? -.12 : .05; }
  else if (st === 'glide') { rate = 10; w.aLx = w.aRx = 3.094; w.aLz = -.451; w.aRz = .451; w.eL = w.eR = .26; const b = clamp(sp / 12, 0, 1); w.bx = -.16 - .5 * b - P.dive * .5 - P.flare*.43; w.lLx = -.2 - .3 * b + S(t * 2.4) * .12; w.lRx = -.2 - .3 * b - S(t * 2.4) * .12; w.kL = -.35 - .2 * S(t * 2); w.kR = -.3; w.hx = .35 * b; w.bz = letter.roll * .8;
    const rise=swoopPose(),bank=letter.roll,draw=clamp(bank*1.98,-1,1);
    // Tug the inside cord, look into the bank, and let the boots follow.
    w.aLx+=.39*Math.max(0,draw);w.aRx-=.39*Math.max(0,-draw);
    w.eL+=.36*Math.max(0,draw);w.eR+=.36*Math.max(0,-draw);
    w.lLz=bank*.555-.103;w.lRz=bank*.555+.103;
    w.lLx+=.61*rise+.18*draw;w.lRx+=1.121*rise-.18*draw;
    w.kL-=1.34*rise;w.kR-=1.05*rise;
    w.bx+=.433*rise;w.hx-=.43*rise;
    w.hy=.37*draw;w.ty=.135*draw;
  }
  else if (st === 'hang') { w.aLx = w.aRx = 3.05; w.aLz = .14; w.aRz = -.14; w.eL = w.eR = .05; w.bx = S(t * 1.7) * .1; w.bz = S(t * 1.3) * .1; w.lLx = S(t * 1.7) * .2; w.lRx = S(t * 1.7 + .5) * .2; w.kL = w.kR = -.25; w.hx = .3; }
  else if (st === 'climb') { const v = P.vy + 0, mv = Math.hypot(P.vx, P.vy, P.vz); POSE.cph += dt * (mv * 2.6); const p = POSE.cph, m = mv > .1 ? 1 : .35, lp = P.leap > 0; w.bx = -clamp(P.wny, -.4, .62) * .9 - .06; w.aLx = lp ? 3 : 2.5 + S(p) * .5 * m; w.aRx = lp ? 3 : 2.5 - S(p) * .5 * m; w.eL = .5 - S(p) * .35 * m; w.eR = .5 + S(p) * .35 * m; w.lLx = lp ? -.2 : 1 - S(p) * .5 * m; w.lRx = lp ? -.2 : 1 + S(p) * .5 * m; w.kL = lp ? -.2 : -1.45 + S(p) * .4 * m; w.kR = lp ? -.2 : -1.45 - S(p) * .4 * m; w.lLz = -.28; w.lRz = .28; w.by = -.06 + Math.abs(S(p)) * .05; w.hx = .35; if (P.mantle) { w.aLx = w.aRx = 1.2; w.eL = w.eR = .9; } if (P.slick > .4) { w.aLz = -.4 + S(t * 20) * .1; w.aRz = .4 - S(t * 20) * .1; } }
  else if (st === 'swim') { POSE.ph += dt * (2.5 + sp * 1.4); const p = POSE.ph; w.bx = -1.12; w.by = .3; w.aLx = 1.6 + S(p) * 1.5; w.aRx = 1.6 - S(p) * 1.5; w.lLx = S(p * 2) * .4; w.lRx = -S(p * 2) * .4; w.kL = w.kR = -.25; w.hx = .9; w.tz = S(p) * .16; if (sp < .6) { w.bx = -.45; w.by = .12; } }
  if (P.carry && st !== 'hang') { const k = P.carry.kind, hi = k === 'tube' || k === 'lantern'; w.aLx = w.aRx = hi ? 2.75 : 1.3; w.aLz = hi ? -.1 : .22; w.aRz = hi ? .1 : -.22; w.eL = w.eR = hi ? .3 : .35; if (k === 'weight') { w.tx = .12; w.by -= .05; } }
  if((trip.wing||trip.waxPulse>0||wildEngaged())&&st==='ground'&&!P.carry&&!trip.cut){
    const blade=trip.wing,grip=ss(0,.411,trip.waxPulse),out=blade?1-ss(.052,.426,blade.age):0;
    const back=blade?.back?ss(5.42,1.62,waxDistance(blade,waxHand())):0;
    const weight=Math.max(back,out,grip);
    w.aRx=lerp(w.aRx,1.46+.32*out-.59*grip,weight);w.aRz+=.59*back+.41*out;
    w.eR+=.76*grip;w.aLz-=.59*weight;
    w.ty+=.433*out-.355*grip;w.tx+=.17*out;
    w.by-=.104*grip;
    if(wildEngaged()){
       w.hy=clamp(angDiff(wildAim(trip.wild),P.yaw),-.75,.75);
       w.hx+=.15;w.kL-=.076;w.kR-=.054;
    }
    rate=23;
  }
  if(caravan.call&&st!=='glide'){
    const tick=caravan.call.tick;
    const grip=ss(4,41,tick)*ss(778,683,tick);
    w.aRx=lerp(w.aRx,2.68,grip);w.aRz=lerp(w.aRz,.417,grip);
    w.eR=lerp(w.eR,.039,grip);w.hx+=grip*.327;
    w.bz+=grip*.093;w.aLz-=grip*.34;rate=24;
  }
  if(caravan.duty&&caravan.duty.phase!=='rescue'){
    vermFanPose(w,caravan.duty);rate=29;
  }else if(fanInHand()){
    vermFanPose(w,trip.firefly);w.hy=0;rate=35;
  }
  if(trip.noon){noonBowPose(w,trip.noon);rate=22;}
  else if((inBelfry()||inMora()||nacreFight())&&minuteGrip()){minutePose(w,minuteGrip());rate=32;}
  else if(trip.road&&solarHand()){noonBowPose(w,solarNock());rate=22;}
  else if(trip.sun&&trip.sun.tick<105&&knowsSun()){sunTuck(w,trip.sun);rate=27;}
  if(supperSitting()){supperPose(w);rate=21;}
  if (P.match > 0) { w.aRx = 1.35; w.aRz = -.05; w.eR = .35; }
  if (P.burning > 0) { w.aLz = -1.6 + S(t * 24) * .6; w.aRz = 1.6 - S(t * 24) * .6; }
  if (P.stun > 0) { w.tx = -1.1; w.hx = -.6; w.lLx = w.lRx = 1.4; w.kL = w.kR = -2; w.by = -.42; rate = 26; }
  if(st==='air'||st==='glide')ledgePose(w);
  if(mode==='firstLight'&&st==='air'&&!sparkFlight.q.open){
    sparkDivePose(w,sparkFlight.q.t);rate=360;
  }else if(mode==='firstLight'&&st==='glide'&&!CALM&&sparkFlight.q.t-sparkFlight.q.opened<.986){
    lacePull(w,sparkFlight.q);rate=144;
  }else if(mode==='firstLight'&&st==='glide'&&!hillClassic&&sparkClose(sparkFlight.q)){
    sparkCupPose(w,sparkFlight.q);rate=360;
  }else if(plumeLanding()){
    plumePose(w,sparkFlight.q.t-sparkLand);rate=84;
  }
  for (const k of jointKeys) A[k] = damp(A[k], w[k], rate, dt);
  const J = TK.j; J.torso.rotation.set(A.tx, A.ty, A.tz); J.head.rotation.set(A.hx, A.hy - A.ty, 0); for (const [n, s] of [['L', 1], ['R', 1]]) { J['a' + n].rotation.set(A['a' + n + 'x'], 0, A['a' + n + 'z']); J['e' + n].rotation.set(A['e' + n], 0, 0); J['l' + n].rotation.set(A['l' + n + 'x'], 0, A['l' + n + 'z']); J['k' + n].rotation.x = A['k' + n]; }
  /* crumpling on a hard landing, and springing back */
  if (P.squash) { POSE.sq = 1; P.squash = 0; } POSE.sq = P.stun > .3 ? damp(POSE.sq, .8, 8, dt) : damp(POSE.sq, 0, 7, dt); const q = POSE.sq; TK.body.scale.set(1 + q * .4, 1 - q * .5, 1 + q * .4);
  TK.body.rotation.set(A.bx, 0, A.bz); TK.body.position.y = .76 + A.by - q * .2; TK.root.position.set(P.x, P.y - (st === 'ground' ? .02 : 0), P.z); TK.root.rotation.set(0,P.yaw,0,'XYZ'); const u = tuckMat.userData.u.uFx.value; u.y = damp(u.y, P.wet, 6, dt); u.z = P.burning > 0 ? .35 : 0; u.x = P.burning > 0 ? .13 : damp(u.x, 0, 1, dt);
  if(st==='swim')floatCoat(P,TK.body,CALM);
  if(supperSitting()){
    const q=supperPoint(0,-12.471,.405);
    TK.root.position.set(q.x,q.y,q.z);TK.root.rotation.set(0,-Math.PI*.5,0);
  }
  if(mode==='firstLight'&&st==='glide'&&sparkFlight.pair?.arc){
    replyPose(sparkFlight.pair,TK,P.yaw,J);
  }
  if(rollPose()>0){
    const b=trip.barrel,h=rollSwell(),phase=ss(0,1,rollPose());
    const angle=-b.side*(CALM?.34*h:TAU*phase);
    // Rotate about the suspension point, half-way from boots to paper.
    // Only the doll and its glider turn. Leave the actual camera level.
    const offset=Math.sin(angle)*1.16;
    TK.root.position.x+=Math.cos(P.yaw)*offset;
    TK.root.position.z-=Math.sin(P.yaw)*offset;
    TK.root.position.y+=(1-Math.cos(angle))*1.16;
    TK.root.rotation.set(0,P.yaw,angle,'YXZ');
    J.lL.rotation.x+=.63*h;J.lR.rotation.x+=.72*h;
    J.kL.rotation.x-=1.15*h;J.kR.rotation.x-=1.12*h;
    TK.body.position.y+=.17*h;
  }
  if(P.tumble>0&&st==='ground'&&!P.carry){
    const t=1-P.tumble/rollTime,h=Math.sin(Math.PI*t);
    const curve=ss(0,1,t);
    J.lL.rotation.x=J.lR.rotation.x=1.55*h;
    J.kL.rotation.x=J.kR.rotation.x=-1.82*h;
    J.head.rotation.x-=.75*h;J.torso.rotation.x-=.49*h;
    J.aR.rotation.set(1.63*h,0,.25*h);J.aL.rotation.set(1.63*h,0,-.25*h);
    J.eL.rotation.x=J.eR.rotation.x=1.41*h;
    const compact=1-(CALM?.25:.11)*h;
    TK.body.rotation.x-=CALM?.25*h:TAU*curve;
    TK.body.rotation.z+=.25*h;
    TK.body.scale.set(1,compact,1);
    TK.body.position.y+=(CALM?-.21:.056)*h;
  }
  TK.root.visible = !(P.fade > 0 && P.fade < .9 && P.fadeWhy === 'fire');
}
