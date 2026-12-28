/* Read the knots from the air. Labels always include a verb or distance
   so a player need never distinguish the two colours to time a beat. */
function wingRelayGuide(r,bind){
 const n=r.n,home=n===3;
 let cap='Wing to Wing　·　'+n+' / 3',obj='',call='';
 const rival=wingPrintRival();
 if(rival&&r.time<3.64)cap='Race the letter　·　'+rival.best.toFixed(2)+' s';
 if(r.home){
    cap='Wing to Wing　·　'+r.time.toFixed(2)+' s　·　'+'★'.repeat(r.rank)+'☆'.repeat(3-r.rank);
    obj=rival?r.time<rival.best-.0001?'Ahead of the letter':r.time>rival.best+.0001?'The letter got here first':'Side by side':'All three home';
    call=r.record?'Best flight　·　'+r.centres+' perfect':r.centres+' perfect　·　'+r.beats+' beats';
 }else if(r.glow>.51){
    obj=silkNests[n-1].name+' is free';
    const split=relayOpponent()?.echo?splitFlight(r):'';
    call=[r.centred?'Perfect catch':home?'Back to the heart':'Swift freed',split].filter(Boolean).join('　·　');
 }else if(home){
    obj=r.gap>10?'Back to the heart':'Land on the seal';
    call=r.guide?'The swifts will guide you home':bind('Shift','Dive','Descend over the gold seal');
 }else{
    const q=silkNests[n];
    obj='Free '+q.name+'　·　'+Math.round(r.dist)+' m';
    if(r.near){
       obj=r.dist<=6?'Perfect range':'Within reach';
       call=r.rest>.04?'Ready in '+r.rest.toFixed(1)+' s':bind('Space','Beat','Free '+q.name);
    }else if(r.rise>10&&r.rest<.4&&r.gap<30)call=bind('Space','Beat','Beat to climb');
    else if(r.rise< -12&&r.gap<26)call=bind('Shift','Dive','Dive to the ribbon');
    else if(r.guide)call=bind('Space','Beat','Beat when the ribbon turns gold');
    else call=bind('W A S D','Move','Steer')+'　'+bind('F','Follow','Follow the ribbon');
 }
 return {cap,obj,call,target:null,icon:''};
}
function wingRelayPads(r){
 show('pGift',false);show('pUse',!r.home);show('pGrab',false);
 show('pDrop',true);show('pRun',!r.home);show('pJump',true);
 setText('pJump',r.home?'Done':r.rest>.05?r.rest.toFixed(1):'Beat');
 setText('pDrop','Helm');setText('pRun','Dive');setText('pUse',r.guide?'Steer':'Follow');
}
function wingRaceRecord(){
 const h=unsent.race,guest=wingPrintRival(),record=relayOpponent();
 if(!h&&!guest)return '';
 return `<div class="nestLog">
    ${guest?'<p class="nestBest">Visiting letter　·　'+guest.best.toFixed(2)+' s</p>':''}
    ${h?`<p class="nestBest"><b>${'★'.repeat(h.rank)}${'☆'.repeat(3-h.rank)}　${h.best.toFixed(2)} s</b>　${h.centres} perfect</p>`:''}
    <div class="row">
       ${h?.trace?'<button class="alt" data-finch="print">Save race PNG</button>':''}
       ${h?`<button class="alt" data-finch="pennant" aria-pressed="${h.pennant}">${h.pennant?'Hide':'Show'} gold trails</button>`:''}
       ${record.trace?`<button class="alt" data-finch="echo" aria-pressed="${record.echo}">${record.echo?'Hide':'Race'} ${guest?'visitor':'best flight'}</button>`:''}
    </div>
    <small id="nestPrintNote" role="status"></small>
 </div>`;
}
function wingInvitation(b){
 if(!canWingRelay(b))return '';
 return `<div class="nestDoor"><button class="go" data-finch="leap">Wing to Wing <svg><use href="#iPlane"/></svg></button>
    <div>Leap from the heron to free three swifts.</div>${wingRaceRecord()}</div>`;
}
function aerialRelayPage(r){
 const moves=[
    [key('Space','Beat'),'Climb or free a swift'],
    [key('W A S D','Move'),'Steer the letter'],
    [key('Shift','Dive'),'Dive'],
    [key('F','Follow'),r.guide?'Switch to manual steering':'Follow the ribbon'],
    [key('Q','Helm'),'Go back to the helm']
 ];
 $('wingLetter').innerHTML=`<div class="cap">Pale Finch　·　${r.n} / 3　·　${r.time.toFixed(2)} s</div>
    <h3>Wing to Wing</h3>
    <p>${r.home?'Three small wings in the shelter of two great ones.':r.n===3?'Bring the three swifts home. Land where the two wings meet.':'Beat your letter’s wings when a ribbon turns gold. Get within 6 metres for a perfect catch.'}</p>
    <div class="row">
       <button class="go" data-finch="watch">${r.home?'Finish':'Resume flight'}</button>
       <button class="alt" data-finch="helm">Return to helm</button>
    </div>
    <p class="nestRules">One star for landing, one for finishing in ${silkPar} seconds, one for three perfect catches.</p>
    ${wingRaceRecord()}
    ${r.home?'':`<div class="wingSteps">${moves.map(([k,v])=>`<div class="airKey"><b>${k}</b><span>${v}</span></div>`).join('')}</div>
    <button class="alt" data-finch="steering">${r.guide?'Steer myself':'Follow the ribbon'}</button>`}
    ${trip.kind==='wingbeat'?'<p class="nestRules">Free flight is practice. Fly from Pale Finch in your adventure to keep your stars and gold trails.</p>':''}`;
}
function useRelayJournal(k,button){
 const b=paperBird.flight;
 if(k==='leap'&&canWingRelay(b)){
    resume();launchWingRelay();moveCamera(1);return true;
 }
 if(k==='helm'&&b?.relay){
    resume();seizeHelm();moveCamera(1);return true;
 }
 const opponent=relayOpponent();
 if(k==='print'&&unsent.race?.trace){
    saveWingLetter(button);return true;
 }
 if(k==='echo'&&opponent?.trace){
    opponent.echo=!opponent.echo;
 }else if(k==='pennant'&&unsent.race){
    unsent.race.pennant=!unsent.race.pennant;
 }else if(k==='steering'&&b?.relay){
    switchRelayGuide();
 }else return false;
 const scroll=$('pages').scrollTop;
 openWingPage();saveRun();$('pages').scrollTop=scroll;
 return true;
}
onWingRelay=(type,r)=>{
 if(type==='launch'){
    clearHands();resetGuidance();skyClothes();
    skyLook.walkFrom=null;skyLook.first=true;
    saveRun();
 }else if(type==='guide'){
    if(mode==='play')say(r.guide?'Following the ribbon.':'Steer the letter yourself.',1.58);
    return;
 }else if(type==='freed'||type==='centre'){
    pipChirp(type==='centre'?.96:.66);
    for(const q of [P,r.point])puff(q.x,q.y+1.4,q.z,CALM?6:21,'star');
 }else if(type==='home'){
    saveRun();sfx('letter');bronzeNote(141,.93);pipChirp(.91);
    puff(P.x,P.y+1.61,P.z,CALM?7:28,'scrap');
    return;
 }
 if(AC&&!muted&&AC.state==='running'){
    noise(.78,.15,'lowpass',2014,293,1.35);
    noise(.38,.09,'bandpass',3881,716,1.13,.12);
    if(!CALM)tone(122,58,.49,.066,'sine',.1,.78);
 }
};
