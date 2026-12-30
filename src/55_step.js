/* ---------- one tick of the world, and starting over ----------
   Fixed steps: the courier 120 times a second, loose things 60, fire and water 10. */
let clock = 0, simAcc = 0, thingAcc = 0, stepAccum = 0, onLamp = () => {}, onSim = () => {};
function oneStep() {
  if(thought.active)return;
  if(unsent.crossing){
     if(unsent.crossing.boat&&IN.grab)unsent.crossing.ring=true;
     IN.grab=0;stepIslandMatter(false);otherStep(unsent.crossing);return;
  }
  if(IN.roll&&(passage||airborneShoal||isHeronZone()))IN.roll=0;
  if(!islandFlight()&&!airborneShoal&&(passage||IN.grab)&&callBeforeInput())return;
  if(!airborneShoal&&IN.drop&&isHeronZone()&&foldedLetterInput())return;
  stepIslandMatter(false);
  playerAndPostStep();
}
function stepIslandMatter(inParty){
  clock += STEP; readWeather(clock); castLee();
  if(!inParty&&!airborneShoal&&(paperBird.turning||paperBird.gate>0||paperBird.launch||IN.grab&&P.z>330))turnHeron(STEP);
  simAcc += STEP; if (simAcc >= .1) { simAcc -= .1; simTick(.1);stepVillages(.1); onSim(.1); }
  thingAcc += STEP; if (thingAcc >= 1 / 60) { thingAcc -= 1 / 60; stepThings(1 / 60); }
}
function playerAndPostStep(){
  if(airborneShoal){migrationStep(STEP);return;}
  if(onRoofs()){callStep(STEP);return;}
  if(trip.hawk){
    const {x,y,z}=P;
    hawkStep(trip.hawk);
    airAt(P.x,P.y+1.4,P.z,P.air);
    logStep(STEP,x,y,z,false,true);journeyStep(STEP);
    return;
  }
  if(trip.sling){
    const {x,y,z}=P,q=trip.sling;
    slingStep(q);
    airAt(P.x,P.y+1.4,P.z,P.air);
    logStep(STEP,x,y,z);journeyStep(STEP);
    if(q.tick===slingSpan)onSling('post',q);
    return;
  }
  if(trip.redStar||IN.slash&&redBoard()){
    const {x,y,z}=P,q=trip.redStar;
    redStep(q);
    airAt(P.x,P.y+1.4,P.z,P.air);
    logStep(STEP,x,y,z,false,true);journeyStep(STEP);
    if(q.tick===redEnd)onRedStar('land',q);
    return;
  }
  if(trip.wish||IN.grab&&wishBoard()){
    const {x,y,z}=P,q=trip.wish;
    wishStep();
    airAt(P.x,P.y+1.4,P.z,P.air);
    logStep(STEP,x,y,z,true);journeyStep(STEP);
    if(q.tick===wishEnd)onWish('land',q);
    return;
  }
  if(trip.stair||IN.grab&&stairBoard()){
    const {x,y,z}=P;
    stairStep();
    airAt(P.x,P.y+1.4,P.z,P.air);
    logStep(STEP,x,y,z,false,true);
    journeyStep(STEP);return;
  }
  if(trip.north||IN.grab&&northBoard()){
    const {x,y,z}=P;
    northStep();
    airAt(P.x,P.y+1.4,P.z,P.air);
    logStep(STEP,x,y,z,false,true);
    journeyStep(STEP);return;
  }
  if(trip.star||IN.grab&&starBoard()){
    const {x,y,z}=P;
    starCarry();
    airAt(P.x,P.y+1.4,P.z,P.air);
    logStep(STEP,x,y,z,false,true);
    journeyStep(STEP);return;
  }
  if(IN.mora){
    IN.mora=0;
    if(freeMora())IN.drop=1;else moraLaunch();
  }
  if(moraMounted()){
    const {x,y,z}=P;
    if(freeMora())moraRoam(trip.high);else nightFlight(trip.high);
    airAt(P.x,P.y+1.4,P.z,P.air);
    logStep(STEP,x,y,z,false,true);
    journeyStep(STEP);return;
  }
  if(IN.fan||trip.firefly)fanStep();
  if(trip.high||highLand&&groupOn[highLand.group])highMailStep();
  if(nightFlying()){journeyStep(STEP);return;}
  if(supperInStory(trip.high)||trip.high?.film){
    solarClear();supperRest(trip.high);journeyStep(STEP);return;
  }
  if(trip.road||IN.sunbow||IN.sunTap)solarStep(STEP);
  if(trip.noon)hourRemember(trip.noon);
  if(inMora())moraWalk();
  else if(inQuayGlass())quayWalk();
  else if(!onLibrary())stepPlayer(STEP);
  if(trip.noon)noonStep(STEP);
  if(trip.road){
    solarPasses();
    if(solarPractice())swiftStep(trip.road);
  }
  if(caravan.duty)nightStep();
  journeyStep(STEP); seaJournalStep(STEP);wildStep(STEP);followPostscript(STEP);
  if(P.z>330||isHeronZone())onHeron(STEP); if(passage)callStep(STEP); if (trip.trial<0 && !STAT.done && LAMPWICK.burning > .5) { if(P.match>0&&inReachOfWick())P.match=0; STAT.done = STAT.t; STAT.track.push([LAMP.x, P.y, LAMP.z, 'r']); onLamp(); }
  thoughtTick(STEP);
}
let haltStep=()=>false;
function advance(dt,readLive=null) {
 stepAccum+=dt;
 let n=0;
 while(stepAccum>=STEP&&n<16){
    stepAccum-=STEP;n++;
    if(readLive)readLive();
    oneStep();
    if(haltStep()){stepAccum=0;break;}
 }
 if(n>=16)stepAccum=0;
}
const FRESH = { P: JSON.stringify({ ...P, on: null, carry: null }), S: JSON.stringify(STAT) };
function resetRun() {
  islandCompany=null;P.rainGrip=false;closeVillages();clearJourney(); resetHeron();clearHeronLog(); FIRES.length=0; for(const k of ['on','carry','good','good2','px','py','pz','jumped','squash','badT','goodT','climbing','wedge','wx','wy','wz','pin'])delete P[k];
  Object.assign(IN,{x:0,y:0,sprint:false,jump:0,drop:0,grab:0,use:0,mora:0,cam:0,pitch:-.1});
  Object.assign(P, JSON.parse(FRESH.P)); for (const k in STAT) if (!(k in JSON.parse(FRESH.S))) delete STAT[k]; Object.assign(STAT, JSON.parse(FRESH.S));
  THINGS.length = 0; ROPES.length = 0; for (const o of PLANTS) { Object.assign(o, { heat: 0, wet: 0, burning: 0, fuel: o.fuel0, gone: 0, grow: 1, hot: 0, live: 1 }); groupOn[o.group] = 1; } Object.assign(LAMPWICK, { heat: 0, wet: 0, burning: 0, hot: 0 });
  for (let i = 0; i < NC; i++) { cFuel[i] = MATS[cMat[i]][0]; cWet[i] = cWetMin[i]; cHeat[i] = cFire[i] = cHot[i] = cChar[i] = cRest[i] = cReach[i] = 0; } active = []; flag.fill(0); scorched.fill(0); firesLit = 0; lastLit = -99; PL.length = 0; for (const b of plumeBins) b.length = 0; binsUsed = [];
  LETTERS.find(l => l.id === 'parcel').held = 1; placeThings(); clock = simAcc = thingAcc = stepAccum = 0; readWeather(0); castLee(true); // Place both boots on the sand for the very first button press.
  P.y = groundAt(P.x, P.z);
}
resetRun();
