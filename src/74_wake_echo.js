/* Vesper carries the little paper swallow back out over the water. Use
   local sea space like the returning darts. Neither the wing cycle nor
   the trail relies on samples from previous frames. */
function wakeEchoPath(v,q,k){
 const {calm,time:t,rise,slim,cut,end}=k,side=q.side;
 const at=v.mount.position.clone();
 const show=!calm&&rise<137?1:0;
 const span=2.76-.998*slim;
 // The side camera sweeps around the rider. Trace its bearing
 // until the reverse so the bird never masks Tuck's eyes.
 const a=.55+.93*rise/137,r=(1.564-.684*slim)*(1+.747*ss(7,137,rise));
 at.x+=side*lerp(span,r*Math.cos(a),show);
 at.y+=lerp(2.36,1.835,show)+.197*Math.sin(5.736*t);
 at.z+=lerp(-1.66+.379*Math.cos(3.618*t),r*Math.sin(a),show);
 const last=q.last;
 const age=last&&last.grade>0&&wakeQuill(last)?q.at-last.when:999;
 const clash=ss(46,172,cut)*ss(382,234,cut);
 const loop=age<133&&!calm,home=at.clone();
 let yaw=-side*.176,bank=side*.24,pitch=.079;
 const reach=u=>{
    const f=ss(0,45,u)*ss(133,61,u),curl=Math.sin(Math.PI*f);
    const b=home.clone().lerp(v.target,f);
    b.y+=curl*(u<50?1.65:-1.7);
    b.x+=side*curl*(u<50?4:-2.7)*(1-.42*slim);
    b.z+=1.14*f;
    return b;
 };
 if(loop){
    at.copy(reach(age));
    const f=ss(0,36,age)*ss(132,64,age);
    pitch+=.364*f-.65*ss(43,68,age)*ss(119,79,age);
    bank+=side*1.119*Math.sin(age*.053)*f;
    yaw-=side*TAU*(.5*ss(26,72,age)+.5*ss(89,131,age));
 }
 // Orbit the nib as Tuck leans out. At full extension the tip of
 // the blade itself touches the knot, so keep its silhouette clear.
 if(clash>0){
    const bird=v.nib.clone().add(crewV(-1.47*k.side,1.526,.865));
    at.lerp(bird,clash);pitch-=.316*clash;bank-=.613*k.side*clash;
 }
 if(end>137&&v.clapper){
    const go=ss(152,370,end)*ss(834,592,end);
    const ring=ss(370,592,end),a=TAU*ring;
    const b=v.clapper.clone().add(crewV(side*2.738*Math.sin(a),-.297+1.863*(1-Math.cos(a)),-1.273));
    at.lerp(b,go);bank+=side*.697*go;
    yaw+=side*go*Math.PI*.733;pitch+=.28*go;
 }
 return {at,yaw,bank,pitch,reach,age,loop};
}
function wakeEchoBird(v,q,k){
 const {calm,time:t,slim}=k,e=q.echo;
 if(!v.star){
    v.star=wickSwiftRig(e.silver?q.side:0);
    v.star.mesh.castShadow=false;
    v.sea.add(v.star.mesh);
 }
 const {at,yaw,bank,pitch,age,reach,loop}=wakeEchoPath(v,q,k);
 const r=v.star,mesh=r.mesh;
 const beat=q.at-e.at,lit=ss(74,2,beat);
 const incoming=ss(0,42,age)*ss(133,61,age);
 const size=(.229-.041*slim-.073*(1-ss(66,180,k.rise)))*(1+.607*incoming);
 wickSwiftPose(r,{time:t*2.81,calm,turn:bank*.62,wing:129-(q.at*2.72)%129,tail:1,strike:lit},{pitch,bank});
 mesh.visible=true;
 mesh.rotation.set(pitch,yaw,bank,'YXZ');
 mesh.position.copy(at);mesh.scale.setScalar(size);
 mesh.updateMatrixWorld(true);
 const color=e.silver?0x96faff:0xffd654;
 v.shine.dot(at.x,at.y,at.z,6.216*size,color,.42+.39*lit);
 if(loop&&age>1){
    const bright=ss(0,11,age)*ss(133,95,age);
    let a=at;
    for(let i=1;i<=18;i++){
       const b=reach(Math.max(0,age-i));
       const g=1-i/18;
       wickStitch(v,a,b,.144*g,.142*g,color,.77*bright);
       wickStitch(v,a,b,.047*g,.046*g,0xffffe7,bright);
       a=b;
    }
 }
 const read=wakeEchoAge(q);
 if(read>=0){
    wakeAperture(v,v.target,2.136-.314*slim,.96*ss(36,0,read),
       wakeEchoRank(read),ss(0,9,read));
 }
}

/* A perfect pair of flights answers the night clerk's lamp. The second
   swallow emerges from the clapper on the first clear stroke. */
function wakeSecondBird(v,q,k){
 const {calm,time:t,end}=k,side=-q.side;
 if(!v.twin){
    v.twin=wickSwiftRig(side);
    v.twin.mesh.castShadow=false;v.sea.add(v.twin.mesh);
 }
 const r=v.twin,b=r.mesh,go=ss(368,457,end),home=ss(604,861,end);
 const a=TAU*ss(370,592,end);
 const start=v.clapper.clone();
 start.x+=side*go*(2.741*Math.sin(a)+1.491);
 start.y+=go*(.36+1.668*(1-Math.cos(a)));
 start.z-=go*2.218;
 const close=v.mount.position.clone().add(crewV(side*(2.76-.998*k.slim),2.537,-1.66));
 start.lerp(close,home);
 const pitch=.176*Math.cos(4.817*t),bank=side*(.497-.53*home);
 wickSwiftPose(r,{time:t*2.79,calm,turn:bank*.62,wing:129-(q.at*2.72+25)%129,tail:1,strike:0},{pitch,bank});
 b.visible=true;b.scale.setScalar(.001+go*(.283-.069*home));
 b.position.copy(start);
 b.rotation.set(pitch,side*lerp(2.002,-.117,home),bank,'YXZ');
 b.updateMatrixWorld(true);
 v.shine.dot(start.x,start.y,start.z,2.198,0xffef96,.56*go);
}
