/* The four signatures on Mount Quire use the island's physical sheet.
   Look up roofs and paths in the same bins as Tuck's feet. A ceiling
   does not become floor merely because it is the highest point on a
   map. The limit is the previous foot height plus a small step. */
function quireFloor(x,z,top=Infinity){
 let y=groundAt(x,z);
 if(Math.abs(x)>HALF||Math.abs(z)>HALF){
    if(!Number.isFinite(top))return y;
    const span=clamp(top-y+.01,0,3.1);
    const t=rayHit(x,top+.002,z,0,-1,0,span);
    return t<span?Math.max(y,top+.002-t):y;
 }
 const i=clamp(Math.floor((x+HALF)/CELL),0,N-1),j=clamp(Math.floor((z+HALF)/CELL),0,N-1);
 const list=solidCells[j*N+i];
 if(!list)return y;
 for(const id of list){
    if(!groupOn[SG[id]]||SHI[id]<=y||SLO[id]>top||Math.abs(SNY[id])<.47)continue;
    const k=id*9,start=SHI[id]+.014;
    const t=rayTri(x,start,z,0,-1,0,SX[k],SX[k+1],SX[k+2],SX[k+3],SX[k+4],SX[k+5],SX[k+6],SX[k+7],SX[k+8]);
    if(t<=0)continue;
    const h=start-t;
    if(h<=top+.00004&&h>y)y=h;
 }
 return y;
}
function quireCast(a,b,r=0){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 const len=Math.hypot(dx,dy,dz);
 if(len<=.000001)return 1;
 const tx=dx/len,ty=dy/len,tz=dz/len;
 let bound=rayHit(a.x,a.y,a.z,tx,ty,tz,len);
 if(r>.006&&bound>.001){
    const k=Math.hypot(tx,tz);
    const x=k>1e-4?r*tz/k:r,z=k>1e-4?-r*tx/k:0;
    bound=rayHit(a.x+x,a.y,a.z+z,tx,ty,tz,bound);
    bound=rayHit(a.x-x,a.y,a.z-z,tx,ty,tz,bound);
    if(r>.11&&k>.26)bound=rayHit(a.x,a.y-r,a.z,tx,ty,tz,bound);
 }
 return Math.min(1,bound/len);
}
/* Query the steepest contact separately from the support underfoot.
   Each caller retains a copy. The island's ray and sphere scratch
   registers are also used by moving objects and other couriers. */
function quireHand(x,y,z,nx,nz,reach){
 const t=rayHit(x,y,z,-nx,0,-nz,reach);
 if(t>=reach||Math.abs(RAY.ny)>.688)return null;
 const m=Math.hypot(RAY.nx,RAY.nz);
 return {d:t,nx:RAY.nx/m,nz:RAY.nz/m,up:RAY.ny,group:RAY.solid};
}
function quireShoulder(p,r,foot){
 const prior=skipOneWay;skipOneWay=!foot;
 const any=pushOut(p,r);
 skipOneWay=prior;
 p.wall=any&&TOUCH.wall;
 if(p.wall){
    const m=Math.hypot(TOUCH.wx,TOUCH.wz);
    p.nx=TOUCH.wx/m;p.nz=TOUCH.wz/m;
 }
 return any;
}
function quireRoof(x,y,z,max){
 if(max<=0)return max;
 const prior=skipOneWay;skipOneWay=true;
 const d=rayHit(x,y,z,0,1,0,max);
 skipOneWay=prior;
 return d;
}
/* Bound the highest sheet under a horizontal disc. A ray through the
   middle misses narrow chimneys and vertical folds. Each plane rises
   by at most radius times its slope, capped at the highest corner.
   A steep wall uses the top of its face. Includes the outer islands. */
function quireSkyline(x,z,r){
 let top=waterAt(x,z);
 const plane=(ax,ay,az,nx,ny,nz,high)=>{
    if(high<=top)return;
    if(Math.abs(ny)<.014){top=high;return;}
    const h=ay-(nx*(x-ax)+nz*(z-az))/ny;
    top=Math.max(top,Math.min(high,h+r*Math.sqrt(nx*nx+nz*nz)/Math.abs(ny)));
 };
 const faces=list=>{
    if(!list)return;
    for(const i of list){
       if(!groupOn[SG[i]]||SHI[i]<=top)continue;
       const k=i*9;
       if(Math.min(SX[k],SX[k+3],SX[k+6])>x+r||Math.max(SX[k],SX[k+3],SX[k+6])<x-r||
          Math.min(SX[k+2],SX[k+5],SX[k+8])>z+r||Math.max(SX[k+2],SX[k+5],SX[k+8])<z-r)continue;
       plane(SX[k],SX[k+1],SX[k+2],SNX[i],SNY[i],SNZ[i],SHI[i]);
    }
 };
 const edge=(v,min)=>clamp(Math.floor((v+HALF)/CELL),0,N-1)+(min?-1:1);
 const x0=Math.max(0,edge(x-r,true)),x1=Math.min(N-1,edge(x+r,false));
 const z0=Math.max(0,edge(z-r,true)),z1=Math.min(N-1,edge(z+r,false));
 if(Math.max(Math.abs(x),Math.abs(z))<HALF+r+CELL){
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
       const n=j*N+i;
       for(let t=n*2;t<=n*2+1;t++){
          const a=T_A[t],b=T_B[t],c=T_C[t];
          const h=Math.max(VY[a],VY[b],VY[c]);
          if(h<=top||Math.min(VX[a],VX[b],VX[c])>x+r||Math.max(VX[a],VX[b],VX[c])<x-r||
             Math.min(VZ[a],VZ[b],VZ[c])>z+r||Math.max(VZ[a],VZ[b],VZ[c])<z-r)continue;
          plane(VX[a],VY[a],VZ[a],T_NX[t],T_NY[t],T_NZ[t],h);
       }
       faces(solidCells[n]);
    }
 }
 if(Math.max(Math.abs(x),Math.abs(z))>=HALF-r){
    const highX=Math.floor((x+r)/SEA_CELL),highZ=Math.floor((z+r)/SEA_CELL);
    for(let j=Math.floor((z-r)/SEA_CELL);j<=highZ;j++)for(let i=Math.floor((x-r)/SEA_CELL);i<=highX;i++)
       faces(reefCells.get(reefKey(i,j))?.faces);
 }
 return top;
}
function quirePaper(link=false,flight=null){
 const puff={};
 // The crane is high above camp fires and local vents. Retain the
 // daily wind and the mountain's ridge lift, independent of a second
 // viewer's calendar, fire map, save slot or lee cache.
 const {dx,dz,u,rain,cloud}=flight===true||!flight?SKY:flight;
 const air=flight?{dx,dz,u,rain,cloud}:null;
 const gust=(x,y,z)=>{
    if(!air)return airAt(x,y,z,puff);
    const factor=u*(1+.18*sat(y/110));
    puff.x=dx*factor;puff.z=dz*factor;
    const slope=clamp(bil(GRX,x,z)*dx+bil(GRZ,x,z)*dz,-.6,1.05);
    puff.y=u*slope*(slope>0?.45:.3)*Math.exp(-Math.max(0,y-bil(SMOOTH,x,z))/25);
    return puff;
 };
 return {air,
   post:LAMP,ready:()=>!!STAT.done&&MAIL.every(m=>STAT.found.includes(m.id)),
   advance:link?quireAdvance:null,follow:link?quireFollow:null,
   radius:tideOpen()?TIDE_LIMIT:239,bed:groundAt,floor:quireFloor,water:waterAt,slope:slopeAt,clip:quireCast,
   grip:hasRainGrip(),reserve:Math.max(1,P.max/100),skyline:quireSkyline,
   hand:quireHand,push:quireShoulder,roof:quireRoof,blocks:nearSurface,
   lift(x,y,z){return gust(x,y,z).y;},
   weather(at,out){
      const wind=gust(at.x,at.y+1.1,at.z);
      out.windX=wind.x;out.windZ=wind.z;out.rain=(air||SKY).rain;out.cloud=(air||SKY).cloud;
   }
 };
}

/* A fleet belongs to one island save. The couriers keep their own
   weapons and stamps when they come ashore. Never restore a cast,
   hostile ink, an airborne pose or a moving bridge as a checkpoint. */
let islandCompany=null;
function readCarbonLedger(v){
 const nat=(a,n=1e9)=>Number.isSafeInteger(a)&&a>=0&&a<=n?a:0;
 const set=(a,n)=>Array.from({length:4},(_,i)=>nat(a?.[i],n));
 const visited=v?.visited===true;
 const count=m=>{let k=0;for(;m;m&=m-1)k++;return k;};
 let won=visited?nat(v.won,16383):0;
 if(count(won&126)<4)won&=8191;
 const end=!!(won&8192),dawn=end&&(won&126)===126&&v.dawn===true;
 return {visited,active:visited&&v.active===true,won,seen:nat(v?.seen,16383)|won,
    lead:nat(v?.lead,3),slots:set(v?.slots,100),team:nat(v?.team,100),signs:nat(v?.signs,15),duetMask:nat(v?.duetMask,15),
    charge:won?nat(v.charge,100):0,strokes:nat(v?.strokes),returns:nat(v?.returns),
    path:Number.isInteger(v?.path)&&v.path>=-1&&v.path<=14?v.path:0,
    falls:nat(v?.falls),time:nat(v?.time,2e9),dawn};
}
function carbonAnchor(){
 return islandCompany?.carbon?.anchor||null;
}

function quireStopReason(){
 if(trip.high?.game||nightFlying()||supperInStory(trip.high)||trip.high?.film)return 'Finish this turn before calling the party.';
 if(!canUseGifts()||passage||airborneShoal||isHeronZone()||trip.cut||caravan.duty||wildEngaged()||
    caravan.rider||caravan.call||thought.active||paperBird.borrowed||trip.firefly||onSilkLine())
    return 'Finish this crossing before calling the party.';
 if(P.carry||P.on||P.match>0)return 'Set down what you’re carrying and step onto land.';
 if(P.state!=='ground'||P.fade>0||P.stun>0||P.mantle||P.burning>0||P.y<waterAt(P.x,P.z)-.31)
    return 'Find your footing on dry ground first.';
 if(!quireLanding(P))return 'Give the party a little more room to land.';
 return '';
}
function quireLanding(a){
 if(!allowedSpot(STAT.done)([a.x,a.y,a.z]))return false;
 if(waterAt(a.x,a.z)>a.y+.287||enclosedByHome(a.x,a.y,a.z))return false;
 const i=cellOf(a.x,a.z);
 if(Math.abs(a.x)<HALF&&Math.abs(a.z)<HALF&&a.y-cH[i]<1.6&&(cFire[i]>.015||cHeat[i]>.281))return false;
 if(Math.abs(quireFloor(a.x,a.z,a.y+.29)-a.y)>.366||nearSurface(a.x,a.y+1.087,a.z,.394))return false;
 return quireRoof(a.x,a.y+.116,a.z,1.977)>1.954;
}
function quireCheckpoint(a,yaw){
 return {x:a.x,y:a.y,z:a.z,yaw,state:'ground',stam:P.stam,max:P.max,matches:P.matches,
    wet:P.wet,safe:P.safe.slice(-3),vx:0,vy:0,vz:0,free:true};
}
function quireLink(q){
 islandCompany=q;
 q.carbon.anchor=quireCheckpoint(P,P.yaw);
 q.vigor=clamp(P.stam/P.max*100,0,100);
 P.px=P.x;P.py=P.y;P.pz=P.z;
}
function quireAdvance(q,a){
 stepIslandMatter(true);
 journeyStep(STEP);
}
function quireTemper(x,y,z,amount,r){
 if(Math.abs(x)>=HALF||Math.abs(z)>=HALF||Math.abs(groundAt(x,z)-y)>1.641)return;
 const key=cellOf(x,z),n=Math.ceil(r/CELL);
 for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
    const k=key+i+j*N;
    if(k<0||k>=NC||Math.abs(cH[k]-y)>2.041)continue;
    const d=Math.hypot(x-cellX(k),z-cellZ(k));
    if(k!==key&&d>r)continue;
    if(amount>0)heatCell(k,amount);else wetCell(k,-amount);
 }
}
function quireFireAndInk(q,a){
 if(!(q.t%6)&&a.travel?.kind===2)quireTemper(a.x,a.y,a.z,-.57,2.158);
 if(q.t%12)return;
 for(const e of q.effects){
    if(e.age<(e.delay||0))continue;
    if(e.kind==='coal'||e.kind==='sun'||e.kind==='firestorm'){
       // A hot sheet lights straw quickly. Drenched turf may take
       // a second pass. Stone and a wooden deck have no fuel here.
       quireTemper(e.x,e.y,e.z,e.kind==='coal'?.235:.323,e.r*.72);
    }else if(e.kind==='water'||e.kind==='steam')quireTemper(e.x,e.y,e.z,-.412,e.r*.865);
 }
}
function quireFollow(q,a){
 const c=q.carbon;
 const x=P.x,y=P.y,z=P.z;
 P.px=x;P.py=y;P.pz=z;
 P.x=a.x;P.y=a.y;P.z=a.z;P.yaw=a.yaw;P.vx=a.vx;P.vy=a.vy;P.vz=a.vz;
 P.state=a.swim?'swim':a.climb?'climb':a.glide?'glide':a.ground?'ground':'air';
 P.speed=Math.hypot(a.vx,a.vz);P.step=a.stride;
 P.stam=q.vigor*P.max*.01;
 airAt(a.x,a.y+1,a.z,P.air);
 if(a.swim||inFalls(a.x,a.y+.8,a.z))P.wet=1;
 else P.wet=clamp(P.wet+STEP*((SKY.rain>.02&&!under(a.x,a.y+1,a.z)?SKY.rain*.075:0)-.016-.0022*SKY.u),0,1);
 logStep(STEP,x,y,z);
 quireFireAndInk(q,a);
 if(a.hp&&a.ground&&!c.threat&&!a.swim&&!a.travel&&!(q.t%31)&&quireLanding(a)){
    if(!P.safe.length||Math.hypot(a.x-P.safe.at(-1)[0],a.z-P.safe.at(-1)[2])>4){
       P.safe.push([a.x,a.y,a.z]);if(P.safe.length>3)P.safe.shift();
    }
    c.anchor=quireCheckpoint(a,q.controls.yaw);
 }
}
function quireLeave(q,retreat=false){
 const c=q.carbon,a=q.heroes[q.front];
 const current=!retreat&&a.ground&&!a.swim&&!a.travel&&a.hp&&quireLanding(a);
 const fallback=c.anchor||quireCheckpoint(P,P.yaw);
 const point=current?quireCheckpoint(a,q.controls.yaw):fallback;
 const [x,y,z]=recoverSpot(point);
 if(Math.hypot(P.x-x,P.y-y,P.z-z)>.678){STAT.breakLine=true;STAT.trackT=0;}
 islandCompany=null;
 Object.assign(P,{x,y,z,px:x,py:y,pz:z,yaw:point.yaw||0,vx:0,vy:0,vz:0,state:'ground',
    speed:0,stam:point.stam,tired:point.stam<.43,on:null,carry:null,stun:0,match:0,
    safe:point.safe.slice(-2).concat([[x,y,z]]),safeT:1,leap:0,heat:0,rest:0,
    coy:0,wall:false,bank:0,flare:0,airT:0,dive:0,push:0,climbing:false,nx:0,ny:1,nz:0});
 airAt(x,y+1,z,P.air);
 stepAccum=0;
 return current;
}

const carbonSignal=atLand(4.81,182.14);
function atCarbonSignal(){
 return canUseGifts()&&distanceTo(P,carbonSignal)<3.32&&!activeDelivery()&&!pickupTarget()&&!quireStopReason();
}
