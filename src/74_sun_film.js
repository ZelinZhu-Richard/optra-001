/* Keep every cut tied to the real courier, including the skippable
   arrivals. The optional shoulder shot never supplies aiming input. */
function cutSunCamera(d){
 BITS.length=smokes.length=0;
 fallLeaves.clear();closeFolds();
 const q=dawnTree();
 const yaw=d.shot===4?q.yaw:d.hand[2]||P.yaw;
 Object.assign(CAM,{bearing:null,idle:1.2,postShot:null,orchard:0,tower:0,
    yaw,pitch:d.shot===4?.122:d.hand[3],tx:P.x,ty:P.y+1.4,tz:P.z,
    dist:6.6,want:6.6,fov:58});
 handCamera.released=-10;
 letter.open=+(P.state==='glide');
}
function directSunFilm(d,dt){
 const k=d.shot,v=clamp((d.frame-d.cut.at)/d.cut.frames,0,1),p=CALM?.5:v;
 const tall=ss(1.31,.527,camera.aspect);
 if(k===1||k===2){
    CAM.yaw=d.hand[2];CAM.pitch=d.hand[3];
 }
 moveCamera(d.dirty?.23:dt);
 const aim=(eye,q,fov)=>{
    camera.position.set(...eye);camera.lookAt(...q);
    camera.fov=fov;camera.updateProjectionMatrix();
 };
 const from=(a,out,rise,side)=>[P.x+Math.sin(a)*out+Math.cos(a)*side,
    P.y+rise,P.z+Math.cos(a)*out-Math.sin(a)*side];
 if(k===0){
    const a=P.yaw,r=-.383+.784*p;
    aim(from(a,r,1.448-.519*p,-3.817+.925*p-tall*1.13),from(a,-.176,1.379,.29),35+14*tall);
 }else if(k===3){
    const m=highCounterCat(),a=highHouses[0][0].yaw,s=Math.sin(a),c=Math.cos(a);
    const dist=3.993-1.243*p+1.3*tall,side=-1.3+1.33*p;
    aim([m.x+s*dist+side*c,m.y+.916,m.z+c*dist-side*s],
       [m.x+.186*c,m.y+.676,m.z-.186*s],41+9*tall);
 }else if(k===4){
    const a=dawnTree();
    aim(from(a.yaw,3.75+1.1*tall,2.158+1.46*p,2.646-2.935*p),
       [a.x,a.y-.315,a.z],46+23*tall);
 }else if(k===11&&nightFlying()&&!CALM){
    const a=P.yaw;
    const pull=ss(0,1,p);
    const side=-1.05+7.46*pull;
    aim(from(a,-7.61-15.358*pull,3.04+5.417*pull,side),
       from(a,-.52+1.43*pull,.472-1.6*pull,0),46+15*tall);
 }else if(k===9&&trip.high?.game?.state==='open'&&!CALM){
    const g=trip.high.game,m=moraCore(g);
    const a=Math.atan2(P.x-m.x,P.z-m.z),wide=ss(0,36,g.age);
    const eye=from(a,4.72,2.91,-4.959+1.34*v);
    const back=camera.position,at=camera.getWorldDirection(crewV()).multiplyScalar(9).add(back);
    const blend=(a,b)=>lerp(a,b,wide);
    aim([blend(back.x,eye[0]),blend(back.y,eye[1]),blend(back.z,eye[2])],
       [blend(at.x,(m.x+P.x)/2),blend(at.y,(m.y+P.y)/2+1.56),blend(at.z,(m.z+P.z)/2)],
       blend(camera.fov,55+18*tall));
 }
}
