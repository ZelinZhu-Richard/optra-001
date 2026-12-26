/* A pilot fish can read a path through the streets. The graph follows
   the same water volume as the echo, inflated by the radius of Minnow.
   Diagonals through a corner are rejected. Shortcuts are tested against
   the actual roofs, columns, sea floor and usable depth. */
const FIN_CLEAR=BELL_RADIUS+.87;
function cellAtSea(g,u,out={}){
 out.x=g.x0+(u%g.nx+.5)*g.pitch;
 out.y=-(Math.floor(u%g.slab/g.nx)-.5)*g.pitch;
 out.z=g.z0+(Math.floor(u/g.slab)+.5)*g.pitch;
 return out;
}
function cellOfSea(g,p){
 const i=clamp(Math.floor((p.x-g.x0)/g.pitch),1,g.nx-2);
 const j=clamp(Math.floor(-p.y/g.pitch)+1,1,g.ny-2);
 const k=clamp(Math.floor((p.z-g.z0)/g.pitch),1,g.nz-2);
 return i+j*g.nx+k*g.slab;
}
function keelMap(map){
 if(map.keel)return map.keel;
 const grid=acousticGrid(map);
 const {n,nx,slab,active,index}=grid,open=new Uint8Array(n),p={},h={};
 let count=0;
 for(let j=0;j<active;j++){
    const u=index[j];cellAtSea(grid,u,p);
    if(nearestStone(map,p,FIN_CLEAR,h).d>=FIN_CLEAR){open[u]=1;count++;}
 }
 const moves=[];
 for(const dz of [-slab,0,slab])for(const dy of [-nx,0,nx])for(const dx of [-1,0,1]){
    const faces=[dx,dy,dz].filter(Boolean);
    if(!faces.length)continue;
    const check=faces.length===3?[...faces,dx+dy,dy+dz,dx+dz]:faces.length===2?faces:[];
    moves.push({delta:dx+dy+dz,weight:Math.sqrt(faces.length)*(dy?1.06:1),check});
 }
 return map.keel={grid,open,moves,count,cost:new Float64Array(n),
    parent:new Int32Array(n),seen:new Uint32Array(n),closed:new Uint32Array(n),search:0};
}
function nearestKeel(map,p){
 const {grid:g,open}=keelMap(map);
 const cell=cellOfSea(g,p),q={};
 let best=-1,d=Infinity;
 for(let r=0;r<=4;r++){
    for(let k=-r;k<=r;k++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
       if(Math.max(Math.abs(i),Math.abs(j),Math.abs(k))!==r)continue;
       const u=cell+i+g.nx*j+g.slab*k;
       if(!open[u])continue;
       const c=distanceTo(cellAtSea(g,u,q),p);
       if(c<d&&clearWater(map,p,q,BELL_RADIUS-.02)===1){d=c;best=u;}
    }
    if(best>=0&&d<(r+.5)*g.pitch)return best;
 }
 return best;
}
// Shared by the open-water route planner and the island echo.
// Duplicate entries are cheap. Each caller closes a node on its first pop.
function nearestQueue(){
 const heap=[];
 function put(u,score){
    let k=heap.length;
    while(k>0){
       const h=(k-1)>>1;
       if(heap[h].score<=score)break;
       heap[k]=heap[h];k=h;
    }
    heap[k]={score,u};
 };
 function take(){
    const u=heap[0].u,last=heap.pop();
    if(heap.length){
       let k=0;
       while(k*2+1<heap.length){
          let h=k*2+1;
          if(h+1<heap.length&&heap[h+1].score<heap[h].score)h++;
          if(last.score<=heap[h].score)break;
          heap[k]=heap[h];k=h;
       }
       heap[k]=last;
    }
    return u;
 }
 return {put,take,get length(){return heap.length;}};
}
function keelSearch(map,from,target,trace={}){
 const end={x:target.x,y:target.y,z:target.z};
 trace.cells=0;
 if(clearWater(map,from,end,BELL_RADIUS+.02)===1)return [end];
 const m=keelMap(map),{grid:g,open,moves,cost,seen,closed,parent}=m;
 if(++m.search>=0xffffffff){m.search=1;closed.fill(0);seen.fill(0);}
 const tag=m.search;
 const a=nearestKeel(map,from),b=nearestKeel(map,end);
 if(a<0||b<0)return [];
 const goal=cellAtSea(g,b),v={};
 const heap=nearestQueue();
 const add=(u,c,before)=>{
    seen[u]=tag;cost[u]=c;parent[u]=before;
    // A slight bias toward the goal keeps a detour local on a flat shelf.
    const score=c+1.092*distanceTo(cellAtSea(g,u,v),goal)/g.pitch;
    heap.put(u,score);
 };
 add(a,0,-1);
 while(heap.length){
    const u=heap.take();
    if(u===b)break;
    if(closed[u]===tag)continue;
    closed[u]=tag;trace.cells++;
    outer:for(const step of moves){
       const w=u+step.delta;
       if(!open[w]||closed[w]===tag)continue;
       const value=cost[u]+step.weight;
       if(seen[w]===tag&&value>=cost[w])continue;
       for(const side of step.check)if(!open[u+side])continue outer;
       add(w,value,u);
    }
 }
 if(seen[b]!==tag)return [];
 const reverse=[end];
 let at=b;
 while(at!==-1){
    reverse.push(cellAtSea(g,at));at=parent[at];
 }
 const path=[];
 let p=from;
 for(let j=reverse.length-1;j>=0;){
    let k=0;
    while(k<j&&clearWater(map,p,reverse[k],FIN_CLEAR-.28)<1)k++;
    const next=reverse[k];
    // A narrow opening in the grid can be too tight for the actual hull.
    if(clearWater(map,p,next,BELL_RADIUS-.04)<1)return [];
    path.push(next);p=next;j=k-1;
 }
 return path;
}
