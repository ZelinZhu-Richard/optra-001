/* Keep the adventure in one slot. Daily attempts and trial sessions never replace it. */
let saveT=0, lastSaved=false, pendingFestival=0;
const saveDesk=makeSaveDesk(store);
function saved(){return saveDesk.current();}
function legacyAdventure(){
 const record=store.get('deckle-run');
 return validRecord(record)&&record.v===1&&!record.S.done?record:null;
}
function saveRun(){
 // The title preview has no active island. Closing a title-launched chapter
 // must leave both island slots untouched, even after a previous adventure.
 if(mode==='company'&&(companyDesk?.crane||companyDesk?.origin!=='pause'&&companyDesk?.origin!=='play'))return;
 if(mode==='folio'||ticketDesk||mode==='ticket'||!isAdventure()||mode==='title'||mode==='minute'||mode==='cinema'||yesterdayLoose()||mode==='loop'&&ribbonRide?.home||squallRun?.practice)return;
 saveT=0;lastSaved=saveDesk.write(snapshot());
 if(!lastSaved){
   setText('storageWarning',saveDesk.conflict?'Another tab saved. Keep this tab open or download your journey in Settings.':'Progress is in this tab only. Download a copy in Settings.');
   $('storageWarning').hidden=false;
 }else if(!volatileSave.size)$('storageWarning').hidden=true;
}
function loadRun(s){
 if(!loadRecord(s))return false;
 for(const k of Object.keys(said))delete said[k];
 Object.assign(said,extractHints(s.said));return true;
}
function saveStamp(n){
 const s=saved();if(!s)return;
 if(markTrial(n,s.book))saveDesk.write(s);
}
function setText(id,t){const e=$(id);if(e.textContent!==t)e.textContent=t;}
const niceRegion=()=>airborneShoal?'Above the island':isHeronZone()?'Pale Finch':REGION(P.x,P.y,P.z).replace(/^the /,'The ');
const nearLaunch=()=>trip.trial<0&&horiz(P,GRATE)<15&&P.y<GRATE.y+7;
// Keep the firing and unfolding gesture in view until the first launch.
// A pinned detour, an actual kite cast, or leaving the column wins.
function firstUpdraft(){
 return currents[0].heat>0&&trip.trial<0&&isAdventure()&&!STAT.done&&!STAT.glide&&
    (trip.focus==='lamp'||trip.focus==='none')&&!P.match&&!P.carry&&!P.burning&&!P.tired&&
    P.stam>2&&P.y<GRATE.y+7&&(P.state==='air'||P.state==='ground')&&
    !lineRide.mask&&!onSilkLine()&&horiz(P,GRATE)<6.5;
}
function updraftStep(p){
 if(p.state!=='air')return 1;
 // The first tenth of a second accepts a buffered press. On descent the
 // last .85 m already bank the next jump, so retire the Open cue there.
 if(p.vy>=.5)return 2;
 const g=groundAt(p.x,p.z),sea=waterAt(p.x,p.z);
 return p.y-(sea>g+.05?sea:g)<.85?1:2;
}
function updraftCall(){
 const air=updraftStep(P)===2,touch=touchHints();
 const repeat=flyleafPractice(said,air,P.state==='ground',clock);
 if(repeat){
    if(touch)return '<span class="liftReprise">Double-tap <kbd>Jump</kbd></span>';
    const a=key('Space','Jump');
    return '<span class="liftReprise"><kbd>'+a+'</kbd><kbd>'+a+'</kbd> Two quick taps</span>';
 }
 const jump=air?'<i aria-hidden="true">✓</i> Jump':touch?'<kbd>Jump</kbd>':'<kbd>'+key('Space','Jump')+'</kbd> Jump';
 const fly=touch?'<kbd>Open</kbd>':'<kbd>'+key('Space','Open')+'</kbd> Glide';
 return '<span class="liftSteps'+(air?' second':'')+'"><span>'+jump+'</span><i aria-hidden="true">›</i><span>'+fly+'</span></span>';
}
const sealColor=m=>'#'+m.color.toString(16).padStart(6,'0');
const wax=m=>`<i class="seal" aria-label="${m.seal} seal" style="--wax:${sealColor(m)}">${sealDrawing(m)}</i>`;
function readNote(m,reply=false){
 const daily=trip.kind==='daily';
 const short=canUseGifts()?'<em class="addressFlag" aria-hidden="true">'+(reply?STAT.delivered.length+' / 6 lit':'+1 pleat')+'</em>':'';
 $('note').innerHTML=`<div class="row">${wax(m)}<b>${reply?'Delivered to the '+m.recipient.toLowerCase():m.title}</b>${short}</div>
  <div class="prose">${reply?m.reply:daily?esc(postBoxFor(m.id).text):'“'+m.note+'”'}</div>
  <small>${reply?STAT.delivered.length+' of 6 houses lit':daily?'One extra stamina pleat':'One extra pleat · To the '+m.recipient.toLowerCase()+' at '+m.place}</small>`;
 $('note').classList.add('on');noteT=reply?6:8.5;
}
function onLetter(L){
 if(ticketDesk)return;
 if(mode==='postcard')return;
 const m=mailFor(L.id);
 if(isAdventure())trip.focus=m.id;
 else if(trip.focus===m.id)trip.focus='lamp';
 pocketLift(L);readNote(m);puff(L.x,L.y,L.z,22,'star');drawBag();saveRun();
}
onPost=m=>{
 readNote(m,true);puff(m.x,m.y+2,m.z,30,'star');sfx('letter');
 answerVoice(m);drawBag();saveRun();
 if(!CALM)revealHome(m);
 else if(festivalReady()&&!journal.seen)pendingFestival=3.6;
};
onVent=(v,source)=>{
 if(mode==='postcard')return;
 matchLight(v,source);
 const q=v.site;puff(q.x,q.y+.6,q.z,28,'ember');
 if(v.site===GRATE){said.grate=1;sayT=0;$('say').classList.remove('on');}
 if(source==='coat'){puff(P.x,P.y+1,P.z,11,'scrap');say('The grate took the flame from your coat.',3.2);}
};
const compassPoint=new THREE.Vector3(),arrow=$('marker').firstElementChild;
function trackedPoint(id=trip.focus){
 if(id==='road')return swallow.target||roadGuide(P);
 return mapGoal(id);
}
let tailwindHint='';
let prevRegion='',regionClock=0,regionTime=0,objectiveKey='',callKey='';
function resetGuidance(){
 sayGap=sayT=noteT=regionClock=regionTime=0;prevRegion=niceRegion();objectiveKey=callKey='';
 for(const k of ['note','say','region']){$(k).classList.remove('on');$(k).textContent='';}
 sayLast='';promptObj=null;promptT=0;
 $('taskHint').textContent='';$('objective').textContent='';
 $('marker').hidden=true;$('fade').style.opacity='0';
}
function saffronReading(){
 return noteT>0&&trip.focus==='parcel'&&inBag('parcel')&&(journal.silk&1);
}
function saffronArrival(){
 return !CALM&&lineRide.group===0&&lineRide.mask===7&&lineRide.last===2&&
    P.state==='glide'&&lineRide.carry>0;
}
function showRegion(dt){
 // Let the crossing finish before naming a district. Announce the
 // place we actually arrived in, not the one left behind on the rope.
 if((!CALM&&lineRide.group===0&&onSilkLine())||saffronArrival()||saffronReelTime()>=0||saffronReading()){
    regionClock=regionTime=0;$('region').classList.remove('on');return;
 }
 const loc=niceRegion();regionTime=Math.max(0,regionTime-dt);
 if(loc===prevRegion)regionClock=0;
 else if((regionClock+=dt)>1.3){
  prevRegion=loc;regionClock=0;
  if(!regionTime&&trip.trial<0&&!CALM){$('region').textContent=loc;regionTime=4.6;}
 }
 $('region').classList.toggle('on',regionTime>1.55&&!onSilkLine()&&!isSailing());
}
let markerPoint=null;
function faceMarker(direct=null){
 if(turnForTrain())return;
 if(mode==='play'&&inWingRelay()){switchRelayGuide();return;}
 if(mode==='play'&&atHelm()){toggleSwiftPilot();return;}
 const guide=direct===noonDial||direct?.type==='court'||(direct&&direct===trip.pin)||direct?.type==='sunrose'||direct?.type==='highpost'||direct===nacreSite?direct:!direct&&knowsRoad()?highBearing():null;
 if(guide||!$('marker').hidden)lookToward(guide||markerPoint);
}
// A destination chosen while paused can be newer than the marker
// that was visible on the last frame of walking.
function lookToward(q){
 if(!q||mode!=='play'||passage||trip.trial>=0||insidePost()||wantsAim())return;
 const d=Math.hypot(P.x-q.x,P.z-q.z);
 if(d<.78)return;
 const aim=Math.atan2(P.x-q.x,P.z-q.z),yaw=angDiff(aim,CAM.yaw);
 const pitch=clamp(Math.atan2(q.y-P.y,d)-.12,-.68,.17);
 CAM.bearing={yaw:CAM.yaw,pitch:CAM.pitch,dYaw:yaw,dPitch:pitch-CAM.pitch,t:0,span:CALM?.001:.33+Math.abs(yaw)*.139};
 CAM.idle=0;
}
$('faceMarker').onclick=()=>{faceMarker();canvas.focus({preventScroll:true});};
function easeBearing(dt){
 const b=CAM.bearing;if(!b)return;
 if(mode!=='play'||passage||wantsAim()||insidePost()){CAM.bearing=null;return;}
 b.t+=dt;const u=ss(0,b.span,b.t);
 CAM.yaw=b.yaw+b.dYaw*u;CAM.pitch=b.pitch+b.dPitch*u;CAM.idle=0;
 if(b.t>=b.span)CAM.bearing=null;
}
function updateMarker(target,icon,dist){
 markerPoint=target;
 const el=$('marker');el.hidden=!target||!Number.isFinite(dist)||dist<4||wantsAim();
 if(el.hidden){$('faceMarker').hidden=true;return;}
 const w=innerWidth,h=innerHeight;
 const guide=target===swallow.target, bird=swallow.root.position;
 const loc=guide?compassPoint.copy(bird):compassPoint.set(target.x,target.y+(target===LAMP?4.2:1.65),target.z);
 loc.project(camera);
 let x=(1+loc.x)*w*.5,y=(1-loc.y)*h*.5,dir=0;
 if(target===LAMP&&dist>45&&y>0&&y<h){
   // Leave the silhouette alone. The pin sits beside the lamp while it is distant.
   x+=x<w-116?61:-61;
 }
 const flock=atHelm()&&target.flock;
 if(flock){
    const b=paperBird.flight;
    const angle=angDiff(Math.atan2(target.z-b.z,target.x-b.x),b.heading);
    y-=34+36*(1-ss(58,313,dist));
    if(Math.abs(angle)>1.64){x=angle>0?w+1:-1;y=h*.426;}
 }
 const mx=40,my=h<500?63:80;
 if(!flock&&(loc.z>1||loc.z< -1)){
   const delta=angDiff(Math.atan2(P.x-target.x,P.z-target.z),CAM.yaw);
   x=delta>0?-1:w+1;y=h*.42;
 }
 if(x<mx||x>w-mx)dir=x<mx?-90:90;
 else if(y<my||y>h-my)dir=y<my?0:180;
 else dir=null;
 x=clamp(x,mx,w-mx);y=clamp(y,my,h-(touchUI?Math.min(309,h*.52):176));
 const side=(dir===-90||dir===90)&&!passage&&trip.trial<0&&!insidePost();
 const face=$('faceMarker');face.hidden=!side;
 if(side){
   const intent=flock?paperBird.flight.pursuit?'Steer':'Follow':'Look';
   setText('faceMarker',padUI?'LS · '+intent:touchUI?intent:'G · '+intent);
   face.setAttribute('aria-label',flock?paperBird.flight.pursuit?'Take the helm':'Follow the flock':'Look toward the marker');
   y=clamp(y,Math.min(105,h*.34),Math.max(96,h-(touchUI?Math.min(320,h*.55):185)));
 }
 if(y<91&&Math.abs(x-w*.5)<133)y=91;
 if(flock&&touchUI&&w<=650&&h>w)y=Math.max(171,y);
 const m=target.id===trip.focus&&canUseGifts()?mailFor(target.id):null;
 const print=m&&dir===null?m:null;
 addressPin(el,print);
 if(m&&!side){
   const hat=compassPoint.set(P.x,P.y+1.998,P.z).project(camera);
   y=pinHeight(x,y,h,(hat.x+1)*w*.5,(1-hat.y)*h*.5,touchUI);
   if(print)x=clamp(x,49,w-49);
 }
 el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
 if(guide&&dir===null&&dist<12){
   el.className='trail';arrow.textContent='';arrow.style.transform='none';return;
 }
 const style=dir===null?'pin':'edge';if(el.className!==style)el.className=style;
 arrow.style.transform=`rotate(${dir||0}deg)`;
 if(!print)arrow.textContent=dir===null?icon:'';
 const label=Math.round(dist)+' m';if(el.lastElementChild.textContent!==label)el.lastElementChild.textContent=label;
}
function shipLog(){
 const sailing=isSailing();
 show('decklog',sailing);
 $('hud').classList.toggle('underway',sailing);
 $('helper').classList.toggle('underway',sailing);
 if(!sailing)return;
 const bearing=(360-Math.round(P.yaw*180/Math.PI))%360;
 const point=['N','NE','E','SE','S','SW','W','NW'][Math.round(bearing/45)%8];
 const place=acrossWater(P.x,P.z);
 const close=place.range<place.at.extent+23;
 setText('deckPlace',close?place.at.name:'The Tide Post');
 setText('deckSpeed',Math.round(P.speed)+' m/s');
 setText('deckCourse',point+'  '+String(bearing).padStart(3,'0')+'°');
 const crest=skiff.crest>0;
 $('hullArc').style.strokeDasharray=(crest?100:Math.round(clamp(P.speed*3.85,0,99)))+' 100';
 $('decklog').classList.toggle('crest',crest);
}
function guidance(dt){
 transferView.show=transferView.walk=transferView.look=null;
 saffronOpen();
 sunControl();
 if(trip.noon||passage)wickPutAway();
 if(trip.noon)return noonHud(trip.noon);
 if(noonDressed)noonClothes();
 otherShown=null;
 if(unsent.crossing)return otherGuide(unsent.crossing);
 if(otherDressed)otherPutAway();
 if(trip.sling)return slingGuide(trip.sling);
 if(slingDressed)slingUndress();
 if(trip.stair)return stairGuide(trip.stair);
 if(stairDressed)stairPutAway();
 if(trip.redStar)return redGuide(trip.redStar);
 if(redDressed)redUndress();
 if(trip.wish)return wishGuide(trip.wish);
 if(wishDressed)wishUndress();
 if(trip.north)return northGuide(trip.north);
 if(northDressed)northUndress();
 if(trip.hawk)return hawkGuide(trip.hawk);
 if(hawkDressed)hawkUndress();
 if(trip.star)return starGuide(trip.star);
 if(starLanding())return starArrival();
 if(starDressed)starUndress();
 shipLog();showRegion(dt);
 const m=mailFor(trip.focus),adv=isAdventure(),trial=TRIALS[trip.trial];
 let lightButton=false;
 let target=trackedPoint(),obj='',cap='',call='',icon=m?String(MAIL.indexOf(m)+1):'✦';
 const sayKey=(k,t,action)=>`<kbd>${key(k,t)}</kbd> ${action}`;
 const jump=()=>sayKey('Space','Jump','Jump');
 if(touchUI){
    show('pPage',!!(facingBook()&&facingTransit()&&P.match<=0));
    $('pPage').classList.toggle('blue',!!journal.pages.home);
 }
 if(passage){hideWildHud();$('pRun').classList.remove('swooping','gold');$('taskHint').classList.remove('catching','golden');show('pRoll',false);show('pCast',false);return guideCall(passage,dt,sayKey);}
 const page=isHeronZone()?pageView(unsent,sayKey):null;
 if(page)({target,obj,cap,call,icon}=page);
 else if(trial){
  target=null;
  cap=trial.name;obj=`${trip.gate} / ${trial.gates.length}   ·   ${fmtTime(clock)}`;
  if(trial.fold)({call,obj}=foldGuide(trial,sayKey,obj));
  else if(trip.trial===1)call=sayKey('W + Space','Move + Jump','Jump to the gold seal');
  else if(trip.trial===2)call=P.state==='ground'?jump():P.state==='glide'?'Let the current carry you':sayKey('Space','Open','Open your letter');
  else if(clock<3)call=sayKey('W A D','Move','Steer through the hoops');
 }else{
  const active=activeDelivery(),shrine=nearestGuardian();
  const thread=!STAT.found.includes('spindle')&&threadAbove();
  const resting=thread&&restingOnTab();
  const edge=hasGift('seal')&&P.state==='ground'&&!P.carry&&P.match<=0?quillTarget():null;
  if(thread&&trip.focus==='spindle'&&P.state==='climb')target=null;
  if(inMinuteFight()){cap='Sable';obj='Practice';target=null;}
  else if(!adv){cap='Daily ascent';obj=fmtTime(STAT.t);}
  else if(trip.focus==='road'){cap='The Long Fold';obj='Follow the gold swallow';}
  else if(target?.type==='facing'){
    cap='Facing Pages  ·  '+target.icon;obj=target.title+(target.sky?'  ·  '+Math.round(target.y)+' m up':'');icon=target.icon;
  }
  else if(target?.type==='rain'){cap='The Rain Letters  ·  '+rainCount()+'/3';obj=target.title;icon=target.icon;}
  else if(trip.focus==='mark'&&target){cap='Your pin';obj=target.title;icon='×';}
  else if(target?.type&&placeById(trip.focus)){cap=target.type==='court'?'Guardian post':target.type==='den'?'The Wild Post':target.type==='silk'?'Kite run':'Landmark';obj=target.title;icon=target.icon;}
  else if(m){cap=completed(m.id)?'Delivered':inBag(m.id)?'Deliver the '+m.seal.toLowerCase()+' letter':'Lost letter  ·  '+(MAIL.indexOf(m)+1);obj=STAT.found.includes(m.id)?m.place:m.title;}
  else if(tideOpen()&&target?.type==='station'){cap='The Tide Post';obj=target.title;icon=target.icon;}
  else if(offshore()){
    cap='The Tide Post';obj=regionTime>1.55?'':niceRegion().replace(/^The Tide Post$/,'');
  }
  else if(!STAT.done){cap='Mount Quire';obj='Light the summit lamp';}
  else if(!journal.seen){cap='The night watch';obj=STAT.delivered.length+' of 6 houses lit';}
  const station=callAtPost();
  if(station){
    target=null;cap=station.post.name;obj=station.name;
    call=sayKey('E','Visit',ringing(station.post.id)?'Play again':station.call);
  }
  else if(tideOpen()&&P.state==='ground'&&!libraryReady()&&horiz(P,northPost)<13&&P.y>northPost.h-1){
    target=null;cap='Hushlight';obj=callCount()+' of 3 notes';
    call=sayKey('M','Map','Find South Bell, Glasswake and the Rookery');
  }
  else if(isSailing()){
    cap=obj='';
    if(trip.focus==='lamp'||trip.focus==='none')target=null;
    call=skiff.alarm>3?'Outer current · Turn back':
      P.speed<3.7?sayKey('W','Up','Set sail')+'  ·  '+sayKey('E','Swim','Step off'):
      skiff.crest>0?sayKey('Space','Leap','Leap from the crest'):
      journal.sea.distance<53?sayKey('A D','Stick','Steer')+'  ·  '+sayKey('Shift','Trim','Catch the wind'):
      journal.sea.crests?'':sayKey('Space','Leap','Jump as the wave rises');
  }
  else if(canSkip())call=sayKey('F','Skip',mirrorHeight()<=1.86?'Skip now for a high bounce':'Skip off the water');
  else if(canBeat()&&!overRoost()&&P.airT>1.43&&P.vy<.65&&!hasEmbers()&&(P.airT<4.76||!said.beat))
    call=sayKey('E','Beat','Beat your wings to rise');
  else if(hasEmbers()){
    if(P.flare>.15){said.flare=1;call='';}
    else if(P.air.fire>4&&P.vy>4&&P.bank<bankSeconds-.1)call='Gold feathers store heat from the fire';
    else if(!said.flare||P.air.fire>1.45)call=sayKey('Shift + W','Boost','Spend heat to fly faster');
  }
  else if(canSetSail())call=sayKey('E','Sail','Fold your letter into a skiff');
  else if(overRoost()){
    call=sayKey('Space','Shut','Fold to land on the gold circle');target=null;
  }
  else if(atReed()&&!P.carry&&P.state!=='swim'){
    if(P.state==='glide'&&P.air.lift>5)call=key('Let go of the keys to ride the wind','Release the stick to ride the wind');
    else if(P.state==='glide')call='Follow the gust over the cliff';
    else if(P.state==='air'&&(P.y>2.02||P.vy>2.69))call=sayKey('Space','Open','Open your letter in the wind');
    else if(atMouth())call=sayKey('Space','Jump','Jump, then open your letter');
    else if(P.y<21)call='Catch the updraft between the brass pipes';
    if(target?.station==='rook'||target===LAMP)target=null;
  }
  else if(skiff.catching&&P.state==='air'){
    call=sayKey('Space','Open','Open your letter');cap=obj='';
  }
  else if(active)call=sayKey('E','Deliver','Deliver to the '+active.recipient.toLowerCase());
  else if(caravan.call||caravan.rider||atLineStop())call='';
  else if(noonNear()){
    target=null;cap='The Lion at Noon';obj='Oriel’s sundial';call=sayKey('E','Dial','Borrow the Bow of Hours');
  }
  else if(atYesterday()){
    target=null;cap='Dear Yesterday';obj='The pop-up city';
    call=sayKey('E','Clock','Turn the clock');
  }
  else if(atCarbonSignal()){
    if(target!==watchPoints[0]){
       target=null;cap='The Carbon Fleet';obj='Four couriers';
    }
    call=sayKey('E','Party','Call the party');
  }
  else if(atPassengerBell()){
    target=null;cap='Flyleaf Beach';obj='Bellwater ferry';
    call=sayKey('E','Board','Cross to Bellwater');
  }
  else if(atDiveBell()){
    target=null;cap='The Underprint';obj='Minnow, the diving moth';
    call=sayKey('E','Dive',journal.deep?'Return to the Underprint':'Ring the diving bell');
  }
  else if(nearWild()){
    const w=trip.wild;
    target=null;cap='The Wild Post';obj=w.den.name;
    call=sayKey('E','Meet',w.left?'Free '+w.den.name+' from the bindings':'Spar with '+w.den.name);
  }
  else if(atStormBell()){
    target=null;cap='The Threadstorm';obj='Ravel, the night ray';
    call=sayKey('E','Ring',journal.ray?'Fly with Ravel again':'Ring the storm bell');
  }
  else if(shrine>=0)call=sayKey('E','Duel',!shrine&&journal.wick?.fall&&!journal.duels.kite?'Free Vesper':canChallenge(shrine)?'Challenge '+GUARDIANS[shrine].name:'Read the dragon’s seal');
  else if(canDouse()&&!readyGrate())call=sayKey('Q','Roll',touchUI?'Put out the fire':'Roll to put out the fire');
  else if(edge&&!trip.cut)call=sayKey('J','Cut',edge.rope?'Cut the string':'Slice the thorns');
  else if(!STAT.done&&distanceTo(P,LAMP)<5.5){
   call=P.carry?sayKey('E','Put down','Free your hands'):!P.matches&&P.match<=0?'A red matchbook lies on the east side':horiz(P,LAMP)>3.3?'Step up to the brass wick':P.match>0?'Hold steady at the wick':sayKey('F','Match','Light the lamp');
  }else if((P.match>0||P.burning>0)&&readyGrate()){
   call=sayKey('F','Light',P.burning>0?'Pass the fire to the grate':'Use your flame in the grate');
  }else if(wantsAim()){
   const contact=stitchAim.frame?.contact;
   const aimingForThread=distanceTo(P,DOGEAR)<14&&!ROPES[0].cut;
   call=contact==='string'?sayKey('F','Throw','Send a spark to the string'):
     contact==='wick'?sayKey('F','Throw','Reach the wick through the page'):
     contact==='thorn'?sayKey('F','Throw','Set the thorns alight'):
     contact==='damp'?'Those thorns are still wet':
     contact==='water'?'Water puts out your match':
     IN.pitch<=-.52?'Hold steady to light the ground':
     aimingForThread&&horiz(P,ROPES[0].t)>7.12?'Step closer to the swinging parcel':
     aimingForThread&&horiz(P,ROPES[0].t)<2.45?'Step back to see the string':
     aimingForThread?key('Aim at the string with the mouse or arrows. Look for a gold diamond.','Drag up toward the string. Look for a gold diamond.'):
     nearGate()?'Aim at the thorns until the tip turns gold':sayKey('F','Throw','Throw along the dotted line');
  }else if(clock-handCamera.released<1.21){
   call='';
  }else if(distanceTo(P,DOGEAR)<15&&ROPES[0].cut&&!STAT.found.includes('parcel')){
   call=postBoxFor('parcel').held?'Stand clear of the parcel':'Walk over the fallen letter';
  }else if(thread&&(resting||P.state==='ground')&&P.y>=thread.bottom-1.05){
   const dist=horiz(P,thread.foot);
   const damp=wetThread(thread);
   if(trip.focus==='spindle')target=!resting&&dist>6.47?thread.foot:null;
   if(resting){
     call=damp?'Blue stitches mean wet rock. Wait on this tab.':
       P.stam<P.max*.91?'Stand still to refill your pleats':sayKey('W','Move','Continue up the gold stitches');
   }else if(dist>5.9){
      call=thread.bottom<4?'Look for a line of stitches on the cliff':'Follow the paper arrows around the ledge';
   }else if(damp)call='Blue stitches mean wet rock. Wait for gold.';
   else call=sayKey('W','Move','Climb up the stitches to the bookmark');
  }else if(thread&&P.state==='climb'&&thread.tab.y-P.y>0&&thread.tab.y-P.y<3.04&&horiz(P,thread.tab)<1.6){
   call=key('Release W on the bookmark to rest','Release the stick on the bookmark to rest');
  }else if(P.state==='air'&&trip.chord?.spent&&P.airT<2.83&&P.stam>1&&!P.carry){
   call=sayKey('Space','Open','Unfold your letter');
  }else if(trip.focus==='road'&&nearLaunch()&&currents[0].heat<=0){
   call=sayKey('W A S D','Move','Take the trail past the grate');
  }else if(trip.focus==='road'&&['gutter','flue'].includes(target?.leg)&&P.state==='ground'){
   call=sayKey('Shift + Space','Run + Jump','Jump from the gold arrow');
  }else if(nearGate()&&P.state==='ground'){
   const dry=under(P.x,P.y+1,P.z);
   call=!P.matches?'Refill at the red matchbook by the awning':
     (SKY.rain>.08||P.wet>.38)&&!dry?'Get under the striped awning':
     P.wet>.38?'Rest here to dry off':
     PLANTS.some(q=>q.kind==='thicket'&&q.burning&&horiz(q,GATE)<4)?'Stand clear while the thorns burn':
     sayKey('F','Match','Light a match to clear the thorns');
  }else if(target===watchPoints[0]&&adv&&!journal.duels.kite&&journal.wick?.fall&&P.state==='ground'&&horiz(P,target)<30&&!P.match&&!P.carry){
   call='Follow the red threads to Vesper';
  }else if(target===noonDial&&P.state==='ground'){
   call=P.carry?sayKey('Q','Drop','Set down your parcel'):P.match>0?'Put away your match to ring the dial':'Follow the little suns  ·  '+Math.ceil(horiz(P,noonDial))+' m';
  }else if(target?.type==='den'&&P.state==='ground'&&!P.carry&&P.match<=0){
   call=horiz(P,target)<34?'Follow the pawprints':target.home+'  ·  '+Math.round(horiz(P,target))+' m';
  }else if(trip.focus==='ravel'&&horiz(P,stormBell)<25&&P.y<stormBell.y+7&&!P.carry&&P.match<=0){
   call='Look for the bell beneath the blue wings';
  }else if(nearLaunch()&&(trip.focus!=='road'||currents[0].heat>0)&&(!said.grate||currents[0].heat>0||distanceTo(P,GRATE)<6.8)&&!P.carry&&P.match<=0){
   const first=adv&&!STAT.glide&&!STAT.done;
   if(currents[0].heat<=0){
      if(P.state==='ground'){
         const close=distanceTo(P,GRATE)<6.8;
         if(first&&close&&matchAtFlyleaf()){
            lightButton=true;
            const hold=touchHints()&&!padUI?'Hold <kbd>Light</kbd> to fly':'Hold <kbd>'+key('F','Light')+'</kbd> to light &amp; fly';
            call='<span class="firstHelm grateKey">'+hold+'</span>';
         }else if(first&&touchHints()){
            const hint=!P.matches?'Find a red matchbook':close?'<kbd>Match</kbd> Light grate':'Move to the grate';
            call='<span class="firstHelm'+(close&&P.matches?' grateKey':'')+'">'+hint+'</span>';
         }else call=!P.matches?'Walk over a red matchbook to refill':close?
            sayKey('F','Match',sparkGuide?'Light the grate':'Light the launch grate'):sayKey('W A S D','Move','Approach the brass grate');
      }
   }else if(firstUpdraft()){
      lightButton=matchHand&&matchHand.tick<matchLeap;
      call=matchPrompt()||updraftCall();
   }
   else if(P.state==='ground'){
      call=sayKey('Space','Jump',first?touchHints()?'Jump, then tap Open':'Jump, then tap again to glide':'Jump into the rising air');
   }else if(P.state==='air')call=sayKey('Space','Open',first?'Unfold now!':'Unfold your letter');
   else if(P.state==='glide'&&trip.thermal>0&&!said.flying)call=sayKey('W A S D','Move',touchHints()?'Drag left side to steer':'Steer your letter');
  }else if(adv&&trip.trial<0&&P.state==='ground'&&!P.carry&&!STAT.found.includes('parcel')&&distanceTo(P,DOGEAR)<12&&!ROPES[0].cut){
   call=ROPES[0].lit?'Stand clear of the parcel':
     !P.matches?'A red matchbook lies west of the arch':
     P.wet>.38||SKY.rain>.08&&!under(P.x,P.y+1,P.z)?'Dry off beneath the arch':
     sayKey('F','Match','Burn through the string above the parcel');
  }else if(readyGrate()?.site===LOFT_HEAT)call=P.matches?sayKey('F','Match','Light the chimney'):'Find a red matchbook or climb the chimney';
  else if(P.state==='glide'&&trip.thermal>0&&!said.flying)call=sayKey('W A S D','Move','Steer your letter');
  else if(saffronArrival()||saffronReelTime()>=0||saffronReading())call='';
  else if(P.state==='glide'&&STAT.glide>28&&ledge.open===null&&!said.flying&&!trip.classRun?.gates&&!flyleafTakeoff(trip.classRun)){said.flying=1;say(canUseGifts()?key('Shift dives. Release over land on green to swoop.','Tap Dive while moving, then Lift on green to swoop.'):key('Shift to dive. Space folds the letter.','Tap Dive to descend. Shut folds the letter.'),4.6);}
  else if(canBarrel()&&rollReady()&&!said.airRoll&&!trip.classRun?.gates){said.airRoll=1;say(key('Steer and press Z for a burst of speed.','Steer and tap Roll for a burst of speed.'),4);}
  else if(feathersLeft()&&P.state==='glide'&&!said.feather&&trip.tailwind<=0&&!trip.classRun?.gates){said.feather=1;tailwindHint=key('R calls a Tailwind.','Tap Gust to call a Tailwind.');sayLast='tailwind';say(tailwindHint,4);}
  else if(tideOpen()&&!said.skiff&&!journal.sea.launches&&P.state==='ground'&&!P.carry&&sayT<=0&&noteT<=0&&pendingFestival<=0){
    said.skiff=1;say(key('M  ·  Sea chart. Your letter folds into a skiff at sea.','Open the sea chart. Your letter folds into a skiff at sea.'),5.4);
  }
  else if(adv&&Math.hypot(P.x,P.z)<232&&airReady()&&!said.nightjar&&!wishReady()&&clock>4&&noteT<=0&&sayT<=0&&P.state==='ground'&&!P.carry&&pendingFestival<=0){
    said.nightjar=1;say(key('M  ·  Flights. The Nightjar now carries you to lit homes.','Choose Flights on the map to visit lit homes.'),5);
  }
  else if(adv&&facingBook()&&!journal.pages.home&&!said.pages&&clock>78&&clock<108&&sayT<=0&&P.state==='ground'){
    said.pages=1;sayLast='pages';say(facingHand()+' places a doorway. Open Facing Pages on the map for a first flight.',4.7);
  }
  else if(adv&&Math.hypot(P.x,P.z)<232&&!said.duelNotice&&clock>48&&clock<72&&sayT<=0&&!Object.keys(journal.duels).length&&P.state==='ground'){
    said.duelNotice=1;
    say(journal.wick?.fall?key('M  ·  Free Vesper in Duels to learn Tailwind.','Open Duels in the map to free Vesper and learn Tailwind.'):
       key('M  ·  Open Duels to learn a new skill.','Open Duels in the map to learn a new skill.'),4);
  }
  else if(adv&&m&&target&&horiz(P,target)<15&&!STAT.found.includes(m.id)&&sayT<=0){
    call=m.id==='parcel'&&ROPES[0].cut?'Walk over the fallen letter':m.clue;
  }
  else if(adv&&!STAT.done&&clock>23&&clock<33&&!said.map&&sayT<=0){said.map=1;say(key('M opens your map. Six lost letters are waiting.','Tap the map to find the six lost letters.'),5);}

 }
 const hawk=!page&&firstPostNear();
 if(hawk){
    firstPostVoice();
    const beside=nearestGuardian()===0;
    target=null;cap='Vesper';obj=beside?'The Marginal Hawk':'Follow the red threads';
    if(!beside)call='';
 }
 const fish=silkTarget(CAM.yaw),route=!hawk&&!page&&(ferryOffer(sayKey,fish)||redOffer(sayKey)||starOffer(fish,sayKey)||starDoorWord(sayKey)||saffronDelivery(sayKey)||wishOffer(sayKey)||stairWordAt(sayKey)||northWordAt(sayKey)||roofWordAt(sayKey));
 if(route&&regionTime){regionTime=0;$('region').classList.remove('on');}
 if(route&&sayT>0){sayT=0;sayLast='';$('say').classList.remove('on');}
 const silkHint=route||!hawk&&silkGuide(fish,sayKey);
 if(silkHint)({target,obj,cap,call,icon}=silkHint);
 const local=streetTalker();
 if(local&&!nearWild())call=sayKey('E','Talk','Speak to '+local.who.name);
 else if(!page&&!silkHint&&P.state==='ground'&&target?.type==='rain'&&horiz(P,wards[target.place])<25&&!P.match&&!P.carry&&!activeDelivery()&&nearestGuardian()<0){
    call=!journal.rain.taken?'Ask Kit about the mail':rainKnows(target.place)?'Speak to '+townsfolk[rainNotes[target.place].to].name:rainNotes[target.place].reminder;
    if(journal.rain.taken&&!rainKnows(target.place))target=null;
 }
 if(P.state==='climb'&&P.rainGrip)call='Rainstitch  ·  Holding fast';
 if(touchUI){
   show('pRun',!loftedSkiff());show('pJump',true);
   const flare=!!trip.swoop?.armed&&canSwoop();
   setText('pRun',isSailing()?'Trim':P.state==='glide'?hasEmbers()?'Boost':flare?'Lift':'Dive':'Run');
   $('pRun').classList.toggle('swooping',flare);
   $('pRun').classList.toggle('gold',flare&&trip.swoop.depth<=swoopLow);
   const handsFree=P.state==='ground'||P.state==='air'&&!loftedSkiff();
   show('pUse',!!(handsFree||P.match>0||P.carry||canSkip()));
   show('pGrab',!!(noonNear()||page&&byFold()||handsFree||P.carry||P.state==='swim'||isSailing()||canBeat()||activeDelivery()));
   setText('pGrab',page&&byFold()?page.touch:canBeat()?'Beat':callAtPost()?'Visit':isSailing()?'Swim':canSetSail()?'Sail':activeDelivery()?'Deliver':roofFromLamp()?'Ride':stairReady()?'Climb':northReady()||wishReady()?'Ride':noonNear()?'Dial':atYesterday()?'Clock':atCarbonSignal()?'Party':atPassengerBell()?'Board':atDiveBell()?'Dive':atStormBell()?'Ring':nearWild()?trip.wild.phase==='shy'?'Retry':'Meet':nearestGuardian()>=0?'Duel':P.carry?'Put down':local?'Talk':'Grab');
   setText('pUse',canSkip()?'Skip':readyGrate()&&(P.match>0||P.burning>0)?'Light':P.carry?.kind==='lantern'&&!P.carry.burning?'Light':P.carry||P.match>0?'Throw':'Match');
   setText('pJump',isSailing()?'Leap':P.state==='glide'?'Shut':P.state==='air'&&(!firstUpdraft()||updraftStep(P)===2)?'Open':P.state==='climb'?'Leap':'Jump');
   const recall=page&&(P.state==='ground'||P.state==='air'||P.state==='glide')&&!P.carry;
   $('pDrop').hidden=!recall&&P.state!=='climb'&&P.state!=='hang'&&!canDouse();
   setText('pDrop',canDouse()?'Roll':recall?'Recall':'Let go');
   $('pDrop').classList.toggle('hot',canDouse());
 }
 drawFeathers();
 if(touchUI)silkPads(fish);
 if(airborneShoal&&touchUI)wingPads();
 if((sayLast==='open'&&P.state==='glide')||(sayLast==='onfire'&&!P.burning)||canDouse()||(atReed()||overRoost()||canSetSail()||isSailing()||hasEmbers())&&['swim','open','hotair','lift','climb'].includes(sayLast)){
    $('say').classList.remove('on');$('say').textContent='';sayT=0;sayLast='';
 }
 if(sayT>0&&call){if(sayLast!=='pages'&&sayLast!=='return'&&(local||atStormBell()||atDiveBell()||atYesterday()||(nearLaunch()&&!['nomatch','damp','rainmatch','fizzle','windSight'].includes(sayLast))||activeDelivery()||sayLast==='lit'&&P.match>0)){$('say').classList.remove('on');$('say').textContent='';sayT=0;}else call='';}
 if(bellFooting()&&canRingBell()&&bellPhase()>=-bellLate){
    // The grate and other context prompts must give way to the beat.
    if(sayT>0){$('say').classList.remove('on');$('say').textContent='';sayT=0;sayLast='';}
    call=touchUI?sayKey('Space','Jump',bellInTune(bellPhase())?'Now':'On gold'):'';
 }
 // A diving courier has time to hand the envelope over before
 // lifting away. Keep the same controls all the way to the door.
 const handoff=P.state==='glide'&&lineRide.group===0&&lineRide.mask===7&&
    trip.focus==='parcel'&&inBag('parcel')&&!hasGift('seal')&&horiz(P,DOGEAR)<53;
 const catchLine=handoff?'':swoopCall();
 if(handoff&&activeDelivery()?.id==='parcel')call=sayKey('E','Deliver','Deliver the Star');
 if(catchLine){
   if(sayT>0){$('say').classList.remove('on');sayT=0;sayLast='';}
   call=catchLine;
 }
 $('taskHint').classList.toggle('catching',!!catchLine&&!!trip.swoop?.armed);
 $('taskHint').classList.toggle('golden',!!catchLine&&trip.swoop.depth<=swoopLow);
 const rescue=wildGuide();
 if(rescue){
    if(sayT>0){$('say').classList.remove('on');sayT=0;sayLast='';}
    if(trip.wild?.phase!=='roam'&&trip.wild){target=null;cap=obj='';}
    call=rescue;
 }
 if(liveFirefly()&&trip.firefly.tick<437&&P.state==='glide'&&P.air.y>1.72&&!catchLine){
    call=sayKey('W A S D','Move','Steer out of the rising air');
 }
 const outreach=!silkHint&&!page&&!catchLine&&!rescue;
 if(outreach&&flyleafTakeoff(trip.classRun)){
    if(sayLast==='flying'){sayT=0;$('say').classList.remove('on');}
    call=flyleafSteer();
    const welcome=wingmateInvite(trip.classRun);
    if(welcome)({target,cap,obj,icon}=welcome);
 }
 const classNote=transferOffer(outreach&&firstClassPrompt(trip.classRun),trip.classRun,outreach);
 if(classNote){
    if(sayLast==='flying'){sayT=0;$('say').classList.remove('on');}
    ({target,cap,obj,call,icon}=classNote);
 }
 const rail=transferRoof(linePrompt(sayKey));
 if(!rail&&classNote&&trip.classRun.end){
    otherShown=otherOffer(trip.classRun);
    if(otherShown){
       call=sayKey('E','Finch','Fly to Pale Finch');
       if(touchUI){show('pGrab',true);setText('pGrab','Finch');}
    }
 }
 if(rail){
    if(sayT>0){$('say').classList.remove('on');sayT=0;sayLast='';}
    ({target,cap,obj,call,icon}=rail);
 }
 if(ledge.start!==null&&ledge.open===null&&!call&&outreach&&P.state==='air'&&sayT<=0){
    call='<span class="firstHelm skyOpen">'+sayKey('Space','Open',touchHints()?'Glide':'Open your letter')+'</span>';
 }
 if(sunRush()&&knowsSun()&&!bellInTune(bellPhase()))call=sayKey('Space','Jump',sunWhite(trip.sun.tick)?'Vault now':'Jump on white');
 else if(trip.sun?.vault&&trip.sun.tick-trip.sun.vault<82&&P.state==='air'&&knowsSun())call=sayKey('Space','Open','Glide from the vault');
 const thread=!page&&!rail&&!rescue&&slingOffer();
 if(thread){
    call=touchHints()&&!padUI?'<span class="threadButtons"><kbd>Light</kbd> the grate &nbsp; <kbd>Help</kbd> Vesper</span>':
       sayKey('F','Match','Light the grate')+' &nbsp; '+sayKey('E','Help','Help Vesper');
    if(matchAtFlyleaf())call=touchHints()&&!padUI?
       '<span class="threadButtons">Hold <kbd>Light</kbd> to fly &nbsp; <kbd>Help</kbd> Vesper</span>':
       'Hold <kbd>'+key('F','Light')+'</kbd> to light &amp; fly &nbsp; '+sayKey('E','Help','Help Vesper');
    if(touchUI){setText('pGrab','Help');setText('pUse','Light');}
 }
 if(touchUI&&lightButton)setText('pUse','Light');
 $('pGrab').classList.toggle('slingOffer',!!thread);
 if(callKey!==call){callKey=call;$('taskHint').innerHTML=call;}
 if(objectiveKey!==cap+obj){objectiveKey=cap+obj;$('objective').innerHTML=obj?`<small>${cap}</small><strong>${obj}</strong>`:'';}
 wickReceipt(dt,trial||page||hawk||silkHint||catchLine||rescue||classNote||rail||ledge.start!==null);
 if(target===LAMP&&STAT.done&&adv)target=null;
 if(!silkHint&&!page&&trip.focus==='mark')icon='×';else if(target?.icon)icon=target.icon;
 if(!silkHint&&!page&&trip.focus==='road'&&target){icon='✦';if(target.behind<11&&target.total-target.at<10)target=LAMP;}
 updateMarker(target,icon,target?distanceTo(P,target):Infinity);
}

let gustKey='';
function drawFeathers(){
 const flying=P.state==='glide',n=maxGusts(),left=feathersLeft();
 const ready=left>0&&trip.tailwind<.11;
 const roll=canBarrel(),available=roll&&rollReady();
 const bell=bellFooting(),phase=bell?bellPhase():-Infinity,b=trip.chord;
 const charged=bell&&canRingBell(),leaping=charged&&bellInTune(phase);
 const beat=!bell?'':!charged?'rest':leaping?'leap':!b?'call':phase>0?'listen':Math.ceil((bellWait-b.tick)/120);
 const ride=touchUI&&journal.wick?.wish!==undefined&&redReady();
 const boat=!bell&&touchUI&&ferryReady();
 const next=[beat,+ride,+boat,+roll,+available,n,left,+ready,+flying,+touchUI,+padUI,+hasGift('seal'),P.state,+!!P.carry,+(P.match>0),+!!trip.cut].join('|');
 if(gustKey===next)return;
 gustKey=next;
 const badge=$('feathers');
 show('feathers',(n>0&&flying)||roll);
 const btn=$('pRoll');
 show('pRoll',touchUI&&(roll||bell||boat));
 btn.disabled=bell?!!b||!charged:!boat&&!available;
 btn.setAttribute('aria-keyshortcuts',bell?'Q':boat?'R':'Z');
 btn.classList.toggle('toll',bell||boat);
 setText('pRoll',boat?'Boat':!bell?'Roll':beat==='call'?'Bell':beat==='listen'?'Echo':beat==='leap'?'Now':beat==='rest'?'Rest':beat+' s');
 badge.classList.toggle('inTune',leaping);
 $('pJump').classList.toggle('inTune',leaping);
 if(bell){
    const label=leaping?(padUI?'A':'Space')+' · Jump now':
      beat==='call'?(padUI?'B':'Q')+' · Bellstep':
      beat==='listen'?'Jump on gold':beat==='rest'?'Rest to ring':'Bellstep · '+beat+' s';
    badge.innerHTML='<b>'+label+'</b>';badge.setAttribute('aria-label',label);
    show('feathers',!touchUI);
 }
 if(n>0&&flying||roll){
   const row=Array.from({length:n},(_,i)=>'<i class="'+(left>i?'charged':'spent')+'">'+sealDrawing(GUARDIANS[0])+'</i>').join('');
   const rollHint=roll&&!touchUI?'<b class="airRoll '+(available?'':'spent')+'">'+(padUI?'B':'Z')+' · Roll</b>':'';
   badge.innerHTML=row+(touchUI||!n?'':`<b>${ready?(padUI?'LB · Tailwind':'R · Tailwind'):left?'Catching wind':'Land to refill'}</b>`)+rollHint;
   badge.setAttribute('aria-label',left+' of '+n+' gusts left'+(roll?(available?', barrel roll ready':', barrel roll recovering'):''));
   if(!n&&touchUI)show('feathers',false);
 }
 const ground=hasGift('seal')&&P.state==='ground'&&!P.carry&&P.match<=0;
 show('pGift',touchUI&&!canDouse()&&(ground||flying&&n>0));
 $('pGift').disabled=ground?!!trip.cut:!ready;
 setText('pGift',ground?ride?'Ride':'Cut':'Gust');
}
onGift=type=>{
 if(mode!=='play')return;
 if(['sun','sunbeat','sunrise','sunspring'].includes(type)){sunChime(type);return;}
 if(type==='bell'||type==='chime'||type==='hop'||type==='resound'){
   if(type==='hop'||type==='resound'){
      puff(P.x,P.y+.13,P.z,CALM?4:type==='resound'?25:8,'star');
      puff(P.x,P.y+.33,P.z,CALM?2:7,'scrap');
   }
   if(AC&&!muted){
      if(type==='bell'){
         tine(289.1,.092,0,1.524);tine(583.6,.044,.013,1.074);
         noise(.338,.091,'bandpass',1366,227,.71,.088);
      }else if(type==='chime')tine(869,.069,0,.264);
      else{
         const gain=type==='resound'?1:.48;
         noise(.52,.154*gain,'bandpass',316,2868,.63,.032);
         tone(144,736,.336,.093*gain,'sine',0,.43);
         tine(578.2,.074*gain,.034,.958);
      }
   }
 }
 if(type==='barrel'){
   sweepQuill(.87);
   if(AC&&!muted)noise(.465,.118,'bandpass',214,1736,.8,.089);
   puff(P.x,P.y+1.324,P.z,CALM?3:9,'star');
 }
 if(type==='blade')sweepQuill(.87,.097);
 if(type==='rope'||type==='thorns'){
   noiseOfCut();saveRun();
 }
 if(type==='upstroke'){
   said.beat=1;sfx('open');
   puff(P.x,P.y+1.961,P.z,CALM?5:16,'star');
   if(AC&&!muted){
      noise(.62,.16,'bandpass',318,3986,.69,.038);
      tine(329.63,.071,.081,1.82);tine(493.88,.057,.191,1.62);
   }
 }
 if(type==='wind'){
   if(sayLast==='tailwind'&&$('say').textContent===tailwindHint){
      sayT=0;sayLast='';$('say').classList.remove('on');$('say').textContent='';
   }
   guardianVoice(trip.spent>1?2:0,.43);
   sfx('open');puff(P.x,P.y+1.24,P.z,CALM?6:19,'star');
   paperVoice(1,4,0,.72,.062,-.38);paperVoice(4,7,.078,.94,.065,.24);
 }
 if(type==='ready')paperVoice(2,6,0,.49,.034,.18);
};
function noiseOfCut(){
 if(!AC||muted||AC.state!=='running')return;
 noise(.18,.26,'highpass',2114,914,.67);tone(512,165,.094,.044,'triangle');
}


onSkiff=event=>{
 if(mode==='postcard')return;
 if(event==='set'||event==='catch'){
   CAM.idle=.94;letter.open=0;skiff.chase=.81;regionTime=0;prevRegion=niceRegion();
   if(event==='set'){sayT=0;$('say').classList.remove('on');$('say').textContent='';sayLast='';saveRun();}
 }else if(event==='breach'&&journal.sea.crests===1){
   sfx('pick');puff(P.x,P.y+1,P.z,12,'star');
 }
};
onLandfall=q=>{
 if(mode==='postcard')return;
 saveRun();sfx('pick');
 if(q.id==='rook')return;
 if(q.id)say('Follow the path up to the post to open a flight.',3.65);
 else say(q.name+' is on your sea chart.',2.65);
};
onStation=q=>{
 if(mode==='postcard')return;
 saveRun();sfx('pick');puff(P.x,P.y+.96,P.z,14,'star');
 say('The Nightjar can now fly to '+q.name+'.',seaCalls.has(q.id)?2.32:4);
};
