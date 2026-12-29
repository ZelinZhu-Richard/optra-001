/* The six letters in Tuck's hands. Skin the two cuffs, the palms and
   each section of the fingers together. The glove is cut from the same
   dyes as his climbing hand, with exposed fingertips and a double seam. */
function packetKnuckle(S,r,tip,thumb){
 const skin=crewDye[0],c=0x612428;
 const l=.1;
 S.satin(.6);
 if(tip){
    S.lathe([[-l*1.19,.29*r,.42*r,0,0,skin.skin],[-l*1.08,.763*r,.714*r,0,0,skin.skin],
       [-l*.898,.946*r,.874*r,0,0,skin.skin],[-l*.527,.928*r,.897*r,0,0,skin.red],
       [-l*.46,r,r,0,0,0x41182a],[-l*.43,1.123*r,r,0,0,thumb?crewOld:0x994331],
       [-l*.33,1.134*r,r,0,0,c],[-l*.012,1.094*r,1.06*r],[.009,.73*r,.74*r]],10,c);
 }else{
    S.lathe([[-l*1.147,.653*r,.646*r],[-l*.993,r,r],[-l*.849,r*1.04,1.064*r,0,0,0x461d2b],
       [-l*.78,1.035*r,1.017*r,0,0,c],[-l*.29,1.124*r,r],
       [-l*.108,1.07*r,r,0,0,0x76322b],[.008,.94*r,.87*r],[.019,.573*r,.58*r]],9,c);
    if(thumb)S.hoop([0,-.051,0],[0,1,0],1.045*r,.002,crewBronze,12,4);
 }
}
function packetPalm(S,d){
 const c=0x652624;
 S.satin(.47).lathe([[-.147,.054,.056,.09*d,.012,0x441622],
   [-.112,.076,.062,.072*d,.009,0x782c21],[-.061,.076,.077,.081*d,-.018,c],
   [-.013,.077,.092,.081*d,-.033,c],[.029,.077,.074,.081*d,-.041,0x59212b],
   [.065,.069,.056,.072*d,-.047],[.079,.041,.03,.061*d,-.055]],12,c);
 S.jewel(.055*d,-.057,.045,.053,.074,.041,0x73282b,10,5);
 S.line([[.134*d,-.109,.045],[.125*d,-.058,.056],[.137*d,-.028,.032],
    [.144*d,.011,.004],[.147*d,.044,-.029]],[.0024,.0026,.0024,.0026,.0018],crewOld,5);
 const leather=0x8b372d;
 S.satin(.4).lathe([[-.124,.073,.071,.076*d,.009,crewOld],[-.12,.077,.072,.077*d,.009,leather],
    [-.098,.078,.074,.073*d,.011,leather],[-.093,.078,.071,.073*d,.011]],12,c);
 for(const x of [-1,1])S.jewel((.071+x*.032)*d,-.108,.079,.006,.006,.004,crewGold,7,4);
}
function packetCuff(S){
 const p=crewDye[0];
 S.satin(.49).lathe([[-.266,.043],[-.251,.049],[-.09,.059,.065],
    [-.077,.073,.076,0,0,p.deep],[-.068,.08,.081,0,0,p.base],
    [-.051,.077,.08,0,0,p.lite],[-.045,.079,.084,0,0,p.base],
    [-.027,.082,.084,0,0,p.deep],[-.02,.08,.078,0,0,p.base],
    [.01,.077,.084],[.041,.058,.07],[.063,.029,.033]],16,p.base,.22,.04);
 const band=0x96332b,c=0x743026;
 S.satin(.27).lathe([[-.269,.044,.046,0,0,0x471728],[-.258,.053,.056,0,0,crewOld],
    [-.253,.055,.058,0,0,c],[-.242,.055,.059,0,0,crewBronze],[-.239,.056,.06,0,0,c],
    [-.203,.06,.064,0,0,band],[-.198,.061,.066,0,0,p.trim],[-.188,.061,.066,0,0,band],
    [-.181,.062,.066,0,0,c],[-.119,.066,.07,0,0,0x4e1822],[-.115,.067,.071,0,0,crewOld],
    [-.109,.068,.072,0,0,c],[-.097,.071,.074,0,0,crewGold],[-.092,.071,.074]],16,c);
 for(const sign of [-1,1]){
    S.line([[.018*sign,-.248,-.057],[.044*sign,-.204,-.047],
      [.05*sign,-.148,-.044],[.022*sign,-.101,-.069]],.0019,crewOld);
    for(let j=0;j<5;j++)S.rod([sign*.054,-.164+.01*j,-.037-.001*j],
       [sign*.054,-.159+.01*j,-.037-.001*j],.0015,.0015,crewGold,4);
 }
 crewCrest(S,0,0,-.178,-.069,.035);
}
function packetGlove(g,d){
 const palm=g.joint('root','palm'+d,0,0,0,S=>packetPalm(S,d));
 for(let k=0;k<5;k++){
    const thumb=k===4;
    const r=thumb?.041:[.0276,.0275,.0255,.0228][k];
    for(let j=0;j<3;j++){
       g.joint(palm,'part'+d+'/'+k+'/'+j,0,0,0,S=>packetKnuckle(S,r*(1-j*.043),j===2,thumb));
    }
 }
}
function packetRig(){
 const rig=crewTailor('the-last-packet',g=>{
    g.joint(null,'root');
    for(const d of [-1,1]){
       packetGlove(g,d);
       g.joint('root','sleeve'+d,0,0,0,packetCuff);
       g.joint('root','upper'+d,0,0,0,S=>crewSleeve(S,0,d));
    }
 },crewDye[0].base);
 rig.mesh.castShadow=rig.mesh.receiveShadow=false;
 return rig;
}
// Return the true contact on the curved corner of the letter. Each
// finger can straddle a different crease as the wind moves the packet.
function packetFace(x,y,t,z=0){
 const u=Math.abs(x),hand=Math.sign(x),phase=t*4.185+5*2.417;
 const a=.164*Math.sin(phase+1.41*hand);
 const b=a+.211*Math.sin(phase*1.443+1.14*hand);
 const r=clamp(u-.152,0,.144),s=Math.max(u-.296,0);
 return crewV(hand*(Math.min(u,.152)+r*Math.cos(a)+s*Math.cos(b)),y,z+r*Math.sin(a)+s*Math.sin(b));
}
function packetDigit(r,d,k,points){
 for(let i=0;i<3;i++)crewPoseLink(r.j['part'+d+'/'+k+'/'+i],points[i],points[i+1],1,.1);
}
function packetFingers(r,d,origin,t,release,fan){
 for(let k=0;k<4;k++){
    const open=ss(.032*k,.664+.086*k,release);
    const y=.056-.046*k,s=[1,1.065,.96,.817][k];
    const a=crewV((.064-k*.009)*d,y,-.076);
    const b=packetFace(d*.391,y-.145,t,-.058).sub(origin);
    const c=packetFace(d*(.333+.006*k),y-.127,t,-.051).sub(origin);
    const e=packetFace(d*(.291+.01*k),y-.146,t,-.059).sub(origin);
    const swing=1.012+(.219+.101*fan)*k,flex=.42*(1-fan)+k*.087;
    const along=(v,l,theta,bend)=>v.clone().add(crewV(-d*Math.cos(theta)*Math.cos(bend),
       Math.sin(theta)*Math.cos(bend),-Math.sin(bend)).multiplyScalar(l*s));
    const f=a.clone().lerp(crewV(d*(.002+k*.042),.053-.011*Math.abs(k-1),-.034-.009*k),open);
    const g=along(f,.074,swing,.036+flex);
    const h=along(g,.052,swing-.089,.146+1.58*flex);
    const j=along(h,.039,swing-.125,.397+1.98*flex);
    packetDigit(r,d,k,[f,b.lerp(g,open),c.lerp(h,open),e.lerp(j,open)]);
 }
 const peel=ss(0,.74,release);
 const a=crewV(.054*d,-.045,.04);
 const b=packetFace(.391*d,-.144,t,.084).sub(origin);
 const c=packetFace(.327*d,-.109,t,.071).sub(origin);
 const tip=packetFace(.273*d,-.073,t,.049).sub(origin);
 b.lerp(crewV(-.009*d,-.043,.077),peel);
 c.lerp(crewV(-.079*d,-.021,.071),peel);
 tip.lerp(crewV(-(.114+.017*fan)*d,.016+.018*fan,.029+.031*fan),peel);
 packetDigit(r,d,4,[a,b,c,tip]);
}
function packetSlip(d,v){return v-(d>0?.145:.111);}
function packetGrip(r,d,m,camera,t,v,slim){
 const root=r.j['palm'+d],right=d>0;
 const out=packetSlip(d,v),peel=ss(0,.078,out);
 const k=ss(.071,.212,out);
 const fall=right?ss(.443,.729,v):ss(.245,.493,v);
 const reach=right?ss(.307,.453,v)*(1-ss(.452,.598,v)):0;
 const frame=packetFace(.402*d,-.162,t);
 const home=m.localToWorld(frame.clone()).applyMatrix4(camera.matrixWorldInverse);
 const spin=camera.quaternion.clone().invert().multiply(m.quaternion);
 // Pull the fingertips around the paper edge before the wind carries
 // the packet away in depth. The same peel works in either orientation.
 home.add(crewV(d*.198,-.009,.005).applyQuaternion(spin).multiplyScalar(peel));
 const z=1.534+.472*reach-.51*fall+.307*slim;
 const size=Math.tan(camera.fov*DEG/2)*z;
 const x=size*Math.min(camera.aspect,1.47)*(.676+.169*fall-.302*reach);
 const y=size*(-.337-.089*slim-.143*fall-1.592*fall*fall+(.193+.099*slim)*reach);
 root.position.copy(home).lerp(crewV(d*x,y,-z),k);
 const tilt=new THREE.Quaternion().setFromEuler(new THREE.Euler(
    -.216-.582*reach+.243*fall,-d*(.204+.441*fall),d*(.741+.113*reach-.583*fall),'ZXY'));
 root.quaternion.copy(spin).slerp(tilt,k);
 packetFingers(r,d,frame,t,.167*peel+.833*k,(1-fall)*(.63+.37*reach));
 const wrist=crewV(.081*d,-.126,.017).applyQuaternion(root.quaternion).add(root.position);
 const elbow=wrist.clone().add(crewV(d*(.368+.046*reach),-.437-.064*reach,.398+.29*reach));
 const shoulder=elbow.clone().add(crewV(d*.046,-.138,.728));
 // Keep the crest in the plane of the arm as the wrist rolls over.
 const forearm=r.j['sleeve'+d];
 crewPoseLink(forearm,elbow,wrist,1.68,.254);
 const u=elbow.clone().sub(wrist).normalize(),side=crewV().crossVectors(crewBack,u).normalize();
 forearm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,u,
    crewV().crossVectors(side,u))).multiply(new THREE.Quaternion().setFromAxisAngle(crewUp,d*(.26-.683*k)));
 crewPoseLink(r.j['upper'+d],shoulder,elbow,1.746,.256,d*.53);
}
function packetPose(r,cover,eye,t,v,slim){
 r.mesh.position.copy(eye.position);r.mesh.quaternion.copy(eye.quaternion);
 for(const d of [-1,1])packetGrip(r,d,cover,eye,t,v,slim);
}
