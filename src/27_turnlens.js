/* Keep the southern edge fixed while the ribbon curls. Before the ends
   touch use two frames on the same arc, one facing each way. sin² avoids
   subtracting two huge radii when the page is almost flat. */
function paperCurl(s,x,h,t,back=false,out={}){
 if(t===1)return turnWorld(s+(back?TURN_SPAN:0),x,h,out);
 const a=TURN_K*s*t,r=TURN_R/Math.max(1e-9,t);
 const co=Math.cos(a),si=Math.sin(a),angle=.5*(a-Math.PI)+(back?Math.PI:0);
 const c=Math.cos(angle),d=Math.sin(angle),y=d*x+c*h;
 out.x=c*x-d*h;
 out.y=TURN_R-2*r*Math.sin(a*.5)**2-y*co;
 out.z=(t<1e-9?s:r*si)-y*si;
 return out;
}
// The camera cant follows the *paper*, with only a small fraction of the
// rider's bank. Looking across the join must not interpolate through a flip.
function ribbonPoint(s,dx=0,dh=0,out={}){
 const a=turnCourse(s);
 return turnWorld(s,a.x+dx,a.h+dh,out);
}
function twinPosition(s,x,h,o={}){
 const f=curlFrame(s),c=turnCourse(s);
 o.p=intoCurl(f,x,h,o.p);
 o.y=curlAxis(f,0,1,0,o.y);
 o.x=curlAxis(f,1,0,0,o.x);
 o.n=twistVelocity(f,x,h,1,c.sx,c.sh,o.n);
 const l=1/Math.hypot(o.n.x,o.n.y,o.n.z);
 o.n.x*=l;o.n.y*=l;o.n.z*=l;
 return o;
}

// Use a chord through the next and previous twenty metres to smooth the
// pitch across adjoining cubics, then solve the boom length for both wings.
function twinBoom(q,aspect,calm=false,pan=0){
 const frame=twinPosition(q.s,q.x,q.h);
 const pitch=turnWater(q.s);
 const wide=ss(.42,1.46,aspect),burst=ss(0,38,q.boost);
 const fov=62+(1-ss(.41,1.03,aspect))*17+burst*(calm?1.6:7.75);
 const v=Math.tan(fov*Math.PI/360);
 const dist=Math.min(42,Math.max(14,3.52+8.32/(aspect*v)));
 const rise=.361*dist+4.72*pitch;
 const side=-q.dx*.155*wide+pan;
 const a=ribbonPoint(q.s-15,q.dx,q.dh),b=ribbonPoint(q.s+19,q.dx,q.dh);
 const unit=(x,y,z)=>{
    const k=1/Math.hypot(x,y,z);
    return {x:k*x,y:k*y,z:k*z};
 };
 const cross=(p,r)=>unit(p.y*r.z-p.z*r.y,p.z*r.x-p.x*r.z,p.x*r.y-p.y*r.x);
 const n=unit(b.x-a.x,b.y-a.y,b.z-a.z);
 const x=cross(n,frame.y),up=cross(x,n);
 const offset=(a,b,c)=>{
    const e={};
    for(const k of ['x','y','z'])e[k]=frame.p[k]+x[k]*a+up[k]*b+n[k]*c;
    return e;
 };
 const eye=offset(side,rise,-dist);
 const drop=Math.atan(rise/dist)-Math.atan(v*(.391+.024*pitch));
 const target=offset(-side*.24,rise-2*dist*Math.tan(drop),dist);
 return {eye,target,up,fov,roll:(calm?0:.106)*q.bank};
}


function foldedStamp(s,x,h,paper=1){
 const local=ribbonS(s),back=ribbonFace(s);
 const f=curlFrame(local*paper);
 if(back){f.c=-f.c;f.d=-f.d;}
 return {point:paperCurl(local,x,h,paper,back),
    right:curlAxis(f,1,0,0),up:curlAxis(f,0,1,0),aft:curlAxis(f,0,0,-1)};
}

// Find the page's moving bounds. When close to flat the width is more
// than twice the closed diameter. Sample in chart space for continuity.
function turnBox(k){
 if(k>=1)return {x:0,y:0,z:0,span:386};
 let x0=0,x1=0,y0=1e5,y1=-1e5,z0=1e5,z1=-1e5;
 const p={};
 for(let i=0;i<=48;i++){
    for(const x of [-175,175]){
       paperCurl(i*TURN_SPAN/48,x,0,k,false,p);
       x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);
       y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);
       z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);
    }
 }
 const t=ss(.64,1,k);
 return {x:(x0+x1)*.5*(1-t),y:(y0+y1)*.5*(1-t),z:(z0+z1)*.5*(1-t),
    span:lerp(Math.max(386,(z1-z0)*.491,(y1-y0)*.53),386,t)};
}

// The closed seam faces +X. Rotate through that half-space on the way
// to the atlas, unwrapping yaw before changing the bank. A shortest
// quaternion interpolation can take the other way round, putting the
// eye under the paper when the outer camera is on the far side.
function turnCrane(b,box,radius,spin,tilt,orbit,reply=0){
 const dx=b.eye.x-b.target.x,dy=b.eye.y-b.target.y,dz=b.eye.z-b.target.z;
 const d=Math.hypot(dx,dy,dz);
 const a0=Math.atan2(dz,dx),t0=Math.asin(clamp(dy/d,-1,1));
 const x0=Math.cos(a0),z0=Math.sin(a0),sn=Math.sin(t0);
 const off=b.up.x*z0-b.up.z*x0;
 const rise=b.up.y*Math.cos(t0)-sn*(b.up.x*x0+b.up.z*z0);
 const yaw=lerp(a0,spin,ss(.047,.963,orbit));
 const el=lerp(t0,tilt,ss(.067,.936,orbit));
 const bank=Math.atan2(off,rise)*(1-ss(0,.806,orbit));
 const x=Math.cos(yaw),z=Math.sin(yaw),h=Math.sin(el),c=Math.cos(el);
 const roll=Math.sin(bank),v=Math.cos(bank);
 const up={x:z*roll-h*x*v,y:c*v,z:-x*roll-h*z*v};
 const move=ss(.425,1,orbit);
 const target={x:lerp(b.target.x,box.x,move),y:lerp(b.target.y,box.y,move),z:lerp(b.target.z,box.z,move)};
 const size=Math.exp(lerp(Math.log(d),Math.log(radius*box.span/386),orbit));
 const eye={x:target.x+x*c*size,y:target.y+h*size,z:target.z+z*c*size};
 if(reply>0){
    // Transfer focus to Marble as the head leaves the fold. The eye
    // stays on its rail even when the tail blocks the seam behind it.
    const focus=ss(1.34,2.37,reply)*(1-ss(3.26,4.77,reply))*.872;
    if(focus){
       const look=replyPoint(reply-.274,reply);
       for(const axis of ['x','y','z'])target[axis]=lerp(target[axis],look[axis],focus);
    }
 }
 return {eye,target,up};
}
