/* The Long Fold is the low-climbing route. A player may ask a paper swallow
   to scout it. Project in 3D so the trail never switches to a route overhead. */
const POSTROAD=[...LOWPATH,...MIDPATH,...HIGHPATH,[LAMP.x,LAMP.z,LAMP.y-1.84]].map(
 ([x,z,y],i)=>({x,z,y,i,d:0}));
for(let i=1;i<POSTROAD.length;i++){
 const a=POSTROAD[i-1],b=POSTROAD[i];b.d=a.d+distanceTo(a,b);
}
const bridgeAt=POSTROAD[LOWPATH.length-1].d;
const plankAt=POSTROAD[LOWPATH.length+MIDPATH.length+17].d;
function roadPoint(d){
 let i=1;
 while(i<POSTROAD.length-1&&POSTROAD[i].d<d)i++;
 const a=POSTROAD[i-1],b=POSTROAD[i],u=sat((d-a.d)/Math.max(b.d-a.d,.001));
 const x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u);
 return {x,z,y:Math.max(groundAt(x,z),lerp(a.y,b.y,u)),yaw:Math.atan2(a.x-b.x,a.z-b.z),d};
}
function roadGuide(p){
 let gap=Infinity,best=0;
 for(let i=1;i<POSTROAD.length;i++){
  const a=POSTROAD[i-1],b=POSTROAD[i],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
  const u=sat(((p.x-a.x)*x+(p.y-a.y)*y*1.85+(p.z-a.z)*z)/(x*x+y*y*1.85+z*z||1));
  const xx=p.x-a.x-u*x,yy=p.y-a.y-u*y,zz=p.z-a.z-u*z;
  const q=xx*xx+yy*yy*1.85+zz*zz;
  if(q<gap){gap=q;best=lerp(a.d,b.d,u);}
 }
 const dist=Math.sqrt(gap),look=lerp(6.6,0,ss(6,16,dist));
 const point=roadPoint(Math.min(best+look,POSTROAD.at(-1).d));
 const edge1=best-bridgeAt,edge2=best-plankAt;
 point.leg=dist>12?'return':edge1>-8&&edge1<13?'gutter':edge2>-9&&edge2<15?'flue':distanceTo(p,GATE)<13?'thorns':'road';
 point.behind=dist;point.total=POSTROAD.at(-1).d;point.at=best;
 return point;
}
const nearGate=()=>distanceTo(P,GATE)<12&&PLANTS.some(q=>q.kind==='thicket'&&!q.gone&&horiz(q,GATE)<4);

/* The western chimneys have no waymarks on the main road. Small gilt
   stepping stones show the safe inside lane by the cottages, from the
   fire landing to the wall below the high path. */
function westLane(phi){
 const knots=[[154,63.9],[161,65.31],[164,66.7],[170,69.85],[173,70.69],[175.5,72.85],
    [184,72.88],[191,73.18],[196,71.72],[207,71.4],[210,70.52]];
 let k=1;while(k<knots.length-1&&phi>knots[k][0])k++;
 const a=knots[k-1],b=knots[k];
 return pol(phi,lerp(a[1],b[1],sat((phi-a[0])/(b[0]-a[0]))));
}
const westernStones=Array.from({length:36},(_,i)=>{
 const angle=162+i*48/35;
 const [x,z]=westLane(angle),[u,v]=westLane(angle+.2);
 return {x,z,y:groundAt(x,z),yaw:i===35?Math.atan2(x,z+45):Math.atan2(x-u,z-v)};
});
