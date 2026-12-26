function yesterdayBindings(d){
 if(!d)return;
 const touch=touchUI&&!padUI;
 $('yesterday').classList.toggle('dyTouch',touch);
 const q=d.r.q;
 const label=(id,key,pad,text,short=text)=>{
    $(id).innerHTML=touch?short:`<kbd>${padUI?pad:key}</kbd>${text}`;
 };
 show('dyMove',!touch);show('dyThumb',touch&&!d.watch&&d.part==='walk');
 label('dyMove','WASD','Stick','Move');
 label('dySkip','Space','A','Jump');
 label('dyCopy','R','X','Copy');
 label('dyWind','Q','LT','Rewind');
 label('dyUndo','⌫','RB','Undo copy','Undo');
 label('dyAgain','T','Y','Retry');
 setText('dyStudyHelp',padUI?'Stick to orbit  ·  LT / RT zoom  ·  Y follows  ·  D-pad scrubs  ·  X prints  ·  A plays':
    touch?'Drag to orbit. Pinch to zoom. Slide to choose a moment.':
    'Drag to orbit  ·  Scroll to zoom  ·  C follows  ·  ← → a step  ·  Shift for ¼ second');
 setText('dyFollow',d.cursor?.follow?'Wide':'Follow');
 setText('dyStart',(padUI?'LS   ':touch?'':'F   ')+'Start clock');
 setText('dyTake',padUI?'X  Take over':'Take over');
 $('dyTrack').dataset.lines=String(1+q.copies.length);
 d.dirty=true;
}
function yesterdayCue(d,q){
 if(d.reversing)return 'Rewinding  ·  Release to choose your next step.';
 if(q.tick===YDAY_END)return q.copies.length<2?'Time’s up. Copy, rewind or retry.':'Time’s up. Rewind or retry the walk.';
 if(d.until>d.time)return d.event;
 if(!d.help)return '';
 const i=q.page.id;
 const held=q.page.notes.find(n=>n.kind==='foot'&&yesterdayTouch(q,q.hero,n,1.376));
 const team=yesterdayTeam(q);if(team)return team;
 if(i===0&&!q.duo&&q.copies.length&&q.floors[2].progress<.993)return 'Go right for the stamp while Blue opens the bridge.';
 if(i===2&&!q.duo&&q.copies.length&&!(q.heard&2)&&q.actors[0].foot!==1)return 'Let Blue board the left lift before you step on the key.';
 if(i===5&&q.copies.length===1&&q.actors[0].foot!==1)return 'Let Blue board the low lift before pressing the right key.';
 if((i===1||i===6)&&q.keys===3&&q.copies.length===2)return i===1?'Cross the left bridge to the letter.':'Ride the ferry. Jump from the far edge.';
 if(q.copies.length<2&&held&&!q.duo)return 'Make a copy here to hold this key.';
 if(i===5&&q.hero.foot===1&&!q.copies.length)return 'Make a copy on this lift. Keep it on the bell.';
 if(i===4&&q.copies.length)return 'Ride the hand north. Jump to the envelope.';
 if(i===3&&q.copies.length)return 'Board the right ferry. Jump to the post office.';
 if(i===8&&q.copies.length<2)return 'Make a copy on '+(q.copies.length?'the other':'each')+' key.';
 if(i===1&&q.copies.length===2)return 'Wait for both keys. Then take the left bridge.';
 return yesterdayHint(q);
}
function yesterdayDisplay(d){
 const r=d.r,q=r.q;
 const neutral=d.watch||d.part==='study';
 const at=q.tick,end=neutral?r.end:YDAY_END;
 const marks=q.stamp>=0;
 const n=q.copies.length;
 setText('dySeconds',(at/YDAY_HZ).toFixed(1)+' / '+(end/YDAY_HZ).toFixed(neutral?1:0)+' s');
 setText('dyPostmark',marks?'✦ Stamp':n+' / 2 copies');
 $('dyPostmark').classList.toggle('got',marks);
 const track=$('dyTrack').children;
 for(let j=0;j<3;j++){
    const k=(j===0?at:q.copies[j-1]?.words.length||0)/Math.max(end,1);
    track[j].style.transform='scaleX('+sat(k)+')';
 }
 if(d.part==='study'){
    $('dyScrub').value=String(at);
    return;
 }
 if(d.watch){
    setText('dyRoll',at===r.end?'Replay':d.lock?'Play':'Hold');
    $('dySeek').value=String(at);
    return;
 }
 const title=yesterdayCue(d,q);
 const hurry=d.reversing||q.tick===YDAY_END;
 const copy=n<2&&!!q.tick&&!hurry&&(/(copy|Copy)/.test(title)||!n&&q.keys);
 setText('dyTip',title);
 const dual=q.duo&&!touchUI?'Gold  ·  ↑ ← ↓ → and Enter to jump':'';
 const initial=q.page.id===0&&!n&&!q.tick;
 const opt=initial?'Get the letter across the clock. The red stamp is optional.':
    d.wait&&n&&!hurry&&q.tick?'Move or start the clock.':'';
 setText('dySub',hurry||!d.help?'':dual||opt);
 show('dyStart',d.wait&&!hurry&&!!n);
 $('dyCopy').disabled=!q.tick||n>=YDAY_MAX;
 $('dyCopy').classList.toggle('hot',!!copy);
 $('dyWind').classList.toggle('dyOn',d.reversing);
 $('dyUndo').disabled=!n;
}
function yesterdayPanels(d){
 const q=d.r.q,id=q.page.id,book=d.book,mode=d.part;
 const menu=yesterdayMenu(d),play=mode==='walk',study=mode==='study',open=play&&(d.turn||d.open<3.65);
 $('yesterday').dataset.part=mode;
 show('dyScreen',menu);
 show('dyFinale',memoryFilm(d));
 if(memoryFilm(d))memoryCue(d);
 show('dyPlay',play&&!open&&!d.watch);show('dyWatch',play&&!open&&d.watch);
 show('dyHeader',!menu&&!open&&mode!=='closing');
 show('dyOpening',open||mode==='closing');show('dyStudy',study);
 show('dyPause',!study);
 setText('dyOpen',mode==='closing'?d.encore?'Back to the letter':'Read the letter':d.turn?'Skip turn':'Skip opening');
 const more=d.borrowed?d.watch?'Watching':'Practice':q.duo?'For two':'Dear Yesterday';
 setText('dyNumber',more+'   ·   '+yesterdayIndex(id));
 setText('dyTitle',q.page.title);
 $('dySeek').max=$('dyScrub').max=String(d.r.end);
 yesterdayBindings(d);
 if(!menu){yesterdayDisplay(d);return;}
 $('dyLetter').dataset.part=mode;
 const left=d.home?'Back to title':'Back to island';
 const controls=padUI?'A jumps. X copies your walk. Hold LT to rewind. RT slows your steps. RB removes your last copy. Y retries. LS starts the clock.':
    touchUI?'Move with the circle. Jump over a gap. Copy your walk and hold Rewind to go back. Undo removes a copy.':
    'WASD moves. Hold Shift to tiptoe. Space jumps. R copies your walk. Hold Q to rewind. F starts the clock. T retries. Backspace removes the last copy.';
 const instruction=yesterdayTeam(q)||q.page.instruction;
 const line=q.page.line;
 const stats=`<span class="dyStats">${yesterdayTime(q.tick)}  ·  ${q.copies.length} ${q.copies.length===1?'copy':'copies'}  ·  ${q.duo?'Two players':'Solo'}</span>`;
 const count=yesterdayStamps(book);
 const owned=yesterdayOwner(d);
 let heading='',kicker='',body='',foot='',actions='';
 const button=(action,text,cls='')=>actions+=`<button data-dy="${action}" class="${cls}">${text}</button>`;
 const stamps=`${count} of 8 red stamps`;
 const page='Page '+yesterdayIndex(id);
 if(mode==='visiting'){
    kicker='A walk from a friend  /  '+page;
    heading=q.page.title;
    body=`<p>${instruction}</p>${stats}`;
    button('watch','Watch the walk','first');
    button('study','Turn the clock');button('take','Take over');
    button('exit',left,'long');
    foot='An independent copy. Your own adventure stays where you left it.';
 }else if(mode==='pause'){
    kicker=d.borrowed?'A borrowed walk':('Dear Yesterday   /   '+page);
    heading=q.page.title;
    body=`<p>${instruction}</p>${stats}`;
    button('resume',d.watch?'Return to replay':'Resume','first');
    button('study','Turn the clock');
    button('help','How it works');
    if(owned){
       button('pages','All pages');
       button('pair',q.duo?'Play solo':'Play together');
    }else{
       button('watch','Replay');button(d.watch?'take':'retry',d.watch?'Take over':'Try again');
    }
    button('print','Playable PNG');button('link','Copy link');
    button('import','Open PNG');button('exit',left);
    foot=d.borrowed?'You can try a new ending without changing your book.':!d.stored?'This walk is in memory. Save a PNG before you leave.':
       `${stamps}   ·   ${q.tick||q.copies.length?'Walk saved':'The clock is waiting'}`;
 }else if(mode==='help'){
    kicker='Dear Yesterday   /   How to play';heading='A second pair of hands';
    body=`<p>Reach the envelope. A foot on a key moves a part of the city. Keep it there to hold a bridge open.</p>
       <p><b>Copy</b> repeats your walk from the start and waits at the end. You can make two copies. Change the timing of a lift to carry one higher.</p>
       <p>The dots look ahead 2½ seconds if you stop here. Hold rewind to see the path you are replacing.</p>
       <p>${controls}</p>`;
    if(q.duo)body+='<p>Gold uses the arrow keys and Enter. Either courier can finish. Red makes the copies.</p>';
    button('back','Back','first');
    button('assist','Hints '+(d.help?'on':'off'));button('forecast','Paths '+(d.forecast?'on':'off'));
    foot='The first step starts a 30-second clock. Red stamps count only if you finish the same crossing.';
 }else if(mode==='pair'){
    kicker='Shared keyboard';heading=q.duo?'Carry on alone?':'Bring a friend';
    body=q.duo?'<p>Red returns to the centre. Your copies keep their recorded starting points.</p>':
       '<p><b>Red</b> uses WASD and Space. <b>Gold</b> uses the arrow keys and Enter. Either of you can reach the letter. Red records the copies with R.</p>';
    if(q.tick)body+='<p>This restarts the current walk. Your copies, earned stamps and walks on other pages stay safe.</p>';
    button('change',q.duo?'Play solo':'Play together','first');button('back','Back','long');
 }else if(mode==='pages'){
    kicker='Dear Yesterday   /   '+stamps;
    heading='The pop-up city';
    for(const p of yesterdayPages){
       const locked=!yesterdayUnlocked(book,p.id);
       const saved=book.live[p.id],seen=book.done&p.token;
       const target=locked?p.id===8?'8 red stamps':'Sealed':saved?'Resume':seen?yesterdayTime(book.best[p.id]):'Open';
       const which=locked&&p.id===8?'A hidden page':p.title;
       actions+=`<button class="page${id===p.id?' active':''}" data-dy="page-${p.id}" ${locked?'disabled':''}><span>${yesterdayIndex(p.id)}</span>${which}<b>${book.stamps&p.token?'✦  ':''}${target}</b></button>`;
    }
    if(book.done)button('letter','Read the letter');
    button('back','Back',!book.done?'long':'');
 }else if(mode==='letter'){
    kicker='For Tuck   /   '+stamps;heading='Dear Yesterday';
    body='<p class="longLetter">'+yesterdayPages.filter(p=>book.done&p.token).map(p=>p.line).join(' ')+'</p>';
    if(book.done===511)body+='<p class="quote">Love, Mum</p>';
    if(book.star&&book.encore&&owned)button('encore',CALM?'View the memory in stills':'Replay the memory','first');
    button('all','All pages',book.star&&book.encore?'':'first');
    button('exit',left,book.star&&book.encore?'':'long');
 }else if(mode==='end'){
    kicker=(d.borrowed?'Practice   /   ':page+'   /   ')+q.page.chapter;
    heading=id===8?'For Tuck':q.page.title;
    body=`<p class="quote">“${line}”</p>${stats}`;
    if(owned){
       const next=yesterdayUnlocked(book,id+1);
       if(id===8){
          body+='<p>Love, Mum</p><p><b>Second Thought</b> · Hold '+thoughtKey()+' on the island to rewind up to six seconds. Take a different path and meet your copy to recover a pleat.</p>';
          button('letter','Read the whole letter','first');
       }else if(next)button('next',id===7?'Open the hidden page':'Turn the page','first');
       else button('letter','Read the letter','first');
       button('pages','All pages');button('fresh','Play again');
       const stamp=q.stamp>0?'Red stamp sealed':'Missed the stamp';
       foot=(d.record?'Personal best  ·  ':'')+stamp+'  ·  '+stamps;
       if(id===7&&!next)foot+='  ·  Find all eight for the hidden page.';
    }else{
       button('fresh','Play again','first');foot='Practice complete. Your adventure is unchanged.';
    }
    button('study','Turn the clock');button('print','Playable PNG');
    button('link','Copy link');button('exit',left);
 }
 setText('dyHeading',heading);setText('dyKicker',kicker);
 $('dyCopyline').innerHTML=body;$('dyChoices').innerHTML=actions;
 setText('dyFoot',foot);
 $('dyScreen').scrollTop=0;
 const focus=$('dyChoices').querySelector('button.active:enabled,button.first:enabled')||$('dyChoices').querySelector('button:enabled');
 focus?.focus({preventScroll:true});
 if(focus&&padUI)padFocus(focus);
}

$('dyChoices').addEventListener('click',e=>{
 const node=e.target.closest('button[data-dy]'),d=yesterdayDesk;
 if(!d||!node||node.disabled)return;
 const a=node.dataset.dy;
 if(a.startsWith('page-')){yesterdayBookPage(d,+a.slice(5));return;}
 switch(a){
    case 'exit':closeYesterday(d);break;
    case 'back':yesterdayBack(d);break;
    case 'resume':yesterdayResume(d);break;
    case 'take':yesterdayTake(d);break;
    case 'encore':yesterdayEncore(d);break;
    case 'watch':
       yesterdaySeek(d.r,0);d.watch=true;d.lock=false;d.final=0;d.cues=null;d.open=4;
       yesterdayPart(d,'walk');break;
    case 'next':yesterdayBookPage(d,d.r.q.page.id+1);break;
    case 'all':yesterdayPart(d,'pages',d.r.q.done?'end':'pause');break;
    case 'pages':case 'help':case 'pair':case 'letter':yesterdayPart(d,a,d.part);break;
    case 'change':yesterdayRecast(d,'pair');break;
    case 'fresh':case 'retry':yesterdayRecast(d,a);break;
    case 'study':yesterdayBeginStudy(d);break;
    case 'print':yesterdayPrint(d);break;
    case 'link':yesterdayShare(d);break;
    case 'import':$('dyFile').value='';$('dyFile').click();break;
    case 'assist':case 'forecast':
       if(a==='assist')d.help=!d.help;else d.forecast=!d.forecast;
       yesterdayPanels(d);
       $('dyChoices').querySelector('[data-dy="'+a+'"]')?.focus({preventScroll:true});
       break;
 }
});
