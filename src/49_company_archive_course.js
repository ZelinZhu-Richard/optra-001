/* Octavo, the Walking Archive. The two straights put the sorting
   balcony broadside to the ferry. Distance rather than polar angle
   determines the pose, so footsteps keep their rhythm in a turn. */
const CREW_ARCHIVE={z:296.42,half:37.7,r:23.42,lap:5760,stride:192,top:15.06,rim:13.86};
function crewArchiveCourse(t,out={}){
 const {half:a,r,lap,z}=CREW_ARCHIVE;
 const length=4*a+TAU*r;
 const m=((t%lap+lap)%lap)*length/lap;
 let d=m,angle=0,side=1;
 if(d>=length*.5){side=-1;d-=length*.5;}
 if(d<=2*a){
    out.x=(d-a)*side;out.z=z-side*r;
 }else{
    angle=(d-2*a)/r;
    out.x=side*(a+r*Math.sin(angle));out.z=z-side*r*Math.cos(angle);
 }
 out.yaw=-Math.PI*.5-angle+(side<0?Math.PI:0);
 out.c=Math.cos(out.yaw);out.s=Math.sin(out.yaw);
 return out;
}
function crewArchivePose(t,sea,dip=0,weight=1,out={}){
 const m=crewArchiveCourse(t,out);
 const beat=t*TAU/CREW_ARCHIVE.stride;
 m.y=sea+CREW_ARCHIVE.top-dip+weight*(.179*Math.cos(beat*2)+.098*Math.sin(beat*4.0+.397));
 m.pitch=weight*(.019*Math.sin(beat*2+.46)+.007*Math.cos(beat*3));
 m.roll=weight*(.024*Math.sin(beat)+.006*Math.sin(beat*3-1.41));
 // Orthonormal axes in the same Y-X-Z order as the model. The top
 // polygon and every passenger use the exact same transformation.
 const {c,s}=m,p=Math.cos(m.pitch),l=Math.sin(m.pitch),a=Math.cos(m.roll),b=Math.sin(m.roll);
 m.rx=c*a+s*l*b;m.ry=p*b;m.rz=-s*a+c*l*b;
 m.ux=-c*b+s*l*a;m.uy=p*a;m.uz=s*b+c*l*a;
 m.bx=s*p;m.by=-l;m.bz=c*p;
 return m;
}
function crewArchiveWorld(m,x,y,z,out={}){
 out.x=m.x+x*m.rx+y*m.ux+z*m.bx;
 out.y=m.y+x*m.ry+y*m.uy+z*m.by;
 out.z=m.z+x*m.rz+y*m.uz+z*m.bz;
 return out;
}
function crewArchiveLocal(m,p,out={}){
 const x=p.x-m.x,y=p.y-m.y,z=p.z-m.z;
 out.x=x*m.rx+y*m.ry+z*m.rz;
 out.y=x*m.ux+y*m.uy+z*m.uz;
 out.z=x*m.bx+y*m.by+z*m.bz;
 return out;
}
function crewArchiveSocket(i){
 const j=i>>1,side=i%2?1:-1,end=j===0||j===3;
 return {x:side*(end?8.694:13.682),y:-4.987,z:(2*j-3)*(end?4.125:4.961)};
}
const CREW_SOCKETS=Array.from({length:8},(_,i)=>crewArchiveSocket(i));
function crewArchivePin(m,i,foot=false,out={}){
 const j=i>>1,side=(i&1)?1:-1,end=j===0||j===3;
 const z=2*j-3;
 if(!foot){
    const p=CREW_SOCKETS[i];
    return crewArchiveWorld(m,p.x,p.y,p.z,out);
 }
 const radius=side*(end?13.12:19.183),back=z*(end?5.752:6.49);
 out.x=m.x+m.c*radius+m.s*back;
 out.z=m.z-m.s*radius+m.c*back;
 out.yaw=m.yaw;
 return out;
}
function crewArchiveStride(m,t,i,sea,out={}){
 const period=CREW_ARCHIVE.stride,phase=((t/period+(i>>1)*.75+(i%2)*.5)%1+1)%1;
 const hold=.586;
 const start=t-period*(phase-hold*.5);
 // Each foot samples only two anchors per step. During stance its
 // horizontal coordinates are bit-identical, including through a bend.
 if(out.index!==i||!(Math.abs(start-out.start)<1e-6)){
    out.index=i;out.start=start;
    out.from=crewArchivePin(crewArchiveCourse(start),i,true,out.from);
    out.to=crewArchivePin(crewArchiveCourse(start+period),i,true,out.to);
 }
 const {from,to}=out;
 const u=sat((phase-hold)/(1-hold)),blend=ss(0,1,u),lift=Math.sin(u*Math.PI)**2;
 const side=i%2?1:-1;
 const foot=out.foot||{};
 foot.x=lerp(from.x,to.x,blend)+side*m.c*lift*1.69;
 foot.y=sea+.063+lift*5.614;
 foot.z=lerp(from.z,to.z,blend)-side*m.s*lift*1.69;
 foot.yaw=from.yaw+blend*angDiff(to.yaw,from.yaw);
 out.phase=phase;out.lift=lift;out.plant=phase<=hold;
 out.hip=crewArchivePin(m,i,false,out.hip);out.foot=foot;
 return out;
}
