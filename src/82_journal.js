function openMail(){
 const daily=trip.kind==='daily';
 show('keeperNote',isAdventure()&&!!STAT.done);
 $('found').innerHTML=MAIL.map(m=>{
   const have=STAT.found.includes(m.id),done=completed(m.id),loc=have&&!daily?m.place:m.title;
   const mail=have?daily?esc(postBoxFor(m.id).text):'“'+m.note+'”':m.clue;
   const status=done?'Delivered':have?daily?'Found':'To the '+m.recipient.toLowerCase():'Missing';
   return `<article><div class="row">${wax(m)}<div><small>${status}</small><b>${m.title}</b></div></div>
    <p>${mail}</p>${done?`<span>${m.reply}</span>`:daily&&have?'':`<button class="alt" data-pin="${m.id}" aria-pressed="${trip.focus===m.id}">${trip.focus===m.id?'Tracking':'Track'} ${loc}</button>`}</article>`;
 }).join('');
}
function openTrials(){
 $('trials').innerHTML=`<h3>Courier trials</h3><p>Earn a stamp for each short course. Return to your adventure at any time.</p>
 <div class="courses">${TRIALS.map((t,i)=>`<article>
 <div class="print stamp${i} ${journal.stamps.includes(i)?'cleared':''}"><svg><use href="#${['iPlane','iWind','iBook'][i]}"/></svg></div>
 <span class="cap">${journal.stamps.includes(i)?'Stamp earned':t.subject}</span>
 <h3>${t.name}</h3><p>${t.rule}</p>
 <button class="alt" data-launch="${i}">${journal.stamps.includes(i)?'Try again':'Enter trial'}</button></article>`).join('')}</div>`;
}
function openJournal(name){
 openPage=name;
 for(const e of document.querySelectorAll('.journal nav button')){
   const n=e.dataset.tab;e.hidden=(!isAdventure()||trip.trial>=0)&&(n==='trials'||n==='duels')||trip.trial>=0&&(n==='mail'||n==='atlas');
   e.setAttribute('aria-pressed',name===n);show(n,name===n);
 }
 if(name==='atlas')openChart();
 if(name==='mail')openMail();
 if(name==='trials')openTrials();
 if(name==='duels')openDuels();
 if(name==='settings')syncOptions();
 $('pause').scrollTop=0;
}
function track(id){
 if(trip.trial>=0)return;
 if(!mapGoal(id))return;
 trip.focus=trip.focus===id?'none':id;saveRun();
 const center=mapGoal();if(chartView.zoom>1&&center)chartView=frameMap(chartView.zoom,center.x,center.z);
 if(openPage==='mail')openMail();else redrawChart();
}
$('pause').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab)openJournal(b.dataset.tab);
 if(b.dataset.layer)selectLayer(b.dataset.layer);
 if(b.dataset.pin){
    const at=document.activeElement===b;
    track(b.dataset.pin);
    if(at)Array.from($(openPage).querySelectorAll('[data-pin]')).find(el=>el.dataset.pin===b.dataset.pin)?.focus({preventScroll:true});
 }
 if(b.dataset.launch)selectTrial(+b.dataset.launch);
 if(b.dataset.contest)inviteGuardian(+b.dataset.contest);
});
