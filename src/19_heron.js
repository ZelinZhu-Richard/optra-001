/* Pale Finch · a folding piece of the world.
   The whole structure is an articulated sheet. Local x follows the paper,
   z runs along a crease and y is normal to it. Lengths stay fixed, including
   on the swept outer feathers. The chart, renderer and collision surface
   all use the same frames. */
const finch=ISLES.find(q=>q.name==='Pale Finch');
const heronHeading=.48,finchF=Math.cos(heronHeading),finchR=Math.sin(heronHeading);
function onFinch(u,h,v=0){
 return {x:finch.x+u*finchF-v*finchR,y:h,z:finch.z+u*finchR+v*finchF};
}
function alongFinch(x,z){
 return [(x-finch.x)*finchF+(z-finch.z)*finchR,(z-finch.z)*finchF-(x-finch.x)*finchR];
}
const finchYaw=Math.atan2(-finchF,-finchR);
const tailStart=onFinch(3.4,8.124);
const paperBird={
  pages:[],byName:Object.create(null),joints:[],turning:false,revision:0,
  passengers:[],launch:null,gate:0,borrowed:false,flight:null
};
function makeCrease(name,seconds){
 const joint={name,seconds,t:0,target:0,rate:0,value:0};
 paperBird.joints.push(joint);return joint;
}
const crease={
 tail:makeCrease('tail',2.16),port:makeCrease('port',2.91),
 starboard:makeCrease('starboard',2.145),neck:makeCrease('neck',2.07)
};
function sheetSpot(p,u,h=0,v=0,out={}){
 out.x=p.x+u*p.ax+h*p.nx+v*p.vx;
 out.y=p.y+u*p.ay+h*p.ny+v*p.vy;
 out.z=p.z+u*p.az+h*p.nz+v*p.vz;
 return out;
}
function fromSheet(p,x,y,z,out={}){
 const a=x-p.x,b=y-p.y,c=z-p.z;
 out.u=a*p.ax+b*p.ay+c*p.az;out.h=a*p.nx+b*p.ny+c*p.nz;out.v=a*p.vx+b*p.vy+c*p.vz;
 return out;
}
const midSheet=(p,t=.5,h=0)=>sheetSpot(p,t*p.span,h,t*p.sweep);
function endSheet(p,h=0){return midSheet(p,1,h);}
function fixedPage(name,sector,parent,origin,span,b0,b1,sweep=0,side=0){
 const a=[0,0,-b0],b=[0,0,b0],c=[span,0,sweep+b1],d=[span,0,sweep-b1];
 const yaw=heronHeading+side*Math.PI/2,group=newGroup();
 const face=addSolid(a,b,c,group,0,false,true);addSolid(a,c,d,group,0,false,true);
 const p={name,sector,parent,origin,span,b0,b1,sweep,yaw,group,face,side,
     ax:1,ay:0,az:0,nx:0,ny:1,nz:0,vx:0,vy:0,vz:1,
     dax:0,day:0,daz:0,dnx:0,dny:0,dnz:0,dvx:0,dvy:0,dvz:0,
     x:0,y:0,z:0,c:1,s:0,f:Math.cos(yaw),r:Math.sin(yaw),
     dx:0,dy:0,dz:0,dc:0,ds:0,
     local:[a,b,c,d],corners:[{},{},{},{}]};
 paperBird.pages.push(p);paperBird.byName[name]=p;return p;
}
{
 const pier=fixedPage('pier','tail',null,null,18,2.62,4.65);
 const heel=fixedPage('heel','tail',pier,null,17.5,4.65,6.2);
 const fan=fixedPage('fan','tail',heel,null,17.5,6.2,9.6);
 const breast=fixedPage('breast','tail',fan,null,29,9.6,9.6);
 for(const side of [-1,1]){
   const key=side===-1?'port':'starboard';
   const a=fixedPage(key+'1',key,breast,[14.5,0,9.6*side],23,14.5,13.8,3.6*side,side);
   const b=fixedPage(key+'2',key,a,null,22.4,13.8,9.2,5.2*side,side);
   fixedPage(key+'3',key,b,null,16,9.2,3.38,6.8*side,side);
 }
 const breastFold=fixedPage('ruff','neck',breast,null,14.75,9.6,5.66);
 const throat=fixedPage('throat','neck',breastFold,null,19.8,5.66,3.5);
 const crown=fixedPage('crown','neck',throat,null,11.9,3.5,5.54);
 fixedPage('bill','neck',crown,null,13.22,5.54,.14);
}
// Each material point has the same coordinates in the page before and
// after a stroke. Keep the changes of all three basis vectors so an outer
// feather and the inside edge transfer different speeds in a bank.
function pageAxes(p,c,s,hz,b){
 let x=p.f,y=0,z=p.r,l=-p.r,m=0,n=p.f,i=0,j=1,k=0;
 if(b){
    const a=p.side;
    x=a?a*b.vx:b.ax;y=a?a*b.vy:b.ay;z=a?a*b.vz:b.az;
    l=a?-a*b.ax:b.vx;m=a?-a*b.ay:b.vy;n=a?-a*b.az:b.vz;
    i=b.nx;j=b.ny;k=b.nz;
 }
 const ax=x*c+i*s,ay=y*c+j*s,az=z*c+k*s;
 const nx=i*c-x*s,ny=j*c-y*s,nz=k*c-z*s;
 p.dax=(ax-p.ax)*hz;p.day=(ay-p.ay)*hz;p.daz=(az-p.az)*hz;
 p.dnx=(nx-p.nx)*hz;p.dny=(ny-p.ny)*hz;p.dnz=(nz-p.nz)*hz;
 p.dvx=(l-p.vx)*hz;p.dvy=(m-p.vy)*hz;p.dvz=(n-p.vz)*hz;
 p.ax=ax;p.ay=ay;p.az=az;p.nx=nx;p.ny=ny;p.nz=nz;p.vx=l;p.vy=m;p.vz=n;
}
function writePage(p,origin,angle,dt,basis=null){
 const c=Math.cos(angle*DEG),s=Math.sin(angle*DEG),hz=dt?1/dt:0;
 pageAxes(p,c,s,hz,basis);
 p.dx=(origin.x-p.x)*hz;p.dy=(origin.y-p.y)*hz;p.dz=(origin.z-p.z)*hz;
 p.dc=(c-p.c)*hz;p.ds=(s-p.s)*hz;
 p.x=origin.x;p.y=origin.y;p.z=origin.z;p.c=c;p.s=s;
 let loX=Infinity,loY=Infinity,loZ=Infinity,hiX=-Infinity,hiY=-Infinity,hiZ=-Infinity;
 for(let j=0;j<4;j++){
    const b=p.local[j],q=sheetSpot(p,b[0],0,b[2],p.corners[j]);
    loX=Math.min(loX,q.x);hiX=Math.max(hiX,q.x);
    loY=Math.min(loY,q.y);hiY=Math.max(hiY,q.y);
    loZ=Math.min(loZ,q.z);hiZ=Math.max(hiZ,q.z);
 }
 p.x0=loX;p.x1=hiX;p.y0=loY;p.y1=hiY;p.z0=loZ;p.z1=hiZ;
 let at=p.face*9;
 for(let i=0;i<2;i++){
    const j=p.face+i;
    SLO[j]=loY;SHI[j]=hiY;SNX[j]=p.nx;SNY[j]=p.ny;SNZ[j]=p.nz;
    for(let k=0;k<3;k++){
       const q=p.corners[k===0?0:k+i];
       SX[at++]=q.x;SX[at++]=q.y;SX[at++]=q.z;
    }
 }
}
function poseHeron(dt=0){
 const tail=crease.tail.value,neck=crease.neck.value;
 const a=lerp(71,6.5,tail);
 const {pier,heel,fan,breast,ruff,throat,crown,bill}=paperBird.byName;
 writePage(pier,tailStart,21,dt);
 writePage(heel,endSheet(pier),a,dt);
 writePage(fan,endSheet(heel),-a,dt);
 writePage(breast,endSheet(fan),0,dt);
 for(const side of [-1,1]){
   const key=side===-1?'port':'starboard',k=crease[key].value;
   const w=paperBird.byName[key+'1'],elbow=paperBird.byName[key+'2'],tip=paperBird.byName[key+'3'];
   writePage(w,sheetSpot(breast,...w.origin),lerp(4,side<0?27:36,k),dt);
   writePage(elbow,endSheet(w),lerp(-6,side<0?46:61,k),dt);
   writePage(tip,endSheet(elbow),lerp(8,side<0?19:25,k),dt);
 }
 writePage(ruff,endSheet(breast),lerp(16,68,neck),dt);
 writePage(throat,endSheet(ruff),lerp(-10,38,neck),dt);
 writePage(crown,endSheet(throat),lerp(18,-5,neck),dt);
 writePage(bill,endSheet(crown),lerp(-8,-12,neck),dt);
 paperBird.revision++;
}
// Measured at a material point on a rigid page, including its parent's motion.
function sheetVelocity(p,u,h=0,out={},v=0){
 out.x=p.dx+u*p.dax+h*p.dnx+v*p.dvx;
 out.y=p.dy+u*p.day+h*p.dny+v*p.dvy;
 out.z=p.dz+u*p.daz+h*p.dnz+v*p.dvz;
 return out;
}
function resetHeron(){
 for(const a of paperBird.joints)a.t=a.target=a.rate=a.value=0;
 paperBird.passengers.length=0;paperBird.launch=null;
 paperBird.turning=paperBird.borrowed=false;paperBird.gate=0;paperBird.flight=null;airborneShoal=false;
 poseHeron();
}
function shiftHeron(values){
 for(const b of paperBird.joints){
   const t=values[b.name]??b.target;
   b.t=b.target=sat(t);b.value=ss(0,1,b.t);b.rate=0;
 }
 paperBird.turning=false;paperBird.launch=null;poseHeron();
}
movingShoal=(x,y,z,r)=>{
 for(const p of paperBird.pages){
   if(x+r<p.x0||x-r>p.x1||z+r<p.z0||z-r>p.z1||y+r<p.y0||y-r>p.y1||nCand>4088)continue;
   cand[nCand++]=-1-p.face;cand[nCand++]=-2-p.face;
 }
};
resetHeron();
