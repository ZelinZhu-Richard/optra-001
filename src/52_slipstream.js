/* Completing a run closes a seam. In its wake a stream of air follows a
   cubic through the three kite stations and on toward a real destination.
   The same field moves the glider, particles, loose paper and wind sight. */
const silkPaths=silkRuns.map(({start:[x,z],path},r)=>{
 const out=[[115,36,88],[-186,78,34],[4,132,-51]][r];
 const points=[[x,groundAt(x,z)+2.3,z],...path.map(([a,b,c])=>[a,b-9.5,c]),out];
 const segments=[],bbox=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
 const at=(s)=>{
    const i=Math.min(3,Math.floor(s)),t=s-i;
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(4,i+2)];
    return a.map((v,j)=>b[j]+.5*t*(c[j]-v+t*(2*v-5*b[j]+4*c[j]-d[j]+t*(3*(b[j]-c[j])+d[j]-v))));
 };
 const n=32;
 let length=0;
 for(let i=0;i<n;i++){
    const a=at(4*i/n),b=at(4*(i+1)/n);
    for(let j=0;j<3;j++){
       bbox[j]=Math.min(bbox[j],a[j]-11,b[j]-11);
       bbox[j+3]=Math.max(bbox[j+3],a[j]+11,b[j]+11);
    }
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],d=Math.hypot(u,v,w);
    segments.push({x:a[0],y:a[1],z:a[2],tx:u/d,ty:v/d,tz:w/d,d,start:length});
    length+=d;
 }
 return {at,segments,bbox,length};
});
function silkCurrent(x,y,z,o,mask){
 for(let r=0;r<silkPaths.length;r++){
   if(!(mask&1<<r))continue;
   const {bbox:b,segments,length}=silkPaths[r];
   if(x<b[0]||y<b[1]||z<b[2]||x>b[3]||y>b[4]||z>b[5])continue;
   let l=100,t=null,u=0,rx=0,ry=0,rz=0;
   for(const s of segments){
     const dx=s.x-x,dy=s.y-y,dz=s.z-z;
     if(Math.abs(dx)>17||Math.abs(dz)>17)continue;
     const f=clamp(-dx*s.tx-dy*s.ty-dz*s.tz,0,s.d);
     const a=dx+s.tx*f,b=dy+s.ty*f,c=dz+s.tz*f;
     const d=a*a+b*b+c*c;
     if(d>=l)continue;
     l=d;t=s;u=s.start+f;rx=a;ry=b;rz=c;
   }
   if(!t)continue;
   const k=(1-ss(16,100,l))*(1-ss(length-7,length+2,u));
   const speed=21-9*ss(length-16,length,u);
   o.x=lerp(o.x,t.tx*speed+rx*2.25,k);
   o.z=lerp(o.z,t.tz*speed+rz*2.25,k);
   o.lift=lerp(o.lift,t.ty*speed+ry*2.03+1.91,k);
   o.silk=k;o.run=r;
   return;
 }
}
