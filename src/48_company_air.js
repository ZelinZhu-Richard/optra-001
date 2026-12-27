/* The fastest flight is a strip of poses rather than a second set of
   controls. It can be raced tomorrow, in different wind, with a new
   pilot or after changing the handling. Six poses per second, 9 bytes
   each, plus at most one shorter last interval. */
const CREW_SKY_FRAME=20,CREW_SKY_REEL=120*180;
function crewFlightFrame(q){
 const a=crewLead(q),f=q.plane;
 const bank=f.bank-(f.roll?ss(80,0,f.roll)*f.side*TAU:0);
 return {x:a.x,y:a.y,z:a.z,yaw:f.yaw,pitch:f.pitch,bank};
}
function crewWingEncode(poses){
 if(!poses.length||poses.length>CREW_SKY_REEL/CREW_SKY_FRAME+1)return '';
 const bytes=[];
 for(const p of poses){
    for(const k of ['x','y','z']){
       const i=Math.round(32768+32*p[k]);
       bytes.push(i>>8,i&255);
    }
    for(const k of ['yaw','pitch','bank'])bytes.push(Math.round(p[k]*256/TAU)&255);
 }
 return btoa(String.fromCharCode(...bytes));
}
function crewWingDecode(text,best){
 if(!Number.isSafeInteger(best)||best<1||best>CREW_SKY_REEL||typeof text!=='string')return;
 const count=1+Math.ceil(best/CREW_SKY_FRAME);
 if(text.length!==12*count||/[^a-zA-Z0-9+/]/.test(text))return;
 let s;
 try{s=atob(text);}catch{return;}
 const poses=[];
 const coord=i=>((s.charCodeAt(i)<<8|s.charCodeAt(i+1))-32768)/32;
 for(let i=0;i<s.length;i+=9){
    const p={x:coord(i),y:coord(i+2),z:coord(i+4)};
    if(p.y<0||p.y>174||Math.hypot(p.x,p.z)>566)return;
    const prev=poses.at(-1);
    if(prev&&Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z)>13.314)return;
    let n=i+6;
    for(const k of ['yaw','pitch','bank']){
       const angle=s.charCodeAt(n++)*TAU/256;
       const old=prev?prev[k]:0;
       p[k]=old+angDiff(angle,old);
    }
    poses.push(p);
 }
 return poses;
}
function crewGhostPose(reel,tick,best){
 if(!reel||tick<0||tick>best)return null;
 const k=Math.floor(tick/CREW_SKY_FRAME),a=reel[k];
 if(k===reel.length-1)return {...a};
 const b=reel[k+1],p=reel[k-1]||a,n=reel[k+2]||b;
 const short=Math.min(CREW_SKY_FRAME,best-k*CREW_SKY_FRAME);
 const u=(tick-k*CREW_SKY_FRAME)/short;
 const out={};
 for(const key of ['x','y','z','pitch','yaw','bank']){
    const l=a[key],r=b[key],delta=r-l;
    const m=(l-p[key]+delta)*.5,j=(n[key]-r+delta)*.5;
    out[key]=short===CREW_SKY_FRAME?l+u*(m+u*(3*delta-2*m-j+u*(m+j-2*delta))):l+delta*u;
 }
 return out;
}
function crewRoadRead(raw,i){
 const s=CREW_AIRWAYS[i],best=crewNat(raw?.best),flags=crewNat(raw?.flags,7);
 const empty={flags:0,best:0,clears:0,centres:0,role:0,splits:[],strip:''};
 if(!best||!raw?.clears||!(flags&1))return empty;
 const splits=crewArray(raw.splits,s.marks.length,t=>crewNat(t));
 if(splits[0]||splits.at(-1)!==best||splits.some((t,i)=>i&&t<=splits[i-1]))return empty;
 const strip=crewWingDecode(raw.strip,best)?raw.strip:'';
 return {flags,best,clears:crewNat(raw.clears),role:crewNat(raw.role,7),
    centres:crewNat(raw.centres,s.marks.length),splits,strip};
}
function crewAirBook(raw){
 const book={
    night:crewNightBook(raw?.night),sound:crewSoundBook(raw?.sound),
    roads:crewArray(raw?.roads,CREW_AIRWAYS.length,crewRoadRead),
    show:raw?.show!==false,pilots:crewNat(raw?.pilots,255),visits:crewNat(raw?.visits,3),
    distance:crewNat(raw?.distance),rolls:crewNat(raw?.rolls),paint:0
 };
 crewLiveryApply({air:book},raw?.paint);
 return book;
}
function crewAirJoin(a,b){
 crewNightJoin(a.night,b.night);
 crewSoundJoin(a.sound,b.sound);
 a.visits|=b.visits;a.pilots|=b.pilots;
 for(const k of ['distance','rolls'])a[k]=Math.max(a[k],b[k]);
 for(const [i,x] of a.roads.entries()){
    const y=b.roads[i];
    if(!y.best)continue;
    if(!x.best||x.best>y.best||y.best===x.best&&!x.strip&&y.strip){
       for(const k of ['best','role','strip','splits'])x[k]=y[k];
    }
    x.flags|=y.flags;
    for(const k of ['clears','centres'])x[k]=Math.max(x[k],y[k]);
 }
 return a;
}
