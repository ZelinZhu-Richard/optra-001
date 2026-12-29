/* Facing Pages. Both sides of a standing fold are open. A rotation by
   half a turn in its plane frame carries a point to the facing sheet.
   The same transform acts on the lens, courier and flying match. */
const facingHalf=3.28,facingTop=6.48,facingBevel=1.03;
function facingFrame(x,y,z,yaw,sky=false){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return {x,y,z,yaw:Math.atan2(s,c),s,c,sky};
}
function facingDepth(f,x,z){return (x-f.x)*f.s+(z-f.z)*f.c;}
function facingLocal(f,x,y,z,out={}){
 out.u=(x-f.x)*f.c-(z-f.z)*f.s;
 out.h=y-f.y;out.d=facingDepth(f,x,z);
 return out;
}
function facingWorld(f,u,h,d,out={}){
 out.x=f.x+u*f.c+d*f.s;out.y=f.y+h;out.z=f.z-u*f.s+d*f.c;
 return out;
}
function facingTurn(a,b){
 return angDiff(b.yaw+Math.PI,a.yaw);
}
function throughPage(a,b,p,out={}){
 const x=p.x-a.x,z=p.z-a.z,u=x*a.c-z*a.s,d=x*a.s+z*a.c;
 return facingWorld(b,-u,p.y-a.y,-d,out);
}
function pageVector(a,b,x,z,out={}){
 const u=x*a.c-z*a.s,d=x*a.s+z*a.c;
 out.x=-u*b.c-d*b.s;out.z=u*b.s-d*b.c;
 return out;
}
function facingWidth(h){
 return facingHalf-Math.max(0,h-facingTop+facingBevel);
}
// Sweep between physical steps. A crossing belongs to exactly one step,
// even if the new position lies on the paper to machine precision.
function facingSweep(f,ox,oy,oz,x,y,z,r,top,heel=0){
 if(Math.abs(ox-f.x)>6||Math.abs(oz-f.z)>6)return null;
 const a=facingDepth(f,ox,oz),b=facingDepth(f,x,z);
 if((a>0?b>0:a<0?b<0:true)||Math.abs(a-b)<1e-8)return null;
 const t=a/(a-b);
 const hit=facingLocal(f,lerp(ox,x,t),lerp(oy,y,t),lerp(oz,z,t));
 if(hit.h< -heel||hit.h+top>facingTop||Math.abs(hit.u)+r>facingWidth(hit.h+top))return null;
 hit.side=a>0?1:-1;hit.t=t;
 return hit;
}
function facingRegion(x,z){
 // Anchor to the stationary mainland. A voyage, duel or borrowed flight
 // may still return to these places without moving the door itself.
 return x*x+z*z<215*215;
}
function readFacingFrame(v){
 if(!v||![v.x,v.y,v.z,v.yaw].every(Number.isFinite)||!facingRegion(v.x,v.z)||
    v.y<.07||v.y>195||Math.abs(v.yaw)>Math.PI+.00001)return null;
 const y=groundAt(v.x,v.z);
 if(v.sky===true?v.y<y+.28:Math.abs(y-v.y)>.001||v.y<waterAt(v.x,v.z)+.05)return null;
 return facingFrame(v.x,v.y,v.z,v.yaw,v.sky===true);
}
function facingSpan(a,b){return Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);}
function facingApart(a,b){
 return Math.hypot(a.x-b.x,a.z-b.z)>=12;
}
function readFacingPages(v){
 const home=readFacingFrame(v?.home),far=home&&readFacingFrame(v?.far);
 const n=x=>Number.isSafeInteger(x)&&x>0?Math.min(x,999999):0;
 const walk=n(v?.walk),fly=n(v?.fly);
 const seals=Number.isInteger(v?.seals)&&v.seals>=0&&v.seals<=7?v.seals:0;
 return {home,far:far&&facingApart(home,far)?far:null,walk,fly,seals,
    longest:walk+fly?Math.min(n(v?.longest),480):0,sparks:n(v?.sparks)};
}
function facingTrial(){return trip.kind==='trial'&&TRIALS[trip.trial]?.fold;}
function canFace(){
 return !!facingTrial()||isAdventure()&&trip.trial<0&&!passage&&!airborneShoal&&!isHeronZone()&&!paperBird.borrowed;
}
function facingBook(){
 return trip.trial<0&&canFace()?journal.pages:null;
}
// The first editions understand only the original three stamp numbers.
 // Store the new arches beside the pages so earlier readers can still
 // read the island, the six houses and the ordinary trials.
function ownsTrial(n,book=journal){
 return TRIALS[n]?.fold?!!(book?.pages?.seals&1<<(n-3)):!!book?.stamps.includes(n);
}
function markTrial(n,book){
 if(!book||!Number.isInteger(n)||!TRIALS[n]||ownsTrial(n,book))return false;
 if(TRIALS[n].fold){
    book.pages=readFacingPages(book.pages);
    book.pages.seals|=1<<(n-3);
 }else book.stamps.push(n);
 return true;
}
function facingPrize(book=journal){
 return book?.pages?.seals===7;
}
function postInSky(yaw=IN.cam){
 const q=facingBook();
 if(!q||!facingPrize())return false;
 if(!facingTransit()){onFacing(P.carry?'hands':'stop');return false;}
 const home=q.home||choosePage(yaw);
 if(!home){onFacing('room');return false;}
 const far=facingFrame(...TRIALS[3].exit,true);
 if(!facingApart(home,far)){onFacing('overlap');return false;}
 q.home=home;q.far=far;trip.focus='red-page';
 onFacing('sky',home,far);return true;
}
function facingTransit(){
 return !trip.stair&&!trip.north&&!trip.star&&!trip.sling&&!caravan.call&&!caravan.rider&&(P.state==='ground'||P.state==='air'||P.state==='glide')&&!P.on&&!onSilkLine()&&
    !P.carry&&!P.fade&&P.stun<=0&&!skiff.catching;
}
function facingAisle(f,look){
 // A decorative copse has no collision triangles. The trunk must still
 // miss the seam, and a clear approach gets priority over parting leaves.
 let count=0;
 for(const [x,y,z,h]of COPSES){
    if(y+h<f.y-.25||y>f.y+facingTop||Math.abs(x-f.x)>17||Math.abs(z-f.z)>17)continue;
    const d=facingDepth(f,x,z),u=Math.abs((x-f.x)*f.c-(z-f.z)*f.s);
    if(Math.abs(d)<.65&&u<facingHalf+.36)return -1;
    if(d>-.9&&d<look+.65&&u<1.31)return -1;
    if(d>-.29*h&&d<look+6&&u<h*.25+1.9)count++;
 }
 return count;
}
function facingRoom(f){
 // The lower edge can sink slightly into grass. Reject a ledge or a
 // narrow space between solids which would trap a courier on the exit.
 for(const u of [0,-1.49,1.49,-2.87,2.87]){
    for(const d of [0,.73,-.73]){
       const {x,y,z}=facingWorld(f,u,0,d),g=groundAt(x,z);
       if(y<g-.53||!f.sky&&(g<y-.88||waterAt(x,z)>g-.07||slopeAt(x,z)<.79))return false;
       if(f.sky&&Math.max(waterAt(x,z),g)>y-.1)return false;
       const h=Math.max(g,y);
       if(nearSurface(x,h+.74,z,.635)||nearSurface(x,h+1.8,z,.715)||
          nearSurface(x,h+3.16,z,.742)||nearSurface(x,h+4.55,z,.747))return false;
    }
 }
 return true;
}
function choosePage(yaw=IN.cam,other=null){
 const sky=P.state!=='ground'&&P.y>groundAt(P.x,P.z)+2.9;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const look=sky?[12,9,15,6.4,19,4.73]:[5.6,4.1,7.53,9.87,3.12];
 let best=null,trees=Infinity;
 for(const d of look){
    const x=P.x-s*d,z=P.z-c*d;
    if(!facingRegion(x,z))continue;
    const g=groundAt(x,z);
    const drop=d*clamp(P.vy/Math.max(8,Math.hypot(P.vx,P.vz)),-.38,.45);
    const y=sky?Math.max(g+.51,P.y+drop-2.29):g;
    if(y<.1||y>195||(sky?y>P.y+drop+.17:Math.abs(g-P.y)>1.22))continue;
    const f=facingFrame(x,y,z,yaw,sky);
    const cost=facingAisle(f,d);
    if(cost<0||cost>=trees||other&&!facingApart(f,other)||!facingRoom(f))continue;
    if(clearLine(P.x,P.y+1.18,P.z,x,y+(sky?2.58:1.3),z)){
       if(!cost)return f;
       best=f;trees=cost;
    }
 }
 return best;
}
let onFacing=()=>{};
function stampPage(reset=false){
 const q=facingBook();
 if(!q)return false;
 if(reset){
    if(!q.home)return false;
    if(pageAddress())trip.focus=STAT.done?'none':'lamp';
    q.home=q.far=null;onFacing('close');return true;
 }
 if(!facingTransit()){onFacing(P.carry?'hands':'stop');return false;}
 const f=choosePage(IN.cam,q.home);
 if(!f){onFacing(q.home&&facingSpan(q.home,P)<16?'near':'room');return false;}
 const which=q.home?'far':'home';
 q[which]=f;
 onFacing(which,f);
 return true;
}
function facingArrival(hit,from,to,p){
 const out=throughPage(from,to,p);
 // Carry the remainder of the step beyond the plane. Avoid the
 // numerical tie at exactly zero when exiting through the reverse face.
 const extra=Math.max(0,.003-hit.side*facingDepth(to,out.x,out.z))*hit.side;
 out.x+=extra*to.s;out.z+=extra*to.c;
 return out;
}
function facingExit(out,p,walking){
 const g=groundAt(out.x,out.z);
 if(g>out.y+.93||waterAt(out.x,out.z)>Math.max(out.y,g)+.12)return false;
 if(out.y<=g+(walking?.18:.02))out.y=g+.015;
 // Test the lower and upper collision spheres, including any new
 // geometry that may have appeared since the two folds were marked.
 return !nearSurface(out.x,out.y+p.r,out.z,p.r*.876)&&!nearSurface(out.x,out.y+1.2,out.z,.349);
}
function stepFacing(ox,oy,oz){
 const q=journal.pages;
 if(!q?.far||!canFace()||!facingTransit()||Math.abs(ox-P.x)+Math.abs(oz-P.z)>2)return;
 for(let i=0;i<2;i++){
    const from=i?q.far:q.home,to=i?q.home:q.far;
    const hit=facingSweep(from,ox,oy,oz,P.x,P.y,P.z,P.r,1.47,.88);
    if(!hit)continue;
    const out=facingArrival(hit,from,to,P),walk=P.state==='ground';
    if(!facingExit(out,P,walk)){onFacing('shut',from);return;}
    const v=pageVector(from,to,P.vx,P.vz),yaw=facingTurn(from,to),flying=P.state==='glide';
    if(!STAT.done){
       const mark=walk?'r':flying?'g':'r';
       STAT.track.push([inkMetre(P.x),inkMetre(P.y),inkMetre(P.z),mark,...(STAT.breakLine?[1]:[])]);
       STAT.track.push([inkMetre(out.x),inkMetre(out.y),inkMetre(out.z),mark,1]);
       STAT.breakLine=false;STAT.trackT=.27;
    }
    P.x=P.px=out.x;P.y=P.py=out.y;P.z=P.pz=out.z;
    P.vx=v.x;P.vz=v.z;P.yaw+=yaw;IN.cam+=yaw;
    P.nx=P.nz=0;P.ny=1;P.good=P.good2=[P.x,P.y,P.z];P.goodT=.1;P.badT=0;
    const height=P.y-groundAt(P.x,P.z);
    if(walk&&height>.19){
       // If a footstep goes out into the sky, the letter catches it.
       // Keep all three components of velocity at the actual crossing.
       const open=to.sky&&height>4&&!P.tired&&P.stam>2&&P.burning<=0;
       setState(open?'glide':'air');P.coy=.13;P.airT=0;
    }
    P.safeT=0;trip.thermal=0;airAt(P.x,P.y+.77,P.z,P.air);
    if(trip.swoop?.fall)aimSwoop(P.air);
    const kind=walk?'walk':'fly';
    q[kind]=Math.min(999999,q[kind]+1);
    q.longest=Math.max(q.longest,Math.round(facingSpan(from,to)));
    if(pageAddress())trip.focus=STAT.done?'none':'lamp';
    onFacing('step',from,to,hit,yaw);
    return;
 }
}
// Loose sparks keep heat, fuel, life, pitch and the unused part of the
// step. Aiming previews use the same mapping without touching the book.
function facingSpark(t,live=true){
 const q=journal.pages;
 if(!q?.far||!canFace()||t.gone||t.afloat)return false;
 for(let i=0;i<2;i++){
    const from=i?q.far:q.home,to=i?q.home:q.far;
    const hit=facingSweep(from,t.ox,t.oy,t.oz,t.x,t.y,t.z,t.r,t.r);
    if(!hit)continue;
    const out=facingArrival(hit,from,to,t);
    if(nearSurface(out.x,out.y,out.z,t.r*.87)||out.y<groundAt(out.x,out.z))return false;
    const v=pageVector(from,to,t.vx,t.vz);
    const start=facingWorld(to,-hit.u,hit.h,0);
    t.ox=start.x;t.oy=start.y;t.oz=start.z;
    t.x=out.x;t.y=out.y;t.z=out.z;
    t.vx=v.x;t.vz=v.z;
    if(live){
       if(t.burning>.1)q.sparks=Math.min(999999,q.sparks+1);
       onFacing('spark',from,to,hit,0,t);
    }else (t.via??=[]).push([from,to]);
    return true;
 }
 return false;
}
