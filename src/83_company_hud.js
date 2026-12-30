/* Vital information remains in real controls. Ink in world space
   can slide behind them and disappear without moving a button. */
const crewActions=['cut','heavy','jump','evade','lock','skill','burst','chorus','aim','use','ride','copy','mount','fly'];
const crewNames={cut:'Attack',heavy:'Heavy',jump:'Jump',evade:'Dodge',lock:'Lock',skill:'Skill',burst:'Burst',
 chorus:'Seal',aim:'Target',use:'Use',ride:'Art',copy:'Overprint',mount:'Call Aster',fly:'Fly the Skylark'};
const crewLetters={cut:'J',heavy:'K',jump:'Space',evade:'Shift',lock:'Tab',skill:'E',burst:'Q',chorus:'R',aim:'X',use:'F',ride:'C',copy:'V',mount:'B',fly:'G'};
const crewPrompts={cut:'X',heavy:'Y',jump:'A',evade:'B',lock:'RS',skill:'RT',burst:'RB',chorus:'LB',aim:'LT',use:'LS',ride:'LS',copy:'LT+LS',mount:'LT+RS',fly:'LT+RB'};
function crewInstallHUD(d){
 const ui=d.overlay={hand:'',cursor:0,last:'',end:0,hero:-1,near:false,gesture:false,indicator:0};
 const face=CREW_CAST.map((a,i)=>`<button type="button" data-move="${a.id}" aria-label="Switch to ${a.name}" style="${crewStyle(i)}">
    <span class="crRelief"></span><kbd>${i+1}</kbd><span class="crInfo"><b>${a.name}</b><i><em></em></i></span>
    <span class="crHalo">${crewFaceArt(i)}<i>${crewIcon(crewToneID[i])}</i><span class="crPips"></span></span>
 </button>`).join('');
 $('crSquad').innerHTML=face;
 ui.roster=[...$('crSquad').children].map(b=>({b,key:b.querySelector('kbd'),bar:b.querySelector('em'),pips:b.querySelector('.crPips')}));
 $('crActions').innerHTML=crewActions.map(name=>`<button type="button" data-move="${name}" aria-label="${crewNames[name]}">
   <i></i><span></span><b></b><kbd></kbd><small></small></button>`).join('');
 ui.controls={};
 for(const b of $('crActions').children){
    ui.controls[b.dataset.move]={b,key:b.querySelector('kbd'),type:b.querySelector('span'),name:b.querySelector('small'),clock:b.querySelector('b')};
 }
 ui.controls.fly.b.hidden=ui.controls.mount.b.hidden=ui.controls.copy.b.hidden=ui.controls.use.b.hidden=ui.controls.ride.b.hidden=true;
 $('crSquad').insertAdjacentHTML('beforeend','<button type="button" hidden class="crVisitor" data-move="keeper"></button>');
 ui.visitor=$('crSquad').lastElementChild;
 ui.c=$('crInk').getContext('2d');
}
function crewResetHUD(d){
 const u=d.overlay;
 u.hand='';u.cursor=0;u.indicator=0;u.hero=-1;u.last='';u.end=u.priority=0;u.lastSpeak=-400;
 u.results=[];u.messages=[];u.timing=null;u.combo=0;u.gift=0;u.seal=false;
 u.lesson=null;$('crPrompt').classList.remove('crSignNow');
 $('crPrompt').hidden=true;$('crLive').textContent='';
 $('company').classList.remove('crCinema','crFlying');
}
function crewLabelPad(d,q){
 const u=d.overlay,no=q.front,actor=crewLead(q),form=crewBio(actor),touch=touchUI&&!padUI;
 const eight=crewEightReady(q),t=q.thread;
 const firstPad=t?.person?(d.dual?.indices[0]??-1)>=0:padUI;
 const riding=!!q.stag?.on,flight=!!q.plane;
 const secondPad=t?.person&&(d.dual?.indices[1]??-1)>=0;
 const pattern=actor.glide&&q.book?.pleat?.wing&&crewGliderReady(q,actor)?q.book.pleat.wing:0;
 const move=pattern?CREW_GLIDERS[pattern].art:'';
 const guest=crewRainStreet(q);
 const next=[pattern,no,actor.role,guest,q.hand,eight,padUI,touch,secondPad,!!q.port,!!q.carbon,!!q.book?.pleat?.clear,!!q.stag,riding,flight,!!q.pod,!!q.pod?.town,!!q.pleat,firstPad,!!t,t?.person,t?.other.front].join('-');
 if(next===u.hand)return;
 u.hand=next;
 const active=$('crArea');
 u.visitor.hidden=!guest||!!q.ember;
 if(guest&&!q.ember){
    const key=padUI?'LT+LB':'5';
    u.visitor.style.cssText=crewStyle(8);
    u.visitor.innerHTML='<kbd>'+key+'</kbd><span class="crInfo"><b>Iro</b></span><span class="crHalo">'+crewFaceArt(8)+'<i>'+crewIcon('canopy')+'</i></span>';
    u.visitor.title='Call Iro · Shares Ember health'+(touch?'':' ('+key+')');
    u.visitor.setAttribute('aria-label',u.visitor.title);
 }
 active.style.cssText=crewStyle(actor.role);
 active.classList.toggle('crFoldClass',!!q.playlist?.foldsmith);
 $('company').classList.toggle('crFlying',flight);
 const icon={fly:'lark',cut:crewArmID[actor.role],heavy:crewPartner(actor)?crewArmID[actor.role]:'sword',jump:'jump',evade:'dash',lock:'lock',aim:'Orbit',
    skill:crewToneID[no],burst:'sigil',chorus:eight?'eight':'seal',use:'bell',copy:'print',ride:['dash','wind','ink','anchor'][no]};
 if(q.ember)icon.heavy=icon.skill='canopy';
 if(pattern)icon.cut=['fold','wind','knives','ink','orrery'][pattern];
 if(flight)Object.assign(icon,{fly:'fold',ride:'chart',jump:'climb',heavy:'dive',evade:'roll',use:'mirror'});
 if(q.pod)Object.assign(icon,{skill:q.pod.town?'lark':'fold',fly:'Orbit',ride:'chart',aim:'Loop',use:'bell'});
 const keys=firstPad?q.pod?{...crewPrompts,ride:'LT+LS',fly:'RB',aim:'X'}:flight||q.pleat?{...crewPrompts,ride:'LT+LS'}:
    (q.port||q.carbon)&&q.book.pleat.clear?{...crewPrompts,ride:'LT+A'}:crewPrompts:crewLetters;
 for(const key of ['skill','burst','chorus','cut'])u.controls[key].b.hidden=!!q.pod&&(key!=='skill'||!!q.pod.print);
 for(const [name,node] of Object.entries(u.controls)){
    const horse=riding?({mount:'Dismount',cut:'Volley',heavy:'Bell drop',jump:'Bound',evade:'Charge'})[name]:null;
    const stitch=t&&name==='use'?'Cross-stitch':'';
    const air=flight?crewFlightLabels(q,name):'';
    const spell=name==='cut'&&move;
    const title=spell||air||stitch||horse||(name==='ride'?CREW_PASS[no].name:name==='skill'?form.skill:name==='burst'?form.burst:name==='chorus'?crewTeamName(q):name==='heavy'?form.heavy:crewNames[name]);
    node.key.textContent=keys[name];node.type.innerHTML=stitch?crewThreadCrest():name==='mount'?crewHartCrest():crewIcon(icon[name]);
    node.name.textContent=spell||air||(stitch?'Stitch':horse||(name==='skill'?form.skill:name==='chorus'&&eight?'Eightfold':crewNames[name]));
    if(name==='chorus')node.b.classList.toggle('crEightSeal',eight);
    node.b.setAttribute('aria-label',title);
    node.b.title=title+(touch?'':' ('+keys[name]+')');
 }
 for(const [i,s] of u.roster.entries()){
    const a=q.heroes[i],b=i===0&&q.ember||q.reserve[i],peer=t&&crewThreadSeat(q,i)===1;
    const lead=i===(peer?t.other.front:no);
    const name=crewBio(a).name,other=crewBio(b).name;
    const label=(t?.person?(peer?'P2 · ':'P1 · '):'')+(lead?name+' · Hand off to '+other:'Switch to '+name);
    s.b.dataset.peer=peer?'1':'0';
    const gamepad=peer?secondPad:firstPad;
    s.key.textContent=gamepad?(t?.person?lead?'↑':'→':['↑','→','↓','←'][i]):peer?lead?'I':'U':lead?'Z':i+1;
    s.b.dataset.move=lead?'handoff':CREW_CAST[i].id;
    s.b.setAttribute('aria-label',label);
    s.b.title=label+(touch?'':' ('+s.key.textContent+')');
    s.b.querySelector('.crInfo b').textContent=name;
    s.b.querySelector('.crHalo>.crFace').outerHTML=crewFaceArt(a.role);
    s.b.querySelector('.crRelief').innerHTML=lead?crewFaceArt(b.role):'';
    s.pips.innerHTML=crewPartner(a)?'<span></span>'.repeat(CREW_PIP_MAX[i]):'';
    s.pips.hidden=flight||lead||!crewPartner(a);
    s.pips.dataset.value='';
 }
 if(q.pod){
    const hints=[['heavy','Dive'],['evade','Roll'],['jump','Climb'],['lock','Follow']];
    $('crSub').innerHTML=hints.map(([i,name])=>`<span><kbd>${keys[i]}</kbd>${name}</span>`).join('');
    return;
 }
 const help=padUI?['X','Y','B','A','RS']:['J','K','Shift','Space','Tab'];
 $('crSub').innerHTML=help.map((key,i)=>`<span><kbd>${key}</kbd>${(flight?['Fire','Dive','Roll','Climb','Follow']:riding?['Volley','Bell drop','Charge','Bound','Lock']:[move||'Attack','Heavy','Dodge','Jump','Lock'])[i]}</span>`).join('');
}
function crewControlsUI(d,q){
 const u=d.overlay,h=crewLead(q),m=h.action;
 crewLabelPad(d,q);
 if(!u.visitor.hidden){
    u.visitor.classList.toggle('crCold',!!(q.tagCool||q.keeper?.entry||q.keeper?.stay));
    u.visitor.classList.toggle('crFallen',q.heroes[0].hp<=0);
 }
 const queued=q.queue.find(x=>x.after&&x.after===m?.num)?.key;
 const mark=(name,value,on,cool=0,used=false)=>{
    const {b,clock}=u.controls[name];
    const amount=Math.round(sat(value)*360);
    if(b.dataset.arc!=amount){
       b.dataset.arc=amount;b.style.setProperty('--arc',amount+'deg');
    }
    b.classList.toggle('crReady',!!on);
    b.classList.toggle('crCold',!!cool);
    b.classList.toggle('crDown',!!used);
    b.classList.toggle('crBuffered',!!on&&queued===CREW_KEY[name]);
    const n=cool?Math.ceil(cool/120)+'':'';
    if(clock.textContent!==n)clock.textContent=n;
 };
 const skill=h.reprise?0:h.skill;
 mark('skill',1-skill/crewBio(h).cd,!skill,skill,m?.key==='skill');
 mark('burst',h.energy*.01,h.energy>=100&&!h.burstWait,h.burstWait,m?.key==='burst');
 mark('chorus',q.team*.01,q.team>=100&&q.signs===15&&!q.sealWait,q.sealWait,m?.key==='chorus');
 mark('evade',q.vigor/100,q.vigor>=22,0,m?.key==='dodge');
 mark('heavy',m?.key==='draw'?m.age/crewDrawTime(h):1,q.vigor>=16,0,m?.key==='draw'||m?.key==='heavy');
 mark('cut',1,true,0,!!m&&CREW_NAMES.includes(m.key));
 mark('jump',1,h.ground||h.glide,0,!h.ground);
 mark('lock',q.focus?1:0,q.focus>0);
 mark('aim',1,q.focus>0);
 const camp=q.port||q.carbon||q.pleat,focus=q.pleat?crewPleatPrompt(q):camp?.focus;
 u.controls.mount.b.hidden=!q.stag||!!q.plane;
 u.controls.fly.b.hidden=!!q.alba||!camp||!!(q.archive&&q.archive.mode!=='idle');
 if(camp){
    const rest=Math.max(0,(q.planeReady||0)-q.t);
    mark('fly',1-rest/156,!rest&&!camp.threat,rest,!!q.plane);
 }
 if(q.stag){
    const s=q.stag;
    mark('mount',1-s.rest/191,!s.rest,0,s.on);
    if(s.on){
       mark('cut',1-s.fire/(s.loaded||88),!s.fire,0,!!s.fire);
       mark('heavy',1,true);
       mark('evade',s.wait?1-s.wait/113:q.vigor/100,!s.wait&&q.vigor>=22,s.wait,!!s.dash);
       mark('jump',h.ground?1:s.leaps/s.rank,h.ground||s.leaps&&q.vigor>=17,0,!h.ground);
    }
 }
 u.controls.use.b.hidden=!focus&&!q.thread;
 if(q.thread){
    const t=q.thread;
    mark('use',1-t.pass/610,!t.pass&&!t.unpick&&!t.down.some(Boolean),t.pass,!!t.cross||q.t>0&&t.ask[0]>=q.t);
 }
 u.controls.ride.b.hidden=!camp||!!q.alba;
 u.controls.copy.b.hidden=!q.carbon?.ledger.won||!!q.alba;
 if(q.carbon){
    const t=q.carbon.trace,full=q.carbon.ink>=100;
    mark('copy',q.carbon.ink/100,full&&t.blows.length&&!t.ally,0,!!t.ally);
 }
 if(camp){
    if(focus){
       const use=u.controls.use;
       if(use.name.textContent!==focus.label){
          use.name.textContent=focus.label;
          use.b.setAttribute('aria-label',focus.label);use.b.title=focus.label;
       }
    }
    const r=h.rushWait||0;
    mark('ride',1-r/CREW_PASS[h.slot].wait,!r,r,!!h.travel);
    $('crMap').querySelector('kbd').textContent=padUI?'View':'M';
 }
 if(q.pleat)mark('use',focus?.progress??1,!!focus&&!focus.busy,0,focus?.busy);
 else if(camp&&!q.plane&&q.book.pleat.clear)mark('use',focus?.kind==='retrace'?sat((focus.until-q.t)/CREW_SPRING_SPAN):1,!!focus);
 if(q.plane)crewWingControls(q,u,mark);
 const now=q.stag?.on?crewStagLink(q,h):!!q.assist||!!crewArchiveWindow(q);
 for(const [i,a] of q.heroes.entries()){
    const {b,bar,pips}=u.roster[i],seat=q.thread&&crewThreadSeat(q,i)===1?q.thread.other:q;
    const active=i===seat.front,linked=seat===q?now:!!seat.assist;
    if(crewPartner(a)&&pips.dataset.value!==String(a.pips)){
       pips.dataset.value=a.pips;
       for(let j=0;j<pips.children.length;j++)pips.children[j].classList.toggle('lit',j<a.pips);
    }
    const other=i===0&&q.ember||q.reserve[i],ready=active&&!seat.tagCool&&!other.stay&&!other.entry&&!other.action;
    b.classList.toggle('crHandoff',ready&&linked);
    b.classList.toggle('crWait',active&&!ready);
    const w=Math.round(sat(a.hp/a.max)*100);
    if(bar.dataset.value!=w){
       bar.dataset.value=w;bar.style.width=w+'%';bar.style.backgroundColor=w<29?'#ff7958':'';
    }
    const next=Math.round(a.energy*3.6);
    if(b.dataset.arc!=next){b.dataset.arc=next;b.style.setProperty('--arc',next+'deg');}
    b.classList.toggle('crLead',active);
    b.classList.toggle('crFallen',a.hp<=0);
    b.classList.toggle('crAssist',!active&&linked&&a.hp>0&&!seat.tagCool&&!a.entry&&!a.stay&&!a.action);
    b.classList.toggle('crCold',!active&&(!!a.entry||!!a.stay||!!seat.tagCool));
    b.classList.toggle('crReady',a.hp>0&&a.energy>=100&&!a.burstWait);
    b.classList.toggle('crHasMark',!!(q.signs&1<<i));
 }
}
function crewSay(d,text,sec=2,priority=2){
 const u=d.overlay;
 if(!u||!text||d.age<u.end&&priority<u.priority)return;
 u.priority=priority;u.end=d.age+sec;u.last=text;
 $('crPrompt').hidden=false;$('crPrompt').textContent=text;
}
function crewLiveWords(d,what){
 if(!what)return;
 $('crLive').textContent=what;
}
function crewTell(d,q,e){
 if(q.alba&&crewAlbaNotice(d,q,e))return;
 if(q.vigil&&crewVigilNotice(d,q,e))return;
 if(e.type==='rainReady'||e.type==='rainVault'||e.type==='rainFork'){
    const jump=padUI?'A':touchUI?'Jump':'Space';
    const text=e.type==='rainReady'?jump+'   ·   Vault from Iro’s umbrella':
       e.type==='rainVault'&&e.first?'Switch midair to call lightning':
       e.type==='rainFork'&&e.last&&e.hits?'Four colours   ·   Storm shield':'';
    if(text){
       if(d.book.cues)crewSay(d,text,e.type==='rainReady'?1.431:1.737,6);
       crewLiveWords(d,text);
    }
    return;
 }
 if((e.type==='gliderWear'||e.type.startsWith('sail'))&&crewGliderTell(d,e))return;
 if(crewThreadTell(d,q,e))return;
 if((q.pleat||q.pod)&&crewPleatTell(d,q,e))return;
 if((q.plane||e.type==='skyExit')&&crewFlightTell(d,q,e))return;
 if(q.hart&&crewHartTell(d,q,e))return;
 const u=d.overlay,h=crewCharacter(e.role??e.slot),hero=crewLead(q);
 switch(e.type){
    case 'springOpen':crewLiveWords(d,'Springfold. Fly back before you land.');break;
    case 'springBacktrack':crewLiveWords(d,'Retracing your flight.');break;
    case 'springLand':{
       const text=e.reason==='returned'?
          e.hit?'Return strike'+(e.reply?' · Shield raised':''):e.reply?'Lumi’s shelter':'Back at the fold':
          e.reason==='blocked'?'Return path blocked':'Thread broken';
       crewLiveWords(d,text);
       if(e.hit||e.reason==='blocked')crewSay(d,text,1.41,3);
       break;
    }
    case 'madeFold':crewLiveWords(d,'Pattern recovered. '+CREW_BEASTS[e.role].name);break;
    case 'foldCall':{
       const animal=CREW_BEASTS[e.role].animal;
       crewLiveWords(d,animal+' unfolded. Land a heavy hit within six seconds.');
       break;
    }
    case 'ninthOpen':
       crewLiveWords(d,'Letterwing. Land another heavy in three seconds to strike, or wait to heal the party.');break;
    case 'ninthSeal':
       crewSay(d,'Letterwing  ·  The Ninth Fold',1.623,4);break;
    case 'ninthMend':
       crewSay(d,e.rescue?'Letterwing  ·  Courier revived':'Letterwing  ·  Party healed',1.71,4);break;
    case 'parade':{
       const text=e.count>1?'Parade  ×  '+e.count:'Living fold';
       if(e.count>1)crewSay(d,text,1.123,3);
       crewLiveWords(d,text);break;
    }
    case 'catchStar':
       if(!q.foldTrial)crewSay(d,'Night Ferry  ·  Star caught',1.24,2);
       crewLiveWords(d,'Star caught');break;
    case 'mount':{
       const k=padUI?crewPrompts:touchUI?crewNames:crewLetters;
       crewSay(d,touchUI&&!padUI?'Bound twice  ·  Charge through foes  ·  Bell drop to land':k.jump+'  ·  Bound     '+k.evade+'  ·  Charge     '+k.heavy+'  ·  Bell drop',3.1,5);
       crewLiveWords(d,'Riding Aster');break;
    }
    case 'dismount':
       if(e.why==='water')crewSay(d,'Aster needs a breath',1.73,4);
       crewLiveWords(d,'On foot');break;
    case 'saddleShot':
       if(!e.relay&&d.book.cues&&q.stag?.on&&!q.stag.learned){
          q.stag.learned=true;
          const reply=padUI?'your D-pad direction':touchUI?'your portrait':'Z';
          crewSay(d,'On a hit, tap '+reply+' for a riding duet',3.32,3);
       }
       break;
    case 'bellDrop':crewSay(d,'Bell drop',1.1,4);break;
    case 'fleet':crewCarbonTell(d,q,e);break;
    case 'city':crewPortTell(d,q,e);break;
    case 'postmark':crewSay(d,CREW_STAMPS[e.index].name,1.18,2);crewChime('wear',e.slot);break;
    case 'saved':crewSay(d,h.name+'  ·  Seal broken',1.37,5);break;
    case 'clasp':{
       const msg=e.seals===4?'All four clasps broken':e.seals+' / 4  ·  Wax clasp broken';
       crewSay(d,msg,1.57,5);crewLiveWords(d,msg);break;
    }
    case 'raceOn':
       crewSay(d,'Midnight Run  ·  Beat 2:00',2,6);
       crewLiveWords(d,'Midnight Run started. Beat two minutes to win the Wings of Dawn.');break;
    case 'catch':if(!q.archive?.line)crewSay(d,'Caught the updraft',1.17,5);break;
    case 'duet':{
       const title=CREW_DUETS[e.slot];
       const extra=e.added?(crewCount(e.mask)===1?'  ·  1 of 2 pairs':crewCount(e.mask)===2?'  ·  Eightfold unlocked':''):'';
       crewSay(d,title+extra,1.57,4);crewLiveWords(d,title+extra);break;
    }
    case 'brace':if(!e.perfect)crewSay(d,'Gong guard',.86,3);break;
    case 'next':
       crewSay(d,'Next wave  ·  '+(e.wave+1),1.22,4);break;
    case 'canopy':
       crewSay(d,'Caught  ·  Release heavy for lightning',1.38,5);
       crewLiveWords(d,'Caught. Three drops of rain. Release heavy.');break;
    case 'wirePlant':
       crewLiveWords(d,'Live wire. Drag the line through enemies.');break;
    case 'tag':
       if(e.role===8&&!e.timed&&!e.rescue)crewSay(d,'Iro   ·   '+crewBio(hero).arms[hero.arm][0],1.57,3);
       if(e.rescue)crewSay(d,h.name+' takes the lead',1.67,4);
       if(e.timed)u.results.push({...e,label:e.handoff?'Hand in hand':'Timed switch',big:true});
       if(e.handoff&&!e.timed&&d.book.cues)crewSay(d,h.name+'  ·  '+h.class,1.12,2);
       crewLiveWords(d,h.name+' · '+hero.hp+' health');
       break;
    case 'stitch':{
       if(crewLessonSave(d.book,q))crewStore(d);
       const title=CREW_LESSONS[e.lesson][e.skill][2];
       const stamp=q.playlist.foldsmith&&e.flags===7?'Three together  ·  Room mastered':
          e.flags===7?'All three stitches  ·  Pause for the next room':'Stitch earned  ·  '+title;
       crewSay(d,stamp,2.11,6);crewLiveWords(d,stamp);
       if(!muted&&AC)crewChime('wear',q.front);
       break;
    }
    case 'chargeTiming':{
       if(q.playlist?.foldsmith&&!e.perfect)break;
       const late=e.delta>32,early=e.delta<0;
       const ms=Math.round((early?-e.delta:late?e.delta-32:e.delta)*1000/120);
       const words=e.perfect?'Perfect charge':ms+' ms '+(late?'late':'early');
       u.timing={label:words,at:q.real,good:e.perfect};
       break;
    }
    case 'clear':
       if(q.lab)u.results.push({...e,big:true,label:'Cleared'});
       break;
    case 'wave':
       crewLiveWords(d,q.playlist.title+' · Wave '+(e.wave+1));
       if(!e.wave&&d.book.cues){
          const tip=q.playlist.foldsmith?'Call three companions in six seconds. Switch after each skill.':
             q.playlist.id===0&&q.playlist.type==='page'?
             padUI?'Move LS   ·   Hold X to attack   ·   B to dodge':touchUI?'Move on the left   ·   Hold Attack   ·   Swipe to turn':
             'WASD to move   ·   Hold J to attack   ·   Shift to dodge':q.playlist.note;
          crewSay(d,tip,6.3,1);
       }
       break;
    case 'hint':crewSay(d,e.text,1.44,3);break;
    case 'borrow':{
       const key=padUI?'your D-pad direction':touchUI?'your portrait':'Z';
       if(d.book.cues&&!q.archive?.echo)crewSay(d,'Tap '+key+'  ·  Spare second',1.28,5);
       break;
    }
    case 'borrowed':
       u.results.push({...e,label:'Spare second',big:true});
       crewLiveWords(d,'Spare second, '+h.name);break;
    case 'midnight':
       crewLiveWords(d,'Orla, Keeper of the lost minute');break;
    case 'reprise':{
       if(!e.count)break;
       const key=padUI?'your D-pad direction':touchUI?'your portrait':'Z';
       const tip='Your echo is attacking  ·  Tap '+key+' on gold';
       crewSay(d,tip,2.41,7);crewLiveWords(d,tip);
       break;
    }
    case 'learned':
       crewSay(d,'Orla learned '+CREW_DUETS[e.slot]+'  ·  Change pairs or hit heavy',2.39,6);
       crewLiveWords(d,'Orla learned your duet. Switch pair or use a heavy attack.');break;
    case 'answer':
       u.results.push({...e,label:'New refrain',big:true});break;
    case 'reclaimed':
       crewSay(d,'Time returned  ·  Your echo fights for you',1.96,8);
       crewLiveWords(d,'You caught your echo');break;
    case 'stroke':
       crewLiveWords(d,'Midnight. Orla has opened the mail.');break;
    case 'change':
       if(e.kind==='orla'){
          crewLiveWords(d,'Orla, the missing minute');break;
       }
       if(q.carbon){crewSay(d,'Captain Rusk  ·  All guns',1.86,6);crewLiveWords(d,'Captain Rusk, second phase');break;}
       if(q.port){crewSay(d,CREW_FOES[e.kind].name+'  ·  Second seal',1.63,6);break;}
       crewSay(d,'Harrow  ·  Starboard',2.66,6);
       crewLiveWords(d,'Harrow, second phase');break;
    case 'mix':
       u.results.push({...e,label:CREW_PAIRS[e.pair].name,big:true});
       break;
    case 'parry':
    case 'cross':
    case 'perfect':
    case 'break':
    case 'revive':
       if(q.lab&&e.timing){
          const note=({parry:'Parry',perfect:'Dodge',cross:'Switch'})[e.type];
          u.timing={label:note+' · '+Math.round(e.timing*1000/120)+' ms before impact',at:q.real,good:true};
       }
       u.results.push({...e,label:({parry:e.projectile?'Returned':'Parried',cross:'Cross counter',perfect:'Perfect dodge',break:'Guard broken',revive:'Revived'})[e.type],big:true});
       break;
    case 'mend':
    case 'strike':
    case 'absorb':
    case 'block':
    case 'hurt':
       // A bound spool can charge the ribbon without losing health.
       // The two sparks already show the hit. Do not flash a string of zeroes.
       if(d.book.numbers&&(!q.thread||e.value))u.results.push(e);
       break;
    case 'chorus':
    case 'burst':
    case 'skill':
       if(e.type==='chorus'&&/^(Four Signatures|Eightfold) ready/.test(u.last))u.end=0;
       u.gift=e;
       break;
 }
}
function crewHUD(d,q,dt,aspect){
 const u=d.overlay,v=d.view;
 crewControlsUI(d,q);
 for(let i=q.events.length-1;i>=-1;i--){
    if(i>=0&&q.events[i].id>u.cursor)continue;
    for(let k=i+1;k<q.events.length;k++)crewTell(d,q,q.events[k]);
    break;
 }
 u.cursor=q.serial;
 if((!q.plane||q.plane.sky.target)&&(!q.lab||crewEightReady(q))&&q.team>=100&&q.signs===15&&!q.sealWait){
    const title=crewTeamName(q);
    if(u.seal!==title&&d.book.cues){
       crewSay(d,title+' ready  ·  '+(padUI?'LB':touchUI?'Tap the seal':'Press R'),2.57,5);
       crewLiveWords(d,title+' ready');
    }
    u.seal=title;
 }else u.seal=false;
 if(d.age>=u.end)$('crPrompt').hidden=true;
 const visit=q.pleat?.active;
 const wingAction=(q.port||q.carbon)?.focus?.kind;
 $('company').classList.toggle('crWingArt',wingAction==='spring'||wingAction==='retrace');
 $('company').classList.toggle('crSwimming',!!q.pleat&&!visit&&!!crewLead(q).swim);
 $('company').classList.toggle('crKiteRide',visit?.i===0);
 $('company').classList.toggle('crRedWharf',(visit?.i===1||visit?.i===4)&&visit.mode==='play');
 $('company').classList.toggle('crLastMooring',visit?.i===4&&visit.mode==='play');
 $('company').classList.toggle('crSaltGarden',visit?.i===2||visit?.i===3);
 const cut=q.plane?.sky.mission?.index&&v.eye.indexCut?1:v.eye.cut||0;
 $('company').classList.toggle('crCinema',cut>.283);
 $('company').style.setProperty('--cut',cut.toFixed(3));
 const width=$('view').clientWidth||innerWidth,height=$('view').clientHeight||innerHeight;
 const dpi=Math.min(2,devicePixelRatio||1,Math.sqrt(3200000/(width*height)));
 const c=u.c,canvas=c.canvas;
 const w=Math.floor(width*dpi),h=Math.floor(height*dpi);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 c.setTransform(dpi,0,0,dpi,0,0);c.clearRect(0,0,width,height);
 const S=clamp(Math.min(height/690,width/958),.731,1.271);
 const ui={c,w:width,h:height,scale:S,aspect,compact:width<711||height<473,portrait:aspect<.881,
    touch:touchUI&&!padUI,x:width/2,y:height/2,cut,time:q.real/120};
 crewFloaters(d,q,ui);
 if(d.post)crewLastHUD(d,q,ui);
 else crewDrawHUD(d,q,ui);
 if(d.retake?.hold)crewAfterCount(ui,d.retake);
}
