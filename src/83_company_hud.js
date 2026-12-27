/* Vital information remains in real controls. Ink in world space
   can slide behind them and disappear without moving a button. */
const crewActions=['cut','heavy','jump','evade','lock','skill','burst','chorus','aim','use','ride','copy'];
const crewNames={cut:'Attack',heavy:'Heavy',jump:'Jump',evade:'Dodge',lock:'Lock',skill:'Skill',burst:'Burst',
 chorus:'Seal',aim:'Target',use:'Use',ride:'Art',copy:'Overprint'};
const crewLetters={cut:'J',heavy:'K',jump:'Space',evade:'Shift',lock:'Tab',skill:'E',burst:'Q',chorus:'R',aim:'X',use:'F',ride:'C',copy:'V'};
const crewPrompts={cut:'X',heavy:'Y',jump:'A',evade:'B',lock:'RS',skill:'RT',burst:'RB',chorus:'LB',aim:'LT',use:'LS',ride:'LS',copy:'LT+LS'};
function crewInstallHUD(d){
 const ui=d.overlay={hand:'',cursor:0,last:'',end:0,hero:-1,near:false,gesture:false,indicator:0};
 const face=CREW_CAST.map((a,i)=>`<button type="button" data-move="${a.id}" aria-label="Switch to ${a.name}" style="${crewStyle(i)}">
    <kbd>${i+1}</kbd><span class="crInfo"><b>${a.name}</b><i><em></em></i></span>
    <span class="crHalo">${crewFaceArt(i)}<i>${crewIcon(crewToneID[i])}</i></span>
 </button>`).join('');
 $('crSquad').innerHTML=face;
 ui.roster=[...$('crSquad').children].map(b=>({b,key:b.querySelector('kbd'),bar:b.querySelector('em')}));
 $('crActions').innerHTML=crewActions.map(name=>`<button type="button" data-move="${name}" aria-label="${crewNames[name]}">
   <i></i><span></span><b></b><kbd></kbd><small></small></button>`).join('');
 ui.controls={};
 for(const b of $('crActions').children){
    ui.controls[b.dataset.move]={b,key:b.querySelector('kbd'),type:b.querySelector('span'),name:b.querySelector('small'),clock:b.querySelector('b')};
 }
 ui.controls.copy.b.hidden=ui.controls.use.b.hidden=ui.controls.ride.b.hidden=true;
 ui.c=$('crInk').getContext('2d');
}
function crewResetHUD(d){
 const u=d.overlay;
 u.hand='';u.cursor=0;u.indicator=0;u.hero=-1;u.last='';u.end=u.priority=0;u.lastSpeak=-400;
 u.results=[];u.messages=[];u.timing=null;u.combo=0;u.gift=0;u.seal=false;
 $('crPrompt').hidden=true;$('crLive').textContent='';
 $('company').classList.remove('crCinema');
}
function crewLabelPad(d,q){
 const u=d.overlay,no=q.front,form=CREW_CAST[no],touch=touchUI&&!padUI;
 const next=[no,padUI,touch,!!q.port,!!q.carbon].join('-');
 if(next===u.hand)return;
 u.hand=next;
 const active=$('crArea');
 active.style.cssText=crewStyle(no);
 const icon={cut:crewArmID[no],heavy:'sword',jump:'jump',evade:'dash',lock:'lock',aim:'Orbit',
    skill:crewToneID[no],burst:'sigil',chorus:'seal',use:'bell',copy:'print',ride:['dash','wind','ink','anchor'][no]};
 const keys=padUI?crewPrompts:crewLetters;
 for(const [name,node] of Object.entries(u.controls)){
    const title=name==='ride'?CREW_PASS[no].name:name==='skill'?form.skill:name==='burst'?form.burst:name==='chorus'?'Four Signatures':name==='heavy'?form.heavy:crewNames[name];
    node.key.textContent=keys[name];node.type.innerHTML=crewIcon(icon[name]);
    node.name.textContent=name==='skill'?form.skill:crewNames[name];
    node.b.setAttribute('aria-label',title);
    node.b.title=title+(touch?'':' ('+keys[name]+')');
 }
 for(const [i,s] of u.roster.entries())s.key.textContent=padUI?['↑','→','↓','←'][i]:i+1;
 const help=padUI?['X','Y','B','A','RS']:['J','K','Shift','Space','Tab'];
 $('crSub').innerHTML=help.map((key,i)=>`<span><kbd>${key}</kbd>${['Attack','Heavy','Dodge','Jump','Lock'][i]}</span>`).join('');
}
function crewControlsUI(d,q){
 const u=d.overlay,h=crewLead(q),m=h.action;
 crewLabelPad(d,q);
 const mark=(name,value,on,cool=0,used=false)=>{
    const {b,clock}=u.controls[name];
    const amount=Math.round(sat(value)*360);
    if(b.dataset.arc!=amount){
       b.dataset.arc=amount;b.style.setProperty('--arc',amount+'deg');
    }
    b.classList.toggle('crReady',!!on);
    b.classList.toggle('crCold',!!cool);
    b.classList.toggle('crDown',!!used);
    const n=cool?Math.ceil(cool/120)+'':'';
    if(clock.textContent!==n)clock.textContent=n;
 };
 const skill=h.reprise?0:h.skill;
 mark('skill',1-skill/CREW_CAST[h.slot].cd,!skill,skill,m?.key==='skill');
 mark('burst',h.energy*.01,h.energy>=100&&!h.burstWait,h.burstWait,m?.key==='burst');
 mark('chorus',q.team*.01,q.team>=100&&q.signs===15&&!q.sealWait,q.sealWait,m?.key==='chorus');
 mark('evade',q.vigor/100,q.vigor>=22,0,m?.key==='dodge');
 mark('heavy',m?.key==='draw'?m.age/crewDrawTime(h):1,q.vigor>=16,0,m?.key==='draw'||m?.key==='heavy');
 mark('cut',1,true,0,!!m&&CREW_NAMES.includes(m.key));
 mark('jump',1,h.ground||h.glide,0,!h.ground);
 mark('lock',q.focus?1:0,q.focus>0);
 mark('aim',1,q.focus>0);
 const camp=q.port||q.carbon,focus=camp?.focus;
 u.controls.use.b.hidden=!focus;
 u.controls.ride.b.hidden=!camp;
 u.controls.copy.b.hidden=!q.carbon?.ledger.won;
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
 const now=!!q.assist;
 for(const [i,a] of q.heroes.entries()){
    const {b,bar}=u.roster[i],active=i===q.front;
    const w=Math.round(sat(a.hp/a.max)*100);
    if(bar.dataset.value!=w){
       bar.dataset.value=w;bar.style.width=w+'%';bar.style.backgroundColor=w<29?'#ff7958':'';
    }
    const next=Math.round(a.energy*3.6);
    if(b.dataset.arc!=next){b.dataset.arc=next;b.style.setProperty('--arc',next+'deg');}
    b.classList.toggle('crLead',active);
    b.classList.toggle('crFallen',a.hp<=0);
    b.classList.toggle('crAssist',!active&&now&&a.hp>0&&!q.tagCool&&!a.entry&&!a.stay&&!a.action);
    b.classList.toggle('crCold',!active&&(!!a.entry||!!a.stay||!!q.tagCool));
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
 const u=d.overlay,h=CREW_CAST[e.slot],hero=crewLead(q);
 switch(e.type){
    case 'fleet':crewCarbonTell(d,q,e);break;
    case 'city':crewPortTell(d,q,e);break;
    case 'postmark':crewSay(d,CREW_STAMPS[e.index].name,1.18,2);crewChime('wear',e.slot);break;
    case 'saved':crewSay(d,h.name+'  ·  Seal broken',1.37,5);break;
    case 'catch':crewSay(d,'Caught the updraft',1.17,5);break;
    case 'next':
       crewSay(d,'Next wave  ·  '+(e.wave+1),1.22,4);break;
    case 'tag':
       if(e.rescue)crewSay(d,h.name+' takes the lead',1.67,4);
       if(e.timed)u.results.push({...e,label:'Timed switch',big:true});
       crewLiveWords(d,h.name+' · '+hero.hp+' health');
       break;
    case 'stitch':{
       if(crewLessonSave(d.book,q))crewStore(d);
       const title=CREW_LESSONS[e.lesson][e.skill][2];
       const stamp=e.flags===7?'All three stitches  ·  Pause for the next room':'Stitch earned  ·  '+title;
       crewSay(d,stamp,2.11,6);crewLiveWords(d,stamp);
       if(!muted&&AC)crewChime('wear',q.front);
       break;
    }
    case 'chargeTiming':{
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
          const tip=q.playlist.id===0&&q.playlist.type==='page'?
             padUI?'Move LS   ·   Hold X to attack   ·   B to dodge':touchUI?'Move on the left   ·   Hold Attack   ·   Swipe to turn':
             'WASD to move   ·   Hold J to attack   ·   Shift to dodge':q.playlist.note;
          crewSay(d,tip,6.3,1);
       }
       break;
    case 'hint':crewSay(d,e.text,1.44,3);break;
    case 'change':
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
       if(d.book.numbers)u.results.push(e);
       break;
    case 'chorus':
    case 'burst':
    case 'skill':
       if(e.type==='chorus'&&u.last.startsWith('Four Signatures ready'))u.end=0;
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
 if(!q.lab&&q.team>=100&&q.signs===15&&!q.sealWait){
    if(!u.seal&&d.book.cues){
       crewSay(d,'Four Signatures ready  ·  '+(padUI?'LB':touchUI?'Tap the seal':'Press R'),2.57,5);
       crewLiveWords(d,'Four Signatures ready');
    }
    u.seal=true;
 }else u.seal=false;
 if(d.age>=u.end)$('crPrompt').hidden=true;
 const cut=v.eye.cut||0;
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
 crewDrawHUD(d,q,ui);
}
