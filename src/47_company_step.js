/* Hand samples enter at 120 Hz, independent of display refresh.
   Player weapons resolve before hostile active frames at equal time.
   A pause, a replay and slow motion all use this ordering. */
function crewTickDown(q){
 for(const k of ['tagCool','sealWait','assist','rest','wardLeft','comboClock','react','threat','fury'])if(q[k])q[k]--;
 if(!q.comboClock)q.combo=0;
 if(!q.wardLeft)q.ward=0;
 q.jolt=Math.max(0,q.jolt-.036);
 if(q.threat)q.peace=0;else q.peace++;
 for(const a of q.people||q.roster){
    if(a.fade||a.entry||a.flash||a.safety||a.stun||a.hp<=0)crewRemember(a);
    for(const k of ['skill','entry','haste','follow','reprise','timer','tagged','defend'])if(a[k]>0)a[k]--;
 }
 for(const a of q.heroes){
    for(const k of ['rushWait','burstWait','evade','dodgeLock'])if(a[k]>0)a[k]--;
    if(q.peace>270&&!q.lab&&!q.thread&&q.t%30===0)crewMend(q,a,Math.ceil(a.max*.012),true);
 }
 const a=crewLead(q);
 if(!q.rest&&a.ground&&!a.swim)q.vigor=Math.min(100,q.vigor+.244);
}
function crewStep(q,input={}){
 if(q.outcome)return false;
 if(q.watchTape)crewWatchCapture(q,input);
 q.real++;
 if(q.alba?.keeper&&(q.alba.mode==='duel'||q.alba.mode==='lift')){
    q.alba.duration++;
    q.alba.hands|=1<<crewRole(crewLead(q));
 }
 crewHands(q,input);
 if(q.pleat?.active?.mode==='haul')return crewWharfFilmTick(q,q.pleat.active);
 if(q.thread)crewThreadSide(q,1,crewThreadPartner,input.partner);
 if(q.halt){q.halt--;return false;}
 if(q.slow>0){
    q.slow--;
    q.fraction+=q.slowRate;
    if(q.fraction<1)return false;
    q.fraction-=1;
 }else q.slowRate=1;
 q.t++;q.clock++;
 crewBuffer(q);
 crewTickDown(q);
 if(q.field.before)q.field.before(q);
 if(q.pleat?.arrival){crewPleatLower(q,q.pleat);return true;}
 if(q.pleat&&crewPleatDirected(q))return true;
 if(q.alba?.keeper&&crewAlbaDirected(q))return true;
 if(!q.alba&&crewAirborne(q))return true;
 if(q.thread)crewThreadTurnBoth(q);
 else{
    crewLock(q);crewOrders(q);
    for(const a of q.people||q.roster)if(a.fade||a.stay||a===crewLead(q))crewHeroStep(q,a);
 }
 for(const o of q.foes)crewFoeStep(q,o);
 if(q.alba)for(const o of q.foes){
    // Opponents measure stride after carry. Restore the earlier
    // capsule for the relative sweep of the sword and the arrow.
    const r=o.feather;
    if(r?.sweep===q.t){o.ox=r.ox;o.oy=r.oy;o.oz=r.oz;}
 }
 if(q.pleat?.active?.i===4)crewLumiSim(q,q.pleat.active);
 crewContacts(q);
 if(q.thread)crewThreadSolid(q);
 for(const a of q.people||q.roster)if(a.action&&a.fade){
    if(q.thread)crewThreadSide(q,crewThreadSeat(q,a.slot),crewFinishForm,a);
    else crewFinishForm(q,a);
 }
 if(q.relay)crewRelayStep(q);
 if(q.rainward)crewRainTick(q);
 if(q.weatherwire)crewKeeperTick(q);

 if(q.kite)crewKiteBeat(q);
 if(q.beasts?.length)crewBeastTick(q);
 if(q.ninth)crewNinthTick(q);
 if(q.glider||q.gliderHold||q.gliderUsed)crewGliderStep(q);
 crewFieldStep(q);
 if(q.thread)crewThreadBeat(q);
 for(const o of q.foes)crewFoeFire(q,o);
 crewArrows(q);
 if(q.spare)crewSpareTick(q);
 if(q.stag)crewStagAfter(q);
 if(q.field.after)q.field.after(q);
 if(!q.alba&&q.book?.pleat?.clear&&(q.port||q.carbon))crewSpringAfter(q);
 if(!q.outcome&&q.stage==='fight'&&q.foes.length&&q.foes.every(b=>b.hp<=0||b.statue)){
    q.outcome='won';crewClear(q);crewEvent(q,'win',crewLead(q));
 }
 if(q.onSample)q.onSample(q);
 return true;
}
