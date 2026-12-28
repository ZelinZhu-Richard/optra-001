/* The pocket map stores one pencilled cross and the current destination.
   Derive heights from the same surface used by the boots and the waves. */
const MAPX=250,CHARTX=594;
const seaLegs=SEA_STOPS.map((q,i)=>({
  ...q.entry,id:'tide-'+q.id,station:q.id,title:q.name,seal:['B','G','R','H'][i],icon:['B','G','R','H'][i],
  ink:['#a5421e','#137171','#544172','#315789'][i],yaw:q.yaw,type:'station'
}));
const pilotStop=id=>seaLegs.find(p=>p.id===id);
const knownStop=q=>journal.sea.stations.includes(q.station);
const offshore=(x=P.x,z=P.z)=>tideOpen()&&(isSailing()||skiff.catching||Math.hypot(x,z)>230);
const oceanMark=q=>q&&Math.hypot(q.x,q.z)>226;
const cornerName=q=>REGION(q.x,q.y,q.z).replace(/^the /,'The ');
const inkMark=(x,z,wide=tideOpen())=>{
 if(![x,z].every(Number.isFinite)||Math.hypot(x,z)>(wide?TIDE_LIMIT-2:226))return null;
 const rock=groundAt(x,z),sea=waterAt(x,z),wet=sea>rock+.1;
 const q={x,y:Math.max(rock,sea),z};
 const name=wet&&sea===0?'Open water':cornerName(q);
 const h=q.y<1?'Sea level':Math.round(q.y)+' m up';
 return {...q,title:name,detail:h+(wet&&sea>0?'  ·  Water':'')};
};
const pageAddress=(id=trip.focus)=>{
 if(id!=='red-page'&&id!=='blue-page')return null;
 const blue=id==='blue-page',spot=facingBook()?.[blue?'far':'home'];
 if(!spot)return null;
 return {...spot,id,type:'facing',icon:blue?'II':'I',title:blue?'Blue page':'Red page',
   ink:blue?'#205776':'#af3823'};
};
function mapGoal(id=trip.focus){
 if(id==='red-page'||id==='blue-page')return pageAddress(id);
 if(id==='mark')return trip.pin;
 if(id===nacreSite.id&&moraEarned())return nacreSite;
 if(tideOpen()&&pilotStop(id))return pilotStop(id);
 if(id==='lamp')return LAMP;
 if(id===supper.id&&supperOpen())return supper;
 if(typeof id==='string'&&id.startsWith('high-post-')&&highOpen())return highStops.find(p=>p.id===id)||null;
 if(typeof id==='string'&&id.startsWith('sun-rose-')&&knowsRoad()&&journal.road?.shown!==false){
    const flower=sunRoses.find(p=>p.id===id);
    if(flower)return {...flower,...solarPlace(flower.i)};
 }
 if(typeof id==='string'&&id.startsWith('rain'))return rainAddress(id);
 if(id==='road')return roadGuide(P);
 const m=mailFor(id);
 if(m)return STAT.found.includes(id)&&isAdventure()?m:postBoxFor(id);
 return placeById(id)||null;
}
const refillPoints=MATCHBOOKS.map(([x,z],i)=>({
 ...atLand(x,z),id:'match'+i,title:'Matchbook',type:'match',icon:'+',
 hint:'Walk up to the red matchbook to fill your case. Most of the boxes lie just off the trail.'
}));
const balloonPoints=RACKS.map(([x,z],i)=>({
 ...atLand(x,z),id:'balloon'+i,title:'Lantern rack',type:'rack',icon:'◇',
 hint:'Pick up a balloon and light it with a match. Steer with the wind. Let go and open your letter before it burns out.'
}));
const watchPoints=guardiansHome.map((p,i)=>({
 ...p,id:'court'+i,title:GUARDIANS[i].name,type:'court',icon:'✧',duel:i,
 hint:GUARDIANS[i].title+' watches over '+GUARDIANS[i].home+'. Challenge the guardian at the seal or in Duels.'
}));
const lineStation={...lanternStop,id:'train',title:'Flyleaf Halt',type:'line',ink:'#ac351d',icon:'◈',
 hint:'Ring the brass bell east of the red flags. Run along the flying roofs, or jump and open your letter. The dragon circles Mount Quire every two minutes.'};
const partyPost={...carbonSignal,id:'carbon',title:'The Carbon Fleet',type:'party',icon:'✧',ink:'#4b426a',
 hint:'Find the four pennants east of the launch grate. Call the party to fight the fleet on Mount Quire. You can also call from your journal on dry ground.'};
const passengerBell={...atLand(-24.72,190.41),id:'bellwater',title:'Bellwater ferry',type:'ferry',icon:'⚓',ink:'#923438',
 hint:'West of Flyleaf Beach, ring the bell under the red pennant. Travel with the couriers to the canals and rooftops of Bellwater.'};
function atPassengerBell(){
 if(!canUseGifts()||passage||isHeronZone()||airborneShoal||P.state!=='ground'||distanceTo(P,passengerBell)>=3.582)return false;
 return !wildEngaged()&&!P.on&&P.burning<=0&&!P.carry&&P.match<=0&&P.fade<=0&&P.stun<=0&&
    !trip.cut&&!activeDelivery()&&!pickupTarget()&&!caravan.rider&&!caravan.call&&!caravan.duty;
}
const diveBell={...atLand(15.9,189.2),id:'underprint',title:'Diving bell',type:'basin',icon:'◉',ink:'#1b667b',
 hint:'A yellow diving moth watches the shore east of Flyleaf. Step under its wings to explore the sunken town, or choose Dive from Journey.'};
function atDiveBell(){
 return canUseGifts()&&!passage&&!isHeronZone()&&!airborneShoal&&P.state==='ground'&&
    !P.on&&P.burning<=0&&!P.carry&&P.match<=0&&P.fade<=0&&P.stun<=0&&!trip.cut&&
    distanceTo(P,diveBell)<3.63&&!activeDelivery()&&!pickupTarget();
}
function atYesterday(){
 return canUseGifts()&&!passage&&!isHeronZone()&&!airborneShoal&&!wildEngaged()&&P.state==='ground'&&
    !P.on&&P.burning<=0&&!P.carry&&P.match<=0&&P.fade<=0&&P.stun<=0&&!trip.cut&&
    distanceTo(P,yesterdayPoint)<4.55&&!activeDelivery()&&!pickupTarget();
}
const stormBell={...atLand(-16.6,176.3),id:'ravel',title:'Storm bell',type:'storm',icon:'✦',ink:'#244c76',
 hint:'Ring the bell west of Flyleaf launch to find Ravel. The night ray is caught in three red cords. Free it to learn the barrel roll.'};
function atStormBell(){
 return canUseGifts()&&!passage&&!isHeronZone()&&!airborneShoal&&P.state==='ground'&&
    !P.on&&P.burning<=0&&!P.carry&&P.match<=0&&P.fade<=0&&P.stun<=0&&!trip.cut&&
    distanceTo(P,stormBell)<3.28&&!activeDelivery()&&!pickupTarget();
}
const crossingPoints=[
 {id:'grate',...GRATE,icon:'↑',title:'Flyleaf launch',hint:'The sheltered grate stays dry in a storm. Light it, jump and open your letter in the rising air.'},
 {id:'kiln',...atLand(-4,-115),icon:'↑',title:'The Flue',hint:'Burn dry scraps. Glide in the updraft until your edges turn gold. Spend that heat to race across the gap.'},
 {id:'west',...atLand(-124,-34),icon:'↑',title:'The Spills',hint:'The western terraces grow long grass. A lit match makes an updraft at the foot of each cliff.'},
 {id:'bridge',...roadPoint(bridgeAt),icon:'↗',title:'The Gutter',hint:'Sprint along the boards and jump near the end. If you miss, glide out of the cut and climb to the other side.'},
 {id:'briar',...atLand(GATE.x,GATE.z),icon:'✣',title:'The thorn gate',hint:'Strike a match under the striped awning and throw it at the thorns. Or find another way up.'},
 {id:'spine',...atLand(-3,36),icon:'≋',title:'The Spine',hint:'The steep southern wall leads straight up Mount Quire. Extra letters lengthen the strip you can spend climbing.'}
].map(q=>({...q,type:'crossing'}));
const silkPoints=silkRuns.map(({start:[x,z],ink,name},r)=>({
 ...atLand(x,z),id:'silk'+r,type:'silk',run:r,ink,icon:'◆',title:name+' run'
}));
const atlasPlaces=[...crossingPoints,...watchPoints,stormBell,diveBell,passengerBell,partyPost,lineStation,yesterdayPoint,...wildDens,...refillPoints,...balloonPoints,...silkPoints,noonDial];
const placeById=id=>atlasPlaces.find(q=>q.id===id&&(!['court','silk','storm','basin','clock','den','line','ferry','party','sundial'].includes(q.type)||isAdventure()));
const nearBy=(list,p=P)=>list.reduce((a,b)=>distanceTo(p,a)<distanceTo(p,b)?a:b);
function editMark(q){
 const pin=q&&inkMark(q.x,q.z);if(!pin)return false;
 trip.pin=pin;trip.focus='mark';return true;
}
function removeMark(){
 if(trip.focus==='mark')trip.focus=STAT.done?'none':'lamp';
 trip.pin=null;
}
function restoreAtlas(s){
 trip.pin=s.pin&&inkMark(s.pin.x,s.pin.z)||null;
 trip.focus=typeof s.focus==='string'&&(s.focus==='none'||mapGoal(s.focus))?s.focus:'lamp';
 if(trip.focus==='road'&&STAT.done)trip.focus='none';
}
/* The view is stored in metres. Zooming at the middle of a selected spot
   retains the same bearing, even if the player is at the very edge. */
function mapWindow(zoom=1,x=0,z=0,limit=MAPX){
 zoom=clamp(zoom,1,3.5);const r=limit/zoom,m=limit-r;
 const centre={x:clamp(x,-m,m),z:clamp(z,-m,m)};
 const toPaper=(x,z)=>[(x-centre.x)/(2*r)+.5,(z-centre.z)/(2*r)+.5];
 const toGround=(u,v)=>({x:(u-.5)*2*r+centre.x,z:(v-.5)*2*r+centre.z});
 return {zoom,...centre,r,limit,toGround,toPaper};
}
