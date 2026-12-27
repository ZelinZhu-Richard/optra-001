/* Fit the real folded machine in the gap between the menu and the
   edge of the paper. Bound each joint's contribution separately.
   The blend stays within the hull of the projected boxes. */
const crewFittingRoom=new WeakMap();
function crewLarkBoxes(r){
 const mesh=r.mesh,g=mesh.geometry;
 if(crewFittingRoom.has(g))return crewFittingRoom.get(g);
 const boxes=r.spec.map(()=>new THREE.Box3());
 const {position:p,skinIndex:joint,skinWeight:weight}=g.attributes;
 const v=crewV();
 for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    boxes[joint.getX(i)].expandByPoint(v);
    if(weight.getY(i))boxes[joint.getY(i)].expandByPoint(v);
 }
 const corners=[];
 for(const [id,box] of boxes.entries())if(!box.isEmpty()){
    const lo=box.min,hi=box.max;
    for(const x of [lo.x,hi.x])for(const y of [lo.y,hi.y])for(const z of [lo.z,hi.z])corners.push({id,p:crewV(x,y,z)});
 }
 // Tallest cap above the stick.
 for(const x of [-.477,.477])for(const z of [-.417,.737])corners.push({id:0,p:crewV(x,1.944,z)});
 crewFittingRoom.set(g,corners);
 return corners;
}
function crewLarkWindow(r,aim,offset,aspect,fov,small,edge){
 const left=small?.043:clamp(edge+.023,.321,.604),right=small?.957:.976;
 const top=small?.091:.142,bottom=small?.354:.939;
 const center=(left+right)/2,height=(top+bottom)/2;
 const reach=Math.tan(fov*Math.PI/360);
 const sx=1/((right-left)*reach*aspect),sy=1/((bottom-top)*reach);
 const dir=offset.clone().normalize(),side=crewV().crossVectors(crewUp,dir).normalize();
 const vertical=crewV().crossVectors(dir,side),hit=crewV();
 let distance=6.733;
 r.mesh.updateMatrixWorld();
 const bones=r.mesh.skeleton.bones;
 for(const {p,id} of crewLarkBoxes(r)){
    hit.copy(p).applyMatrix4(bones[id].matrixWorld).sub(aim);
    const sideLimit=Math.abs(hit.dot(side))*sx;
    const heightLimit=Math.abs(hit.dot(vertical))*sy;
    distance=Math.max(distance,Math.max(sideLimit,heightLimit)+hit.dot(dir));
 }
 return {dir,distance,dx:center-.5,dy:height-.5};
}
