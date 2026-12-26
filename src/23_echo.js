/* Sound in the Underprint. Air and dry masonry are excluded when the
   stencil is built. A missing neighbour at rock reflects the pressure
   with equal sign. A pressure-release surface returns the opposite sign.
   The speed is scaled for play so a moving echo can be seen and chased.

   Leapfrog time integration advances one low frequency pressure field
   every five game ticks. A spacing of four metres, 24 updates per second
   and 48 m/s give a Courant number of 0.5, below 1/sqrt(3). */
const ECHO_HZ=24,ECHO_PITCH=4,ECHO_SPEED=48,ECHO_FRAMES=72;
function makeResonator(wet=()=>true,settings={}){
 const {nx=120,ny=40,nz=120,pitch=ECHO_PITCH,loss=.027,surface=true}=settings;
 const slab=nx*ny,n=slab*nz;
 const x0=-nx*pitch/2,z0=-nz*pitch/2;
 const fluid=new Uint8Array(n),index=new Int32Array(n);
 let active=0;
 for(let k=1;k<nz-1;k++)for(let j=0;j<ny-1;j++){
    // A zero-valued halo on all six sides permits direct neighbour
    // reads. Water depth zero is just above the first active sample.
    if(j===0)continue;
    const y=-(j-.5)*pitch,z=z0+(k+.5)*pitch;
    for(let i=1;i<nx-1;i++){
       const u=k*slab+j*nx+i;
       if(!wet(x0+(i+.5)*pitch,y,z))continue;
       fluid[u]=1;index[active++]=u;
    }
 }
 const diagonal=new Float32Array(active),speeds=new Float32Array(active);
 for(let i=0;i<active;i++){
    const u=index[i],j=Math.floor((u%slab)/nx);
    const neighbours=fluid[u+1]+fluid[u-1]+fluid[u+nx]+fluid[u-nx]+fluid[u+slab]+fluid[u-slab];
    const speed=ECHO_SPEED*(1-(settings.refract ? .061 : 0)*ss(16,118,j*pitch));
    const c=(speed/(ECHO_HZ*pitch))**2;
    speeds[i]=c;
    diagonal[i]=2-loss-c*(neighbours+(surface&&j===1?2:0));
 }
 return {nx,ny,nz,slab,n,active,index:index.slice(0,active),fluid,speeds,diagonal,loss,x0,z0,pitch};
}
function emptyEcho(grid){
 return {grid,frame:-1,source:null,stamp:0,
    a:new Float32Array(grid.n),b:new Float32Array(grid.n),ink:new Uint8Array(grid.n)};
}
function muteEcho(w){
 w.a.fill(0);w.b.fill(0);w.ink.fill(0);w.frame=-1;w.source=null;w.stamp++;
}
function strikeEcho(w,o){
 const {x,y,z}=o,{grid:g}=w;
 muteEcho(w);
 const {x0,z0,pitch:h,nx,ny,nz,slab}=g;
 const a=(x-x0)/h-.5,b=-y/h+.5,c=(z-z0)/h-.5;
 let peak=0;
 for(let k=Math.max(1,Math.ceil(c-3));k<=Math.min(nz-2,c+3);k++){
    for(let j=Math.max(1,Math.ceil(b-3));j<=Math.min(ny-2,b+3);j++){
       for(let i=Math.max(1,Math.ceil(a-3));i<=Math.min(nx-2,a+3);i++){
          const u=k*slab+j*nx+i;
          if(!g.fluid[u])continue;
          const r2=(i-a)**2+(j-b)**2+(k-c)**2;
          if(r2>=9)continue;
          const v=Math.exp(-r2*.545)-.0074;
          w.a[u]=w.b[u]=v;
          w.ink[u]=Math.min(255,Math.round(v*400));
          peak=Math.max(peak,v);
       }
    }
 }
 if(!peak)return false;
 w.source={x,y,z};w.frame=0;w.stamp++;
 return true;
}
function stepEcho(w){
 if(w.frame<0)return;
 if(w.frame>=ECHO_FRAMES){muteEcho(w);return;}
 const {a,b,ink,grid:g}=w;
 const {active,index,diagonal,speeds,nx,slab}=g,back=1-g.loss;
 const gain=610+Math.min(55,w.frame)*92;
 for(let i=0;i<active;i++){
    const u=index[i];
    const s=a[u-1]+a[u+1]+a[u-nx]+a[u+nx]+a[u-slab]+a[u+slab];
    const p=diagonal[i]*a[u]+speeds[i]*s-back*b[u];
    b[u]=p;
    ink[u]=Math.min(255,Math.max(0,Math.abs(p)*gain-5,ink[u]*.64));
 }
 w.a=b;w.b=a;w.frame++;w.stamp++;
}
function pressureAt(w,o){
 if(w.frame<0)return 0;
 const {x0,z0,pitch:h,nx,ny,nz,slab}=w.grid;
 const x=(o.x-x0)/h-.5,y=-o.y/h+.5,z=(o.z-z0)/h-.5;
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);
 if(i<0||j<0||k<0||i+1>=nx||j+1>=ny||k+1>=nz)return 0;
 const u=i+j*nx+k*slab,a=w.a,dx=x-i,dy=y-j,dz=z-k;
 const face=p=>lerp(lerp(a[p],a[p+1],dx),lerp(a[p+nx],a[p+nx+1],dx),dy);
 return lerp(face(u),face(u+slab),dz);
}
function acousticGrid(map){
 if(!map.airspace)map.airspace=makeResonator((x,y,z)=>insidePage(map,x,y,z),{refract:true});
 return map.airspace;
}
