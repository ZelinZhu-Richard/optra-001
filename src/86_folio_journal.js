/* Select a route while the island clock is parked. The live journal,
   the ferry, the moving train and the dive use their usual entry
   points. The title's one-off trials never replace a parked journey. */
function folioCanRead(){
 return mode==='pause'&&canUseGifts()&&!paperBird.borrowed&&!airborneShoal;
}
function folioJourneys(){
 const atSea=tideOpen(),deep=canGoBelow(),ground=!quireStopReason();
 const city=['Visit Bellwater','city'],wharf=['Mark the ferry','bellwater'];
 const underway=!!caravan.call||!!caravan.rider||!!caravan.duty;
 const ride=lineAllowed()&&(underway||mayCallLine()),cover=['Resume exploring','resume'];
 const lamp=['Mark the lamp','lamp'],station=['Find the station','train'];
 return [
   ['Island adventure',atSea?'The lamp shines over both shores. Look for the four party flags east of the launch grate.':
     'Set out on foot and follow the gold swallow to the summit. Light the lamp to open the sea.',
     atSea?cover:['Follow the trail','road'],atSea?['Find the party','carbon']:lamp],
   ['Party combat','Ring the bell west of Flyleaf Beach or take the crossing now. Your place on the island is safe.',
     city,wharf],
   ['Mounted pursuit','Find Mara at the telescope above First Ferry in Bellwater. Aster can carry you across the water.',
     ['Meet Mara','mara'],wharf],
   ['The sky railway',underway?'Run the nine roofs. Jump off on a bend and unfold your letter to carry your speed into the air.':
     ride?'Call Vermilion from here or walk to the brass bell on Flyleaf Beach. Find Orra near the front.':
     'Walk to the brass bell east of the launch flags. You can also board from the map on solid ground.',
     ride?[underway?'Resume the ride':'Board the train',underway?'resume':'board']:station,ride?station:cover],
   ['Open ocean',atSea?'Sail to South Bell or seek Ravel at the storm bell west of the launch grate.':
     'Light the lamp to unlock sailing. You can already find Ravel by ringing the storm bell on Flyleaf Beach.',
     atSea?['Find South Bell','tide-bell']:lamp,['Find Ravel','ravel']],
   ['The other side',deep?'Circle a ribbon with a single edge, or dive beneath your own ink trail in the Underprint.':
     'Return to solid ground on Mount Quire to fly the ribbon or take the submarine below your route.',
     deep?['Fly the ribbon','fly']:cover,deep?['The Underprint','under']:lamp],
   ['One or two players','Join Sen on the mill roof to rescue twenty children. Your island will wait here until you return.',
      ['Play with an ally','red'],['Local co-op','duo']],
   ['Flight & song',ground?'Join the couriers here or take off from the city. Follow the lights across Starling Sound.':
      'Land on solid ground to fly from Quire. You can also start from Bellwater and return to this journey.',
      ground?['Fly from Quire','takeoff']:cover,['Fly from Bellwater','sound']],
   ['The folding harbour','Visit the four lamps or try eight living weapons in practice. Your place on the mountain is safe.',
      ['Fly to Pleat','pleat'],['The Foldsmith','bench']]
 ];
}
function folioFromHere(page,alt,entries){
 if(!folioCanRead())return;
 const [text,id]=entries[page][alt?3:2];
 folioVisit(id,text);
}
function folioVisit(id,text){
 if(id==='city'||id==='mara')return folioPort(id==='mara');
 if(id==='red'||id==='duo')return folioRescue(id==='duo',true);
 if(id==='resume')return resume();
 if(id==='sound')return folioFlight(false);
 if(id==='pleat'||id==='bench')return folioPleatTrip(id==='bench');
 if(id==='takeoff'){
    callIslandCompany();
    const d=companyDesk;
    if(!d?.q?.carbon)return;
    if(d.q.carbon.dialog)d.launchAfterWelcome=true;
    else folioAirHere(d);
    return;
 }
 if(id==='board'){
    if(mayCallLine())useRailTicket('board');
    return;
 }
 if(id==='under'||id==='fly'){
    if(canGoBelow())id==='under'?inviteDive():openRibbon();
    return;
 }
 const place=mapGoal(id);if(!place)return;
 trip.focus=id;
 saveRun();resetGuidance();resume();
 say(id==='road'?'Follow the swallow':(place.title||text)+'  ·  On your compass',3.42);
}
function folioPleatTrip(lesson){
 const d=lesson?openCompany():openCompany(false,'island');
 if(!d)return;
 if(lesson)crewEnterFight(d,'lab',CREW_FOLD_LESSON);
 else{d.part='hub';crewPleatOpen(d);}
}
function folioFlight(hangar){
 const d=openCompany(false,'island');
 if(!d)return;
 d.part='hub';
 crewAirDesk(d,false,true);
 if(hangar)crewCommand('hangar');
}
function folioAirHere(d){
 if(d.part==='play')crewRest(d);
 crewAirDesk(d,false,true);
}
function folioRescue(two,journal=false){
 const d=openCompany(false,'island');
 if(!d)return;
 d.part='hub';d.threadJournal=journal;
 crewOpenThread(d);
 if(two)crewThreadCommand(d,'duo',1);
}
function folioPort(visit){
 const c=openCompany(false,'island');
 if(c)crewEnterPort(c,visit?0:-1,visit);
}
$('folioJournal').onclick=()=>{
 if(!folioCanRead())return;
 const start={train:3,bellwater:1,carbon:1,ravel:4,'tide-bell':4,'tide-glass':4,'tide-rook':4,'tide-hush':4};
 folioOpen(start[trip.focus]||0);
};
