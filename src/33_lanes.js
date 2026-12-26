/* Footpaths for the residents. Everyone travels on the same folded
   triangles as the player. Each small neighbourhood has a walkable
   component and six public stops. Lanes are built once on first visit. */
const wards=[
 {name:'Flyleaf Beach',x:6,z:171,ports:[[-4,184],[8,168],[-3,164],[15,176],[-6.25,174.5],[4,183]]},
 {name:'Dog-Ear market',x:134,z:65,ports:[[120,62],[122,75],[138,78],[146,60],[128,50],[146,68]]},
 {name:'The Upper Spills',x:-72,z:-33,ports:[[-74,-27],[-64,-32],[-77,-45],[-65,-19],[-80,-34],[-67,-43]]},
 {name:'Poppy Hill',x:42,z:132,ports:[[37,134],[52,146],[27,122],[41,119],[55,133],[31,139]]},
 {name:'Far Lanterns',x:51,z:-147,ports:[[40,-141],[57,-147],[55,-163],[58,-133],[45,-154],[36,-145]]},
 {name:'Vellum Row',x:159,z:-59,ports:[[163,-58],[150,-66],[164,-45],[178,-54],[146,-52],[162,-72]]},
 {name:'The Reed Beds',x:-19,z:100,ports:[[-18,92],[-21,111],[-31,93],[-27,103],[-7,107],[-9,95]]},
 {name:'The Old Road',x:36,z:74,ports:[[39,69],[31,86],[24,72],[50,73],[28,61],[45,82]]},
 {name:'Chimney Lane',x:-67,z:-133,ports:[[-60,-133],[-74,-131.25],[-77,-137],[-49,-135],[-76,-120],[-58,-146]]},
 {name:'The Spine',x:23,z:5,ports:[[23,4],[12,4],[34,10],[27,-4],[10,-1],[19,13]]}
];
const streets=[],laneSpacing=1.75,laneSpan=11;
function buildLanes(r){
 const ward=wards[r],nodes=[],grid=new Map(),edges=[];
 const {x:cx,z:cz}=ward;
 const lots=HOMES.filter(h=>Math.abs(h.x-cx)<27&&Math.abs(h.z-cz)<27);
 const blockers=[];
 const add=(x,z,r)=>{
    if(Math.abs(x-cx)<22+r&&Math.abs(z-cz)<22+r)blockers.push({x,z,r:r*r});
 };
 for(const [x,,z] of COPSES)add(x,z,.88);
 for(const o of PLANTS)add(o.x,o.z,o.kind==='tree'?.97:o.r+.47);
 for(const [x,z] of [...MATCHBOOKS,...RACKS])add(x,z,1.42);
 for(const [x,z] of PINWHEELS)add(x,z,.61);
 for(const {x,z} of guardiansHome)add(x,z,2.41);
 for(const site of MAIL)add(site.x+.58,site.z,2.15);
 add(GRATE.x,GRATE.z,2.21);
 const lc=lots.map(h=>({...h,c:Math.cos(h.yaw),s:Math.sin(h.yaw)}));
 function friendly(x,z,y){
    if(y<.84||waterAt(x,z)>y-.13||slopeAt(x,z)<.837)return false;
    for(const q of blockers)if((q.x-x)**2+(q.z-z)**2<q.r)return false;
    for(const h of lc){
       const u=x-h.x,v=z-h.z;
       if(Math.abs(u*h.c-v*h.s)<h.w+.86&&Math.abs(v*h.c+u*h.s)<h.d+1.03)return false;
    }
    // Include the courier's step and shoulder clearance.
    return !nearSurface(x,y+.61,z,.439)&&!nearSurface(x,y+1.39,z,.468);
 }
 const w=laneSpan*2+1;
 for(let i=-laneSpan;i<=laneSpan;i++)for(let j=-laneSpan;j<=laneSpan;j++){
    const x=cx+i*laneSpacing,z=cz+j*laneSpacing,y=groundAt(x,z);
    if(!friendly(x,z,y))continue;
    const id=(j+laneSpan)*w+i+laneSpan;
    const q={x,y,z,i,j,id,cell:cellOf(x,z),roof:under(x,y+1.4,z),links:[]};
    nodes.push(q);grid.set(id,q);
 }
 function across(a,b){
    if(Math.abs(a.y-b.y)>1.09)return;
    let y=a.y;
    const cells=[a.cell];
    for(let i=1;i<=4;i++){
       const u=i*.25,x=lerp(a.x,b.x,u),z=lerp(a.z,b.z,u),g=groundAt(x,z);
       if(Math.abs(g-y)>.36||i<4&&!friendly(x,z,g))return;
       const c=cellOf(x,z);if(c!==cells.at(-1))cells.push(c);
       y=g;
    }
    const d=distanceTo(a,b);
    const e={a,b,d,cells};
    edges.push(e);a.links.push({...e,to:b});b.links.push({...e,to:a});
 }
 for(const a of nodes)for(const step of [1,w,w+1,w-1]){
    const b=grid.get(a.id+step);
    if(!b||Math.abs(a.i-b.i)>1)continue;
    if(b.i!==a.i&&b.j!==a.j&&(!grid.has(a.id+w)||!grid.has(a.id+b.i-a.i)))continue;
    across(a,b);
 }
 let main=[];
 for(const a of nodes){
    if(a.seen)continue;
    const list=[a];a.seen=true;
    for(const p of list)for(const {to} of p.links)if(!to.seen){list.push(to);to.seen=true;}
    if(list.length>main.length)main=list;
 }
 for(const p of main)p.main=true;
 const ports=[];
 const nearest=(x,z,avoid=0)=>{
    let d=Infinity,best;
    for(const q of main){
       const v=(x-q.x)**2+(z-q.z)**2;
       if(v<d&&(!avoid||ports.every(p=>horiz(p,q)>avoid))){d=v;best=q;}
    }
    return best;
 };
 for(const [x,z] of ward.ports)ports.push(nearest(x,z,4.4)||nearest(x,z));
 return {r,ward,nearest,ports,grid,nodes:main,edges:edges.filter(e=>e.a.main)};
}
function streetAt(r){
 if(!streets[r])streets[r]=buildLanes(r);
 return streets[r];
}

const cellAlarm=i=>cFire[i]>.06||cHot[i]>.18;
const dangerAt=i=>cellAlarm(i)?2:
  cellAlarm(i+1)||cellAlarm(i-1)||cellAlarm(i+N)||cellAlarm(i-N)?1:0;
function laneDanger(edge){
 let v=0;
 for(const i of edge.cells)v=Math.max(v,dangerAt(i));
 return v;
}
/* A* over world-space lengths. A neighbour in burning grass cannot be
   entered. A walker caught on a hot cell can leave it. Rain penalises
   open, slick stretches and uphill effort. A soft reservation keeps
   two residents from picking exactly the same footfalls. */
let wayStamp=0;
function walkRoute(start,end,peers=[],self=null){
 if(!start||!end||!start.main||!end.main||start===end)return [];
 const stamp=++wayStamp,heap=[],wet=SKY.rain;
 function push(q){
    let i=heap.length;
    heap.push(q);
    while(i>0){
       const j=(i-1)>>1;if(heap[j].score<=q.score)break;
       heap[i]=heap[j];i=j;
    }
    heap[i]=q;
 }
 function pop(){
    const q=heap[0],a=heap.pop();
    if(!heap.length)return q;
    let i=0;
    while(2*i+1<heap.length){
       let j=i*2+1;
       if(j+1<heap.length&&heap[j+1].score<heap[j].score)j++;
       if(a.score<=heap[j].score)break;
       heap[i]=heap[j];i=j;
    }
    heap[i]=a;return q;
 }
 start.g=0;start.stamp=stamp;start.parent=null;push({q:start,score:0});
 const escaping=cellAlarm(start.cell);
 while(heap.length){
    const a=pop().q;
    if(a.done===stamp)continue;
    if(a===end){
       const list=[];
       for(let p=end;p!==start;p=p.parent)list.push(p.arrival);
       return list.reverse();
    }
    a.done=stamp;
    for(const e of a.links){
       const b=e.to;
       if(b.done===stamp)continue;
       const fire=laneDanger(e);
       if(fire===2&&(!escaping||e.cells.some(i=>i!==start.cell&&cellAlarm(i))))continue;
       const up=Math.max(0,b.y-a.y),damp=cWet[b.cell];
       let g=a.g+e.d*(1+wet*(b.roof?0:.38)+.74*damp)+up*.59+(fire===1?6:fire===2?39:0);
       for(const p of peers){
          if(p===self)continue;
          const h=(p.x-b.x)**2+(p.z-b.z)**2;
          if(h<5)g+=(5-h)*1.5;
          if(p.course?.[0]?.to===b)g+=3.4;
       }
       if(b.stamp===stamp&&g>=b.g)continue;
       b.stamp=stamp;b.parent=a;b.arrival=e;b.g=g;
       push({q:b,score:g+distanceTo(b,end)});
    }
 }
 return [];
}
