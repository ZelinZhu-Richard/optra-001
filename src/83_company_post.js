/* Film transport and the little book of postmarks. */
function crewLastClock(time,precise=false){
 const s=Math.floor(time/120);
 const base=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 return precise?base+'.'+Math.floor(time%120/12):base;
}
function crewLastRank(n){return n===2?'Gold':n?'Signed':'Open';}
function crewLastKeyName(q,key){
 if(touchUI&&!padUI){
    if(key==='use'&&q.archive?.seal===15)return 'Board';
    if(key==='use'&&q.thread)return 'Stitch';
    if(key==='use'&&q.plane&&!q.pod)return 'Reflect';
    if(key==='fly')return 'Fly the Skylark';
 }
 if(key==='handoff')return padUI?['↑','→','↓','←'][q.front]:touchUI?'Your portrait':'Z';
 return padUI?crewPrompts[key]:touchUI?({jump:'Jump',use:q.pod?'Reply':'Use',evade:q.plane?'Roll':'Dodge',fly:'Fly',cut:q.plane?'Fire':q.stag?.on?'Volley':'Attack',chorus:'Seal'}[key]||crewNames[key]):crewLetters[key];
}
function crewLastTell(play,ready=false){
 const {q,i}=play,a=crewLead(q),tag=k=>crewLastKeyName(q,k);
 const attack='Hold '+tag('cut'),turn=tag('handoff'),aux=tag('use'),fold=tag('jump'),f=q.plane;
 switch(i){
    case 0:{
       if(!f)return [tag('fly')+'  ·  Take off',touchUI&&!padUI?'Roll inside the brass gate':'Roll at the gate with '+tag('evade')];
       const d=Math.ceil(crewAirDistance(a,f.runway));
       if(Number.isFinite(play.roll))return ['Fly through the light',d+' m to Starling Sound'];
       return [d<=54?'Roll now  ·  '+tag('evade'):d+' m to the gate',tag('evade')+'  ·  Roll inside 55 m'];
    }
    case 1:{
       const d=q.pod.range;
       return [q.pod.near?aux+'  ·  Answer now':'Fly into the blue ring',d<8.64?'Gold note  ·  Tap '+aux:'Hold '+aux+' to reply or tap at the centre'];
    }
    case 2:{
       const s=q.hart;
       if(s.ready)return [s.flight||a.action?.eight?'The bell is free':tag('chorus')+'  ·  Ring all eight','The two bonds are broken'];
       if(s.pending>=0)return [attack+'  ·  Break the bond','Strike together while the cord glows'];
       if(q.assist&&!q.tagCool)return [turn+'  ·  Pass it now','Hit in the same pair to loosen a bond'];
       return [attack+'  ·  '+s.binds.length+' / '+s.need+' bonds',play.guide&&!touchUI&&!padUI?'Hold Z to pass on impact':'On impact press '+turn+' to pass'];
    }
    case 3:{
       const w=q.archive;
       if(w.line?.kind==='board')return ['Climbing aboard','Follow the red cord'];
       if(w.seal===15)return [aux+'  ·  Board Octavo','All four clasps are loose'];
       return [attack+'  ·  '+crewCount(w.seal)+' / 4 clasps',play.guide?'Aster follows the nearest foot':'Aim for the red seal on each foot'];
    }
    case 4:{
       const o=q.archive.guard,wind=o?.plan;
       if(crewArchiveWindow(q))return [turn+'  ·  Counter now','Change the hand that signed your attack'];
       if(wind&&wind.wind-wind.age<29&&wind.age<wind.wind)return [wind.low?fold+'  ·  Leap':tag('evade')+'  ·  Dodge','Watch the hand of Orla’s clock'];
       return [attack+'  ·  Duel Orla',turn+'  Swap    '+tag('skill')+'  Skill    '+tag('burst')+'  Burst'];
    }
    case 5:{
       const g=q.thread;
       if(!crewThreadPlayer(q,1).hp)return ['Stand beside your partner','Stay until the seam is mended'];
       if(!g.pass&&g.spark[0]&&g.spark[1])return [aux+'  ·  Cross-stitch','Cut the kite strings together'];
       return [attack+'  ·  Cut the strings',aux+'  Cross-stitch when both threads glow'];
    }
    case 6:{
       const cue=f&&crewDefenseCue(f,a);
       if(cue?.ready)return [cue.parry?aux+'  ·  Reflect':tag('evade')+'  ·  Roll now','Keep firing through the turn'];
       return [attack+'  ·  Shatter the seals',aux+'  Reflect    '+tag('skill')+'  Skill    '+tag('burst')+'  Burst'];
    }
    case 7:{
       const d=crewGap(a,q.field.stops[7]);
       if(!a.glide&&!a.ground)return ['Aim for the little bell',play.guide?'Let the wind carry you in':'Steer toward the bell as you fall'];
       return [d<=12?fold+'  ·  Fold now':Math.ceil(d)+' m to the bell',fold+'  ·  Fold inside 12 m'];
    }
 }
}
function crewLastTip(d){
 const p=d.post,l=p.play,tip=$('postTask');
 if(!l||p.echo||p.pane)return;
 const [line,foot]=l.result?[l.grade?'Signed':'Missed',CREW_LAST_TAKES[l.i].task]:crewLastTell(l,p.ready);
 const {name,ratio,good}=crewLastMeter(l);
 tip.classList.toggle('postBright',good);
 const take=padUI?'A to start':touchUI?'Tap here to start':'Enter to start';
 const top=p.ready?(p.notice||crewBio(crewLead(d.q)).name)+'  /  '+take:name+'  ·  '+crewLastClock(l.age);
 tip.style.setProperty('--gauge',(100*sat(ratio)).toFixed(1)+'%');
 const key=[p.ready,top,line,foot].join('|');
 if(key===p.call)return;
 p.call=key;
 tip.classList.toggle('postWait',p.ready);
 tip.querySelector('i').textContent=top;
 tip.querySelector('strong').textContent=line;
 tip.querySelector('span').textContent=foot;
 tip.title=p.ready?take:'Challenge controls';
 if(p.ready)$('crLive').textContent=top+'. '+line+'. '+foot;
}
function crewLastArt(id){return '<svg aria-hidden="true"><use href="#i'+id+'"/></svg>';}
function crewLastLabels(d){
 const p=d.post;
 if(!p||!p.m)return;
 const seek=$('postSeek'),t=p.echo?p.play.age:p.tick,total=p.echo?p.echo.age:CREW_LAST_END;
 const label=p.hold?'Play':'Pause',stamp=p.m.i,shot=CREW_LAST_REEL[stamp];
 const k=[p.hold,muted,p.rate,padUI,touchUI,p.echo?.age,stamp].join('-');
 if(p.mark!==k){
    p.mark=k;
    const el=$('postHead');
    el.querySelector('i').textContent=p.echo?'REPLAY':String(stamp+1).padStart(2,'0')+'  /  08';
    el.querySelector('b').textContent=shot.place;
    $('postToggle').innerHTML=crewLastArt(p.hold?'Play':'Hold');
    $('postToggle').setAttribute('aria-label',label);
    setText('postRate',p.rate+'×');
    $('postMute').innerHTML=crewLastArt(muted?'Mute':'Sound');
    $('postMute').setAttribute('aria-label',muted?'Turn sound on':'Mute sound');
    $('postSign').querySelector('kbd').textContent=padUI?'X':'T';
    $('postSign').querySelector('kbd').hidden=touchUI&&!padUI;
    $('postSign').querySelector('span').textContent=p.echo?'Take over':'Take control';
    seek.max=total;
    $('postRail').firstElementChild.innerHTML=p.echo?'':CREW_LAST_TIMES.slice(1,8).map(n=>'<b style="left:'+n*100/total+'%"></b>').join('');
    $('postPrev').title=p.echo?'Back three seconds':'Previous scene';
    $('postNext').title=p.echo?'Forward three seconds':'Next scene';
    for(const btn of [$('postPrev'),$('postNext')])btn.setAttribute('aria-label',btn.title);
    $('crLive').textContent=shot.place+'. '+shot.title+'. '+shot.quote;
 }
 const here=crewLastClock(t),end=crewLastClock(total);
 if(!p.slide)seek.value=Math.round(t);
 $('postRail').style.setProperty('--position',100*t/total+'%');
 if(p.time!==here+end){
    setText('postTime',here+' / '+end);
    seek.setAttribute('aria-valuetext',here+' of '+end);
    p.time=here+end;
 }
 $('postGlass').classList.toggle('postHide',!p.hold&&!p.slide&&!padUI&&d.age>p.peek);
}
function crewLastButton(id,text,art='',primary=false){
 return `<button data-post="${id}"${primary?' class="postMain"':''}>${art?crewLastArt(art):''}<span>${text}</span></button>`;
}
function crewLastMenu(d,focus=''){
 const p=d.post,box=$('crPage'),l=p.play,pane=p.pane;
 const i=p.m.i,shot=CREW_LAST_REEL[i],game=CREW_LAST_TAKES[i];
 const action=crewLastButton;
 const count=p.stamps.stamps.filter(Boolean).length,gold=p.stamps.stamps.filter(n=>n===2).length;
 const stamps=p.stamps.stamps,record=p.stamps.time[i];
 let title='',over='',story='',note='',buttons='',shelf='',after='';
 const full=action('full','Play full scene','Plane'),watch=action('watch','Back to film','Cinema');
 const marked=action('card','Save playable PNG','Card');
 const rewind=action('rewind','Rewind 3 s','Backtime');
 const assist=action('assist',p.guide?'Steering guide on':'Steering guide off','Wind');
 const more=action('shelf','Chapters','Folio');
 const next=i===7?'Watch the ending':'Next scene';
 if(pane==='shelf'||pane==='end'){
    const end=pane==='end';
    title=end?'We’re here.':'The Last Post';
    over=end?'Deckle   /   The Last Post':'Deckle   /   Playable film';
    const games=p.challenges??=end||!!l;
    note=count+' of 8 signed   ·   '+gold+' gold';
    const tabs=['Watch scenes','Play challenges'].map((word,k)=>
       `<button data-post="pick-${k}" aria-pressed="${games===!!k}">${crewLastArt(k?'Plane':'Cinema')}${word}</button>`).join('');
    shelf=`<div class="postModes" role="group" aria-label="Choose how to start">${tabs}</div>
    <div class="postCuts" aria-label="Choose a scene">${CREW_LAST_REEL.map((s,j)=>{
       const badge=stamps[j],best=p.stamps.time[j],hero=CREW_ROSTER[CREW_LAST_HANDS[j]].name;
       const name=games?hero:s.place;
       const small=games?CREW_LAST_TAKES[j].task:s.title;
       const number=games?(best?crewLastClock(best,true):''):crewLastClock(CREW_LAST_TIMES[j]);
       return `<button data-post="cut-${j}" class="postCut rank${badge}${j===i?' postNow':''}" aria-label="${games?'Play':'Watch'} ${name}, ${small}, ${crewLastRank(badge)}${number?', '+number:''}">
          <i>0${j+1}</i><span><strong>${name}${badge&&games?' '+crewLastArt('Spark'):''}</strong><small>${small}</small></span><b class="stamp${badge}">${number}</b></button>`;
    }).join('')}</div>`;
    buttons=action(end?'start':'resume',end?'Watch again':'Resume','Play',true)+
       (end?action('adventure','Enter the world','Map'):action('take','Take control','Plane'))+
       (p.play?marked:action('movie','Save MP4 or PNG','Cinema'));
 }else if(pane==='rest'){
    title=game.task;over=shot.place+'   /   '+crewLastClock(l.age,true);
    const lines=crewLastTell(l);
    story=lines.join('   ·   ');
    note=p.guide?'Steering follows your target until you move.':'Move freely and steer with the camera.';
    buttons=action('resume','Continue','Play',true)+rewind+assist+full+watch+marked;
 }else if(pane==='watched'||pane==='replay'){
    title=p.echo.borrowed?'A letter for you':'Your performance';
    over=shot.place+'   /   Replay';
    story=pane==='watched'?'Pick up the controller and change the last three seconds.':'Take control at this exact moment, or open the original scene.';
    buttons=(pane==='watched'?action('rewind','Change the ending','Backtime',true):action('take','Take over','Plane',true))+
       action(pane==='watched'?'replay':'resume',pane==='watched'?'Watch again':'Resume','Play')+full+watch;
    if(p.echo.borrowed)note='Play the full scene for your own stamp.';
 }else{
    const won=l.grade>0;
    over=shot.place+'   /   '+crewLastClock(l.age,true);
    title=l.borrowed?'Alternate take':l.grade===2?'Gold postmark':won?'Letter signed':'One more take';
    story=won?shot.quote:l.why||game.task;
    if(l.borrowed)note='Play from the start to earn your own stamp.';
    else if(won&&p.local)note='This stamp is held until you close the game.';
    else if(won&&l.grade===2)note=record?'Personal best   ·   '+crewLastClock(record,true):note;
    else if(won)note='Gold   ·   '+(i===0?'Start from takeoff and roll inside 55 m.':i===1?'Start at sea and tap within 8.6 m.':i===7?'Start at the bridge and fold once inside 12 m.':'Play the full scene within '+game.par+' seconds.');
    else note=game.task;
    buttons=(won?action('next',next,'Next',true):action('rewind','Rewind 3 s','Backtime',true))+
       action('retry','Retry','Undo')+full+action('replay','Replay','Cinema')+marked+(won?more:watch);
 }
 if(!shelf)after=action('shelf','All chapters','Folio');
 if(buttons.includes('"shelf"'))after='';
 box.innerHTML=`<section class="postPaper${shelf?' postBook':''}" aria-label="${title}">
    <div class="postCrest">${crewLastArt('Plane')}<span>${over}</span></div>
    <h2>${title}</h2>
    ${story?'<p>'+story+'</p>':''}
    ${shelf}
    <small class="postDetail">${note}</small>
    <div class="postButtons">${buttons}</div>
    <div class="postEnds">${after}${action('exit','Title screen','X')}</div>
    <div class="postOutput" role="status"></div>
 </section>`;
 const node=focus?box.querySelector('[data-post="'+focus+'"]'):box.querySelector('.postMain');
 if(node){
    node.focus({preventScroll:true});
    if(padUI)padFocus(node);
 }
}

function crewLastMeter(l){
 const {q,i}=l,a=crewLead(q),f=q.plane;
 if(i===0)return {name:'Mount Quire',ratio:!f?0:1-crewAirDistance(a,f.runway)/217,good:l.roll<55};
 if(i===1)return {name:'Starling Sound',ratio:1-q.pod.range/54,good:q.pod.range<8.64};
 if(i===2)return {name:'Aster',ratio:q.hart.ready?1:1-q.hart.cord/q.hart.max,good:!!q.hart.ready};
 if(i===3)return {name:'Octavo',ratio:crewCount(q.archive.seal)/4,good:q.archive.seal===15};
 if(i===4){
    const b=q.archive.guard;
    return {name:'Orla',ratio:b.hp/b.max,good:!!crewArchiveWindow(q)};
 }
 if(i===5)return {name:q.thread.lifted+' / 20 kites',ratio:q.thread.bird.hp/q.thread.bird.max,good:!!q.thread.pass};
 if(i===6){
    const m=f?.sky.mission?.index;
    const n=m?.nodes||[];
    const ratio=n.reduce((x,o)=>x+o.hp+o.shell,0)/Math.max(1,n.reduce((x,o)=>x+o.max+o.shield,0));
    return {name:'Index   /   '+(1+(m?.act||0))+' of 3',ratio,good:!!m?.broken};
 }
 const dist=crewGap(a,q.field.stops[7]);
 return {name:'Grand Press',ratio:1-dist/66,good:dist<12};
}
function crewLastHUD(d,q,u){
 const {x,c,scale:s,w,h,touch}=u;
 const l=d.post.play,i=l.i,v=d.view,f=q.plane;
 const simple=i===0||i===1||i===7;
 const area=d.overlay.controls;
 for(const k of ['mount','copy','ride'])area[k].b.hidden=true;
 if(i!==0||f)area.fly.b.hidden=true;
 if(i===3&&q.archive.seal===15&&!q.archive.line){
    const b=area.use;
    b.b.hidden=false;
    if(b.name.textContent!=='Board'){
       b.name.textContent='Board';b.b.title='Board Octavo';b.b.setAttribute('aria-label','Board Octavo');
    }
 }
 if(simple){
    if(i===7&&!l.result){
       const stop=q.field.stops[7];
       const p=crewProject(u,v.cam,stop,2.814);
       if(p?.inFrame){
          const hot=crewGap(crewLead(q),stop)<12;
          crewLozenge(c,p.x,p.y,hot?8:6,hot?14:10,hot?'#4bffd4':'#ffe09c','#542e17');
       }
    }
    if(i===1&&q.pod){
       const y=h-(touch?h<500?70:h*.215:83)*s;
       const range=q.pod.range;
       if(range<=57){
          const len=Math.min(w*.39,197*s);
          const glow=range<8.64;
          crewGauge(c,x-len/2,y,len,8,1-range/57,glow?'#ffe996':'#a1ffef');
          crewLozenge(c,x+len*(.5-8.64/57),y+4,5,7,glow?'#fff4b0':'#e8a653','#562419');
       }
    }
    return;
 }
 if(i===5){
    crewThreadGauges(d,q,u);
    for(let n=0;n<2;n++){
       const a=crewThreadPlayer(q,n),p=crewProject(u,v.cam,a,a.height+.447);
       if(p?.inFrame)crewLozenge(c,p.x,p.y,5,8,CREW_LOOM_INK[n],'#142336');
    }
 }else if(i===6){
    if(f?.sky.mission?.index&&!v.eye.indexCut&&!f.sky.mission.finish){
       crewAirSight(d,q,u);
       crewReturnCue(q,u);
    }
 }else if(i===3){
    const o=crewArchiveNearest(q);
    if(o){
       const p=crewProject(u,v.cam,o,3.783);
       if(p?.inFrame){
          crewLozenge(c,p.x,p.y,7,11,'#ffca50','#4a160e');
          crewGauge(c,p.x-21,p.y+17,42,4,o.hp/o.max,'#ffde88');
       }
    }
 }else if(i===2||i===4){
    if(q.combo>1&&w>479){
       const k=Math.max(.745,s);
       const a=18*k,ty=h*.253;
       crewLabel(c,String(q.combo),a,ty,29*k,crewHUDPaper,'left','Deck',600);
       const width=c.measureText(String(q.combo)).width;
       crewLabel(c,'HITS',a+width+7,ty+4,11*k,crewHUDGold,'left');
       crewGauge(c,a,ty+21*k,74*k,4*k,q.comboClock/367,'#ffce59');
    }
    const b=i===4?q.archive.guard:q.foes[0];
    if(b?.plan&&b.phase==='wind'){
       const p=b.plan;
       const at=crewProject(u,v.cam,b,b.height+.432);
       if(at?.inFrame)crewGauge(c,at.x-36,at.y,72,6,sat(p.age/p.wind),'#ff6836','#310e18cc',true);
    }
 }
}
