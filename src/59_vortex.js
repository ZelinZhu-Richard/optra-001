/* A short wake of pairs of tip vortices. Each cross-section carries two
   counter-rotating cores and four passive strands. All six are transported
   in world space, so banking the letter never moves the old trail with it.
   Gamma/(2π) is in square metres per second. Use a finite core radius. */
const vortexPeriod=1/60,vortexSamples=67;
function vortexSection(){
 return {p:new Float64Array(18),k:new Float64Array(18),mid:new Float64Array(18),
   wind:new Float64Array(6),tx:0,ty:0,tz:1,strength:0,age:0,ink:0};
}
function makeLeafWake(){
 return {ring:Array.from({length:vortexSamples},vortexSection),head:0,count:0,
    next:0,time:-1,prev:vortexSection(),tip:vortexSection(),version:0};
}
function wakeSection(w,n){
 return w.ring[(w.head+n)%vortexSamples];
}
function copyVortex(s,a,b,t){
 for(let i=0;i<18;i++)s.p[i]=lerp(a.p[i],b.p[i],t);
 for(let i=0;i<6;i++)s.wind[i]=lerp(a.wind[i],b.wind[i],t);
 const x=lerp(a.tx,b.tx,t),y=lerp(a.ty,b.ty,t),z=lerp(a.tz,b.tz,t);
 const d=1/Math.max(.01,Math.sqrt(x*x+y*y+z*z));
 s.tx=x*d;s.ty=y*d;s.tz=z*d;
 s.age=0;s.ink=lerp(a.ink,b.ink,t);
 s.strength=lerp(a.strength,b.strength,t);
}
function vortexFlow(s,p,radius,g,x,y,z,v,k){
 // Regularised line velocity. Both signs are sampled before any part
 // of the pair moves. Exclude the axial distance along the filament.
 const a=x-p[0],b=y-p[1],c=z-p[2],u=x-p[3],v1=y-p[4],w=z-p[5];
 const ax=s.ty*c-s.tz*b,ay=s.tz*a-s.tx*c,az=s.tx*b-s.ty*a;
 const bx=s.ty*w-s.tz*v1,by=s.tz*u-s.tx*w,bz=s.tx*v1-s.ty*u;
 const left=-g/(radius+ax*ax+ay*ay+az*az),right=g/(radius+bx*bx+by*by+bz*bz);
 v[k]=ax*left+bx*right;
 v[k+1]=ay*left+by*right;
 v[k+2]=az*left+bz*right;
}
function convect(s,dt){
 const {p,mid,k,wind}=s,t=s.age+dt*.5;
 const g=s.strength/(1+1.86*t),radius=.0225+.052*t;
 // Midpoint integration keeps the spiral stable when the display
 // misses a frame. Use the measured wind at the time each tip passed.
 for(let pass=0;pass<2;pass++){
    const v=pass?mid:p,q=pass?p:mid,h=pass?dt:dt*.5;
    for(let i=0;i<18;i+=3){
       vortexFlow(s,v,radius,g,v[i],v[i+1],v[i+2],k,i);
       const j=i%6;
       q[i]=p[i]+h*(k[i]+wind[j]);q[i+1]=p[i+1]+h*(k[i+1]+wind[j+1]);q[i+2]=p[i+2]+h*(k[i+2]+wind[j+2]);
    }
 }
 s.age+=dt;
}
function leaveVortices(w,t,reset=false){
 const a=w.prev,b=w.tip;
 if(reset||t<w.time||t>w.time+.175||w.time<0){
    w.count=w.head=0;w.time=w.next=t;w.version++;
    copyVortex(a,b,b,0);
 }
 const span=t-w.time;
 // Across all display cadences, release a section every sixtieth of
 // a second. Fractional time stays on the live tip until the next tick.
 while(w.next<=t+1e-10){
    for(let i=0;i<w.count;i++)convect(wakeSection(w,i),vortexPeriod);
    w.head=(w.head+vortexSamples-1)%vortexSamples;
    const sample=w.ring[w.head];
    copyVortex(sample,a,b,span>1e-9?sat((w.next-w.time)/span):1);
    w.count=Math.min(vortexSamples,w.count+1);
    w.next+=vortexPeriod;
 }
 copyVortex(a,b,b,0);w.time=t;
}
function stirFromLetter(w,b,out){
 // Sample only the closest slice. The finite axial falloff keeps the
 // loose leaves beyond the end of the wake undisturbed.
 let best=5.76,s=null;
 for(let j=0;j<w.count;j+=2){
    const r=wakeSection(w,j),p=r.p;
    for(let i=0;i<6;i+=3){
       const x=b.x-p[i],y=b.y-p[i+1],z=b.z-p[i+2];
       const d=x*x+y*y+z*z;
       if(d<best){best=d;s=r;}
    }
 }
 if(!s)return false;
 const g=s.strength*(1-ss(.47,5.76,best))*(1-ss(.68,1.08,s.age))/(1+1.86*s.age);
 vortexFlow(s,s.p,.0225+.052*s.age,g,b.x,b.y,b.z,out,0);
 return true;
}

function shedSection(s,c,p,m,vertices,left,right,skim){
 const a=p.air,dx=a.x-p.vx,dy=a.y-p.vy,dz=a.z-p.vz;
 const speed=Math.hypot(dx,dy,dz);
 if(speed>.35){s.tx=dx/speed;s.ty=dy/speed;s.tz=dz/speed;}
 else{s.tx=m[8];s.ty=m[9];s.tz=m[10];}
 // Circulation grows with relative speed and load. Drop the pale
 // trail during a barrel roll or flare to make room for its gold.
 const scale=ss(.36,9.6,speed),high=ss(7.6,23,speed);
 s.strength=scale*(.491+.345*high+.163*c.lift);
 s.ink=(.44*ss(4.1,9.89,speed)+.43*high+.143*c.wet*scale)*skim;
 for(let side=0;side<2;side++){
    const i=side?right:left,k=side*3,sign=side?1:-1;
    const x=vertices[i],y=vertices[i+1],z=vertices[i+2],air=c.probes[side?8:6];
    const X=m[12]+x*m[0]+y*m[4]+z*m[8],Y=m[13]+x*m[1]+y*m[5]+z*m[9],Z=m[14]+x*m[2]+y*m[6]+z*m[10];
    s.wind[k]=air.x;s.wind[k+1]=air.y;s.wind[k+2]=air.z;
    for(let band=0,j=k;band<3;band++,j+=6){
       const u=band===0?0:band===1?-.143*sign:-.282*sign;
       const h=band===0?0:band===1?.047:-.081;
       s.p[j]=X+u*m[0]+h*m[4];s.p[j+1]=Y+u*m[1]+h*m[5];s.p[j+2]=Z+u*m[2]+h*m[6];
    }
 }
}
