/* Step into the full activity at this physical step. Only a receipt
   survives the trip, so no live copy of the island is held offstage. */
let minuteTicket=null;
function minuteFull(i){
 const d=minuteDesk;
 if(!d||d.busy||mode!=='minute')return;
 if(i===8){
    leaveMinute();begin(!!saved());return;
 }
 if(i!==d.view)return;
 const r=d.reel,m=r.m,{act,at,unit}=m;
 const u=unit.run,shutter=r.at;
 const ticket={hands:r.hands.slice(),shutter,own:d.own.slice(),proof:r.proof.slice(),
    auto:d.auto,speed:d.speed,shared:d.shared,wrote:d.wrote,scene:act.id};
 let card,turn;
 if(act.card!=null){
    minuteScope('postcard',()=>minuteProof(r));
    card={words:unit.data.words.slice(),shutter:at};
 }else if(act.id==='turn')turn=forkTurn(u,at);
 leaveMinute();minuteTicket=ticket;
 if(card){
    loadCard(act.card,card);armCard();return;
 }
 if(act.id==='dial'){
    openYesterday(u);yesterdayTake(yesterdayDesk);return;
 }
 if(act.id==='turn'){
    openRibbon();
    prepareTurn(ribbonRide,'practice',turn);
    pauseTurn();turnFrame(0,true);return;
 }
 if(act.id==='ray'){
    const cinema=newCinema(unrollFilm(firstMatinee),'matinee');
    cinema.head=at;openCinema(cinema,false);takeCinema(at,u);return;
 }
 if(act.id==='fox')minuteFight(ticket,at);
}
function minuteReturn(){
 if(!minuteTicket||mode!=='title')return false;
 const ticket=minuteTicket;minuteTicket=null;
 openMinute(ticket,true);
 const d=minuteDesk;
 d.own.set(ticket.own);d.reel.proof.set(ticket.proof);
 d.auto=ticket.auto;d.speed=ticket.speed;d.shared=ticket.shared;d.wrote=ticket.wrote;
 minuteUI(d);
 return true;
}

const inMinuteFight=()=>minuteTicket?.scene==='fox'&&trip.kind==='minute';
function minuteFight(ticket,at=null){
 ticket.sky??=WX;ticket.clock??=liveT;
 minuteScope('postcard',()=>{
    const u=minuteFox();
    if(at!==null)u.visit(at,minuteTap(minuteActs[2],ticket.hands[2]));
 });
 ticket.over=false;afterDark=0;
 prepScene();switchTo('play');
 CAM.yaw=IN.cam=wildAim(trip.wild);CAM.pitch=-.25;CAM.idle=.92;
 moveCamera(1);draw(0);minuteFightBill();
}
function minuteFightBill(over=false){
 const ticket=minuteTicket,w=trip.wild;
 ticket.over=over;
 const success=over&&w?.phase==='free';
 const remaining=w?.left??9;
 const key=padUI?'X':touchUI?'Wing':'K';
 switchTo('course');
 setText('courseStamp','Wild Post   ·   Practice   ·   '+(9-remaining)+' / 9 knots');
 setText('courseName',over?success?'Sable is free':'A broken thread':'Sable');
 setText('courseRule',over?
    success?'Nine seals cut in '+w.real.toFixed(1)+' seconds. Visit the northern shore in your adventure to keep the letter.':
    'Move clear of the rings. While Sable rests, throw the blade and recall it on gold.':
    'Press '+key+' to throw. Press '+key+' again when the blade glows gold. Catch it on the return for a shield. Practice leaves the island save untouched.');
 setText('backFromRace','Back to trailer');setText('raceOn',over?'Try again':'Fight');
 setText('nextLeaf','Start fresh');show('nextLeaf',!over&&w?.t>.5);
 $('raceOn').focus({preventScroll:true});
}
function minuteFightTick(){
 const w=trip.wild;
 if(!w||w.phase==='roam'||w.phase==='free'&&w.age>4.14||w.phase==='shy'&&w.age>2.51){
    minuteFightBill(true);return true;
 }
 return false;
}
function minuteFightLeave(){
 const x=minuteTicket;
 setText('nextLeaf','Next trial');setText('backFromRace','Back to adventure');
 WX=x.sky;liveT=x.clock;
 minuteClearStage();
 goHome();skyClothes();onSim(0);minuteReturn();
}
