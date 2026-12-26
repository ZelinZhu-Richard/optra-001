function addFlockChart(c,b,m){
 const r=returnPost;
 for(const q of lostFlocks){
    const chosen=q.index===r.pin&&!r.quiet,met=swiftWon(q);
    const k=met?swiftPath(q,b.age):b.leads[q.index];
    const xx=444+k.x*m,yy=444+k.z*m;
    c.save();
    if(!met){
       c.strokeStyle=q.seal;c.setLineDash([6,6]);c.lineWidth=3;
       c.beginPath();c.ellipse(444+q.x*m,444+q.z*m,q.rx*m,q.rz*m,0,0,TAU);c.stroke();
       if(chosen){
          c.lineWidth=4;c.setLineDash([3,12]);c.lineCap='round';
          c.beginPath();c.moveTo(444+b.x*m,444+b.z*m);c.lineTo(xx,yy);c.stroke();
       }
    }
    c.setLineDash([]);
    c.beginPath();c.arc(xx,yy,chosen?26:21,0,TAU);
    c.fillStyle=met?'#ffefd2':q.seal;c.fill();c.lineWidth=4;c.strokeStyle=met?q.seal:'#fff1d4';c.stroke();
    if(chosen){c.lineWidth=2;c.strokeStyle=q.seal;c.beginPath();c.arc(xx,yy,32,0,TAU);c.stroke();}
    c.fillStyle=met?q.seal:'#fff1d4';
    c.font='700 25px Body';c.textAlign='center';c.textBaseline='middle';c.fillText(met?'✓':String(q.index+1),xx,yy);
    c.restore();
 }
}
function airborneWords(b){
 const h=returnPost;
 if(b.answer)return `<h3>The Reply</h3><p>The swifts have brought a letter from the keeper’s child.</p>
   <button class="go" data-finch="watch">Continue the scene</button>`;
 if(b.age<riseSpan)return '<h3>The Unsent</h3><p>“There was no room for an address. So I taught the letter to find you.”</p><button class="go" data-finch="watch">Continue the scene</button>';
 const n=swiftCount();
 const info=h.read?'The keeper’s child answered. The swifts know this route by heart.':
    h.quiet?'You’re free to explore. Return to the story when you’re ready.':
    n===3?(b.walk?'Stand by the gold seal at the tail. Press <b>'+key('E','Read')+'</b> to open the letter.':
       'Press <b>'+key('E','Walk')+'</b> to walk to the gold seal at the tail. The heron will circle while you read.'):
    b.walk?'Press <b>'+key('Q','Helm')+'</b> to take the helm and fly with the swifts.':
    'Bring a wing alongside a flock. When it shines, press <b>'+key('Space','Beat')+'</b>. Use <b>'+key('G','Follow')+'</b> for help steering. Any turn takes control back.';
 const tasks=lostFlocks.map(q=>{
   const got=swiftWon(q),pin=!h.quiet&&h.pin===q.index,isTip=!!(h.tips&q.bit);
   const k=b.leads[q.index];
   const top=pin?'Tracking':'Track';
   const tail=got?q.words:Math.round(k.y)+' m high　·　'+Math.round(distanceTo(k,b))+' m away';
   return `<div class="sealStep flockEntry">
      <i class="seal" style="--wax:${q.seal}">${got?'✓':q.index+1}</i>
      <div><b>${q.title}</b>${isTip?'<span class="tipCatch">Wingtip</span>':''}<p>${tail}</p></div>
      ${got?'':`<button class="alt" aria-label="Track ${q.title}" data-finch="bird" data-swift="${q.index}" aria-pressed="${pin}">${top}</button>`}
    </div>`;
 }).join('');
 return `<h3>${h.quiet&&!h.read?'Free flight':'The Reply'}</h3>
   <p>${info}</p>
   <div class="wingSteps">${tasks}</div>
   <div class="row">
    ${h.read?'<button class="go" data-finch="replayReply">Watch the reply again</button>':'<button class="alt" data-finch="quiet">'+(h.quiet?'Find the reply':'Free flight')+'</button>'}
   </div>
   ${pagePip()}`;
}
function swiftJournal(button,k){
 const b=paperBird.flight;
 if(k==='pip'&&returnPost.read){
    returnPost.companion=!returnPost.companion;
    if(returnPost.companion)pipChirp();
 }else if(!b)return false;
 else if(k==='watch'){resume();return true;}
 else if(k==='skip'){
    resume();
    if(b.answer)finishReply();else skipWingRise();
    return true;
 }
 else if(k==='replayReply'){
    if(sendReply(true)){resume();moveCamera(1);saveRun();}
    return true;
 }else if(k==='quiet'){
    returnPost.quiet=!returnPost.quiet;
    b.pursuit=false;b.notice=0;b.holdTurn=0;
 }else if(k==='bird'){
    const i=Number(button.dataset.swift);
    if(setSwiftPin(i)){saveRun();resume();return true;}
    return false;
 }else return false;
 saveRun();
 const scroll=$('pages').scrollTop;
 openWingPage();$('pages').scrollTop=scroll;
 $('wingLetter').querySelector('[data-finch="'+k+'"]')?.focus({preventScroll:true});
 refreshPageMark();
 return true;
}
