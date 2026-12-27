/* The reverse of a seal keeps its own skeleton. All the little
   moving parts (piston, constellations and bell tongue included)
   share one bind and one indexed set of bone transforms. */
function crewOtherRig(role,arm=0,ghost=false){
 const r=crewTailor('company-'+role+'-'+arm,g=>{
    g.joint(null,'root');g.joint('root','hip');g.joint('root','chest');
    g.joint('chest','coat',0,0,0,S=>crewOtherTorso(S,role));
    g.joint('chest','neck');
    crewOtherHead(g,role);crewLegs(g,role);
    for(const d of [-1,1]){
       g.joint('root','upper'+d,0,0,0,S=>crewOtherSleeve(S,role,d));
       g.joint('root','fore'+d,0,0,0,S=>crewGauntlet(S,role,d));
       g.joint('root','hand'+d,0,0,0,S=>crewPalm(S,role,d));
    }
    crewOtherBack(g,role);
    if(role===4)g.joint('boiler','pressure',0,-.052,.164,S=>{
       S.gilt(2).box(0,0,0,.119,.012,.008,0xffe98c);
       S.jewel(0,0,.008,.024,.014,.009,0xff8b25);
    });
    if(role===6)g.joint('disc','starSign',0,0,.007,S=>{
       for(let j=0;j<3;j++){
          const a=j*TAU/3;
          S.gilt(1.77).jewel(.142*Math.sin(a),.142*Math.cos(a),.05,.023,.023,.023,crewFoil,7,4);
       }
    });
    [crewFitBoxer,crewFitLance,crewFitOrrery,crewFitGong][role-4](g,arm);
 },CREW_ROSTER[role].color,ghost);
 r.i=role-4;r.role=role;r.arm=arm;
 crewSetRig(r);return r;
}
function crewOtherWrists(r,a,v,b,l){
 const {j,role}=r,off=j['hand-1'];
 crewBladePose(b,j.hand1);
 if(l)crewBladePose(l,off);
 else if(role===5){
    const end=crewV(b.tr,b.th,-b.tf);
    const w=b.arc?.alpha||0;
    const reach=ss(.381,.055,Math.abs(b.grip.r))*ss(.52,-.04,b.tr);
    const shoulder=crewV(-v.size.span,v.size.shoulder,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
    // A runner carries it one handed. When a crossing thrust brings
    // the shaft over the other palm, the free hand closes round it.
    const hand=j.hand1.position.clone().addScaledVector(end,.286);
    const hold=ss(0,1,w*reach)*ss(.671,.53,shoulder.distanceTo(hand));
    off.position.copy(shoulder).add(crewV(-.149-.108*v.action,-.374+.038*v.breath+.163*v.action,
       -.122-.221*v.pace*v.run+.313*v.action*Math.sin(b.swing)));
    off.quaternion.setFromEuler(new THREE.Euler(-.27,-.17,-.35-.648*v.action));
    off.position.lerp(hand,hold);off.quaternion.slerp(j.hand1.quaternion,hold);
    const folded=ss(.219,.096,shoulder.distanceTo(off.position));
    off.position.x-=folded*.211;off.position.z-=folded*.139;
 }else{
    const u=a.action,k=u?.key,w=k==='skill'||k==='burst'||k==='heavy'?v.action:0;
    const rise=k==='burst'?ss(0,49,u.age)-ss(64,109,u.age):0;
    off.position.set(-.389+.276*w,.976+.088*v.breath+.326*w+.4*rise,
       -.145-.249*v.pace*v.run-.397*w);
    off.rotation.set(-.21-.64*w,.074-.514*w,-.673-.79*v.action,'ZXY');
 }
}
function crewOtherPresent(r,v,rest){
 const a=r.j.hand1,b=r.j['hand-1'];
 if(r.role===4){
    rest(a,.409,1.139,-.309,-.234,-.073);a.rotateX(-.463);
    rest(b,-.429,1.035,-.236,1.72,.6);b.rotateX(-.576);
 }else if(r.role===5){
    rest(a,.437,.865,-.117,-.102,-.21);
    rest(b,-.273,.964,-.118,-.496);
 }else if(r.role===6){
    rest(a,.467,1.039,-.159,-.475);rest(b,-.433,1.156,-.319,.57);
 }else{
    rest(a,.468,1.162,-.226,-.35,.615);
    rest(b,-.472,.977,-.315,.176);b.rotateX(-1.38);
 }
}
function crewOtherPose(r,a,v,b,l,spin){
 const {j,role}=r,t=v.time,u=a.action,dive=u?.diving&&!u.drilled;
 const flash=v.action,roll=v.avoid,pace=v.run*v.pace;
 if(role===4){
    const hit=(b.arc?.alpha||0)-(l.arc?.alpha||0);
    const weight=.071*Math.sin(t*4.71)*(.79-flash*.6)+.149*hit;
    j.chest.rotation.y+=weight;j.neck.rotation.y-=weight*.74;
    j.chest.rotation.x-=.073+.059*Math.abs(hit);
    j.chest.position.z+=.041*flash;
    j.knot.rotation.set(.159+.091*pace+.17*flash,.257*Math.sin(t*2.4),-.137+.116*Math.sin(t*5.71));
    j.boiler.rotation.x=-.068-.056*Math.sin(t*4.127);
    j.pressure.position.y=-.048+(a.pips||0)*.0222;
    j.pressure.scale.x=1.01+.112*Math.sin(t*24);
 }else if(role===5){
    const rise=u?.key==='skill'?ss(0,17,u.age)-ss(23,46,u.age):0;
    j.chest.rotation.x-=.185*flash+.279*rise+(dive?.36:0);
    j.neck.rotation.x+=.083*flash+.145*rise;
    j.hip.rotation.z+=v.leap*(.212+.05*Math.sin(t*8));
    for(let k=0;k<8;k++){
       const bone=j['plume'+k],w=k/7,flow=Math.max(v.run,v.leap,roll);
       bone.rotation.set((k===0?-.571:k===1?.477:k===2?.45:.091)*(1-flow*.88)+.067*Math.sin(t*6-w*5.31),
          .083*Math.cos(t*3.32-w*5.31)-.061*spin,.083*Math.sin(t*4-w*4.28),'YXZ');
    }
 }else if(role===6){
    j.hood.rotation.set(-.027+.037*pace,-.241,.086+.039*Math.sin(t*1.831));
    j.charm.rotation.z=-.247+.318*Math.sin(t*4.237)-.216*spin;
    j.charm.rotation.x=.247+.248*Math.sin(t*3+.6)+flash*.161;
    j.disc.rotation.z=.062*Math.sin(t*2.151);
    j.starSign.scale.setScalar(a.pips?1:.0001);
    j.starSign.rotation.z=-t*1.63;
    const drift=Math.sin(t*3.33)*.019;
    j.chest.position.y+=drift;j.hip.position.y+=drift;
 }else{
    const shield=u?.key==='draw'||u?.key==='skill';
    if(shield){j.chest.rotation.y+=.43*flash;j.neck.rotation.y-=.33*flash;}
    for(const d of [-1,1])for(let k=0;k<5;k++){
       const lock=j['lock'+d+'_'+k],phase=t*4.2-.692*k+.27*d;
       lock.rotation.set(k===0?-.368-.181*v.run:.118+.039*Math.sin(phase),.083*Math.cos(phase+.82),
          d*(k===0?.422:-.091)+.106*Math.cos(phase)-.092*spin);
    }
 }
}
function crewOtherGear(r,a,v){
 const {role,j}=r,t=v.time,u=a.action,pips=a.pips||0;
 const key=u?.key,age=u?.age||0;
 const strike=ss(0,14,age)-ss(24,44,age);
 if(role===4){
    const power=Math.max(.034,pips/6);
    for(const d of [-1,1]){
       const cyl=j['engine'+d],wheel=j['gear'+d];
       const moving=crewBladeArc(a,d,crewFormOf(a),age);
       cyl.position.y=moving?-.089*(1-moving.alpha):-.081+.011*Math.sin(t*7.47+d);
       wheel.rotation.z=d*(t*1.367+age*.043+power*2.1);
       j['gauge'+d].rotation.z=1.97-power*4.2+.066*Math.sin(t*13.7);
    }
 }else if(role===5){
    for(const d of [-1,1]){
       const hinge=j['flag'+d];
       hinge.rotation.set(-.211-.147*Math.sin(t*5+d)-v.run*.433,d*(.313+.172*Math.sin(t*4.3)),
          d*(.321+.12*Math.cos(t*4.9+d)+.632*v.action),'YXZ');
    }
    for(let k=0;k<3;k++)j['feather'+k].scale.setScalar(k<pips?1:.0001);
 }else if(role===6){
    j.orbit.rotation.set(.241+.253*Math.cos(t*1.97),t*1.127+age*.047,.313);
    j.pole.rotation.set(t*1.511+age*.061,.184,t*.64);
    j.moons.rotation.set(.722+.221*Math.sin(t*2.43),-t*1.123-age*.021,t*1.277);
    const expand=1+strike*.253+.084*Math.sin(t*4.57);
    j.orbit.scale.setScalar(expand);
 }else{
    const pose=key==='heavy'||key==='skill'?strike:0;
    j.gongFace.rotation.y=.028*Math.cos(t*8.21)+pose*.279;
    j.clapper.rotation.z=.082*Math.cos(t*5.41)+.48*pose;
    for(let k=0;k<3;k++)j['note'+k].scale.setScalar(k<pips?1:.0001);
    if(a.travel?.kind===3)crewHurlAnchor(r,a,a.travel,true);
 }
}
