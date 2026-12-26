/* The ruler uses physics time, not elapsed display frames. A frame
   number in the master is one-based and samples every second tick. */
const ticketScenes=[
 [0,'The Lantern Line'],[332,'Vermilion'],[850,'Orra’s light'],[1085,'The first spark'],
 [1508,'The red thread'],[2050,'The reading room'],[2683,'The blue wing'],[3030,'Two more sparks'],
 [3892,'The sorting room'],[4497,'Mallow’s crown'],[5195,'Between the wings'],[5812,'The last crossing'],
 [6109,'The seventh spark'],[6560,'A light for everyone'],[7568,'The Firefly Fan'],[7810,'Take flight']
];
const ticketBeats=[1355,1972,3205,3814,4743,5659,6280];
const ticketLensNames=['Film','Chase','Orbit'];
function ticketChapters(q){
 const list=ticketScenes.filter(([t])=>t<=q.fork&&t<=q.end);
 for(const e of q.events){
    if(e.tick<=q.fork)continue;
    if(e.type==='charge')list.push([e.tick,{spark:'A gold spark',thread:'The red thread',wing:'The blue wing',split:'A split wing'}[e.move]]);
    else if(e.type==='finish')list.push([e.tick,'A light for everyone']);
 }
 return list;
}
function ticketChapter(d,dir){
 const q=d.q,cuts=ticketChapters(q);
 const t=dir>0?cuts.find(c=>c[0]>q.tick+5)?.[0]??q.end:cuts.findLast(c=>c[0]<q.tick-25)?.[0]??0;
 ticketMoveTo(t);
}
function ticketStamp(n,precise=true){
 const m=Math.floor(n/7200),s=Math.floor(n/120)%60,f=Math.floor(n%120/2);
 return m+':'+String(s).padStart(2,'0')+(precise?'.'+String(f).padStart(2,'0'):'');
}
function ticketRuler(d){
 const q=d.q,t=q.tick,rail=$('tkScrub');
 if(rail.max!==String(q.end))rail.max=q.end;
 if(rail.value!==String(t))rail.value=t;
 const clean=q.end===TICKET_END&&q.fork===TICKET_END;
 const seconds=ticketStamp(t,false),frame=Math.ceil(t/2);
 setText('tkAt',seconds);setText('tkTotal',ticketStamp(q.end,false));
 rail.setAttribute('aria-valuetext',seconds+' · '+(clean?'Frame '+Math.max(1,frame):'Tick '+t));
 $('tkSpan').style.setProperty('--play',t/Math.max(q.end,1)*100+'%');
 let id=[q.fork,q.end,d.view.lens,clean].join('.');
 if(d.marks!==id){
    d.marks=id;
    const c=$('tkCues'),g=c.getContext('2d'),x=n=>n/Math.max(q.end,1)*(c.width-26)+13;
    g.clearRect(0,0,c.width,c.height);
    const bar=(a,b,k)=>{g.fillStyle=k;g.fillRect(x(a),16,x(b)-x(a),6);};
    bar(0,q.fork,'#fff6dc88');bar(q.fork,q.end,'#87f4eead');
    const spark=(t,ink,r=6)=>{
       g.save();g.translate(x(t),19);g.rotate(Math.PI/4);
       g.fillStyle=ink;g.fillRect(-r,-r,r*2,r*2);g.restore();
    };
    for(const t of ticketBeats)if(t<=q.fork)spark(t,'#ffcd7d');
    if(!clean){
       for(const e of q.events)if(e.tick>q.fork){
          if(e.type==='return')spark(e.tick,'#ffcf7c');
          if(ticketMiss(e))spark(e.tick,'#fb7055',5);
       }
       g.fillStyle='#8afff1';g.fillRect(x(q.fork)-3,2,6,34);
    }
 }
 const n=ticketChapters(q).findLast(c=>c[0]<=t)?.[1]||'The Lantern Line';
 const first=t<310,branch=t>q.fork;
 const label=q.stop==='left'?'Off the train':q.stop==='time'?'End of the shift':q.stop?'End of your take':n;
 const scene=!branch&&t>=TICKET_END?'The Lantern Line':label;
 setText('tkCredit',first&&d.playing?'Deckle  ·  A playable film':
   (branch?d.live?'Your take':'Guest take':clean?'The Lantern Line':'Original')+
   (branch?'  ·  Tick '+t:'  ·  Frame '+Math.max(1,frame).toLocaleString('en-US')));
 setText('tkScene',scene);
 show('tkHeading',!d.playing||first);
 setText('tkFoot',d.playing?'':padUI?'A  Watch     X  Take over     LB / RB  Scenes     Y  Camera':
    touchHints()?'Drag the scene to orbit  ·  Slide the strip to rewind':
    '←  →   One frame     ·     Drag to orbit     ·     Space to watch     ·     H to hide');
}
function ticketPrompt(d){
 const q=d.q,a=caravan.duty,pad=padUI,touch=touchHints();
 const fan=pad?'X':touch?'Fan':'F',up=pad?'A':touch?'Jump':'Space';
 const run=pad?'↑':touch?'Stick':'W';
 const dawn=q.tick<TICKET_START;
 const free=!a&&q.tick>=TICKET_START;
 const target=a?.move;
 const sides=target==='wing'||target==='split',red=target==='thread';
 const active=a?.phase==='charge'||a?.phase==='cast';
 const eta=lineReadyTime(a);
 let head='Return the gold sparks',detail='Press '+fan+' when the spark reaches Tuck.',word='',action='',kind='air',fill=0;
 if(dawn){
    head='Catch the train';detail='Orra will pass you the fan when you reach the last carriage.';
    word=q.tick<42?'Listen for the bell':'Hold tight';
 }else if(free){
    head='Ride the updraft';detail=trip.firefly?'Steer your unfolded letter.':'Press '+(pad?'Y':touch?'Launch':'L')+' to open the fan. Steer your letter.';
    word=trip.firefly?(P.state==='glide'?'Steer your letter':'Ride the wind'):'Open the Firefly Fan';
    action=trip.firefly?'':pad?'Y':touch?'Launch':'L';kind='won';
 }else if(a.phase==='finish'){
    head='Every window is lit';detail='Take Orra’s gift at the crown of the train.';
    word=a.perfect+' perfect  ·  '+a.damage+' hits';kind='won';
 }else if(a.phase==='rescue'){
    head='Catch Orra’s thread';detail='She will pull you back to the last light.';
    word='Hold tight';
 }else if(a.phase==='rise'||a.phase==='gather'||a.phase==='approach'){
    const end=a.phase==='gather'||a.phase==='rise'&&a.stage===2;
    head=end?'Reach the crown':'Run to the next light';
    detail='Fan gold sparks, jump red threads and steer out of the blue.';
    word=end?'Reach the crown':a.phase==='rise'?'Windows lit':'Run toward Mallow';
    action=d.auto?'':run;kind=a.phase==='approach'?'air':'won';
 }else if(a.phase==='return'){
    word=a.arm?'Perfect return':'Sent it back';kind='won';
 }else if(active&&sides){
    const clear=!lineRisk(a),dir=a.lane>=0?'Left':'Right';
    head='Dodge the wing';detail='Move '+(dir==='Left'?'left':'right')+(pad||touch?'':dir==='Left'?' with A':' with D')+' to leave the blue before Mallow dives.';
    word=clear?'Hold here':'Move '+dir.toLowerCase();
    action=clear?'':pad||touch?(dir==='Left'?'←':'→'):(dir==='Left'?'A':'D');kind=clear?'won':'blue';
 }else if(active&&red){
    const ready=eta<=.515&&eta>=-.03;
    head='Jump the red thread';detail='Press '+up+' as the red thread comes close.';
    word=!caravan.rider?'Clear the thread':ready?'Jump now':'Red thread';
    action=caravan.rider?up:'';kind=ready?'now':'red';fill=sat(1-eta/1.91);
 }else if(active){
    const ready=lineTurnChance(a);
    const out=Math.abs(a.v-a.lane)>3.03,right=a.v<a.lane;
    word=out?'Follow the spark':lineGuard(a)?'Fan open':lineCooling(a)?'Folding':ready?'Fan now':'Wait for gold';
    action=out?(right?'→':'←'):lineCooling(a)?'':fan;kind=ready?'now':'wait';fill=sat(1-eta/2.17);
 }else if(a.thud>0){word='Shake it off';kind='red';}
 else if(a.flash>0){word='Wick caught';kind='won';}
 else if(target!=='spark'){word='Clear';kind='won';}
 else word='Watch the wings';
 if(d.state==='ready'){
    setText('tkBriefTag',q.tick<=q.fork?'Your turn   ·   The Lantern Line':'Resume your take');
    setText('tkBrief',head);setText('tkRule',detail+' '+(dawn||free||a?.phase==='finish'?'':d.auto?'Tuck runs for you.':'Move forward with '+run+'.'));
 }
 const box=$('tkTell');
 if(box.dataset.kind!==kind)box.dataset.kind=kind;
 box.style.setProperty('--fill',Math.round(fill*100)+'%');
 setText('tkVerb',word);setText('tkAct',action);show('tkAct',!!action);
 const attack=free&&!trip.firefly?'Launch':a?.phase==='finish'?'Skip':'Fan';
 setText('tkBurst',attack);setText('tkLeap',free&&P.state==='glide'?'Fold':'Jump');
 show('tkThumb',touch&&!dawn);show('tkLeap',a?.phase!=='finish');
 show('tkBurst',!free||!trip.firefly);
}
function ticketLives(d){
 const a=caravan.duty,k=$('tkLiveScore');
 const lights=!!a&&a.phase!=='finish';
 k.hidden=!lights;
 if(!lights)return;
 const id=[a.stage,a.health,a.hits].join('.');
 if(k.dataset.live===id)return;
 k.dataset.live=id;
 const sparks=a.hits+2*a.stage;
 k.querySelector('span').textContent=sparks+' / 7';
 k.querySelector('b').innerHTML=[0,1,2].map(i=>'<i class="'+(i<a.health?'lit':'')+'">'+lampShape+'</i>').join('');
 k.setAttribute('aria-label',sparks+' sparks returned, '+a.health+' lives');
}
function ticketLessonUI(d){
 const s=d.lesson,t=d.q.tick;
 const action=s.move==='spark'?'Fan':s.move==='thread'?'Jump':s.side<0?'Move left':'Move right';
 const band=$('tkBand'),focus=s.press||s.hit-50,ready=s.ready&&s.best;
 setText('tkTeacher',s.part==='rewind'?'Orra   ·   Three seconds back':
    s.after?'Orra’s timing   ·   Rose shows your move':'Your take   ·   Cyan shows Orra’s move');
 setText('tkLessonTitle',!s.ready?'One more look':!ready?'Try another approach':action+
    (s.part==='play'&&Math.abs(t-focus)<7?' now':' '+Math.round((s.hit-focus)*1000/120)+' ms before impact'));
 const msg=ready?(s.centre?'Steer toward the spark. ':'')+
    Math.round((s.best.last-s.best.first+1)*1000/120)+' ms '+(s.perfect.length?'perfect ':'')+'window  ·  '+
    s.tried+' timings tested':s.ready?'Start farther back to get a clear run.':'Checking the last '+s.tried+' moves…';
 setText('tkLessonText',msg);
 const percent=n=>clamp((n-s.from)/(s.hit-s.from),0,1)*100+'%';
 const key=s.ready?[s.hit,s.move,s.press,s.samples.join('')].join('.'):'wait';
 const bars=band.firstElementChild;
 if(bars.dataset.key!==key){
    bars.dataset.key=key;bars.replaceChildren();
    const draw=(item,good)=>{
       const el=document.createElement('b');
       el.style.left=percent(item.first-1);el.style.right=(100-parseFloat(percent(item.last)))+'%';
       if(good)el.className='best';bars.append(el);
    };
    if(ready){
       for(const w of s.windows)draw(w,false);
       for(const w of s.perfect)draw(w,true);
    }
 }
 $('tkNeedle').style.left=percent(t);
 show('tkSee',!!ready);show('tkFix',!!ready);
 $('tkSee').querySelector('span').textContent=(padUI?'A  ·  ':'')+(s.after?'See mine':'See Orra’s');
 setText('tkFix',padUI?'Y  ·  Use timing':'Use timing');
 setText('tkSkip',padUI?'B  ·  Keep mine':'Keep my take');
}
function ticketButton(id,name,svg){
 const b=$(id);
 if(b.getAttribute('aria-label')!==name)b.setAttribute('aria-label',name);
 const tag=b.querySelector('use');
 if(svg&&tag.getAttribute('href')!=='#'+svg)tag.setAttribute('href','#'+svg);
}
function ticketUI(d){
 if(!d||d!==ticketDesk||!d.q)return;
 const w=d.state==='watch',go=d.state==='ride',arm=d.state==='ready',course=d.state==='coach';
 const q=d.q,el=$('ticket'),original=q.end===TICKET_END&&q.fork===TICKET_END;
 const hide=d.hide||w&&d.playing&&d.fade>(d.intro?3.6:2.62);
 const design=[d.state,hide,d.playing,!!d.undo,original,d.resume,padUI,touchHints(),muted,d.view.lens,d.speed].join('/');
 if(d.design!==design){
    d.design=design;
    el.dataset.state=d.state;el.dataset.hide=String(!!hide);el.dataset.run=String(d.playing);
    show('tkWatch',w);show('tkRide',go);show('tkArmed',arm);show('tkLesson',course);
    show('tkLens',w);show('tkHold',go||course||w&&d.playing);
    show('tkRate',!course);show('tkCompare',!!d.undo&&!d.playing);show('tkOriginal',!original&&!d.playing);
    show('tkHelp',!course);show('tkBack',!go&&!course);show('tkClose',!go&&!course);
    const take=$('tkTake');
    take.querySelector('span').textContent=d.resume?'Resume run':'Take over';
    take.querySelector('kbd').textContent=padUI?'X':'F';
    $('tkLens').querySelector('span').textContent=ticketLensNames[d.view.lens];
    ticketButton('tkLens','Camera · '+ticketLensNames[d.view.lens]);
    setText('tkRate',ticketRates[d.speed]+'×');
    ticketButton('tkSound',muted?'Unmute sound':'Mute sound',muted?'iMute':'iSound');
    $('tkSound').title=(muted?'Unmute':'Mute')+' sound (M)';
    ticketButton('tkPlay',d.playing?'Pause film':'Watch',d.playing?'iHold':'iPlay');
    $('tkPlay').title=d.playing?'Pause film (Space)':'Watch (Space)';
    ticketButton('tkHold',d.playing?'Pause':'Play',d.playing?'iHold':'iPlay');
    $('tkHold').title=d.playing?'Pause (P)':'Play (P)';
    $('tkAgain').querySelector('kbd').textContent=padUI?'X':'R';
    $('tkGo').querySelector('span').textContent=padUI?'A to start':touchHints()?'Start':'Start run';
 }
 el.classList.toggle('tkHands',touchHints());
 if(w)ticketRuler(d);
 if(arm||go)ticketPrompt(d);
 if(go)ticketLives(d);else show('tkLiveScore',false);
 if(course)ticketLessonUI(d);
}
