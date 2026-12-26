/* Airmail. The Nightjar serves lit doors, the beach and a lit summit.
   No ride can open an undiscovered stop. The world is held as it is during
   a delivery. A save taken mid-flight is always the last safe takeoff point. */
const airStops=[
 {id:'shore',title:'Flyleaf Beach',seal:'✦',...atLand(0,187),yaw:0},
 ...MAIL.map((m,i)=>{
    const [x,z]=[[-83.9,103.8],[118.1,89.8],[127.1,-58.2],[100,-124.2],[-117.9,52.8],[-49.2,-123.9]][i];
    return {id:m.id,seal:String(i+1),title:m.place,...atLand(x,z),yaw:Math.atan2(x-m.x,z-m.z)};
 }),
 {id:'peak',title:'Summit lamp',seal:'✦',...atLand(0,-34.3),yaw:0}
];
const denStops=wildDens.map(q=>({...atLand(q.x,q.z+9),id:q.id,den:q.index,title:q.name+'’s den',seal:'✧',ink:q.ink,yaw:0}));
const signedStop=stop=>airStops.includes(stop)||seaLegs.includes(stop)||denStops.includes(stop);
const stopOpen=stop=>stop.den!==undefined?!!journal.wild.marks[stop.den]:stop.station?tideOpen()&&knownStop(stop):
    stop.id==='shore'||(stop.id==='peak'?!!STAT.done:completed(stop.id));
const flightStops=()=>isAdventure()&&trip.trial<0?[...airStops,...seaLegs,...denStops].filter(stopOpen):[];
const airReady=()=>isAdventure()&&trip.trial<0&&(STAT.done>0||STAT.delivered.length>0);
const skyIsClear=({x,y,z})=>{
   const top=Math.max(y+7,182),h=top-y-.71;
   for(const [dx,dz] of [[0,0],[.47,0],[-.47,0],[0,.47],[0,-.47]]){
     if(rayHit(x+dx,top,z+dz,0,-1,0,h)<h)return false;
   }
   return true;
};
function flightIssue(stop){
 if(!airReady())return 'Deliver your first letter or light the lamp to call the Nightjar.';
 if(wildEngaged())return 'Finish the rescue or walk away from the clearing first.';
 if(!stop||!signedStop(stop)||!stopOpen(stop))return 'The Nightjar needs a light to find that address.';
 if(isSailing()&&P.speed>=2.1)return 'Stop the skiff to let the Nightjar land.';
 if(P.fade>0||P.stun>0||P.burning>0||P.state!=='ground'&&!(tideOpen()&&isSailing())||P.on||P.ny<.69||trip.cut)return 'Stand on steady ground to call the Nightjar.';
 if(P.match>0||P.carry)return 'Put down what you’re holding first.';
 if(distanceTo(P,stop)<8)return 'You are already here.';
 if(!skyIsClear(P))return 'Move out from under cover so the Nightjar can reach you.';
 return '';
}
/* At roof height the bird folds its wings. At cruise height leave space
   either side of the breast for spread wings, cedar tops and the chase camera. */
const treeline=new Float32Array(NC);
for(const [x,y,z,h] of COPSES){
 const cell=cellOf(x,z);treeline[cell]=Math.max(treeline[cell],y+h);
}
function skyHeight(x,z){
 let top=0;
 if(Math.abs(x)>HALF-17||Math.abs(z)>HALF-17){
   for(let j=Math.floor((z-14)/SEA_CELL);j<=Math.floor((z+14)/SEA_CELL);j++)
    for(let i=Math.floor((x-14)/SEA_CELL);i<=Math.floor((x+14)/SEA_CELL);i++){
      const bin=reefCells.get(reefKey(i,j));
      if(bin)for(const idx of bin.faces)if(groupOn[SG[idx]])top=Math.max(top,SHI[idx]);
    }
   if(z>310)for(const p of paperBird.pages){
      if(p.x1+14>=x&&p.x0-14<=x&&p.z1+14>=z&&p.z0-14<=z)top=Math.max(top,p.y1);
   }
   // The treetops are visible from a distance on the last approach.
   for(const [tx,ty,tz,h] of seaTrees)if(Math.abs(tx-x)<17&&Math.abs(tz-z)<17)top=Math.max(top,ty+h);
 }
 const i=cellOf(x,z),row=i/N|0,col=i%N;
 for(let v=Math.max(row-4,0);v<=Math.min(N-1,row+4);v++)for(let u=Math.max(col-4,0);u<=Math.min(N-1,col+4);u++){
    const k=v*N+u;top=Math.max(top,cH[k],treeline[k]);
    const list=solidCells[k];
    if(list)for(const idx of list)if(groupOn[SG[idx]])top=Math.max(top,SHI[idx]);
 }
 return top;
}
function airwayPoint(r,u){
 const f=4*u*(1-u);
 return {x:lerp(r.a.x,r.b.x,u)+f*r.bx,z:lerp(r.a.z,r.b.z,u)+f*r.bz};
}
function planFlight(stop){
 if(flightIssue(stop))return null;
 const a={x:P.x,y:P.y,z:P.z},b=stop;
 const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z)||1;
 // Bend around the peak so the tower is visible beside the wing. Keep a
 // convex control hull inside the coast even for a launch near the edge.
 const sign=((a.x+b.x)*z-(a.z+b.z+90)*x>=0?1:-1);
 const mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5;
 let bow=Math.min(d*.225,53)*sign;
 const wide=Math.max(Math.hypot(a.x,a.z),Math.hypot(b.x,b.z))>232;
 while(Math.hypot(mx+2*bow*z/d,mz-2*bow*x/d)>(wide?TIDE_LIMIT-19:211)&&Math.abs(bow)>.5)bow*=.8;
 const route={a,b,bx:bow*z/d,bz:-bow*x/d,d,bank:Math.sign(bow),high:Math.max(a.y,b.y)+30};
 const samples=wide?Math.max(40,Math.ceil(d/6.4)):40;
 for(let i=0;i<=samples;i++){
   const q=airwayPoint(route,i/samples);
   route.high=Math.max(route.high,skyHeight(q.x,q.z)+24);
 }
 route.high=Math.max(46,route.high);
 route.wide=wide;
 route.aperture=measureAirway(route);
 route.takeoff=flightTurn(route,true);
 route.touchdown=flightTurn(route,false);
 route.hull=isSailing()?{x:P.x,y:P.y,z:P.z,yaw:P.yaw}:null;
 route.span=4.96+d*.015+route.high*.0103;
 return route;
}
function birdPosition(r,v){
 const inset=r.wide?.192:.094;
 const u=ss(inset,1-inset,v),q=airwayPoint(r,u);
 // Travel in a shallow arc above the ridge, with slow beats on departure
 // and landing. The horizontal bearing stays defined at zero groundspeed.
 const lift=ss(0,.302,v),drop=ss(.698,1,v);
 const top=r.high+Math.sin(u*Math.PI)*5.2;
 const y=lerp(lerp(r.a.y,top,lift),r.b.y,drop);
 const vx=r.b.x-r.a.x+4*(1-2*u)*r.bx,vz=r.b.z-r.a.z+4*(1-2*u)*r.bz;
 const yaw=Math.atan2(-vx,-vz),bank=Math.sin(Math.PI*u)*r.bank*.285;
 let s=ss(0,.139,v)*(1-ss(.861,1,v));
 if(r.aperture){
   const steps=r.aperture.length-1;
   const at=sat(v)*steps,i=Math.min(steps-1,Math.floor(at));
   s=Math.min(s,lerp(r.aperture[i],r.aperture[i+1],at-i));
 }
 return {...q,y,yaw,bank,s,u};
}
// Test the entire wing, including its lamp, not just the centre line.
 // Folds start to close a little before a narrow gap. Bound how quickly
 // the paper opens and closes in either direction along the flight.
function measureAirway(r){
 const n=260,fold=new Float32Array(n+1).fill(1);
 for(let j=0;j<=n;j++){
   if(j>.31*n&&j<.69*n)continue;
   const p=birdPosition(r,j/n);
   if(nearSurface(p.x,p.y+.16,p.z,6.88)){
     fold[j]=clamp((NEAR.d-.282)/6.59,.035,1);
   }
 }
 const maxStep=.061;
 for(let i=1;i<=n;i++)fold[i]=Math.min(fold[i-1]+maxStep,fold[i]);
 for(let i=n-1;i>=0;i--)fold[i]=Math.min(fold[i+1]+maxStep,fold[i]);
 return fold;
}
// A small building can still mask the whole bird. Find a clear bearing
// for the low part of each shot, then dissolve back into the chase in air.
function flightTurn(r,start){
 const at=start?r.a:r.b;
 const q=birdPosition(r,start?0:1);
 const handed=(start?1:-1)*r.bank;
 let angle=0,score=-Infinity;
 for(const d of [0,.64,-.64,1.16,-1.16,1.64,-1.64,2.03,-2.03,2.62,-2.62,3.1]){
   let value=0;
   for(const [h,weight,reach] of [[1.34,1,7],[3.57,1.34,9],[7.25,.88,12],[12.31,.68,14]]){
     let open=1;
     for(const offset of [0,.196,-.196]){
       const a=q.yaw+d*handed+offset;
       const g=rayHit(at.x,at.y+h,at.z,Math.sin(a)*.947,.3212,Math.cos(a)*.947,reach);
       open=Math.min(open,g/reach);
     }
     value+=open*weight;
   }
   value-=Math.abs(d)*.069;
   if(value>score){angle=d*handed;score=value;}
   if(score>3.84)break;
 }
 return angle;
}
const mayLeaveWing=(r,v)=>!!STAT.done&&v>=.245&&v<=.765&&r&&skyIsClear(birdPosition(r,v));
function signFlight(r){
 if(STAT.done)return;
 let metres=0,prior;
 // Movement is carried, a separate colour of ink. It earns no climb,
 // glider distance, wind lift or credit in a timed run.
 const samples=Math.max(54,Math.ceil(r.span*9));
 for(let i=0;i<=samples;i++){
    const p=birdPosition(r,i/samples);
    if(prior)metres+=distanceTo(p,prior);
    const mark=[inkMetre(p.x),inkMetre(p.y),inkMetre(p.z),'a'];
    if(i===0&&STAT.breakLine)mark.push(1);
    STAT.track.push(mark);prior=p;
 }
 STAT.airmail=(STAT.airmail||0)+metres;
 STAT.trackT=0;STAT.breakLine=false;
}
function endFlight(r,releaseAt=null){
 if(!r||r.used||!airReady()||!stopOpen(r.b)||!signedStop(r.b))return false;
 const drop=Number.isFinite(releaseAt)&&mayLeaveWing(r,releaseAt);
 if(releaseAt!==null&&!drop)return false;
 const p=drop?birdPosition(r,releaseAt):r.b;
 r.used=true;signFlight(r);
 Object.assign(P,{x:p.x,y:p.y+.057,z:p.z,yaw:p.yaw,vy:drop?1.75:0,vx:drop?-Math.sin(p.yaw)*12.6:0,
    vz:drop?-Math.cos(p.yaw)*12.6:0,nx:0,ny:1,nz:0,stam:P.max,tired:false,
    state:drop?'glide':'ground',speed:drop?12.6:0,airT:drop?1:0,coy:drop?0:.11,jumped:0,jbuf:0,
    push:0,cool:0,leap:0,stun:0,rest:0,on:null,carry:null,dive:0,match:0,wet:0,
    good:null,good2:null,px:p.x,py:p.y+.057,pz:p.z,burning:0,heat:0,scorch:0,fade:0});
 if(!drop){P.safe=[[p.x,p.y,p.z]];P.safeT=1;}
 P.hx=P.x;P.hy=P.y+1.2;P.hz=P.z;
 stepAccum=0;resetGifts();resetSkiff();clearWild();trip.thermal=0;P.bank=P.flare=0;P.feathered=false;
 IN.cam=p.yaw;IN.pitch=drop?-.3:-.15;
 airAt(P.x,P.y+1.4,P.z,P.air);
 journal.rides=(journal.rides||0)+1;
 return true;
}
