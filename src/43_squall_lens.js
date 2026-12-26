/* Compose the flying lesson in angular space. Tuck is close and
   Ravel is far away. A midpoint in metres leaves the flier outside
   the picture during the roll. Give both equal angular weight. */
function flyingLesson(r,l,aspect){
 const u=ss(0,5.36,l),teach=ss(.374,2.701,l),echo=ss(1.057,3.077,l);
 const hum=Math.sin(l*1.95);
 const slim=1-ss(.67,1.62,aspect);
 r.roll=.17+.167*hum+TAU*teach;
 r.yaw=.12+.209*Math.sin(l*.65);
 r.pitch=.269+.093*hum;
 r.x=lerp(-12.34,-3.81,slim)+1.98*Math.sin(l*1.14);
 r.y=9.27+slim*9.14+1.71*u+1.18*hum;
 r.z=-44.15+4.37*Math.cos(l*1.55)+6.43*u;
 const pilot={x:lerp(7.57,1.86,slim)+.796*hum,y:.093+.901*Math.cos(l*1.42)-.64*slim,z:0,
    yaw:Math.PI-.097,bank:.1+.148*hum+TAU*echo,pitch:-.096};
 const eye=[lerp(4.76,2.26,u)-slim*2.61,4.02-1.71*u,17.16+2.79*u];
 const ray=[r.x,r.y,r.z+4.83],courier=[pilot.x,pilot.y,pilot.z];
 const dir=point=>{
    const v=point.map((c,i)=>c-eye[i]),norm=Math.hypot(...v);
    return v.map(a=>a/norm);
 };
 const front=dir(courier),back=dir(ray);
 const at=eye.map((c,i)=>c+15.24*(front[i]+back[i]));
 const fov=Math.min(95,Math.max(46,2*Math.atan(.493/aspect)/DEG));
 return {pilot,eye,at,fov,roll:.043*Math.cos(l*1.73),wakes:false};
}
/* A pair of inverse projections in flight space. Both the touch stick and
   the viewfinder use these rays. The camera rotates about local +Z. */
function squallBasis(lens,aspect){
 const {eye,at,roll=0}=lens;
 const [x,y,z]=eye.map((v,i)=>v-at[i]);
 const len=Math.hypot(x,y,z),row=Math.hypot(x,z);
 const back=[x/len,y/len,z/len],right=[z/row,0,-x/row];
 const up=[-y*x/(len*row),row/len,-y*z/(len*row)];
 const c=Math.cos(roll),s=Math.sin(roll);
 const side=right.map((a,i)=>a*c+up[i]*s);
 const high=up.map((a,i)=>a*c-right[i]*s);
 const scale=Math.tan(lens.fov*DEG*.5);
 function ray(x,y){
    const v=back.map((a,i)=>scale*(side[i]*x*aspect+high[i]*y)-a);
    if(v[2]>-.00001)return null;
    const far=-eye[2]/v[2];
    return {x:eye[0]+far*v[0],y:eye[1]+far*v[1]};
 }
 function project(pt){
    const dot=a=>(pt.x-eye[0])*a[0]+(pt.y-eye[1])*a[1]+(pt.z-eye[2])*a[2];
    const depth=-dot(back),h=scale*depth;
    return {x:dot(side)/(h*aspect),y:dot(high)/h,depth};
 }
 return {project,ray};
}
function chaseFraming(q,r,a,calm=false){
 const p=q.p;
 const wide=ss(.58,1.7,a),reach=lerp(31.46,29.8,wide);
 const adj=lerp(.281,.119,wide),x=p.x*adj;
 const showX=lerp(28.02,37.34,wide);
 const fov=Math.atan(Math.max(22.35,showX/a)*.5/reach)*360/Math.PI;
 const y=5.78+p.y*.092;
 const tilt=calm?0:.013*Math.sin(q.t*1.054)-.00139*p.vx;
 const at=[x,2.418+p.y*.123,0];
 // A small shift in viewing angle keeps the clasp opposite to the
 // travelling pilot visible on portrait screens. The near plane remains
 // centred on the same flight controls.
 const arc=(1-wide)*.208*(x-r.x);
 const eye=[x+arc,y,reach];
 // Swing up over the released binding during the safe interval. This
 // eases back to normal before any new attacks are allowed to begin.
 const phase=stormPass(q);
 const weight=calm?0:ss(.018,.315,phase)*(1-ss(.625,.976,phase));
 if(weight>0){
    const side=q.section===0?-1:1;
    eye[0]+=side*weight*8.42;eye[1]+=7.2*weight;eye[2]-=7.04*weight;
    at[0]=lerp(at[0],r.x*.608,weight);at[1]=lerp(at[1],r.y*.794,weight);at[2]=-19.1*weight;
    return {eye,at,fov:fov+weight*8.71,roll:tilt-side*weight*.105};
 }
 return {eye,at,fov,roll:tilt};
}

/* Frame the recorded positions without moving either subject. A boom
   behind Tuck follows the line between the pilot and Ravel's eyes.
   Turn it up on a phone, out to starboard on a wide display. */
function reviewPair(q,r,angle,aspect,reel=0,calm=false){
 const p={x:q.p.x,y:q.p.y,z:0},wing=angle===1;
 const ray=ravelPoint(r,0,.57,8.95);
 const dx=p.x-ray.x,dy=p.y-ray.y,dz=p.z-ray.z;
 const d=Math.hypot(dx,dz),len=Math.hypot(d,dy);
 const wide=ss(.46,1.75,aspect/(1-reel));
 const swing=calm?0:Math.sin(q.t*.326);
 const reach=wing?10.58:34.3;
 const side=wing?lerp(1.65,6.75,wide):lerp(-8.5,-29.67,wide)+swing*3.28;
 const high=wing?lerp(5.52,3.46,wide)+swing*.48:15.82;
 const low=wing?.327:.533;
 const eye=[p.x+reach*dx/len+side*dz/d,p.y+reach*dy/len+high,p.z+reach*dz/len-side*dx/d];
 const toward=(a,i)=>[a.x,a.y,a.z][i]-eye[i];
 const unit=a=>{
   const m=Math.hypot(toward(a,0),toward(a,1),toward(a,2));
   return eye.map((_,i)=>toward(a,i)/m);
 };
 const front=unit(p),back=unit(ray);
 const at=eye.map((a,i)=>a+20*lerp(front[i],back[i],low));
 const shot={eye,at,fov:90,roll:calm?0:wing?-.052:.034};
 const fit=squallBasis(shot,aspect);
 let scale=(wing?.495:.389)/(1-reel);
 const include=(a,pad)=>{
    const {x,y,depth}=fit.project(a);
    if(depth<pad)return;
    const k=pad/(depth-pad*.5);
    scale=Math.max(scale,(Math.abs(x)+k/aspect)/.918,(Math.abs(y)+k)/(.937*(1-reel)));
 };
 include(p,2.97);
 for(const side of [-1,1]){
    include(ravelPoint(r,side*2.77,.574,9.954),2.6);
    if(!wing)include(ravelPoint(r,side*18.4,1,-2),3.42);
 }
 shot.fov=2*Math.atan(scale)/DEG;
 return shot;
}
