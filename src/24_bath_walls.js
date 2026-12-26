/* Sphere contacts for the bathysphere, the suspended bell, the rope and
   the chase camera. Work in the frame of each beam or terrain triangle.
   'out' is the closest surface, expressed as distance and outward normal. */
const BELL_RADIUS=1.64;
function stoneFace(p,b,out){
 const dy=p.y-b.y;
 if(Math.abs(dy)-b.v>=out.d)return;
 const dx=p.x-b.x,dz=p.z-b.z;
 const x=dx*b.c-dz*b.s,z=dz*b.c+dx*b.s;
 const ax=b.round?Math.hypot(x,z):Math.abs(x);
 const rx=ax-b.u,ry=Math.abs(dy)-b.v,rz=b.round?-Infinity:Math.abs(z)-b.w;
 if(rx>=out.d||rz>=out.d)return;
 const nx=b.round?(ax>1e-9?x/ax:1):x<0?-1:1;
 const nz=b.round?(ax>1e-9?z/ax:0):z<0?-1:1,ny=dy<0?-1:1;
 const X=Math.max(0,rx),Y=Math.max(0,ry),Z=Math.max(0,rz);
 const sq=X*X+Y*Y+Z*Z;
 let d,a,c,k;
 if(sq>1e-15){
    if(out.d<=0||sq>=out.d*out.d)return;
    d=Math.sqrt(sq);a=nx*X/d;c=ny*Y/d;k=nz*(b.round?X:Z)/d;
 }else{
    d=Math.max(rx,ry,rz);
    if(d>=out.d)return;
    // A load or an extremely tight turn can leave a centre inside a wall.
    a=c=k=0;
    if(d===ry)c=ny;
    else if(d===rx){a=nx;if(b.round)k=nz;}
    else k=nz;
 }
 out.d=d;out.x=a*b.c+k*b.s;out.y=c;out.z=k*b.c-a*b.s;out.wall=b;
}
function bathEdge(out,x,y,z,dx,dy,dz){
 const t=sat((x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz));
 const a=x-dx*t,b=y-dy*t,c=z-dz*t;
 const sq=a*a+b*b+c*c;
 if(sq>=out.d*out.d||sq<1e-16)return;
 const d=Math.sqrt(sq);
 out.d=d;out.x=a/d;out.y=b/d;out.z=c/d;out.wall=null;
}
function bathPatch(out,x,y,z,s,h1,h2){
 if(y-Math.max(0,h1,h2)>out.d||out.d<=0)return;
 const nx=-h1/s,nz=-h2/s;
 const h=x*nx+y+z*nz;
 const size=1+nx*nx+nz*nz;
 const t=h/size,a=(x-t*nx)/s,b=(z-t*nz)/s;
 if(a>=0&&b>=0&&a+b<=1){
    if(h>=0&&h*h<out.d*out.d*size){
       const inv=1/Math.sqrt(size);
       out.d=h*inv;out.x=nx*inv;out.y=inv;out.z=nz*inv;out.wall=null;
    }
    return;
 }
 if(b<=0)bathEdge(out,x,y,z,s,h1,0);
 if(a<=0)bathEdge(out,x,y,z,0,h2,s);
 if(a+b>=1)bathEdge(out,x-s,y-h1,z,-s,h2-h1,s);
}
function nearestStone(map,p,r,out={}){
 out.d=r;out.x=out.y=out.z=0;out.wall=null;
 // The surface is a pressure boundary and the map curls up at the edge.
 const top=-p.y-.46;
 if(top<out.d){out.d=top;out.y=-1;}
 const q=p.x*p.x+p.z*p.z;
 if(q>(DIVE_EDGE-r)**2){
    const l=Math.sqrt(q);
    if(DIVE_EDGE-l<out.d){out.d=DIVE_EDGE-l;out.x=-p.x/l;out.z=-p.z/l;out.y=0;}
 }
 const near=bathWalls(map,p.x,p.z);
 if(near)for(const b of near)stoneFace(p,b,out);
 if(out.d<=0)return out;
 const h=map.bottom,n=PRESS_SIDE;
 const u=pressCell(p.x+r),v=pressCell(p.z+r),i0=pressCell(p.x-r);
 for(let j=pressCell(p.z-r);j<=v;j++)for(let i=i0;i<=u;i++){
    const k=cellarIndex(i,j);
    const a=h[k],b=h[k+1],c=h[k+n],d=h[k+1+n];
    if(p.y-out.d>Math.max(a,b,c,d))continue;
    const x=p.x-pressCoord(i),z=p.z-pressCoord(j);
    bathPatch(out,x,p.y-a,z,PRESS_STEP,b-a,c-a);
    bathPatch(out,x-PRESS_STEP,p.y-d,z-PRESS_STEP,-PRESS_STEP,c-d,b-d);
 }
 return out;
}
function bumpStone(map,p,r=BELL_RADIUS,rebound=.02,hit={}){
 let energy=0;
 for(let j=0;j<7;j++){
    // The rim never closes over a vehicle. Keep the last part of a
    // surfacing caller within the band of navigable water.
    const high=basinFloor(map,p.x,p.z);
    if(high>=p.y)p.y=high+.001;
    nearestStone(map,p,r,hit);
    const d=r-hit.d;
    if(d<.00001)break;
    const shift=d+.00032;
    p.x+=hit.x*shift;p.y+=hit.y*shift;p.z+=hit.z*shift;
    if(p.vx===undefined)continue;
    const speed=p.vx*hit.x+p.vy*hit.y+p.vz*hit.z;
    if(speed<0){
       energy=Math.max(energy,-speed);
       const k=-speed*(1+rebound);
       p.vx+=hit.x*k;p.vy+=hit.y*k;p.vz+=hit.z*k;
    }
 }
 return energy;
}
// March a short, padded segment, then resolve the last fraction. A
// compact test prevents the camera from getting stuck on roof edges.
function clearWater(map,a,b,r=.48){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/Math.max(.58,r*1.18)));
 const p={},hit={};
 const safe=t=>{
    p.x=a.x+dx*t;p.y=a.y+dy*t;p.z=a.z+dz*t;
    return p.y>basinFloor(map,p.x,p.z)&&nearestStone(map,p,r,hit).d>=r;
 };
 for(let i=1;i<=n;i++){
    const t=i/n;
    if(safe(t))continue;
    let lo=(i-1)/n,hi=t;
    for(let j=0;j<6;j++){
       const mid=(lo+hi)*.5;
       if(safe(mid))lo=mid;else hi=mid;
    }
    return lo;
 }
 return 1;
}
