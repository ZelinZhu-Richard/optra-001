/* A wingtip can rise by more than an entire stair in a single step.
   Intersect the WHOLE step. A hinge H, span U and chord V interpolate
   linearly between poses. If the foot R is on the moving plane,
       (R-H) · (V × U) = 0.
   This is a cubic in time. Test its monotone intervals from first to
   last, including pairs of crossings with no overall sign change.
   For a lens or a bolt the two frames can coincide, leaving a line. */
function crewAlbaCrossings(f0,f1,f2,f3,last,above,accept){
 const e=1e-10;
 if(Math.abs(f3)+Math.abs(f2)<1e-12){
    if(Math.abs(f1)<e||above&&f1>0)return false;
    const t=-f0/f1;
    return t>=-e&&t<=last+e&&accept(clamp(t,0,last));
 }
 let t1=last,t2=last;
 if(Math.abs(f3)>1e-14){
    const disc=f2*f2-3*f3*f1;
    if(disc>0){
       // Choose the root with like signs, recover the other by product.
       const q=-f2-(f2<0?-1:1)*Math.sqrt(disc);
       const a=q/(3*f3),b=f1/q;
       t1=clamp(Math.min(a,b),0,last);t2=clamp(Math.max(a,b),0,last);
    }
 }else if(f2)t1=clamp(-f1/(2*f2),0,last);
 let lo=0,y=f0;
 for(let i=0;i<3;i++){
    let hi=i===0?t1:i===1?t2:last;
    if(hi<=lo)continue;
    const z=((f3*hi+f2)*hi+f1)*hi+f0;
    const down=y>=-e&&z<=e&&y-z>e;
    const up=!above&&y<=e&&z>=-e&&z-y>e;
    if(down||up){
       let a=lo,b=hi;
       if(Math.abs(y)<=e)b=a;
       else if(Math.abs(z)<=e)a=b;
       else for(let k=0;k<37;k++){
          const m=(a+b)*.5,v=((f3*m+f2)*m+f1)*m+f0;
          if((v>0)===down)a=m;else b=m;
       }
       if(accept((a+b)*.5))return true;
    }
    lo=hi;y=z;
 }
 return false;
}
function crewAlbaSweep(prev,pose,a,b,r=0,above=true,last=1,hit={}){
 const x0=Math.min(a.x,b.x)-r,x1=Math.max(a.x,b.x)+r;
 const y0=Math.min(a.y,b.y)-r,y1=Math.max(a.y,b.y)+r;
 const z0=Math.min(a.z,b.z)-r,z1=Math.max(a.z,b.z)+r;
 if(y1<Math.min(prev.min,pose.min)-1e-6||y0>Math.max(prev.max,pose.max)+1e-6||
    x1<Math.min(prev.x,pose.x)-45||x0>Math.max(prev.x,pose.x)+45||
    z1<Math.min(prev.z,pose.z)-45||z0>Math.max(prev.z,pose.z)+45)return null;
 let found=false;
 const v=prev.aft,w=pose.aft;
 const vx=v.x,vy=v.y,vz=v.z,dx=w.x-vx,dy=w.y-vy,dz=w.z-vz;
 for(let i=0;i<prev.bounds.length;i++){
    const old=prev.bounds[i],box=pose.bounds[i];
    if(x1<Math.min(old.x0,box.x0)-1e-6||x0>Math.max(old.x1,box.x1)+1e-6||
       z1<Math.min(old.z0,box.z0)-1e-6||z0>Math.max(old.z1,box.z1)+1e-6||
       y1<Math.min(old.y0,box.y0)-1e-6||y0>Math.max(old.y1,box.y1)+1e-6)continue;
    const h=prev.row[i],k=prev.row[i+1],p=pose.row[i],q=pose.row[i+1];
    const ux=k.x-h.x,uy=k.y-h.y,uz=k.z-h.z;
    const ex=q.x-p.x-ux,ey=q.y-p.y-uy,ez=q.z-p.z-uz;
    const nx=vy*uz-vz*uy,ny=vz*ux-vx*uz,nz=vx*uy-vy*ux;
    const gx=vy*ez-vz*ey+dy*uz-dz*uy,gy=vz*ex-vx*ez+dz*ux-dx*uz,gz=vx*ey-vy*ex+dx*uy-dy*ux;
    const jx=dy*ez-dz*ey,jy=dz*ex-dx*ez,jz=dx*ey-dy*ex;
    const rx=a.x-h.x,rz=a.z-h.z;
    const sx=b.x-p.x-rx,sy=b.y-p.y-(a.y-h.y),sz=b.z-p.z-rz;
    // Radius is a vertical camera allowance. On an edge allow the
    // chord to extend by that much as well to avoid cutting the lip.
    const offset=!above&&r>0&&rx*nx+(a.y-h.y)*ny+rz*nz<0?-r:r;
    const ry=a.y-h.y-offset;
    const f0=rx*nx+ry*ny+rz*nz;
    const f1=sx*nx+sy*ny+sz*nz+rx*gx+ry*gy+rz*gz;
    const f2=sx*gx+sy*gy+sz*gz+rx*jx+ry*jy+rz*jz;
    const f3=sx*jx+sy*jy+sz*jz;
    // Bernstein coefficients bound the polynomial over the step.
    if(f0>1e-8&&3*f0+f1>1e-8&&3*f0+2*f1+f2>1e-8&&f0+f1+f2+f3>1e-8||
       f0< -1e-8&&3*f0+f1< -1e-8&&3*f0+2*f1+f2< -1e-8&&f0+f1+f2+f3< -1e-8)continue;
    crewAlbaCrossings(f0,f1,f2,f3,last,above,t=>{
       const x=rx+sx*t,z=rz+sz*t;
       const den=ny+t*(gy+jy*t);
       if(den<1e-9)return false;
       const across=((vz+dz*t)*x-(vx+dx*t)*z)/den;
       if(across< -1e-7||across>1.0000001)return false;
       const along=((ux+ex*t)*z-(uz+ez*t)*x)/den;
       const m=lerp(CREW_ALBA_CUT[i][0],CREW_ALBA_CUT[i+1][0],across);
       if(crewAlbaGap(m,along,i,across)<-1e-6-r)return false;
       hit.t=last=t;hit.x=m;hit.z=along;hit.y=lerp(a.y,b.y,t)-offset;hit.i=i;
       found=true;return true;
    });
 }
 return found?hit:null;
}
