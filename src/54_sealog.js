/* The later voyage has its own dotted trail. The ascent is bound into
   the original letter at ignition and is never appended to by the boat. */
const SEA_INK=2048;
function emptyLog(){
 return {distance:0,crests:0,charted:[],stations:[],trail:[],launches:0,chimes:{},aurora:false};
}
function copySeaLog(data,lit){
 const clean=emptyLog();if(!lit||!data)return clean;
 clean.distance=usableNumber(data.distance,0,1e10);
 clean.crests=Math.floor(usableNumber(data.crests,0,1e7));
 clean.launches=Math.floor(usableNumber(data.launches,0,1e7));
 if(Array.isArray(data.charted))clean.charted=ISLES.map(q=>q.name).filter(name=>data.charted.includes(name));
 if(Array.isArray(data.stations))clean.stations=SEA_STOPS.filter(q=>clean.charted.includes(q.name)&&data.stations.includes(q.id)).map(q=>q.id);
 readCalls(data.chimes,clean);
 clean.aurora=!!clean.chimes.hush&&data.aurora===true;
 if(Array.isArray(data.trail))for(const v of data.trail.slice(-SEA_INK)){
   if(!Array.isArray(v)||v.length>3||![v[0],v[1]].every(Number.isFinite)||Math.hypot(v[0],v[1])>TIDE_LIMIT)continue;
   clean.trail.push(v[2]?[v[0],v[1],1]:[v[0],v[1]]);
 }
 return clean;
}
function seaJournalStep(dt){
 if(!tideOpen())return;
 const log=journal.sea;
 if(!isSailing()&&!skiff.catching){
   if(passage)return;
   skiff.nextPoint=0;
   if(P.state==='ground'&&P.fade<=0&&P.stun<=0&&!P.on&&Math.hypot(P.x,P.z)>252&&P.y>.33&&P.airT>.22){
     if((skiff.discoverIn-=dt)>0)return;
     skiff.discoverIn=.52;
     const {at,range}=acrossWater(P.x,P.z);
     if(at&&range<at.extent&&!log.charted.includes(at.name)){
       log.charted.push(at.name);
       P.safe=[[P.x,P.y,P.z]];P.safeT=1;
       onLandfall(at);
     }
     if(at?.id&&log.charted.includes(at.name)&&!log.stations.includes(at.id)&&
        P.y>at.h-.83&&range<12.65){
       log.stations.push(at.id);
       if(trip.focus==='tide-'+at.id)trip.focus='none';
       onStation(at);
     }
   }
   return;
 }
 const delta=Math.hypot(P.x-P.px,P.z-P.pz);
 if(isSailing()&&delta>0&&delta<1)log.distance+=delta;
 if((skiff.nextPoint-=dt)>0)return;
 skiff.nextPoint=.245;
 const trail=log.trail,last=trail.at(-1);
 const x=inkMetre(P.x),z=inkMetre(P.z);
 const space=last?Math.hypot(last[0]-x,last[1]-z):Infinity;
 if(space<2.36)return;
 trail.push(!last||space>19?[x,z,1]:[x,z]);
 if(trail.length>SEA_INK){
   // Preserve the last half of the crossing at full resolution.
   const keep=trail.splice(0,SEA_INK/2);
   let gap=false,n=0;
   for(let i=0;i<keep.length;i++){
     const a=keep[i];if(a[2])gap=true;
     if(!(i%2)){if(gap)a[2]=1;keep[n++]=a;gap=false;}
   }
   if(gap)trail[0][2]=1;
   trail.unshift(...keep.slice(0,n));
 }
}
let onLandfall=()=>{},onStation=()=>{};
function seaRegion(x,z){
 const {at,range}=acrossWater(x,z);
 return at&&range<at.extent+4?at.name:'the Tide Post';
}
