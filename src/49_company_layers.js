/* A cross section of Bellwater can hold water, the bottom of a
   footbridge, the paving on top and a balcony in a single column.
   Keep each convex slice separate. Roof, walls, shadow and footing
   all come from the same list of corners. */
const CREW_CELL=12;
const CREW_BED=-19.45;
const CREW_EMPTY=[];
const crewCell=(x,z)=>Math.floor(x/CREW_CELL)+8192*Math.floor(z/CREW_CELL);
const crewStratum=(s,x,z)=>s.y+(x-s.x)*s.gx+(z-s.z)*s.gz;
const crewBase=(s,x,z)=>s.deep!=null?crewStratum(s,x,z)-s.deep:s.base;
function crewLayers(radius=386,sea=0){
 const f={key:'bellwater',radius,sea,walls:[],spawns:[],zone:0,grid:new Map(),solids:[],dynamic:[],
    counters:{rays:0,polys:0},serial:1};
 f.floor=(x,z,limit=Infinity)=>crewSurface(f,x,z,limit);
 f.slide=(q,a,x,z)=>crewStreetMove(f,q,a,x,z);
 f.ground=(q,a,rising)=>crewStreetGround(f,q,a,rising);
 f.clip=(from,to,size=0,skip=-1,lens=false)=>crewClip(f,from,to,size,skip,lens);
 return f;
}
function crewIndexLayer(f,s,add){
 const pad=2.39;
 const x0=Math.floor((s.x-s.w-pad)/CREW_CELL),x1=Math.floor((s.x+s.w+pad)/CREW_CELL);
 const z0=Math.floor((s.z-s.h-pad)/CREW_CELL),z1=Math.floor((s.z+s.h+pad)/CREW_CELL);
 for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
    const id=j*8192+i;
    let rows=f.grid.get(id);
    if(!rows){
       if(!add)continue;
       rows=[];f.grid.set(id,rows);
    }
    if(add)rows.push(s);
    else{
       const k=rows.indexOf(s);
       if(k>=0)rows.splice(k,1);
    }
 }
}
function crewSlab(f,x,y,z,outline,opt={}){
 const yaw=opt.yaw||0,c=Math.cos(yaw),u=Math.sin(yaw);
 const poly=outline.map(([r,d])=>[r*c-d*u,r*u+d*c]);
 const n=poly.length;
 let area=0;
 for(let i=0;i<n;i++){
    const a=poly[i],b=poly[(i+1)%n];
    area+=a[0]*b[1]-a[1]*b[0];
 }
 if(area<0)poly.reverse();
 if(n<3||Math.abs(area)<.00001)throw Error('Degenerate face');
 const edges=[];
 let w=0,h=0;
 for(let i=0;i<n;i++){
    const [ax,az]=poly[i],[bx,bz]=poly[(i+1)%n];
    const ex=bx-ax,ez=bz-az,inv=1/Math.hypot(ex,ez);
    const nx=ez*inv,nz=-ex*inv,d=nx*ax+nz*az;
    if(!Number.isFinite(d)||poly.some(p=>p[0]*nx+p[1]*nz>d+.0001))throw Error('Non-convex face');
    w=Math.max(w,Math.abs(ax));h=Math.max(h,Math.abs(az));
    edges.push({nx,nz,d,ax,az,ex,ez,inv2:inv*inv});
 }
 const s={id:f.solids.length,x,y,z,yaw,w,h,poly,edges,deep:opt.deep??null,base:opt.base??CREW_BED,
    gx:(opt.slopeX||0)*c-(opt.slopeZ||0)*u,gz:(opt.slopeX||0)*u+(opt.slopeZ||0)*c,
    kind:opt.kind||'quay',town:opt.town??f.zone,palette:opt.palette??0,extra:opt.extra||null,pass:!!opt.pass,
    step:!!opt.step,tag:opt.tag||'',off:!!opt.off,static:!opt.moving,seen:0};
 f.solids.push(s);
 if(opt.moving){
    s.x0=x;s.y0=y;s.z0=z;s.dx=s.dy=s.dz=0;f.dynamic.push(s);
 }
 crewIndexLayer(f,s,true);
 return s;
}
function crewBlock(f,x,y,z,w,d,opt={}){
 const r=w*.5,t=d*.5,cut=clamp(opt.bevel||0,0,Math.min(r,t)*.994);
 const p=cut>.001?[[-r+cut,-t],[r-cut,-t],[r,-t+cut],[r,t-cut],[r-cut,t],[-r+cut,t],[-r,t-cut],[-r,-t+cut]]:
    [[-r,-t],[r,-t],[r,t],[-r,t]];
 return crewSlab(f,x,y,z,p,opt);
}
function crewDisk(f,x,y,z,r,opt={}){
 const n=opt.sides||16;
 const p=Array.from({length:n},(_,i)=>{
    const t=(i+.5)*TAU/n;return [Math.cos(t)*r,Math.sin(t)*r];
 });
 return crewSlab(f,x,y,z,p,opt);
}
function crewSpan(f,a,b,width,opt={}){
 const len=Math.hypot(b.x-a.x,b.z-a.z),dir=Math.atan2(b.z-a.z,b.x-a.x);
 const extra=opt.extraLength||0;
 return crewBlock(f,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,len+extra,width,
    {deep:.672,kind:'bridge',...opt,slopeX:(b.y-a.y)/len,yaw:dir});
}
function crewShiftDeck(f,s,x,y,z){
 const planar=s.x!==x||s.z!==z;
 if(planar)crewIndexLayer(f,s,false);
 s.dx=x-s.x;s.dy=y-s.y;s.dz=z-s.z;s.x=x;s.y=y;s.z=z;
 if(planar)crewIndexLayer(f,s,true);
}
function crewWithin(s,x,z,margin=0){
 // Adjacent leaves rotate about the same crease. Their centre and
 // half-span are rounded separately in world space.
 if(s.hinge!=null&&margin===0)margin=.0000001;
 const dx=x-s.x,dz=z-s.z;
 if(s.off||Math.abs(dx)>s.w+margin||Math.abs(dz)>s.h+margin)return false;
 for(const e of s.edges)if(e.nx*dx+e.nz*dz>e.d+margin)return false;
 return true;
}
function crewSurface(f,x,z,limit=Infinity){
 let y=CREW_BED;
 for(const s of f.grid.get(crewCell(x,z))||CREW_EMPTY){
    if(!crewWithin(s,x,z))continue;
    const sy=crewStratum(s,x,z);
    if(sy<=limit&&sy>y)y=sy;
 }
 return y;
}
/* Clip a swept point (or conservative sphere) against sides, sloping
   lid and underside. The first time of entry is shared by the chase
   camera, arrows and enemy sight. The spatial hash can return the
   same pier from different cells. Visit it once per segment. */
function crewClip(f,a,b,r=0,skip=-1,lens=false){
 let nearest=1;
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 const startX=Math.floor(Math.min(a.x,b.x)/CREW_CELL),startZ=Math.floor(Math.min(a.z,b.z)/CREW_CELL);
 const endX=Math.floor(Math.max(a.x,b.x)/CREW_CELL),endZ=Math.floor(Math.max(a.z,b.z)/CREW_CELL);
 const visit=++f.serial;
 f.counters.rays++;
 for(let j=startZ;j<=endZ;j++)for(let i=startX;i<=endX;i++){
    const arr=f.grid.get(i+8192*j);
    if(!arr)continue;
    check:for(const s of arr){
       if(s.seen===visit||s.off||s.id===skip||s.pass)continue;
       s.seen=visit;
       // A slim trunk across the chase camera dissolves around the
       // courier in the stone shader. It still stops bodies and shots.
       if(lens&&s.kind==='trunk'&&s.w<.639)continue;
       const ux=a.x-s.x,uz=a.z-s.z;
       if(ux>s.w+r&&ux+dx>s.w+r||ux< -s.w-r&&ux+dx< -s.w-r||
          uz>s.h+r&&uz+dz>s.h+r||uz< -s.h-r&&uz+dz< -s.h-r)continue;
       f.counters.polys++;
       const top=crewStratum(s,a.x,a.z),unit=r*Math.sqrt(1+s.gx*s.gx+s.gz*s.gz);
       const delta=dy-s.gx*dx-s.gz*dz;
       let low=0,high=nearest;
       for(let k=-2;k<s.edges.length;k++){
          let start,inc;
          if(k===-2){
             start=a.y-top-unit;inc=delta;
          }else if(k===-1){
             if(s.deep!=null){start=top-s.deep-a.y-unit;inc=-delta;}
             else{start=s.base-a.y-r;inc=-dy;}
          }else{
             const e=s.edges[k];
             start=e.nx*ux+e.nz*uz-e.d-r;inc=e.nx*dx+e.nz*dz;
          }
          if(Math.abs(inc)<1e-10){if(start>0)continue check;}
          else if(inc>0)high=Math.min(high,-start/inc);
          else low=Math.max(low,-start/inc);
          if(low>high)continue check;
       }
       if(high>=1e-6&&low<nearest){
          nearest=low;
          if(nearest<=0)return 0;
       }
    }
 }
 return nearest;
}
