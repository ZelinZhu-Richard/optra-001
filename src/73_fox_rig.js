/* One skin for the whole fox. Rigid panels bind in local joint space.
   The tips of a brush share bones across panels at each paper seam. */
function moonFoxPaper(){
 const mat=LAMB({side:THREE.DoubleSide,transparent:true,depthWrite:false});
 mat.forceSinglePass=true;
 return inject(mat,'attribute vec3 aDist; varying vec3 vFold;','vFold=aDist;',
   'varying vec3 vFold;',`
   vec3 grad=max(fwidth(vFold),vec3(.00001));
   vec3 lines=1.-smoothstep(grad*.18,grad*1.19,vFold);
   float seam=max(lines.r,max(lines.g,lines.b));
   vec3 gaze=normalize(vViewPosition);
   float edge=pow(1.-abs(dot(normalize(vNormal),gaze)),2.4);
   float shard=smoothstep(.056,.58,diffuseColor.r);
   float light=clamp(edge+.36*seam+shard*.68,.0,1.);
   vec3 violet=mix(vec3(.044,.018,.104),vec3(.43,.189,.79),light);
   diffuseColor.rgb=violet;
   diffuseColor.a*=.429+.536*light;
   `,`
   totalEmissiveRadiance+=violet*.56+vec3(.31,.134,.276)*light;
   `);
}
function foxRig(index,ghost=false){
 const q=foxPapers[index],sheet=new Sheet(false),bones=[],inverse=[],ids=[];
 const bone=(parent,x=0,y=0,z=0,cut=null,inv=new THREE.Matrix4())=>{
    const joint=new THREE.Bone(),id=bones.length;
    joint.position.set(x,y,z);bones.push(joint);inverse.push(inv);
    if(parent)parent.add(joint);
    if(cut){
       cut(sheet.at(0,0,0));
       while(ids.length<sheet.p.length/3)ids.push(id);
    }
    return joint;
 };
 const root=bone(null),body=bone(root,0,0,0,s=>foxCoat(s,q));
 const head=bone(root,0,0,0,s=>foxMask(s,q));
 const ears=[-1,1].map(sign=>bone(head,.342*sign,.326,-.097,s=>foxEar(s,q,sign)));
 let wings=null;
 if(index===3){
    bone(body,0,0,0,kitPin);
    wings=[-1,1].map(d=>bone(body,d*.466,.416,.214,s=>kitFan(s,d)));
    head.scale.setScalar(1.23);
 }
 const legs=Array.from({length:4},(_,i)=>[
    ...[0,1,2].map(j=>bone(root,0,0,0,s=>foxShank(s,q,i<2,j))),
    bone(root,0,0,0,s=>foxMitten(s,q))
 ]);
 const cords=ghost?[]:[0,1,2,3].map(n=>bone(body,0,0,0,s=>foxCord(s,q,n)));
 const brushes=[0,...(index===2?[-1,1]:index===1?[1]:[])].map(strand=>{
    const first=bones.length;
    const rings=brushBands.map(h=>bone(root,0,0,0,null,new THREE.Matrix4().makeTranslation(0,0,h)));
    foxBrush(sheet.at(0,0,0),q,index);
    while(ids.length<sheet.p.length/3){
       const range=-sheet.p[ids.length*3+2];
       ids.push(first+brushBands.findIndex(d=>Math.abs(d-range)<1e-5));
    }
    return {rings,strand};
 });
 const geo=sheetGeo(sheet),n=ids.length,indices=new Uint16Array(4*n),weights=new Uint8Array(4*n);
 for(let i=0;i<n;i++){indices[i*4]=ids[i];weights[i*4]=255;}
 geo.setAttribute('skinIndex',new THREE.BufferAttribute(indices,4));
 geo.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4,true));
 const material=ghost?moonFoxPaper():
   paper({crease:.197,extra:`glow+=c*(.09+.28*uDusk);`});
 const mesh=new THREE.SkinnedMesh(geo,material);
 mesh.add(root);mesh.bind(new THREE.Skeleton(bones,inverse),new THREE.Matrix4());
 mesh.frustumCulled=false;mesh.visible=false;mesh.castShadow=mesh.receiveShadow=!ghost;
 scene.add(mesh);
 return {mesh,body,root,head,ears,legs,cords,brushes,wings};
}
const foxLink=new THREE.Vector3(),foxDown=new THREE.Vector3(0,-1,0);
function foxLocal(w,p,v){
 const r=1/w.den.size,x=(p.x-w.x)*r,z=(p.z-w.z)*r;
 v.set(w.c*x-w.s*z,(p.y-w.y)*r,w.s*x+w.c*z);
 return v;
}
function stretchFoxLeg(w,joint,a,b){
 foxLocal(w,a,joint.position);
 foxLocal(w,b,foxLink).sub(joint.position);
 joint.scale.y=foxLink.length();
 joint.quaternion.setFromUnitVectors(foxDown,foxLink.normalize());
}
// Curl from the root up, then lag each successively lighter fold. The
// transported rings maintain their spacing even in a tight turn.
function raiseBrush(w,brush,clockwise=0){
 const {strand,rings}=brush,t=w.t,fan=w.den.index;
 const lift=ss(0,9,w.pace),roll=w.ears;
 const surprise=w.phase==='split'?Math.sin(Math.PI*sat(w.age/w.span)):0;
 let x=0,y=1.921+w.rise-w.crouch*.42-w.grade,z=-1.391;
 const wag=fan===2?.283:.516;
 for(let j=0;j<rings.length;j++){
    const joint=rings[j],u=j/(rings.length-1);
    const swing=t*2.21-2.27*u+strand*.44;
    const curve=(fan===1?strand*2-1:strand);
    const yaw=.25*w.lean+curve*(fan===1?.62:.94)*ss(-.71,.62,u)+Math.sin(swing)*wag*(.25+u*.83)+
       clamp(-w.turn*.137,-.571,.571)*u+clockwise*u;
    const pitch=-.181+.987*ss(.013,.71,u)+.21*Math.sin(3.69*u-2.77*t+1)+
       (fan===2&&!strand?.467:.065)-.46*lift+.32*roll+surprise*.72-w.grade*.6;
    joint.position.set(x,y,z);joint.rotation.set(pitch,yaw,.174*Math.sin(swing),'YXZ');
    if(j===rings.length-1)break;
    const d=brushBands[j+1]-brushBands[j];
    x-=Math.sin(yaw)*Math.cos(pitch)*d;z-=Math.cos(yaw)*Math.cos(pitch)*d;
    y+=Math.sin(pitch)*d;
    const r=w.den.size;
    const floor=(groundAt(w.x+r*(x*w.c+z*w.s),w.z+r*(-x*w.s+z*w.c))-w.y)/r;
    y=Math.max(y,floor+.685);
 }
}
function foldFox(w,rig,ghost=null){
 const {mesh,body,root,head,ears,legs,cords,brushes}=rig;
 mesh.visible=true;
 const r=w.den.size*(ghost?.857:1),t=w.t;
 root.position.set(ghost?.x??w.x,ghost?.y??w.y,ghost?.z??w.z);
 root.scale.setScalar(r);root.rotation.y=ghost?.heading??w.yaw;
 const pace=ss(1,9,w.pace),breathe=.029*Math.sin(3.12*t),nose=clamp(angDiff(wildAim(w),w.yaw),-.554,.554);
 const shot=w.phase==='meet'?Math.sin(Math.PI*ss(.15,1.94,w.age)):0;
 const surprise=w.phase==='split'?Math.sin(Math.PI*sat(w.age/w.span)):0;
 if(ghost)mesh.material.opacity=ghost.alpha*.633;
 else mesh.material.userData.u.uFx.value.z=.018+.34*sat(w.flinch/.41)+.22*surprise;
 body.position.y=1.683+w.rise-.414*w.crouch;
 body.rotation.set(-w.grade*.872+.127*w.crouch,0,w.lean*.78,'YXZ');
 const give=w.phase==='free'?w.crouch:0;
 head.position.set(w.lean*.23,2.524+w.rise-.643*w.crouch+w.grade*1.17+breathe,1.376+.134*w.crouch);
 head.rotation.set(.028+.083*pace-.193*w.grade+.23*give-.213*shot-.45*surprise-.138*w.flinch,
   nose*(1-pace*.92),.165*shot-w.lean*.72+.064*Math.sin(t*1.31)*(1-pace),'YXZ');
 for(let j=0;j<2;j++){
    const sign=j?1:-1;
    const twitch=Math.pow(.5+.5*Math.sin(2.87*t+sign*.24),15);
    ears[j].rotation.set(-w.ears*.925+.087+breathe-.191*twitch,-.349*sign,-sign*(.069+.162*w.ears+.177*twitch),'YXZ');
 }
 for(let j=0;j<4;j++){
    const p=w.paw[j],leg=legs[j];
    stretchFoxLeg(w,leg[0],p.root,p.knee);stretchFoxLeg(w,leg[1],p.knee,p.ankle);
    stretchFoxLeg(w,leg[2],p.ankle,p);foxLocal(w,p,leg[3].position);
    leg[3].rotation.set(p.swing?.327:0,-p.side*.111,0);
 }
 for(let j=0;j<cords.length;j++)cords[j].scale.setScalar(j<Math.ceil(4*w.left/w.den.seals)?1:0);
 for(const brush of brushes)raiseBrush(w,brush);
 if(rig.wings){
    const fly=w.wings,shimmer=ss(0,.416,w.t)*w.opacity;
    root.scale.setScalar(r*shimmer);
    head.rotation.z+=.217*ss(1.78,2.49,w.pause);
    head.rotation.x-=.297*ss(.71,1.86,w.pause);
    for(let j=0;j<2;j++){
       const wing=rig.wings[j];
       wing.scale.setScalar(Math.max(.0001,fly));
       wing.rotation.z=(j?1:-1)*(.13+Math.sin(w.flap)*.594);
    }
    mesh.material.userData.u.uFx.value.z=.18+.26*U.uDusk.value+1.3*ss(0,2.27,trip.kitLight)+.86*(1-shimmer);
 }
}

const denSkins=[],foxGhosts=[];
let kitSkin=null,kitShade=null;
let denShade=null;
function drawWild(){
 const w=trip.wild,active=mode==='play'||mode==='photo'||mode==='pause';
 for(const rig of denSkins)if(rig)rig.mesh.visible=false;
 for(const rig of foxGhosts)rig.mesh.visible=false;
 if(denShade)denShade.visible=false;
 const kit=active&&trip.kit;
 if(kit){
    kitSkin??=foxRig(3);kitShade??=contact(scene,1.28,1.87);
    foldFox(kit,kitSkin);
    kitShade.visible=kit.wings<.64;
    kitShade.position.set(kit.x,groundAt(kit.x,kit.z)+.037,kit.z);
    kitShade.rotation.set(-Math.PI*.5-kit.grade,kit.yaw,0,'YXZ');
    kitShade.material.opacity=.61*kit.opacity*(1-kit.wings);
 }else if(kitSkin)kitSkin.mesh.visible=kitShade.visible=false;
 wildPieces(w,active);
 if(!active||!w)return;
 const id=w.den.index,rig=denSkins[id]??=foxRig(id);
 foldFox(w,rig);
 for(let i=0;i<w.clones.length;i++)foldFox(w,foxGhosts[i]??=foxRig(id,true),w.clones[i]);
 denShade??=contact(scene,3.49,6.41);
 denShade.visible=true;denShade.material.opacity=.72-.47*ss(.2,4,w.lift);
 denShade.position.set(w.x,groundAt(w.x,w.z)+.07,w.z);
 denShade.rotation.set(-Math.PI*.5-w.grade,w.yaw,0,'YXZ');
}
