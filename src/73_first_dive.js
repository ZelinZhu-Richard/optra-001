/* Reverse angle. Carry the articulated hands across the cut. Only the
   fingertips and a breath are new geometry; the coat, eyes and sleeves
   are the courier's. The wrist is seated inside his travelling cuff. */
function plungeRig(r){
 const p=crewTailor('opening-reach',g=>{
    g.joint(null,'root');
    for(const d of [-1,1])packetGlove(g,d);
    g.joint('root','breath',0,0,0,S=>{
       S.satin(.57);
       crewFaceOval(S,0,0,0,.021,.014,0x8a392f,.002,17);
       crewFaceOval(S,0,-.0004,-.0009,.018,.0115,0x531928,.002,17);
       crewFaceOval(S,0,-.0051,-.0019,.012,.0046,0xee6c53,.002,14);
       crewFaceOval(S,0,.007,-.0021,.013,.0027,crewPaper,.002,13);
    });
 },crewDye[0].base);
 p.mesh.castShadow=p.mesh.receiveShadow=false;
 if(r.lamp)gazeStock(p,r.lamp);
 r.mesh.add(p.mesh);
 return p;
}
function plungeStow(r){
 r.plunge.mesh.visible=false;
 for(const d of [-1,1])r.j['hand'+d].scale.setScalar(1);
 r.j.mouth.scale.setScalar(1);
}
function plungeHand(p,r,d,target,viewer,t,push,load){
 const j=r.j,palm=p.j['palm'+d],right=d>0;
 const home=j['hand'+d],fore=j['fore'+d];
 if(right){
    const shoulder=j.upper1.position;
    const axis=target.clone().sub(shoulder).normalize();
    const arm=axis.clone().multiplyScalar(.577).add(shoulder);
    // The elbow opens out on the near miss. Keep it clear of the brim.
    const pole=crewV(1,-.33,-.769);
    crewHillReach(r,d,arm,(.761+.239*push)*(1-load),pole);
 }
 const up=home.position.clone().sub(fore.position).normalize();
 const along=right?target.clone().sub(home.position).normalize():up.clone();
 along.lerp(up,right?.314:.764).normalize();
 // Keep a readable finger silhouette even as the camera passes
 // directly in front of the knuckles.
 if(right){
    const face=viewer.clone().sub(home.position).normalize();
    along.addScaledVector(face,-.743*along.dot(face)).normalize();
 }
 const side=crewAside.clone().addScaledVector(along,-along.x).normalize();
 palm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,along,
    crewV().crossVectors(side,along)));
 palm.rotateY(right?-.486+.611*push:.828-.21*Math.sin(t*4.3));
 palm.rotateX(right?.079+.091*push:.22);
 const scale=right?.526:.466;
 const anchor=home.position.clone().addScaledVector(up,-.056);
 palm.scale.setScalar(scale);
 palm.position.set(.078*d,-.122,.012).multiplyScalar(-scale).applyQuaternion(palm.quaternion).add(anchor);
 const fan=right?.483+.513*push:.163+.23*Math.sin(.8+5.91*t);
 packetFingers(p,d,crewV(),t,1,fan);
 home.scale.setScalar(.0001);
}
function plungeChase(r,q,eye,lens,load=0){
 const p=r.plunge||(r.plunge=plungeRig(r));
 p.mesh.visible=true;
 const {j}=r,t=q.t;
 const gasp=ss(.73,.159,t),reach=ss(.061,.572,t)*ss(1.64,1.063,t)+.77*ss(1.51,2.59,t);
 const press=q.queued?ss(.122,.422,t):0;
 const push=lerp(.233+.767*reach,1,press);
 const twinge=Math.sin(6.011*t);
 j.neck.rotation.y+=.068*twinge;
 j.neck.rotation.x-=.087*gasp-.045*reach;
 const target=r.mesh.worldToLocal(eye.clone()),viewer=r.mesh.worldToLocal(lens.position.clone());
 for(const d of [-1,1]){
    plungeHand(p,r,d,target,viewer,t,push,load);
    const lid=j['eye'+d],brow=j['brow'+d];
    const blink=ss(.071,.018,Math.abs(t-1.437));
    lid.scale.y=(1-blink*.942)*(1+.076*gasp-.162*reach);
    brow.rotation.z=d*(-.154*gasp+.267*push);
    brow.position.y=.033+.008*gasp-.003*push+.001*twinge;
 }
 crewHillGaze(r,eye,1);
 const mouth=p.j.breath;
 mouth.position.copy(r.mesh.worldToLocal(j.mouth.getWorldPosition(crewV())));
 mouth.quaternion.copy(r.mesh.getWorldQuaternion(new THREE.Quaternion()).invert())
    .multiply(j.mouth.getWorldQuaternion(new THREE.Quaternion()));
 mouth.rotateX(-.199);
 mouth.scale.set(1.26-.387*gasp,.293+.856*gasp+.123*twinge,1);
 j.mouth.scale.setScalar(.0001);
}

/* Crosswind behind the brim. Integrate from the actual scarf pin. Keep
   every link at rest length and transport the width across the bends.
   Release the silk into the regular glider flow as the canopy fills. */
function plungeSilk(p,n,H,q,yaw){
 const t=q.t,age=q.open?t-q.opened:0;
 if(age>=.662)return;
 const c=Math.cos(yaw),s=Math.sin(yaw),flow=ss(.011,.662,age);
 const step=1.95/n,along=crewV(),side=crewV(),up=crewV(),pin=H.clone(),norm=crewV();
 const seam=crewV(0,1,0);
 for(let i=0;i<=n;i++){
    const u=i/n,b=1.04*t-1.1*u;
    const h=t*8.618-u*9.317-.643*Math.sin(u*3.21-t*2.71);
    const cross=ss(.015,.216,u);
    const x=lerp(.082,-1.345+.151*Math.cos(h)-.251*Math.sin(b),cross);
    const gust=ss(.156,.797,u);
    const y=lerp(-.37,.496+.634*Math.sin(h+.913),gust)+.166*Math.cos(t*5.618-u*3.64);
    const z=.913+.164*Math.cos(h-.274);
    along.set(c*x+s*z,y,c*z-s*x).normalize();
    if(i)pin.addScaledVector(along,step);
    side.crossVectors(seam,along).normalize();
    seam.crossVectors(along,side).normalize();
    const tilt=.491*Math.sin(1.191*h-.535);
    up.copy(seam).multiplyScalar(Math.cos(tilt)).addScaledVector(side,Math.sin(tilt));
    for(let j=0;j<2;j++){
       const index=i+(n+1)*j;
       norm.fromBufferAttribute(p,index).sub(pin);
       const w=(1-2*j)*(.082+.008*Math.sin(h));
       p.setXYZ(index,pin.x+lerp(w*up.x,norm.x,flow),
          pin.y+lerp(w*up.y,norm.y,flow),pin.z+lerp(w*up.z,norm.z,flow));
    }
 }
}
