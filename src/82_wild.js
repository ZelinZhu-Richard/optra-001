/* Lost page of the courier's journal. Choose a trail without leaving
   the live adventure. A freed fox later becomes a Nightjar stop. */
function wildStamp(n){
 const {ink}=wildDens[n],lit=['#f27d26','#1faaa6','#865a99'][n];
 return `<svg viewBox="0 0 96 88" width="87" height="80" aria-hidden="true" class="wildStamp">
   <path fill="${ink}" d="M29 28 8 3l8 41-13 9 20 8 25 22 25-22 20-8-13-9 8-41-21 25z"/>
   <path fill="${lit}" d="M48 17 17 40l19 16 12 23 12-23 19-16z"/>
   <path fill="#fff4d7" d="m12 49 22 7 14 22-26-19zm72 0-22 7-14 22 26-19zM48 17l-5 15 5 7 5-7z"/>
   <path fill="#301e34" d="m21 40 16 6 5 9-13-4zm54 0-16 6-5 9 13-4zM40 70l8-4 8 4-8 9zM8 3l14 17-10 6zm80 0L74 20l10 6z"/>
   <path fill="#facc4c" d="m29 46 6 1 1 4zm38 0-6 1-1 4z"/>
 </svg>`;
}
function wildRow(icon){
 const n=wildFreed();
 return '<button data-den="shelf">'+icon('✧','#a43c22')+'<span>The Wild Post</span><b>'+(n?n+' / 3':'Free a fox')+'</b></button>';
}
function wildIntro(){
 return `<button class="foxLetter" data-den="shelf">${wildStamp(0)}<span>
   <small>Island rescue  ·  ${wildFreed()} of 3 freed</small><strong>The Wild Post</strong>
   <span>Track a fox and learn the returning blade.</span></span>
   <svg class="toDen"><use href="#iArrow"/></svg></button>`;
}

function openWild(){
 if(!canUseGifts())return;
 if(openPage!=='duels')openJournal('duels');
 const book=journal.wild,n=wildFreed(),wing=padUI?'X':touchHints()?'Wing':'K';
 const go=key('E','Meet'),brace=key('Space','Jump');
 const live=wildEngaged(),version=book.calm?'Longer warnings, seven folds and automatic recalls.':'Four coat folds. Time the return yourself.';
 const row=(d,i)=>{
    const m=book.marks[i],label=m?'Freed  ·  '+m.best.toFixed(1)+' s':d.home;
    const spot=denStops[i],air=airReady()&&m&&distanceTo(P,spot)>=8&&!live;
    const here=trip.wild?.den===d,inReach=here&&nearWild();
    return `<article>
      ${wildStamp(i)}<small class="cap">${label}</small><h3>${d.name}</h3>
      <p>${m?wildReplies[i]+'<br>'+m.wins+(m.wins===1?' rescue':' rescues')+'  ·  '+(m.dry?'No-hit seal':m.perfect+(m.perfect===1?' perfect catch':' perfect catches')):d.clue}</p>
      <div class="denButtons">${live?here?'<button class="go" data-den="resume">Resume</button>':'':
        `<button class="alt" data-den="find" data-index="${i}">${inReach?m?'Spar with ':'Free ':'Track '}${d.name}</button>
         ${air?`<button class="link" data-den="fly" data-index="${i}">Plan flight</button>`:''}`}</div>
    </article>`;
 };
 $('duels').innerHTML=`<div class="row spread"><h3>The Wild Post</h3>
    <button class="link" data-den="back">All duels</button></div>
    <p>Three foxes are tangled in the mail. Follow a pawprint and press <b>${go}</b> in the clearing. Each rescue gives the Nightjar a new stop.</p>
    <div class="courses wildList">${wildDens.map(row).join('')}</div>
    <div class="foxRules"><h3>The Waxwing</h3>
    <p>Throw with <b>${wing}</b> when the knot opens. Press <b>${wing}</b> on gold to cut a cord on the return. Press it again at your hand to catch. Two catches or guards in a row prime a double cut. Catch on the third to mend your coat.</p>
    <p>Step off red ink. Jump the blue rings with <b>${brace}</b>. A returning blade can cut sparks. Leave the clearing to break off a fight. Your letters stay safe.</p>
    <div class="row spread"><p><b>${book.calm?'Gentle':'Standard'}</b> · ${version}</p>
     ${live?'<button class="alt" data-den="stop">End rescue</button>':
       `<button class="alt" data-den="assist" aria-pressed="${book.calm}">${book.calm?'Use standard':'Use gentle'}</button>`}</div>
    ${n?`<p>${wildPrizes[n]}. Use <b>${padUI?'RT + X':wing}</b> outside a rescue. Aim at an untied letter or a matchbook. ${book.fetched?book.fetched+' fetched.':''}${n>1?' A perfect catch in the air adds lift once per flight.':''}</p>`:''}
    ${n===3?`<div class="kitChoice row spread"><span><b>P.S.  ·  The fourth letter</b><br>
     Rest on land with full stamina to refill two spare folds. ${book.rescues?'P.S. has helped you '+(book.rescues===1?'once':book.rescues+' times')+'.':'P.S. lends them when the glider tires.'}</span>
     <button class="alt" data-den="kit" aria-pressed="${book.pet}">${book.pet?'Let P.S. rest':'Call P.S.'}</button></div>`:''}
    </div>`;
 $('pages').scrollTop=0;refreshPageMark();
}
function useWildBook(b){
 if(!canUseGifts()||mode!=='pause')return;
 const action=b.dataset.den,id=Number(b.dataset.index),d=wildDens[id];
 if(action==='back')return openJournal('duels');
 if(action==='shelf'){openWild();return;}
 if(action==='resume')return resume();
 if(action==='assist'&&!wildEngaged()||action==='kit'&&wildFreed()===3){
    if(action==='kit')journal.wild.pet=!journal.wild.pet;
    else journal.wild.calm=!journal.wild.calm;
    saveRun();
    const h=$('pages').scrollTop;
    openWild();$('pages').scrollTop=h;
    $('duels').querySelector('[data-den="'+action+'"]')?.focus({preventScroll:true});
    return;
 }
 if(action==='stop'&&wildEngaged()){
    wildRetire(trip.wild,'left');saveRun();resume();return;
 }
 if(!d||wildEngaged())return;
 if(action==='fly'&&airReady()&&stopOpen(denStops[id])){
    openJournal('atlas');selectLayer('air');selectFlightStop(d.id);return;
 }
 if(action==='find'){
    trip.focus=d.id;saveRun();resume();
    if(trip.wild?.den===d&&nearWild())inviteWild(CALM);
    else{
       guidance(.02);faceMarker();
       say(d.name+'  ·  '+d.home,2.24);
    }
 }
}
$('pause').addEventListener('click',e=>{
 const b=e.target.closest('[data-den]');if(b)useWildBook(b);
});
