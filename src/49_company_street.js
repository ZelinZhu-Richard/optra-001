/* Horizontal contact uses a disk against a convex polygon. Resolve to
   the closest point of the outside edge, including its endpoints. A
   body already on the inside of a corner exits along the nearer normal. */
function crewStreetMove(f,q,a,x,z){
 const r=a.r,limit=f.radius-r,len=Math.hypot(x,z);
 if(len>limit){x*=limit/len;z*=limit/len;}
 const archive=q.archive;
 if(q.pleat?.active?.i===4&&q.pleat.active.mode==='play'){
    if(a.bridle)return;
    const p=CREW_PLEAT,r=p.hub-1.17-a.r,d=Math.hypot(x-p.x,z-p.z);
    if(d>r){x=p.x+(x-p.x)*r/d;z=p.z+(z-p.z)*r/d;}
 }
 if(q.pleat?.active?.i===1&&q.pleat.active.mode==='play'){
    const rail=crewWharfRail(f.pleat.wards[1],a,x,z);
    x=rail.x;z=rail.z;
 }
 if((archive?.mode==='duel'||archive?.mode==='last')&&!archive.line&&(a.archiveGuard||!a.foe)){
    const rail=crewArchiveRail(archive,a,x,z);
    if(rail){x=rail.x;z=rail.z;}
 }
 const foothold=a.ground&&!a.swim;
 const step=foothold?.323:a.vy<=0?.107:.021;
 const head=a.y+a.height-.022;
 for(let pass=0;pass<3;pass++){
    let changed=false;
    const cells=f.grid.get(crewCell(x,z))||CREW_EMPTY;
    next:for(const s of cells){
       const dx=x-s.x,dz=z-s.z;
       if(s.off||s.pass||Math.abs(dx)>=s.w+r||Math.abs(dz)>=s.h+r)continue;
       // A hinge has no exposed end wall. Extrapolating the far
       // face beyond a ridge would stand it up across the path.
       if(s.hinge!=null&&(s.axialX?Math.abs(dx)>s.w:Math.abs(dz)>s.h))continue;
       const floor=crewStratum(s,x,z);
       if(floor<=a.y+step||crewBase(s,x,z)>=head)continue;
       let edge,sd=-Infinity;
       for(const e of s.edges){
          const g=e.nx*dx+e.nz*dz-e.d;
          if(g>=r)continue next;
          if(g>sd){edge=e;sd=g;}
       }
       let nx=edge.nx,nz=edge.nz;
       if(sd>0){
          const t=clamp(((dx-edge.ax)*edge.ex+(dz-edge.az)*edge.ez)*edge.inv2,0,1);
          const ax=dx-edge.ax-edge.ex*t,az=dz-edge.az-edge.ez*t;
          const rr=ax*ax+az*az;
          if(rr>=r*r)continue;
          const d=Math.sqrt(rr);
          if(d>1e-6){nx=ax/d;nz=az/d;sd=d;}
       }
       const push=r-sd+.000014;
       if(push>.32&&sd<0)return false;
       x+=nx*push;z+=nz*push;changed=true;
       if(!a.foe){
          a.fence=s.id;a.barrier=q.t;a.wallX=nx;a.wallZ=nz;
       }
    }
    if(!changed)break;
 }
 if(a.foe&&a.boss&&a.flying&&q.port&&crewSurface(f,x,z,a.y+.354)<a.from.y-1.47)return false;
 if(a.foe&&!a.flying&&!a.pull){
    const floor=crewSurface(f,x,z,a.y+.354);
    if(floor<f.sea-.41||a.ground&&floor<a.y-1.34)return false;
 }
 a.x=x;a.z=z;return true;
}
function crewStreetGround(f,q,a,rising){
 if(a.climb)return;
 const cells=f.grid.get(crewCell(a.x,a.z))||CREW_EMPTY;
 const from=a.oy??a.y;
 const cap=Math.max(a.y,a.vy<=0?from:a.y)+(a.ground?.33:a.vy<=0?.114:.026);
 let y=CREW_BED,id=-1,ceiling=Infinity;
 for(const s of cells){
    if(!crewWithin(s,a.x,a.z,s.hinge!=null?.0001:Math.min(a.r*.39,.239)))continue;
    const top=crewStratum(s,a.x,a.z);
    if(top<=cap&&top>y){y=top;id=s.id;}
    if(s.pass||top<=cap||a.vy<=0||a.ground&&!rising)continue;
    const base=crewBase(s,a.x,a.z);
    if(base>=from+a.height-.024&&base<ceiling)ceiling=base;
 }
 if(a.y+a.height>ceiling){
    a.y=ceiling-a.height-.002;a.vy=Math.min(0,a.vy);rising=false;
 }
 const sea=f.sea;
 a.swim=!a.foe&&y<sea-.86&&a.y<=sea-.41;
 const hover=a.flying&&a.stun<=0&&a.hp>0?a.flying+.18*Math.sin(q.t*.038+a.id):0;
 const base=Math.max(y,sea-(a.foe?0:.475))+hover;
 const arrive=a.y<=base||a.ground&&!rising&&a.y-base<.336&&a.vy<=0;
 if(arrive){
    if(!a.ground&&a.vy< -5&&!a.foe){
       crewEvent(q,a.swim?'splash':'land',a,{slot:a.slot,impact:-a.vy});
    }
    a.y=base;a.vy=0;a.ground=true;a.glide=false;a.airDodge=false;a.airCuts=0;
    a.deck=y>=base-hover-.001?id:-1;
 }else{
    a.ground=false;a.deck=-1;
 }
 a.wet=y<sea+.024&&a.y<sea+.047;
}
function crewCarryDeck(q,a){
 if(a.rideWind)crewArchiveAir(q,a);
 if(!a.ground||a.deck==null||a.deck<0||a.hp<=0)return;
 const s=q.field.solids[a.deck];
 if(!s||s.off||s.static)return;
 if(s.archive)return crewArchiveCarry(q,a,s);
 a.y+=s.dy;
 if(s.dx||s.dz)crewDisplace(q,a,s.dx,s.dz);
}
function crewStreetSight(q,from,to,r){
 return q.field.clip({x:from.x,y:from.y+(from.height||1)*.61,z:from.z},
    {x:to.x,y:to.y+(to.height||1)*.49,z:to.z},r)>=1;
}
