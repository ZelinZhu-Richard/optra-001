let wetLetters=false;
function openMail(){
 const enabled=canUseGifts();
 show('mailSwitch',enabled);show('houseMail',!enabled||!wetLetters);show('rainDesk',enabled&&wetLetters);
 $('oldMail').setAttribute('aria-pressed',String(!wetLetters));
 $('wetMail').setAttribute('aria-pressed',String(wetLetters));
 setText('wetMail','The Rain Letters'+(journal.rain.taken?'  ·  '+rainCount()+'/3':''));
 if(enabled&&wetLetters){openRainDesk();return;}
 const daily=trip.kind==='daily';
 show('keeperNote',isAdventure()&&!!STAT.done);
 const cutouts=!daily&&enabled;
 show('toyIntro',cutouts);show('toyTotal',cutouts);
 if(cutouts)setText('toyTotal',STAT.found.length+' found  ·  '+STAT.delivered.length+' / 6 delivered');
 $('found').innerHTML=MAIL.map((m,i)=>{
   const have=STAT.found.includes(m.id),done=completed(m.id),loc=have&&!daily?m.place:m.title;
   const mail=have?daily?esc(postBoxFor(m.id).text):'“'+m.note+'”':m.clue;
   const status=done?'Delivered':have?daily?'Found':'To the '+m.recipient.toLowerCase():'Missing';
   const picture=cutouts?`<button class="toyCover" data-theatre="${i}" aria-label="Open paper scene for ${m.title}">
      ${toyPrint(i,done)}<i>${done?'Home':'0'+(i+1)}</i><em>Open scene <u aria-hidden="true">↗</u></em></button>`:'';
   return `<article>${picture}<div class="row">${wax(m)}<div><small>${status}</small><b>${m.title}</b></div></div>
    <p>${mail}</p>${done?`<span>${m.reply}</span>`:daily&&have?'':`<button class="alt" data-pin="${m.id}" aria-pressed="${trip.focus===m.id}">${trip.focus===m.id?'Tracking':'Track'} ${loc}</button>`}</article>`;
 }).join('');
}
function openTrials(){
 $('trials').innerHTML=`<h3>Courier trials</h3><p>Earn a stamp on each course. The three Facing Pages stamps let you call the Sky Post from anywhere on the island.</p>
 <div class="courses">${TRIALS.map((t,i)=>`<article>
 <div class="print stamp${i} ${ownsTrial(i)?'cleared':''}"><svg><use href="#${['iPlane','iWind','iBook','iArch','iSpark','iOrbit'][i]}"/></svg></div>
 <span class="cap">${ownsTrial(i)?'Stamp earned':t.subject}</span>
 <h3>${t.name}</h3><p>${t.rule}</p>
 <button class="alt" data-launch="${i}">${ownsTrial(i)?'Try again':'Enter trial'}</button></article>`).join('')}</div>${canUseGifts()?swoopNote():''}`;
}
function openJournal(name){
 if((paperBird.borrowed||airborneShoal)&&name!=='settings')name='wingPage';
 openPage=name;
 for(const e of document.querySelectorAll('.journal nav button')){
   const n=e.dataset.tab;e.hidden=(!isAdventure()||trip.trial>=0)&&(n==='trials'||n==='duels')||trip.trial>=0&&(n==='mail'||n==='atlas');
   if(n==='wingPage')e.hidden=!(isHeronZone()||name==='wingPage');
   if(paperBird.borrowed||airborneShoal)e.hidden=n!=='wingPage'&&n!=='settings';
   e.setAttribute('aria-pressed',name===n);show(n,name===n);
 }
 if(name==='atlas')openChart();
 if(name==='wingPage')openWingPage();
 if(name==='mail'){
    wetLetters=!!rainAddress()||streetReturn;
    streetReturn=false;openMail();
 }
 if(name==='trials')openTrials();
 if(name==='duels')openDuels();
 if(name==='settings')syncOptions();
 $('pause').scrollTop=$('pages').scrollTop=0;
 refreshPageMark();
}
// The bookmark also shows the scroll position on touch screens that
// do not draw a scrollbar. A resize can turn a short page into a long one.
function refreshPageMark(){
 const box=$('pages'),mark=$('pageMark'),h=box.clientHeight,d=box.scrollHeight;
 if(!h||d-h<4){mark.hidden=true;return;}
 mark.hidden=false;
 mark.style.top=box.offsetTop+'px';mark.style.height=h+'px';
 const l=Math.max(24,Math.min(86,h*.27,h*h/d)),y=(h-l)*sat(box.scrollTop/(d-h));
 const ink=mark.firstElementChild;
 ink.style.height=l+'px';ink.style.transform='translateY('+y+'px)';
}
$('pages').addEventListener('scroll',refreshPageMark,{passive:true});
{
 const mark=$('pageMark'),box=$('pages');
 let inside=0;
 function slideBookmark(e){
   const h=mark.getBoundingClientRect(),l=mark.firstElementChild.getBoundingClientRect().height;
   box.scrollTop=(box.scrollHeight-box.clientHeight)*sat((e.clientY-h.top-inside)/Math.max(1,h.height-l));
 }
 mark.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return;
   const r=mark.firstElementChild.getBoundingClientRect(),offset=e.clientY-r.top;
   inside=offset>=0&&offset<=r.height?offset:r.height*.5;
   mark.setPointerCapture(e.pointerId);slideBookmark(e);e.preventDefault();
 });
 mark.addEventListener('pointermove',e=>{
   if(mark.hasPointerCapture(e.pointerId))slideBookmark(e);
 });
}
if(typeof ResizeObserver==='function'){
 const pageSize=new ResizeObserver(refreshPageMark);
 pageSize.observe($('pages'));
 for(const el of $('pages').children)pageSize.observe(el);
}else addEventListener('resize',refreshPageMark);
function track(id){
 if(trip.trial>=0)return;
 if(!mapGoal(id))return;
 trip.focus=trip.focus===id?'none':id;hourDesk.guide=trip.focus===noonDial.id;
 if(trip.hawk){
    const i=MAIL.findIndex(m=>m.id===trip.focus);
    if(i>=0&&hawkOpen(trip.hawk,i))trip.hawk.to=i;
 }
 saveRun();
 const center=mapGoal();if(chartView.zoom>1&&center)chartView=frameMap(chartView.zoom,center.x,center.z);
 if(openPage==='mail')openMail();else redrawChart();
}
$('pause').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.theatre){toyOpen(+b.dataset.theatre);return;}
 if(b.dataset.tab)openJournal(b.dataset.tab);
 if(b.dataset.fold)useFacingDesk(b);
 if(b.hasAttribute('data-finch'))useWingJournal(b);
 if(b.dataset.layer)selectLayer(b.dataset.layer);
 if(b.dataset.pin){
    const at=document.activeElement===b;
    track(b.dataset.pin);
    if(at)Array.from($(openPage).querySelectorAll('[data-pin]')).find(el=>el.dataset.pin===b.dataset.pin)?.focus({preventScroll:true});
 }
 if(b.dataset.flightTo)freeMoraFollow();
 if(b.hasAttribute('data-play-sun'))startSunFilm();
 if(b.dataset.returnStamp)returnToPrint(b.dataset.returnStamp,b.hasAttribute('data-swift'));
 if(b.dataset.launch)selectTrial(+b.dataset.launch);
 if(b.hasAttribute('data-stair-memory')&&mode==='pause'&&stairKeepsake()){
    hourDesk.guide=false;
    startFilm('ignite',true);return;
 }
 if(b.hasAttribute('data-stair-post')&&mode==='pause'&&stairKnown(journal)&&!starBlocked()){
    resume();stairGuidePost();return;
 }
 if(b.hasAttribute('data-north-post')&&mode==='pause'&&northCleared()&&!starBlocked()){
    trip.focus='parcel';hourDesk.guide=false;resetGuidance();saveRun();resume();
    if(P.state==='ground'&&!P.carry)lookToward(lanternLaunch);
    else say('The lantern maker  ·  On your compass',3.6);
 }
 if(b.hasAttribute('data-sable-bells')&&mode==='pause'&&sableVisit(CALM)){
    resetGuidance();resetWingCamera();resume();moveCamera(1);return;
 }
 if(b.hasAttribute('data-hawk-flight')&&mode==='pause'){hawkJoin();return;}
 if(b.hasAttribute('data-hawk-post')&&mode==='pause'&&canChallenge(0)&&mapGoal('court0')){
    ferryPin=b.hasAttribute('data-night-boat')?journal:null;
    trip.focus='court0';hourDesk.guide=false;resetGuidance();saveRun();
    resume();
    if(hasGift('kite')&&P.state==='ground'&&!P.carry){
       lookToward(!ferryPin&&horiz(P,watchPoints[0])<10?fishPin(skyfish[0]):watchPoints[0]);
    }else if(P.state==='ground'&&!P.carry&&nearLaunch())faceMarker(watchPoints[0]);
    else say('Vesper’s post  ·  On your compass',3.6);
 }
 if(b.dataset.contest)inviteGuardian(+b.dataset.contest);
 if(b.hasAttribute('data-blackfin'))wakeInvite();
 if(b.dataset.party)callIslandCompany();
 if(b.dataset.dive)inviteDive();
 if(b.dataset.line)useRailTicket(b.dataset.line);
 if(b.dataset.yesterday)openYesterday();
 if(b.dataset.turn)openRibbon();
 if(b.dataset.jet==='fly')inviteRavel();
});
