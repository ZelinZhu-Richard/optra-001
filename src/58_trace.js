/* The postcard, route film and sky lanterns all honour the same breaks.
   A rescue should never become an invented flight across the water. */
const breakInTrack=(p,q)=>q[4]||Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>25;

function readTrace(track){
 const legs=[],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 let total=0,part=0;
 for(let j=1;j<track.length;j++){
    const a=track[j-1],b=track[j];
    if(breakInTrack(a,b)){part++;continue;}
    const d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    if(d<.03)continue;
    for(let i=0;i<3;i++){
       lo[i]=Math.min(lo[i],a[i],b[i]);hi[i]=Math.max(hi[i],a[i],b[i]);
    }
    legs.push({a,b,part,d,start:total});total+=d;
 }
 if(!legs.length)return null;
 return {legs,total,mid:lo.map((v,i)=>(hi[i]+v)*.5),span:lo.map((v,i)=>hi[i]-v)};
}
function onTrace(path,meters){
 const legs=path.legs,s=clamp(meters,0,path.total);
 let from=0,to=legs.length-1;
 while(from<to){
  const j=(from+to)>>>1;
  if(legs[j+1].start<=s)from=j+1;else to=j;
 }
 const {a,b,d,start,part}=legs[from],u=sat((s-start)/d);
 return {x:lerp(a[0],b[0],u),y:lerp(a[1],b[1],u),z:lerp(a[2],b[2],u),kind:b[3],part};
}
/* Smooth the camera’s target over distance. The plane itself follows the
   measured line, even on a very short switchback. */
function traceCenter(path,s,reach){
 let x=0,y=0,z=0;
 for(let i=-6;i<=6;i++){
  const q=onTrace(path,s+i*reach/6),w=(7-Math.abs(i))/49;
  x+=q.x*w;y+=q.y*w;z+=q.z*w;
 }
 return {x,y,z};
}
function traceFacing(path,s,p){
 const a=onTrace(path,s-4),b=onTrace(path,s+5);
 const left=a.part===p.part?a:p,right=b.part===p.part?b:p;
 const dx=right.x-left.x,dy=right.y-left.y,dz=right.z-left.z;
 const run=Math.hypot(dx,dz);
 return {yaw:run<.25?0:Math.atan2(-dx,-dz),pitch:clamp(Math.atan2(dy,run),-.49,.68)};
}
