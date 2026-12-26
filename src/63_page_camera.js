/* Perspective through the facing page. The viewer, the window surface
   and the world on the other side share one exact screen ray. */
function pageCutout(air=false){
 const w=facingHalf,t=facingTop,d=facingBevel,h=air?0:-.91;
 return [[-w,h],[w,h],[w,t-d],[w-d,t],[-w+d,t],[-w,t-d]];
}
function pageMatrix(from,to,out=new THREE.Matrix4()){
 const y=facingTurn(from,to),c=Math.cos(y),s=Math.sin(y);
 return out.set(c,0,s,to.x-c*from.x-s*from.z,0,1,0,to.y-from.y,
    -s,0,c,to.z+s*from.x-c*from.z,0,0,0,1);
}
function facingLens(from,to,origin,eye){
 eye.copy(origin,false);
 eye.matrixAutoUpdate=true;
 const m=pageMatrix(from,to);
 eye.position.copy(origin.position).applyMatrix4(m);
 eye.quaternion.premultiply(new THREE.Quaternion().setFromRotationMatrix(m));
 eye.updateMatrixWorld(true);
 return eye;
}
// Clip the six corners in homogeneous coordinates. A crossing can put
// the eye inside the aperture, with some corners behind the near plane.
function pageBounds(p,lens){
 const view=new THREE.Matrix4().multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse);
 let points=pageCutout(p.sky).map(([u,h])=>{
    const v=facingWorld(p,u,h,0);
    return new THREE.Vector4(v.x,v.y,v.z,1).applyMatrix4(view);
 });
 for(const [axis,d] of [['z',1],['x',1],['x',-1],['y',1],['y',-1],['z',-1]]){
    let b=points.at(-1),db=b.w+d*b[axis];
    const polygon=[];
    for(const a of points){
       const da=a.w+d*a[axis];
       if((da<0)!==(db<0))polygon.push(b.clone().lerp(a,db/(db-da)));
       if(da>=0)polygon.push(a);
       b=a;db=da;
    }
    if(polygon.length<3)return null;
    points=polygon;
 }
 let x=1,y=1,r=-1,t=-1;
 for(const a of points){
    const u=a.x/a.w,v=a.y/a.w;
    x=Math.min(x,u);r=Math.max(r,u);y=Math.min(y,v);t=Math.max(t,v);
 }
 const w=r-x,h=t-y;
 return w>.00001&&h>.00001?{x,y,w,h}:null;
}
function facingFrustum(from,to,origin,eye,rect){
 facingLens(from,to,origin,eye);
 const {x,y,w,h}=rect;
 const crop=new THREE.Matrix4().set(2/w,0,0,-1-2*x/w,0,2/h,0,-1-2*y/h,0,0,1,0,0,0,0,1);
 const projection=eye.projectionMatrix;
 projection.premultiply(crop);
 // A view inside a view keeps the previous crop but gets a fresh
 // clipping plane. Reset only the depth row before applying the tilt.
 const e=projection.elements,near=eye.near,far=eye.far;
 e[2]=e[6]=0;e[10]=-(far+near)/(far-near);e[14]=-2*far*near/(far-near);
 // Make the receiving sheet the near plane, so the patch of land between
 // the transformed eye and the exit cannot appear inside the window.
 const side=facingDepth(from,origin.position.x,origin.position.z)>=0?1:-1;
 const normal=new THREE.Vector3(to.s*side,0,to.c*side);
 const plane=new THREE.Plane(normal,-(normal.x*to.x+normal.z*to.z)-.004);
 plane.applyMatrix4(eye.matrixWorldInverse);
 const n=plane.normal,v=new THREE.Vector4(n.x,n.y,n.z,plane.constant);
 const q=new THREE.Vector4(Math.sign(v.x)||1,Math.sign(v.y)||1,1,1)
   .applyMatrix4(eye.projectionMatrixInverse.copy(projection).invert());
 const distance=v.dot(q);
 if(distance<1e-7)return false;
 v.multiplyScalar(2/distance);
 e[2]=v.x-e[3];e[6]=v.y-e[7];e[10]=v.z-e[11];e[14]=v.w-e[15];
 eye.projectionMatrixInverse.copy(projection).invert();
 return true;
}
// The courier crosses before a following camera does. While the boom
// straddles the opening the eye still belongs to the previous hillside.
function facingBoom(f,p,c){
 const d=facingDepth(f,p.x,p.z),e=facingDepth(f,c.x,c.z);
 if(d*e>=0)return false;
 const t=d/(d-e),h=lerp(p.y+1.22,c.y,t)-f.y;
 if(h<(f.sky?0:-.91)||h>facingTop)return false;
 const x=lerp(p.x,c.x,t)-f.x,z=lerp(p.z,c.z,t)-f.z;
 return Math.abs(x*f.c-z*f.s)<facingWidth(h);
}
