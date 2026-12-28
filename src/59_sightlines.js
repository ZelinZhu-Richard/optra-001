/* Two views of the same paper. Keep triangle order, UVs, folds and
   normals untouched. The position of a mountain fold still comes from
   the very same vertices as the collision solver. A run ends whenever
   it would stretch into the next neighbourhood. */
const sightSheets=[];
function sightRuns(position,span=28){
 const vertices=position.length/3;
 const Indices=vertices<=65535?Uint16Array:Uint32Array;
 const ids=new Indices(vertices);
 const runs=[];
 let loX,loY,loZ,hiX,hiY,hiZ,start=0;
 const reset=()=>{loX=loY=loZ=Infinity;hiX=hiY=hiZ=-Infinity;};
 function finish(end){
    if(end===start)return;
    const box=new THREE.Box3(new THREE.Vector3(loX,loY,loZ),new THREE.Vector3(hiX,hiY,hiZ));
    // Cover single precision projection at the edges of both views.
    box.expandByScalar(.063);
    runs.push({box,ids:ids.subarray(start,end),last:0});
    start=end;reset();
 }
 reset();
 for(let i=0;i<vertices;i+=3){
    const p=i*3;
    const x0=Math.min(position[p],position[p+3],position[p+6]),x1=Math.max(position[p],position[p+3],position[p+6]);
    const y0=Math.min(position[p+1],position[p+4],position[p+7]),y1=Math.max(position[p+1],position[p+4],position[p+7]);
    const z0=Math.min(position[p+2],position[p+5],position[p+8]),z1=Math.max(position[p+2],position[p+5],position[p+8]);
    if(i>start&&(Math.max(hiX,x1)-Math.min(loX,x0)>span||
                  Math.max(hiY,y1)-Math.min(loY,y0)>span||
                  Math.max(hiZ,z1)-Math.min(loZ,z0)>span))finish(i);
    loX=Math.min(loX,x0);hiX=Math.max(hiX,x1);
    loY=Math.min(loY,y0);hiY=Math.max(hiY,y1);
    loZ=Math.min(loZ,z0);hiZ=Math.max(hiZ,z1);
    ids[i]=i;ids[i+1]=i+1;ids[i+2]=i+2;
 }
 finish(vertices);
 return {runs,ids};
}
function sightSheet(mesh,span){
 const g=mesh.geometry;
 const {runs,ids}=sightRuns(g.attributes.position.array,span);
 const capacity=ids.length;
 // One index buffer, with the camera and the sun each owning a half.
 // Both ranges remain valid through the terrain's depth prepass.
 const index=new THREE.BufferAttribute(new ids.constructor(capacity*2),1).setUsage(THREE.DynamicDrawUsage);
 index.array.set(ids);index.array.set(ids,capacity);
 g.setIndex(index);g.setDrawRange(0,capacity);
 let reach=1;
 for(const {box:{min,max}} of runs)reach=Math.max(reach,-min.x,-min.y,-min.z,max.x,max.y,max.z);
 const band=()=>({reach,near:[],base:new THREE.Frustum(),ready:false});
 const s={g,index,runs,capacity,eye:capacity,sun:capacity,viewer:band(),sunlight:band()};
 mesh.onBeforeShadow=()=>{g.setDrawRange(capacity,s.sun);};
 mesh.onAfterShadow=()=>{g.setDrawRange(0,s.eye);};
 sightSheets.push(s);
 return s;
}
// The largest change in any plane distance within [-reach,reach]^3
// is bounded by the weighted sum below. If this stays below 2 metres,
// only runs within 2 metres of a plane can enter or leave the view.
function sightStable(band,frustum){
 if(!band.ready)return false;
 for(let i=0;i<6;i++){
    const a=band.base.planes[i],b=frustum.planes[i],v=a.normal,w=b.normal;
    const move=Math.abs(a.constant-b.constant)+band.reach*(Math.abs(v.x-w.x)+Math.abs(v.y-w.y)+Math.abs(v.z-w.z));
    if(!(move<1.99))return false;
 }
 return true;
}
function sightFlags(s,band,frustum,bit){
 const real=frustum instanceof THREE.Frustum;
 const rebuild=real&&!sightStable(band,frustum);
 const runs=real&&!rebuild?band.near:s.runs;
 if(rebuild){band.near.length=0;band.base.copy(frustum);}
 band.ready=real;
 let changed=0;
 for(let i=0;i<runs.length;i++){
    const r=runs[i];
    let visible;
    if(rebuild){
       // Match Frustum.intersectsBox, retaining the signed margin
       // to the limiting plane as well as the result.
       const {min,max}=r.box;
       let distance=Infinity;
       for(let j=0;j<6;j++){
          const p=frustum.planes[j],n=p.normal;
          const d=n.x*(n.x>0?max.x:min.x)+n.y*(n.y>0?max.y:min.y)+n.z*(n.z>0?max.z:min.z)+p.constant;
          if(d<distance)distance=d;
          if(d< -2)break;
       }
       visible=distance>=0;
       if(Math.abs(distance)<=2)band.near.push(r);
    }else visible=frustum.intersectsBox(r.box);
    const flag=visible?bit:0;
    changed|=(flag^r.last)&bit;
    r.last=(r.last&~bit)|flag;
 }
 return changed;
}
function sightSelect(s,eye,sun){
 let change=sightFlags(s,s.viewer,eye,1)|sightFlags(s,s.sunlight,sun,2);
 if(!change&&s.ready)return false;
 // A completely empty first view is a valid selection.
 if(!s.ready){change=3;s.ready=true;}
 const attr=s.index;
 for(let bit=1;bit<=2;bit*=2){
    if(!(change&bit))continue;
    const start=bit===1?0:s.capacity;
    let end=start;
    for(let j=0;j<s.runs.length;j++){
       const r=s.runs[j];
       if(!(r.last&bit))continue;
       attr.array.set(r.ids,end);end+=r.ids.length;
    }
    const length=end-start;
    if(bit===1){s.eye=length;s.g.setDrawRange(0,length);}
    else s.sun=length;
    if(!length)continue;
    // A fully culled mesh may miss several uploads. Coalesce pending
    // ranges until Three sends the new indices to the graphics driver.
    const prev=attr.updateRanges.find(range=>range.start===start);
    if(prev)prev.count=Math.max(prev.count,length);
    else attr.addUpdateRange(start,length);
    attr.needsUpdate=true;
 }
 return true;
}
function sightSun(light){
 light.updateMatrixWorld();light.target.updateMatrixWorld();
 if(!light.shadow.map)light.shadow.camera.updateProjectionMatrix();
 light.shadow.updateMatrices(light);
 return light.shadow.getFrustum();
}
function sightSphere(frustum,t){
 for(let i=0;i<6;i++)if(frustum.planes[i].distanceToPoint(t)<-t.r)return false;
 return true;
}
function sightCasters(trees,count){
 const m=new THREE.InstancedMesh(trees.geometry,trees.material,count);
 m.name='Grove shadows';m.castShadow=true;m.frustumCulled=false;
 m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 m.shown=m.count=0;
 m.onBeforeShadow=()=>{m.count=m.shown;};
 m.onAfterShadow=()=>{m.count=0;};
 return m;
}
