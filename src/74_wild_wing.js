/* A brass pin with a folded pair of white and blue wings. The pin is the
   axis of rotation. The cut edge is the warm gold return side. */
function waxwingModel(){
 const root=branch(scene),s=new Sheet(false),ink=0x193956,sky=0x1dafbe,foil=0xffad22,milk=0xffefbb;
 for(const d of [-1,1]){
    const a=[d*.095,0,-.107],b=[d*.088,.083,.213],peak=[d*.683,.035,-.042],
       tip=[d*1.039,.091,-.626],spine=[d*.519,.161,-.051],rim=[d*.625,-.062,-.363],
       base=[d*.493,-.039,-.117];
    s.tri(a,b,spine,ink).tri(spine,b,peak,milk).tri(peak,tip,spine,sky)
     .tri(spine,tip,rim,milk).tri(a,spine,rim,foil).tri(a,rim,base,ink).tri(peak,base,tip,foil)
     .tri(tip,rim,base,sky).tri(b,peak,base,milk).tri(a,b,base,sky);
    spar(s,b,peak,.032,foil);spar(s,peak,tip,.025,milk);
 }
 s.ring(9,.221,-.08,.207,.17,foil,milk).disc(9,.209,.174,0xdf3418).disc(9,.219,-.086,ink,-1);
 stampWax(s,'Wing',.169,.187);stampWax(s,'Star',.194,-.095,foil,true);
 const blade=model(s,{crease:.141},root);blade.castShadow=false;
 const aura=gleam(0xffc03c,2.48,.431,root);
 const parcel=new Sheet(false);
 parcel.box(0,0,0,.713,.37,.033,milk).tri([-.35,.185,.019],[.35,.185,.019],[0,-.063,.028],0xf9ca7e);
 jewel(parcel,0,0,.04,.067,.066,.062,0xcd3522,0xea5f26,6);
 const loose=model(parcel,{crease:.089},root);loose.castShadow=false;
 return {root,blade,aura,loose};
}
function wildKnotModel(){
 const root=branch(scene),s=new Sheet(false).at(0,0,0,0,Math.PI/2);
 s.ring(12,.462,-.1,.51,.022,0x97232f,0xe9311b,.077)
  .ring(12,.51,.022,.443,.157,0xe93514,0xf45511,.05)
  .ring(12,.443,.157,.387,.164,0xffb524,0xffe29a,.033)
  .disc(12,.39,.168,0xdb220d).disc(12,.46,-.109,0x992337,-1);
 stampWax(s,'Wing',.289,.173,0xffeda4);
 const seal=model(s,{crease:.14},root);
 seal.castShadow=false;
 const light=gleam(0xff7e25,3.4,.406,root);light.position.z=.199;
 const frame=new Sheet(false).at(0,0,0,0,Math.PI/2);
 for(let j=0;j<16;j++){
    const p=(a,h)=>[Math.sin(a)*h,.016,Math.cos(a)*h],a=TAU*j/16;
    const long=j%4===0;
    frame.quad(p(a-.093,.616),p(a,.548),p(a+.093,.616),p(a,long?.878:.695),long?0xffed8a:0xffb82f);
 }
 const star=model(frame,{crease:.087},root);star.castShadow=false;star.material.userData.u.uFx.value.z=1;
 return {root,seal,light,star};
}
function wildLineArt(g,w,knot){
 knot.root.visible=!!w.left;
 if(!w.left)return;
 const p=waxKnot(w),r=w.den.size,open=wildOpen(w),b=trip.wing;
 const gold=open&&(waxCanRecall(b)||b?.hot);
 const power=gold?1.43:open?.708:.037;
 knot.root.position.set(p.x,p.y,p.z);
 knot.root.scale.setScalar(r*(1-.56*sat(w.cut/.73)));
 knot.root.quaternion.copy(camera.quaternion);
 knot.star.visible=open;knot.star.rotation.z=w.t*(gold?2.64:.387);
 knot.seal.material.userData.u.uFx.value.z=power;
 knot.light.material.opacity=power*.71+.126;
 knot.light.material.color.setHex(gold?0xffce3c:0xff4b21);
 for(const d of [-1,1]){
    const a=wildFrom(w,.451*r,(2.18+w.rise-.36*w.crouch)*r,(.307+d*.557)*r);
    g.line(a,p,.071*r,0xb71e11,.97);g.line(a,p,.017*r,0xffde6f,.97);
 }
 if(w.phase==='wind'){
    const t=sat(w.age/w.span);
    for(let i=0;i<12;i++){
       const a=TAU*i/12+w.t*1.79,radius=r*(1.006-t*.417);
       g.spark(wildPoint(p.x+Math.cos(a)*radius,p.y+Math.sin(a)*radius,p.z-.124*Math.cos(a)),.143,0xff431d,.89,a);
    }
 }
}
let wildProp=null;
function wildPieces(w,active){
 const b=active&&trip.wing;
 if(!wildProp&&!b&&!trip.kit&&(!w||!active))return;
 const {g,wing,knot}=wildProp??={g:foxPrint(),wing:waxwingModel(),knot:wildKnotModel()};
 g.clear();wing.root.visible=knot.root.visible=false;
 for(const path of foxPaths)if(path)path.mesh.visible=false;
 if(!active)return;
 camera.updateMatrixWorld();
 if(w){
    denMotes(g,w);showFoxPath(g,w);wildLineArt(g,w,knot);foxScraps(g,w);wildDispatch(g,w);
    if(wildBusy(w)){
       wildWarning(g,w);
       if(w.far>0||wildNear(P,w.den)>20)g.disk(w.den,25.77,.147,0xffb340,.8,.174,1,4);
    }
 }
 if(b){
    const warm=b.charged||b.hot||waxCanRecall(b);
    wing.root.visible=true;wing.root.position.set(b.x,b.y,b.z);
    wing.blade.rotation.set(.314*Math.sin(b.age*7),b.age*(b.back?-19:18)*b.side,.396*Math.cos(b.age*7));
    wing.blade.material.userData.u.uFx.value.z=warm?.81:.29;
    wing.aura.material.color.setHex(warm?0xffcb38:0x33cffe);
    wing.aura.scale.setScalar(warm?3.8:2.66);
    wing.aura.material.opacity=warm?.92:.517;
    wing.loose.visible=!!b.pick;wing.loose.position.y=.341;
    wing.loose.quaternion.copy(camera.quaternion);
    waxWake(g,b);
 }
 if(trip.kit){
    const k=trip.kit,glow=ss(0,1.91,trip.kitLight);
    for(let i=0;i<k.tail.length;i++){
       const q=k.tail[i],t=(i+1)/k.tail.length,f=1-t;
       const p=wildPoint(q.x+f*.28*Math.sin(i+6*clock),q.y+f*f*.79,q.z+.213*f*Math.sin(i+1));
       g.spark(p,(.027+.046*t)*(glow+1),i%3?0xffda54:0xf3ffd9,t*(.53+k.wings*.47),i+1.5*clock);
    }
    if(glow>0)g.line(wildFrom(k,0,.34,.22),waxHand(),glow*.042,0xffdd79,glow);
 }
 if(trip.waxGuard>0||trip.waxPulse>0){
    const t=1-sat(trip.waxGuard/.54),h=trip.waxPulse>0;
    const color=h?0xffef90:0x60dfeb;
    for(let j=0;j<34;j++){
       const a=TAU*j/34+t*.61,r=1.38+.41*t;
       const p=wildPoint(P.x+Math.sin(a)*r,P.y+.78+.49*Math.sin(a*2)+t*.6,P.z+Math.cos(a)*r);
       g.spark(p,.199,color,.74*sat((1-t)*6),a*.5);
    }
 }
 g.finish();
}
