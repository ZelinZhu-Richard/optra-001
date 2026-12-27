/* The Lantern Line. Positive distance travels towards the head.
   Each joint is the end of a rigid link. A joint can take a different
   angle on either side without tearing the paper of the joint above it. */
const lineLength=16,lineCars=9,dragonSpan=lineCars*lineLength;
const lineGuide=[
 [1,48,101],[114,28,183],[177,56,77],[176,83,-6],[135,108,-84],
 [68,144,-135],[9,163,-84],[-1,164,-35],[-39,151,34],[-109,123,32],
 [-128,99,-39],[-109,69,-109],[-31,50,-183],[84,43,-177],[155,46,-96],
 [110,60,-17],[57,64,58],[-8,68,106],[-124,103,9],[-193,78,76],
 [-144,43,148],[-67,41,155]
];
const lineWrap=(s,length)=>(s%length+length)%length;
// A uniform cubic B-spline, periodic through position, tangent and curvature.
function guidePoint(guide,t){
 const n=guide.length,i=Math.floor(t),f=t-i,g=1-f;
 const a=guide[(n+i-1)%n],b=guide[i%n],c=guide[(i+1)%n],d=guide[(i+2)%n];
 const A=g*g*g/6,B=(4+3*f*f*f-6*f*f)/6,C=(4+3*g*g*g-6*g*g)/6,D=f*f*f/6;
 const axis=k=>A*a[k]+B*b[k]+C*c[k]+D*d[k];
 const slope=k=>(g*g*(b[k]-a[k])+(1+2*f*g)*(c[k]-b[k])+f*f*(d[k]-c[k]))/2;
 const dx=slope(0),dy=slope(1),dz=slope(2),r=1/Math.hypot(dx,dy,dz);
 return {x:axis(0),y:axis(1),z:axis(2),tx:dx*r,ty:dy*r,tz:dz*r};
}
function measureLine(guide,sub=160){
 const dots=[],bin=[];
 let length=0,last;
 for(let j=0;j<=guide.length*sub;j++){
    const q=guidePoint(guide,j/sub);
    if(j)length+=Math.hypot(q.x-last.x,q.y-last.y,q.z-last.z);
    q.s=length;
    // Last knot not past the start of each whole metre.
    if(j)while(bin.length<length)bin.push(j-1);
    dots.push(q);last=q;
 }
 return {length,dots,bin};
}
const lineCourse=measureLine(lineGuide);
function linePoint(t,out={},course=lineCourse){
 const s=lineWrap(t,course.length);
 let j=course.bin[Math.floor(s)];
 while(course.dots[j+1].s<s)j++;
 const a=course.dots[j],b=course.dots[j+1],h=b.s-a.s;
 const r=(s-a.s)/h,g=1-r;
 // Hermite interpolation keeps a smooth velocity at every lookup knot.
 const v=r*r*(3-2*r),k=h*r*g*g,l=-h*r*r*g;
 out.x=lerp(a.x,b.x,v)+a.tx*k+b.tx*l;
 out.y=lerp(a.y,b.y,v)+a.ty*k+b.ty*l;
 out.z=lerp(a.z,b.z,v)+a.tz*k+b.tz*l;
 out.tx=lerp(a.tx,b.tx,r);out.ty=lerp(a.ty,b.ty,r);out.tz=lerp(a.tz,b.tz,r);
 out.s=t;
 return out;
}
function lineLink(front,end,len=lineLength,course=lineCourse){
 // Solve |front - C(s)| = len on the previous bend. Solving this
 // chord instead of advancing by len avoids compressing a turning train.
 let s=front.s-len;
 for(let i=0;i<4;i++){
    linePoint(s,end,course);
    const x=front.x-end.x,y=front.y-end.y,z=front.z-end.z;
    const err=x*x+y*y+z*z-len*len;
    if(Math.abs(err)<2e-9)return end;
    s+=.5*err/(x*end.tx+y*end.ty+z*end.tz);
 }
 return linePoint(s,end,course);
}
function lineBasis(q,x,y,z,roll){
 const k=1/Math.hypot(x,y,z),h=1/Math.hypot(x,z);
 const tx=q.ax=x*k,ty=q.ay=y*k,tz=q.az=z*k;
 const rawX=-z*h,rawZ=x*h;
 const nx=-rawZ*ty,ny=rawZ*tx-rawX*tz,nz=rawX*ty;
 const a=Math.cos(roll),b=Math.sin(roll);
 q.nx=a*nx+b*rawX;q.ny=a*ny;q.nz=a*nz+b*rawZ;
 q.rx=a*rawX-b*nx;q.ry=-b*ny;q.rz=a*rawZ-b*nz;
 q.bank=roll;q.yaw=Math.atan2(-tx,-tz);
 return q;
}
function lineOffset(q,u=0,v=0,h=0,out={}){
 out.x=q.x+q.ax*u+q.rx*v+q.nx*h;
 out.y=q.y+q.ay*u+q.ry*v+q.ny*h;
 out.z=q.z+q.az*u+q.rz*v+q.nz*h;
 return out;
}
function lineAxes(q,x,y,z,out={}){
 const a=x-q.x,b=y-q.y,c=z-q.z;
 out.u=a*q.ax+b*q.ay+c*q.az;
 out.v=a*q.rx+b*q.ry+c*q.rz;
 out.h=a*q.nx+b*q.ny+c*q.nz;
 return out;
}
function lineSkeleton(){
 return {s:0,joints:Array.from({length:lineCars+1},()=>({})),
    cars:Array.from({length:lineCars},()=>({})),curves:[{},{}]};
}
function linePose(run,s,course=lineCourse){
 const {joints:q,cars,curves:[low,high]}=run;
 run.s=s;
 linePoint(s,q[lineCars],course);
 for(let i=lineCars-1;i>=0;i--)lineLink(q[i+1],q[i],lineLength,course);
 for(let i=0;i<=lineCars;i++){
    const p=q[i];
    linePoint(p.s-12,low,course);linePoint(p.s+12,high,course);
    const turn=low.tx*high.tz-low.tz*high.tx;
    const bank=.215*Math.tanh(2.12*turn);
    lineBasis(p,p.tx,p.ty,p.tz,bank);
    if(!i)continue;
    const a=q[i-1],m=cars[i-1];
    m.x=(p.x+a.x)*.5;m.y=(p.y+a.y)*.5;m.z=(p.z+a.z)*.5;
    lineBasis(m,p.x-a.x,p.y-a.y,p.z-a.z,(a.bank+p.bank)*.5);
 }
 return run;
}
