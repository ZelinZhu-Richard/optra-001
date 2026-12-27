/* Rewind points for the short, playable postcards. These are local
   objects, never imported or serialised. Restoring one keeps the original
   closures on the lamps, ropes and parcels and their object identities.
   Only the input tape leaves this browser. */
function cardImpression(last){
 const objects=[P,IN,P.air,lineRide,skiff,skiff.wave,LAMPWICK,FEET,AIR,FLOW,...THINGS,...ROPES,...LETTERS];
 for(const t of THINGS)if(t.b)objects.push(t.b);
 // Only the Flyleaf launch shares the moving deck and its wind.
 const train=trip.firstPost?structuredClone(caravan):null;
 const bodies=objects.map(q=>[q,{...q}]);
 const plants=PLANTS.map(t=>[t.heat,t.wet,t.burning,t.hot,t.gone,t.goneT,t.grow,t.fuel,t.live,groupOn[t.group]]);
 const trail=structuredClone({trip,STAT,journal,safe:P.safe});
 const sequence=THINGS.slice(),fires=FIRES.slice(),plumes=PL.slice();
 const hot=active.slice();
 // The dry postcard forecasts affect only a small part of the grid.
 // Include cold ash and residual plume height as well as active fires.
 const cells=[];
 for(let i=0;i<NC;i++){
   if(cWet[i]===cWetMin[i]&&!flag[i]&&!scorched[i]&&!cFire[i]&&!cHeat[i]&&
      !cHot[i]&&!cReach[i]&&!cChar[i]&&!cRest[i])continue;
   cells.push(i,cWet[i],cFuel[i],cFire[i],cHeat[i],cHot[i],cChar[i],cRest[i],cReach[i],scorched[i],flag[i]);
 }
 const angle=leeAngle,shadow=last&&angle===last.angle?last.shadow:LEE.slice();
 const time={clock,simClock,simAcc,thingAcc,lastLit,firesLit,burntCells};
 const heat=currents.map(s=>s.heat);
 const b=paperBird.flight;
 const journey=b&&{...b,meet:b.meet.slice(),leads:b.leads.map(k=>({...k}))};
 const mail=replyRecord();
 return {angle,shadow,restore(){
   for(const q of bodies){
      const [dst,src]=q;
      for(const k in dst)if(!Object.hasOwn(src,k))delete dst[k];
      Object.assign(dst,src);
   }
   THINGS.length=0;THINGS.push(...sequence);
   for(let j=0;j<PLANTS.length;j++){
      const t=PLANTS[j];
      [t.heat,t.wet,t.burning,t.hot,t.gone,t.goneT,t.grow,t.fuel,t.live,groupOn[t.group]]=plants[j];
   }
   const data=structuredClone(trail);
   P.safe=data.safe;
   for(const dst of [trip,STAT]){
      const source=dst===trip?data.trip:data.STAT;
      for(const k in dst)if(!Object.hasOwn(source,k))delete dst[k];
      Object.assign(dst,source);
   }
   journal=data.journal;
   if(train)Object.assign(caravan,structuredClone(train));
   ({clock,simClock,simAcc,thingAcc,lastLit,firesLit,burntCells}=time);
   readWeather(clock);leeAngle=angle;LEE.set(shadow);
   flag.fill(0);scorched.fill(0);cWet.set(cWetMin);
   cHeat.fill(0);cHot.fill(0);cFire.fill(0);cChar.fill(0);cRest.fill(0);cReach.fill(0);
   for(let i=0;i<NC;i++)cFuel[i]=MATS[cMat[i]][0];
   for(let j=0;j<cells.length;j+=11){
     const i=cells[j];cWet[i]=cells[j+1];cFuel[i]=cells[j+2];cFire[i]=cells[j+3];cHeat[i]=cells[j+4];
     cHot[i]=cells[j+5];cChar[i]=cells[j+6];cRest[i]=cells[j+7];cReach[i]=cells[j+8];
     scorched[i]=cells[j+9];flag[i]=cells[j+10];
   }
   active=hot.slice();FIRES.length=0;FIRES.push(...fires);
   // A call to buildPlumes would advance the rising air one extra tick.
   for(const i of binsUsed)plumeBins[i].length=0;
   PL.length=0;binsUsed=[];
   for(const p of plumes)addPlume(...p);
   for(let k=0;k<currents.length;k++)currents[k].heat=heat[k];
   Object.assign(returnPost,mail);
   if(b){
      Object.assign(b,journey,{meet:journey.meet.slice(),leads:journey.leads.map(k=>({...k}))});
      spreadWings(b);
   }
 }};
}
