function crewSelectHero(d,i){
 d.card=i;d.roll=0;
 d.chosen=d.trial?d.trialArms[i]:crewRoleArm(d.book,i);
}
function crewCommand(action){
 const d=companyDesk;
 if(!d||mode!=='company')return;
 if(d.post){crewLastPause(d);return;}
 if(d.crane){crewAlbaCommand(d,action);return;}
 if(action==='crane'){crewAlbaOpen(d);return;}
 const [word,arg]=action.split('-'),n=Number(arg),b=d.book;
 const card=d.part,refresh=(target=action)=>crewChange(d,card,target);
 if(card==='gliders'||word==='gliders'){crewGliderCommand(d,word,n);return;}
 if(d.foldTrip&&crewBenchCommand(d,word))return;
 if(word==='foldpin'){crewBenchSelect(d,n);return;}
 if(crewThreadCommand(d,word,n))return;
 if((d.q?.pleat||word==='pleat'||word==='seatown')&&crewPleatCommand(d,word,n))return;

 if(d.q?.carbon&&crewCarbonCommand(d,word,n))return;
 if(crewPortCommand(d,word,n))return;
 switch(word){
    case 'airmail':crewAirDesk(d);return;
    case 'sound':
       if(card==='airmail'){
          if(d.airPlan!==CREW_SOUND_PLAN)d.airGuide=d.q?.plane?.runway?!!d.q.plane.lock:true;
          d.airPlan=CREW_SOUND_PLAN;refresh();
       }
       return;
    case 'soundback':crewSoundHome(d);return;
    case 'seafollow':
       if(card==='rest'&&d.q?.pod){
          d.q.plane.lock=+!d.q.plane.lock;
          refresh();
       }
       return;
    case 'seareverse':
       if(card==='rest'&&d.q?.pod){
          crewSoundTurn(d.q);d.q.plane.lock=1;crewUnpause(d);
       }
       return;
    case 'route':
       if(card!=='airmail'||n<0||n>2)return;
       d.airPlan=n?(d.q?.carbon?2:0)+n-1:-1;refresh();return;
    case 'night':
       if(card!=='airmail')return;
       if(CREW_NIGHT_JOBS[n])d.airPlan=CREW_NIGHT_INDEX+n;
       else d.airPlan=d.q?.plane?.sky.mission?CREW_NIGHT_INDEX+d.q.plane.sky.mission.id:crewFirstNight(b);
       refresh();return;
    case 'logbook':
       if(card==='airmail'){d.airPlan=d.q?.plane?.race?.id??-1;refresh();}
       return;
    case 'hangar':
       if(card==='airmail'){
          d.airDye=b.air.paint;d.airLens=0;d.dirty=true;
          refresh('dye-'+d.airDye);
       }
       return;
    case 'dye':
       if(card==='airmail'&&d.airDye!=null&&CREW_LIVERIES[n]){
          d.view.samplePaint=d.airDye=n;d.dirty=true;refresh();
       }
       return;
    case 'lookair':
       if(card==='airmail'&&d.airDye!=null&&d.airShow&&[0,1,2].includes(n)){
          d.airLens=n;d.dirty=true;refresh();
       }
       return;
    case 'wearair':
       if(card==='airmail'&&d.airDye!=null&&crewLiveryApply(b,d.airDye)){
          if(d.airShow)d.airShow.book.air.paint=d.airDye;
          if(d.q?.book?.air)d.q.book.air.paint=d.airDye;
          crewStore(d);crewAirClose(d);
       }
       return;
    case 'flightguide':
       if(card==='airmail'){d.airManual=crewRole(d.airShow?crewLead(d.airShow):d.q.ember||crewLead(d.q));refresh('pilotread-'+d.airManual);}
       return;
    case 'pilotread':
       if(card==='airmail'&&CREW_AIR_GUNS[n]){d.airManual=n;crewInspectPilot(d,n);refresh();}
       return;
    case 'flywith':
       if(card==='airmail'&&d.airShow&&d.airManual!=null){
          d.airChosen=d.airManual;d.airManual=null;refresh('depart');
       }
       return;
    case 'restartair':crewAirDepart(d,true);return;
    case 'airguide':
       if(card==='airmail'){d.airGuide=!d.airGuide;refresh();}
       return;
    case 'echoair':
       if(card==='airmail'){
          b.air.show=!b.air.show;
          if(d.q?.plane?.race){
             const r=d.q.plane.race,old=b.air.roads[r.id];
             r.reel=b.air.show&&!r.done?crewWingDecode(old.strip,old.best):null;
          }
          crewStore(d);refresh();
       }
       return;
    case 'depart':crewAirDepart(d);return;
    case 'back':crewMenuBack(d);return;
    case 'skip':crewReadNext(d,true);return;
    case 'read':crewReadNext(d);return;
    case 'antlers':crewOpenAntlers(d);return;
    case 'ridingarts':
       if(d.part==='antlers'&&d.q?.stag)crewChange(d,'ridingarts');
       return;
    case 'companyWings':
       if(d.part==='antlers'&&crewHartRank(b)&&crewHasDawn(b.port?.archive)){
          b.hart.foldWings=!b.hart.foldWings;crewStore(d);refresh();
       }
       return;
    case 'companyStay':
       if(d.part==='antlers'&&d.q?.stag){
          b.hart.stay=!b.hart.stay;crewStore(d);refresh();
       }
       return;
    case 'hart':
       if(n===0||n===1&&crewHartRank(b))crewEnterFight(d,'hart',n);
       return;
    case 'homehart':
       if(!d.q?.hart||d.q.outcome!=='won')return;
       if(d.hartTrip)crewExitBout(d,'hub',true);
       else{b.hart.riding|=1;crewExitBout(d);crewEnterPort(d);}
       return;
    case 'continue':crewEnterFight(d,'page',Math.min(7,crewReachPage(b)));return;
    case 'retry':crewEnterFight(d,d.q.playlist.type,d.q.playlist.id,true);return;
    case 'daily':case 'endless':crewEnterFight(d,word,0);return;
    case 'party':case 'borrow':
       d.moves=false;d.trial=word==='borrow';crewSelectHero(d,d.trial?n:crewActorRole(b.hand,b.front));
       crewChange(d,'wardrobe');return;
    case 'turn':d.roll+=Math.PI/3;return;
    case 'hero':crewSelectHero(d,n);refresh();return;
    case 'arm':d.chosen=n;refresh();return;
    case 'weapons':case 'moves':d.moves=word==='moves';refresh();return;
    case 'wear':
       if(d.trial)d.trialArms[d.card]=d.chosen;
       else if(crewArmOwned(b,d.card,d.chosen)){
          crewHandArms(b,d.card)[d.card%4]=d.chosen;d.trialArms[d.card]=d.chosen;
          if(d.q?.port||d.q?.carbon){crewRefit(d.q,d.card,d.chosen);d.dirty=true;}
          crewStore(d);
       }else return;
       refresh('arm-'+d.chosen);crewChime('wear',d.card%4);return;
    case 'claim':{
       const prize=d.q?.recorded?.prize;
       if(!prize)return;
       const item=crewArmGifts(...prize)[n||0];
       if(!item||!crewArmOwned(b,...item))return;
       const [i,k]=item;
       crewHandArms(b,i)[i%4]=d.trialArms[i]=k;
       crewStore(d);refresh('claim-'+(n?0:1));crewChime('wear',i%4);return;
    }
    case 'lead':{
       const i=d.card%4,hand=d.trial?d.trialHand:b.hand;
       const formation=d.card>=4?hand|1<<i:hand&~(1<<i);
       if(d.trial){d.trialHand=formation;d.trialFront=i;}
       else {d.trialFront=b.front=i;d.trialHand=b.hand=formation;crewStore(d);}
       refresh('hero-'+d.card);return;
    }
    case 'select':d.page=n;refresh();return;
    case 'page':case 'lab':crewEnterFight(d,word,n);return;
    case 'pages':case 'practice':
       if(d.q)crewExitBout(d,word);
       else crewChange(d,word);
       return;
    case 'guide':
       if(arg!==undefined){d.manual=n;refresh();return;}
       if(d.part==='play')crewRest(d);
       d.prev=d.part;d.manual=0;crewChange(d,'guide');return;
    case 'options':
       if(card==='options'){crewMenuBack(d);return;}
       if(card!=='guide')d.prev=card;
       crewChange(d,'options');return;
    case 'level':
       if(arg===undefined){d.prev=card;crewChange(d,'options');return;}
       b.level=n;break;
    case 'films':b.cinema=!b.cinema;break;
    case 'hints':b.cues=!b.cues;break;
    case 'numbers':b.numbers=!b.numbers;break;
    case 'motion':$('motion').click();break;
    case 'touch':$('touchToggle').click();crewControlStyle();break;
    case 'quality':
       chooseClarity(clarityModes[(clarityModes.indexOf(Q.preferred)+1)%3]);
       $('quality').value=Q.preferred;
       crewMatchQuality(d.view,crewQuality());d.dirty=true;
       break;
    case 'sensitivity':
       lookSpeed=lookSpeed>=1.79?.4:Math.round((lookSpeed+.2)*10)/10;
       store.set('deckle-look',lookSpeed);syncOptions();break;
    case 'mute':
       toggleAudio();if(!muted){startSound();crewChime('port');}
       break;
    case 'resume':crewUnpause(d);return;
    case 'retire':crewExitBout(d);return;
    default:return;
 }
 crewStore(d);refresh();
}
$('crPage').addEventListener('click',e=>{
 const b=e.target.closest('button[data-cr]');
 if(!b||b.disabled)return;
 if(b.dataset.cr!=='mute'&&!muted){
    if(!AC)startSound();
    if(AC)tone(1211,814,.079,.034,'triangle');
 }
 crewCommand(b.dataset.cr);
});
$('crPause').onclick=()=>crewRest();
$('crHelp').onclick=()=>crewCommand('guide');
for(const e of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']){
 $('crPage').addEventListener(e,evt=>{
    const d=companyDesk;
    if(!d||d.part!=='wardrobe')return;
    if(e==='pointerdown'&&evt.target.closest('.crTurner')){
       d.spin={id:evt.pointerId,x:evt.clientX};evt.preventDefault();
       try{$('crPage').setPointerCapture(evt.pointerId);}catch{}
    }else if(d.spin?.id===evt.pointerId){
       if(e==='pointermove'){d.roll+=(evt.clientX-d.spin.x)*.012;d.spin.x=evt.clientX;}
       else d.spin=null;
    }
 });
}
