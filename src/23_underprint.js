/* The Underprint. Turn the page over. Each raised fold on the front
   leaves a hollow behind it. Positions and velocities stay in metres,
   positive y up, with the underside of the water at y=0. */
const PRESS_SPAN=240,PRESS_STEP=3,PRESS_SIDE=161,DIVE_EDGE=220;
const cellarIndex=(i,j)=>i+PRESS_SIDE*j;
const pressCoord=i=>i*PRESS_STEP-PRESS_SPAN;
const pressCell=x=>clamp(Math.floor((x+PRESS_SPAN)/PRESS_STEP),0,PRESS_SIDE-2);
const bathBin=(i,j)=>i+j*80;
const bathBlock=v=>clamp(Math.floor((v+PRESS_SPAN)/8),0,59);
const bathFloor=(x,z)=>{
 const h=groundAt(-x,z),r=Math.hypot(x,z);
 const ripple=(fbm(x*.051+29,z*.051)-.5)*5.8;
 const sheet=-31.64-h*.855+ripple;
 return lerp(sheet,4,ss(203,235,r));
};
function makeBasin(fn=bathFloor){
 const bottom=new Float32Array(PRESS_SIDE**2);
 for(let j=0;j<PRESS_SIDE;j++)for(let i=0;i<PRESS_SIDE;i++){
    bottom[cellarIndex(i,j)]=fn(pressCoord(i),pressCoord(j));
 }
 return {bottom,walls:[],bins:new Map(),houses:[],marks:[],course:[],beds:[]};
}
function basinFloor(map,x,z){
 // Both contacts and the terrain shader use these diagonals.
 const i=pressCell(x),j=pressCell(z),k=cellarIndex(i,j),n=PRESS_SIDE;
 const dx=sat((x-pressCoord(i))/PRESS_STEP),dz=sat((z-pressCoord(j))/PRESS_STEP);
 const b=map.bottom;
 return dx+dz<=1?
    b[k]*(1-dx-dz)+b[k+1]*dx+b[k+n]*dz:
    b[k+n+1]*(dx+dz-1)+b[k+1]*(1-dz)+b[k+n]*(1-dx);
}
function bedMark(map,x,z,rise=9){
 return {x,z,y:basinFloor(map,x,z)+rise};
}
function sinkBlock(map,x,y,z,u,v,w,yaw=0,kind='pier',round=false){
 const r=Math.hypot(u,w);
 const body={x,y,z,u,v,w,yaw,c:Math.cos(yaw),s:Math.sin(yaw),kind,round,id:map.walls.length};
 map.walls.push(body);
 // Include an apron wide enough for the hull. Exact distances are
 // evaluated only against the list in the cell at the sphere's centre.
 for(let j=bathBlock(z-r-4);j<=bathBlock(z+r+4);j++){
    for(let i=bathBlock(x-r-4);i<=bathBlock(x+r+4);i++){
       const k=bathBin(i,j);
       let list=map.bins.get(k);
       if(!list){list=[];map.bins.set(k,list);}
       list.push(body);
    }
 }
 return body;
}
function sinkColumn(map,x,z,rad,top,kind='pier',base=basinFloor(map,x,z)-2){
 if(base+.45>=top)return null;
 return sinkBlock(map,x,(base+top)*.5,z,rad,(top-base)*.5,rad,0,kind,true);
}
function submergedFrame(o,x,y,z){
 return {x:o.x+x*o.c+z*o.s,y:o.y+y,z:o.z+z*o.c-x*o.s};
}
function cliffRange(map,x,z){
 const i=pressCell(x),j=pressCell(z);
 let high=-1e3,low=1e3;
 for(let v=Math.max(0,j-1);v<=Math.min(j+2,160);v++)for(let u=Math.max(0,i-1);u<=Math.min(i+2,160);u++){
    const h=map.bottom[cellarIndex(u,v)];high=Math.max(high,h);low=Math.min(low,h);
 }
 return high-low;
}
function bathWalls(map,x,z){
 return map.bins.get(bathBin(bathBlock(x),bathBlock(z)));
}
function insidePage(map,x,y,z){
 if(y>=0||y<=basinFloor(map,x,z))return false;
 const near=bathWalls(map,x,z);
 if(near)for(const b of near){
    if(Math.abs(y-b.y)>b.v)continue;
    const dx=x-b.x,dz=z-b.z;
    if(b.round?dx*dx+dz*dz<=b.u*b.u:
       Math.abs(dx*b.c-dz*b.s)<=b.u&&Math.abs(dx*b.s+dz*b.c)<=b.w)return false;
 }
 return true;
}
// Project a real journey onto its reverse. Long glides need intermediate
// samples as well as footsteps. A rescue or Nightjar transfer begins a
// new stroke. Cap the detail for dense, very long or imported routes.
function pressureTrace(map,track,limit=16500){
 const strips=[];let line=null,last=null,count=0;
 const size=Math.max(1,Math.floor(track.length/limit));
 const dot=(x,z,style)=>{
    const h=basinFloor(map,x,z);
    line.push({x,y:h+1.18,z,style});count++;
 };
 for(let i=0;i<track.length&&count<limit;i++){
    const p=track[i],x=-p[0],z=p[2];
    if(p[4]||Math.hypot(x,z)>DIVE_EDGE){last=line=null;if(Math.hypot(x,z)>DIVE_EDGE)continue;}
    if(i%size&&i<track.length-1&&last)continue;
    const d=last?Math.hypot(last.x-x,last.z-z):Infinity;
    if(d<.38&&i<track.length-1)continue;
    if(!last||d>45){
       line=[];strips.push(line);
       dot(x,z,p[3]);
    }else{
       const n=Math.max(1,Math.ceil(d/1.38));
       for(let j=1;j<=n&&count<limit;j++)dot(lerp(last.x,x,j/n),lerp(last.z,z,j/n),p[3]);
    }
    last={x,z};
 }
 return strips.filter(s=>s.length>1);
}
