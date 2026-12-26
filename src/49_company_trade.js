/* Roofs are also a low route onto the real eaves. Give their canvas
   and their counters the same collision queries as a bridge. Keep a
   corridor beside the entrance, under each thermal and at each bell. */
const CREW_SHOPS=[
 ['maps','fish','maps','flowers'],['fruit','flowers','fish','fruit'],
 ['bread','bread','fruit','bread'],['books','flowers','books','flowers'],
 ['kites','kites','flowers','maps'],['iron','fish','iron','fruit'],
 ['books','maps','fruit','maps'],['iron','books','maps','iron']
];
function crewTownStalls(f){
 for(const p of f.houses){
    const i=p.town,t=CREW_QUARTERS[i],y=p.base;
    if(Math.abs(t.x-p.x)>t.w*.5||Math.abs(t.z-p.z)>t.d*.5||Math.abs(y-t.y)>.16)continue;
    const type=CREW_SHOPS[i][p.palette],yaw=-p.yaw;
    const w=Math.min(4.813,p.w*.564),n=p.palette%2?-1:1;
    if(w<3.124)continue;
    for(const d of p.w>=8?[n,-n]:[0]){
       const span=d*(p.w-w)*.465;
       const origin=crewPoint({...p,yaw},span,p.base-p.y,-p.d*.5);
       const mid=crewPoint({...origin,yaw},0,0,-1.677);
       if(f.stops.some(a=>crewGap(a,mid)<w*.5+5.936))continue;
       if(i===0&&Math.abs(mid.z-231)<w*.5+1.12)continue;
       if(f.gusts.some(a=>crewGap(a,mid)<a.r+w*.5+.43))continue;
       if(f.beams.some(a=>crewGap(a,mid)<w*.5+1.338))continue;
       if(f.stalls.some(a=>crewGap(a,mid)<w+1.72))continue;
       const points=[-1,0,1].flatMap(sign=>[.33,1.73,3.17].map(z=>
          crewPoint({...origin,yaw},sign*w*.5,0,-z)));
       if(points.some(a=>Math.abs(f.floor(a.x,a.z,y+1.641)-y)>.241))continue;
       if(points.some(a=>f.solids.some(s=>s.static&&s.id!==p.slab&&s.y>y+.15&&
          s.extra!==p&&crewWithin(s,a.x,a.z,.786))))continue;
       const counter=crewPoint({...origin,yaw},0,0,-2.216);
       const ridge=crewPoint({...origin,yaw},0,0,-1.581);
       f.zone=i;
       const base=crewBlock(f,counter.x,y+1.041,counter.z,w-.496,1.164,
          {kind:'counter',base:y,yaw:p.yaw,bevel:.083});
       const top=crewBlock(f,ridge.x,y+3.721,ridge.z,w+.111,3.162,
          {kind:'awningCloth',deep:.114,slopeZ:-.247,yaw:p.yaw});
       const stall={...origin,id:f.stalls.length,palette:p.palette,w,yaw,shop:p.id,town:i,type,base:base.id,top:top.id};
       stall.stamp=CREW_STAMPS.findIndex(k=>k.type===type);
       stall.desk=crewPoint(stall,0,0,-3.773);
       p.stall=stall;f.stalls.push(stall);
       break;
    }
 }
}
