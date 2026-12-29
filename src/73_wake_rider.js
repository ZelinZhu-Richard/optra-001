/* The pilot and the blade have a common parent on the hawk's back.
   The left hand holds the curved saddle. The right hand leads the quill.
   Its tip is also the end constraint on the swoop, after all the banking,
   IK and the hawk's own stroke have been applied. */
function wakeMount(v){
 const root=v.mount=branch(v.sea),hawk=v.hawk=makeHawk(true);
 hawk.shadow.visible=false;hawk.root.visible=true;
 root.add(hawk.root);
 hawk.root.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=o.receiveShadow=false;
    if(o.material.emissive)o.material.emissive.setHex(0x242346);
 });
 const seat=v.seat=branch(hawk.body,0,.92,.163);
 v.rider=crewHillRig();
 seat.add(v.rider.mesh);
 v.rider.mesh.castShadow=v.rider.mesh.receiveShadow=false;
 v.blade=makeQuill(seat);v.blade.blade.castShadow=false;
 v.silk=[0xc81723,0xff4023,0xffb727].map(c=>sparkRibbon(seat,c,21));
 wakeSaddle(seat);
}
function wakeSaddle(seat){
 const saddle=new Sheet(false).at(0,0,0);
 jewel(saddle,0,-.063,-.087,.527,.134,.531,0x512335,0x87351e,12);
 for(const d of [-1,1]){
    saddle.plate([d*.117,.183,-.436],[d*.49,-.106,-.591],[d*.48,-.136,.345],.056,0xffc177,0xe8361b);
    saddle.plate([d*.281,.194,-.384],[d*.203,.288,-.479],[d*.193,-.045,-.222],.053,0xffb641,0x9d4312);
 }
 jointModel(seat,saddle);
}
function wakePilot(v,q,k,p){
 const {rider:r,hawk,seat,mount,blade}=v,{j}=r;
 const t=k.time,h=k.calm?.27:1,stroke=q.at-q.beat;
 const strike=ss(-63,-5,k.strike)*ss(59,18,k.strike);
 const slash=ss(-43,11,k.strike),pose=ss(35,96,k.cut)*ss(323,251,k.cut);
 const reach=ss(0,8,stroke)*ss(49,19,stroke);
 const guard=ss(0,11,stroke)*ss(67,22,stroke);
 const turn=q.turn*(1-p.clash),hurt=q.bruise*h;
 mount.position.set(p.x,p.y,p.z);
 mount.rotation.set(p.pitch,p.yaw,p.bank,'YXZ');mount.scale.setScalar(p.size);
 hawk.move({b:{phase:0,move:'stoop'}},t*1.39,{wind:.46*p.charge+.44*guard,attack:.627*(p.dive+reach),
    breakdown:.48*k.drift,charge:p.charge,phase:0,release:0,intro:0});
 hawk.body.position.y=.19*Math.sin(t*5.602)-.153*p.dive;
 hawk.body.rotation.x=.033+.047*Math.sin(5.602*t)+p.charge*.124-p.dive*.215-.12*hurt;
 hawk.body.rotation.z*=.447;
 for(const {arm,d,wing,foot} of hawk.feathers){
    arm.rotation.z+=d*(.484*guard-.584*ss(7,19,stroke)*ss(64,28,stroke)+.229*hurt);
    wing.rotation.y+=d*(-.623*p.dive-.272*guard);
    wing.rotation.z+=d*(.383*reach-.441*p.streak);
    foot.rotation.x=-.803+.131*foot.rotation.x;
 }
 seat.scale.setScalar(1.462);
 const bob=.031*h*Math.sin(5.607*t);
 const lean=.369+.183*p.charge+.04*p.dive+.073*turn+bob-.363*guard-.287*hurt-.237*pose;
 j.hip.position.set(0,.442+bob,-.012);
 j.hip.rotation.set(.03,.067*turn,-.074*p.tilt);
 j.chest.position.copy(j.hip.position);
 j.chest.rotation.set(-lean,-.196*turn+.147*guard+pose*(.954-.874*slash),-.312*hurt-.095*turn,'ZXY');
 j.skirt.rotation.set(-.147,0,.103*turn);
 j.neck.rotation.set(lean*.782+.112*Math.cos(t*2.412),-.161*turn-pose*.34,turn*.126);
 j.head.rotation.set(.018+.07*guard,.043*Math.cos(3.07*t),-.23*hurt);
 j.pack.rotation.set(-.083-.093*(guard+bob),.052*turn,.085*turn);
 crewFacePose(r,t,.288+.318*strike+.232*guard,.4*hurt+.246*turn);
 for(const d of [-1,1]){
    const foot=j['foot'+d],thigh=crewV(.097*d,0,0).applyQuaternion(j.hip.quaternion).add(j.hip.position);
    foot.position.set(d*(.506+.051*strike),-.026+.031*d*turn,-.114+.183*pose*d);
    foot.rotation.set(-.262,-.218*d,.375*d);
    crewChain(j,d,false,thigh,foot.position,crewV(d*1.03,.15,-.97),.361,.362,1,-d*.078);
    const base=crewV(.193*d,.396,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
    const at=d<0?crewV(-.238,.369,-.448):crewV(.578+.259*pose-.226*guard,.634+.591*guard+.423*pose*(1-slash),-.488-.379*strike+.191*pose);
    at.sub(base).clampLength(0,.589).add(base);
    crewHillReach(r,d,at,1,crewV(d*.263,-.711,.233),d*.383);
    if(d>0){
       blade.root.position.copy(at);
       blade.root.rotation.set(.273+.83*guard+pose*(1.38-1.647*slash),
          -.713+.514*guard+.128*turn+pose*(-.412+1.394*slash),
          -.156-.562*pose-.184*guard,'YXZ');
       blade.root.scale.setScalar(.829+.166*guard+.29*pose);
       blade.glow.material.opacity=.55+.43*Math.max(guard,pose);
    }
 }
 r.show.set(1,.283*hurt,.038+.111*guard,0);
 wickNeckerchief(v,{time:t,tail:.365+p.charge,calm:k.calm},{bank:p.tilt});
 mount.updateMatrixWorld(true);
 const nib=()=>v.sea.worldToLocal(blade.root.localToWorld(crewV(.16,.013,-1.91)));
 if(p.clash>0){
    const reach=v.target.clone().sub(nib());
    mount.position.addScaledVector(reach,p.clash);
    mount.updateMatrixWorld(true);
 }
 v.nib=nib();
 v.hand=v.sea.worldToLocal(blade.root.localToWorld(crewV()));
}
