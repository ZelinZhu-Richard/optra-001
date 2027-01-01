/* The sea moves under the courier. Everything here belongs to the drawn
   pose or the current exposure, never the physical crossing or its tape. */
const swimSwell={},seaPalm=new THREE.Vector3();
function floatCoat(p,body,calm){
 if(!saltWater(p.x,p.z))return;
 const h=seaLevel(p.x,p.z,swimSwell);
 const reach=ss(.28,1.93,p.speed),wet=ss(-.07,-.71,p.y);
 // Keep the face out of the water as the stroke extends along a slope.
 body.position.y+=wet*(h-.126*reach);
 if(!calm){
    const slope=-Math.sin(p.yaw)*swimSwell.dx-Math.cos(p.yaw)*swimSwell.dz;
    body.rotation.x+=wet*reach*Math.atan(slope);
 }
}
function seaStroke(p,u,coat,rig,leaf,calm){
 const pulse=u.uWakePulse.value,points=u.uOars.value;
 pulse.x=0;
 const swim=p.state==='swim';
 if(!coat.root.visible||(!swim&&(p.state!=='glide'||p.y>4||leaf.open<=.45)))return;
 if(!saltWater(p.x,p.z))return;
 const lift=p.y-seaLevel(p.x,p.z);
 const speed=swim?ss(.19,4.64,p.speed):ss(3,14,p.speed);
 const strength=swim?ss(-.19,-.76,p.y):-ss(3.32,.26,lift)*speed*ss(.45,.97,leaf.open);
 if(Math.abs(strength)<.001)return;
 const forward=u.uWakeLine.value;
 forward.set(p.x,p.z,-Math.sin(p.yaw),-Math.cos(p.yaw));
 pulse.set(strength*(calm?.57:1),speed,0,0);
 for(let i=0;i<2;i++){
    const a=seaPalm;
    let force;
    if(swim){
       if(rig?.worn)rig.j[i?'hand1':'hand-1'].getWorldPosition(a);
       else (i?coat.j.eR:coat.j.eL).localToWorld(a.set(0,-.255,0));
       force=ss(.312,.018,Math.abs(a.y-seaLevel(a.x,a.z)));
    }else{
       // Same moving edges as the pinions. A bank trails the lower wing
       // more strongly, and a downstroke briefly deepens both lines.
       const j=emberMargins.row[i][4];
       leaf.mesh.localToWorld(a.fromArray(leaf.mesh.geometry.attributes.position.array,j));
       const beat=calm?0:ss(.03,.762,-(leaf.foldWing||0));
       force=ss(5.72,1.01,a.y-seaLevel(a.x,a.z))*(.66+.34*beat);
    }
    if(i){points.z=a.x;points.w=a.z;pulse.w=force;}
    else{points.x=a.x;points.y=a.z;pulse.z=force;}
 }
}
