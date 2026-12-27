/* A ribbon of folded silk. Three selvages share a stitched spine.
   Positions and velocities are in metres in the island frame. Every
   step moves the pins, collar and bag together, including through rolls.
   The cloth only reads the traveler. Nothing here advances the walk. */
const bookmarkLength=1.654,bookmarkHalf=.082,bookmarkCount=17;
function makeBookmark(n=bookmarkCount){
 const cols=n+1,h=bookmarkLength/n,w=bookmarkHalf;
 const count=cols*3,p=new Float64Array(count*3);
 const links=[],inv=new Float64Array(count).fill(1);
 for(let row=0;row<=2;row++){
    for(let j=0;j<cols;j++){
       const i=j+cols*row;
       inv[i]=j===0?0:j<3?.42:1;
       const add=(k,len,tension)=>{
          const m=inv[i]+inv[k];
          if(!m)return;
          links.push(3*i,3*k,len,inv[i]*tension/m,inv[k]*tension/m);
       };
       if(j)add(i-1,h,1);
       if(row)add(i-cols,w,1);
       if(row&&j)add(i-cols-1,Math.hypot(h,w),.64);
       if(row&&j<n)add(i-cols+1,Math.hypot(h,w),.64);
       if(j>=2)add(i-2,2*h,.263);
       if(row===2)add(j,2*w,.438);
       if(j>=4)add(i-4,4*h,.027);
    }
 }
 // Warps tied to the knot stop long rows from stretching like rubber.
 for(let row=0;row<=2;row++)for(let j=3;j<cols;j++){
    const i=cols*row;
    links.push(3*(i+j),3*i,-j*h,1,0);
 }
 return {n,cols,h,w,p,previous:p.slice(),v:p.slice(),edges:new Float64Array(links),
    from:new THREE.Vector3(),to:new THREE.Vector3(),point:new THREE.Vector3(),
    before:new THREE.Quaternion(),after:new THREE.Quaternion(),spin:new THREE.Quaternion(),
    body:new THREE.Matrix4(),scale:new THREE.Vector3(),air:new THREE.Vector3(),velocity:new THREE.Vector3(),
    time:0,phase:0,ready:false};
}

function bookmarkWeave(s,backward){
 const p=s.p,links=s.edges,k=backward?-5:5;
 for(let j=backward?links.length-5:0;j>=0&&j<links.length;j+=k){
    const a=links[j],b=links[j+1],h=links[j+2];
    const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=x*x+y*y+z*z;
    if(d<1e-11||h<0&&d<h*h)continue;
    const length=1-Math.abs(h)/Math.sqrt(d);
    const u=links[j+3]*length,w=links[j+4]*length;
    p[a]+=u*x;p[a+1]+=u*y;p[a+2]+=u*z;
    p[b]-=w*x;p[b+1]-=w*y;p[b+2]-=w*z;
 }
}
// A rounded bag keeps the scarf from changing sides through an edge.
// Resolve the deepest inside case along the nearest face, with a stable
// tie break at the cover seam. The collar is a separate capsule.
function bookmarkContact(s,floor){
 const m=s.body.elements,p=s.p;
 for(let j=0;j<p.length;j+=3){
    if(j%(3*s.cols)===0)continue;
    const ox=p[j]-m[12],oy=p[j+1]-m[13],oz=p[j+2]-m[14];
    let x=ox*m[0]+oy*m[1]+oz*m[2],y=ox*m[4]+oy*m[5]+oz*m[6],z=ox*m[8]+oy*m[9]+oz*m[10];
    let touched=false;
    if(z>.028&&z<.441&&y>-.024&&y<.422&&x>-.29&&x<.33){
       const dx=x-clamp(x,-.206,.246),dy=y-clamp(y,.084,.341),dz=z-clamp(z,.094,.347);
       const d=dx*dx+dy*dy+dz*dz;
       if(d<.062*.062){
          if(d>1e-10){
             const k=.062/Math.sqrt(d)-1;
             x+=dx*k;y+=dy*k;z+=dz*k;
          }else if(.246-x<.347-z&&.246-x<.341-y)x=.308;
          else if(x+.206<.347-z&&x+.206<.341-y)x=-.268;
          else if(.341-y<.347-z)y=.403;
          else z=.409;
          touched=true;
       }
    }
    if(Math.abs(x)<.397&&y<1.077&&y>-.844&&Math.abs(z)<.269){
       const hat=y>.719,head=y>.518;
       const dx=x/(hat?1.47:1),dz=z+(head?.018:0),dy=y-clamp(y,-.506,hat?.827:head?.733:.361);
       const d=dx*dx+dy*dy+dz*dz,r=hat?.246:head?.213:y<.035?.255:.201;
       if(d<r*r){
          const k=r/Math.sqrt(Math.max(1e-10,d))-1;
          x+=k*x;y+=k*dy;z+=k*dz;touched=true;
          if(d<1e-10)z=r;
       }
    }
    if(touched){
       p[j]=m[12]+x*m[0]+y*m[4]+z*m[8];
       p[j+1]=m[13]+x*m[1]+y*m[5]+z*m[9];
       p[j+2]=m[14]+x*m[2]+y*m[6]+z*m[10];
    }
    if(p[j+1]<floor)p[j+1]=floor;
 }
}
function bookmarkKnot(s,build=false){
 const {p,cols,h,w}=s,m=s.body.elements;
 const end=build?cols:1;
 for(let row=0;row<3;row++)for(let j=0;j<end;j++){
    const i=3*(cols*row+j),k=(1-row)*w,t=j*h;
    const x=.115+.659*k+.361*t,y=.478+.752*k-.273*Math.max(0,t-.29),z=.161+t*.899;
    p[i]=m[12]+x*m[0]+y*m[4]+z*m[8];
    p[i+1]=m[13]+x*m[1]+y*m[5]+z*m[9];
    p[i+2]=m[14]+x*m[2]+y*m[6]+z*m[10];
 }
}
function bookmarkForces(s,h,wet,calm){
 const {p,v,cols,air}=s,m=s.body.elements;
 const flow=Math.min(26,air.length()),rush=ss(2,19,flow);
 s.phase+=h*(4+9.7*rush);
 const speed=Math.min(2.23,flow*.146);
 const k=(.45+.88*speed)*(1-.61*wet)*(calm?.14:1);
 const flutter=k*2.511,flap=flutter*1.034;
 const slip=Math.exp(-h*(3.19+wet*2.376+4.01*rush));
 const drift=1-slip;
 const ax=m[0],az=m[2],u=s.velocity;
 const xwind=air.x*ax+air.z*az+air.y*m[1],back=m[8]*air.x+m[9]*air.y+m[10]*air.z;
 const avoid=clamp(-back-.12,0,8);
 // Air divides at the neck. Let it turn the free end toward the
 // leeward side even on a run directly into the wind.
 const side=clamp(.708*(xwind+1.84),-1,1);
 const wing=ss(.2,4.8,flow);
 const out=side*(.827+avoid*.634+1.526*wing+.281*Math.max(0,back));
 for(let j=1;j<cols;j++){
    const f=j/s.n,angle=s.phase-7.54*f;
    const lift=Math.sin(angle)+.456*Math.sin(2.42*angle+s.phase*.19);
    const arch=ss(.456,.07,f);
    const y=-(.97+wet*1.22)*(1-.44*rush)+1.03*wing+1.524*arch+flap*lift*(.239+1.61*f);
    const x=out+.268+flutter*Math.cos(angle*.62)*(.31+f);
    const z=avoid*1.094+2.18+2.62*arch+.52*lift;
    // The first four stitches bow over the packet before meeting the
    // full crosswind. On fast turns this protects its top corner.
    const loose=1-.821*arch;
    const wx=air.x*loose+u.x+ax*x+m[4]*y+m[8]*z;
    const wy=air.y*loose+u.y+m[1]*x+m[5]*y+m[9]*z;
    const wz=air.z*loose+u.z+az*x+m[6]*y+m[10]*z;
    for(let r=0;r<3;r++){
       const i=(cols*r+j)*3,tw=(1-r)*k*f*.541;
       v[i]=v[i]*slip+(wx+tw)*drift;
       v[i+1]=v[i+1]*slip+(wy+tw*lift)*drift-h*(7.23+wet*3.7);
       v[i+2]=v[i+2]*slip+(wz-tw)*drift;
       p[i]+=v[i]*h;p[i+1]+=v[i+1]*h;p[i+2]+=v[i+2]*h;
    }
 }
}

function moveBookmark(s,body,wind,floor,wet,dt,calm=false){
 const {p,v,from,to,previous,point,before,after,velocity}=s;
 body.decompose(to,after,s.scale);
 if(s.ready&&!dt&&to.distanceToSquared(from)<1e-8&&Math.abs(after.dot(before))>.999999)return;
 const reset=Math.abs(before.dot(after))<.68||!s.ready||dt>.154||!(dt>0)||from.distanceToSquared(to)>Math.max(1.1,dt*71)**2;
 if(reset){
    from.copy(to);before.copy(after);v.fill(0);s.phase=0;s.time=0;
    s.body.makeRotationFromQuaternion(after).setPosition(to);
    bookmarkKnot(s,true);
    bookmarkContact(s,floor);
    s.ready=true;dt=1/120;
 }
 const travel=before.angleTo(after);
 const steps=Math.max(1,Math.ceil(dt*110),Math.ceil(travel/.12)),h=Math.max(.001,dt/steps);
 velocity.subVectors(to,from).multiplyScalar(1/(steps*h)).clampLength(0,55);
 s.air.copy(wind).sub(velocity).clampLength(0,24);
 for(let j=1;j<=steps;j++){
    const blend=j/steps;
    s.spin.slerpQuaternions(before,after,blend);
    point.lerpVectors(from,to,blend);
    s.body.makeRotationFromQuaternion(s.spin).setPosition(point);
    previous.set(p);
    bookmarkKnot(s);
    bookmarkForces(s,h,wet,calm);
    for(let k=0;k<7;k++){
       bookmarkWeave(s,(k&1)===0);
       if(!(k&1))bookmarkContact(s,floor);
    }
    // Finish from knot to tip. Each row can give by 2.5 percent
    // before the next stitch takes the load. Restore width, then
    // separate the fabric and the bag one last time.
    for(let f=0;f<3;f++){
       for(let j=1;j<s.cols;j++){
          for(let r=0;r<3;r++){
             const i=(j+r*s.cols)*3;
             const x=p[i]-p[i-3],y=p[i+1]-p[i-2],z=p[i+2]-p[i-1],len=Math.sqrt(x*x+y*y+z*z);
             if(len<s.h*1.025)continue;
             const t=s.h*1.025/len-1;
             p[i]+=x*t;p[i+1]+=y*t;p[i+2]+=z*t;
          }
          for(let r=0;r<2;r++){
             const i=(j+r*s.cols)*3,a=i+s.cols*3;
             const x=p[i]-p[a],y=p[i+1]-p[a+1],z=p[i+2]-p[a+2],len=Math.sqrt(x*x+y*y+z*z);
             if(len<.01)continue;
             const t=.5*(s.w/len-1);
             p[i]+=x*t;p[i+1]+=y*t;p[i+2]+=z*t;
             p[a]-=x*t;p[a+1]-=y*t;p[a+2]-=z*t;
          }
       }
       bookmarkContact(s,floor);
    }
    for(let i=0;i<p.length;i+=3){
       const x=p[i]-previous[i],y=p[i+1]-previous[i+1],z=p[i+2]-previous[i+2];
       const inv=1/Math.max(h,Math.sqrt(x*x+y*y+z*z)/57);
       v[i]=x*inv;v[i+1]=y*inv;v[i+2]=z*inv;
    }
    s.time+=h;
 }
 from.copy(to);before.copy(after);
}
