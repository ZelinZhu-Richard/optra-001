function crewAirDoor(q=null){
 if(q?.archive&&q.archive.mode!=='idle')return '';
 const text=q?q.plane?'Flight plan':'Fly the Skylark':'<span>Skylark</span>';
 return crewButton('airmail',text,'lark',q?'crFlyIn':'crFlyDoor',q?'':'aria-label="Fly the Skylark" title="Fly the Skylark"');
}
function crewAirRouteChoice(d,q,i){
 const id=i?(q.carbon?2:0)+i-1:-1,route=CREW_AIRWAYS[id];
 const selected=id===(d.airPlan??-1);
 const entry=d.book.air.roads[id];
 const name=route?route.name:'Free flight';
 const label=route?(entry.best?crewTime(entry.best):route.marks.length+' gates'):'Explore';
 const marks=route?crewPlate(entry.flags,'stamps'):'';
 return crewButton('route-'+i,`<b>${name}</b><small>${label}</small>${marks}`,
    i?'Clock':'lark','crAirRoute'+(selected?' crSelected':''),`aria-pressed="${selected}" aria-label="${name}"`);
}
function crewAirSheet(d){
 const q=d.airShow||d.q,touch=touchUI&&!padUI;
 const who=crewBio(q.ember||crewLead(q)).name;
 const held=!d.airShow,flying=held&&q.plane;
 const lock=held&&!flying?crewFlightBlock(q):'';
 const k=padUI?crewPrompts:touch?CREW_FLIGHT_NAMES:crewLetters;
 const course=padUI?'Left stick':touch?'Left thumb':'W A S D';
 const keys=[[course,'Steer & throttle'],[k.jump+' / '+k.heavy,'Climb & dive'],[k.evade,'Barrel roll'],[touch?'Wing':k.fly,'Open your letter']];
 const goal=q.carbon?'Mount Quire':'Bellwater';
 const header=`<header class="crHeader">
   ${crewButton('back',held?d.airHot?'Return to flight':'Paused':'The Drowned Press','back','crBack')}
   <span class="crLine"></span><span class="crFlyName">${crewIcon('fold')} ${goal}</span>
 </header>`;
 if(d.airManual!=null)return crewAirManual(d,q);
 if(d.airDye!=null)return crewHangar(d,q);
 if(d.airPlan===CREW_SOUND_PLAN)return crewSoundBrief(d,q,header,lock);
 if(d.airPlan>=CREW_NIGHT_INDEX)return crewPatrolCard(d,q,held,lock,header);
 const race=q.plane?.race,route=CREW_AIRWAYS[d.airPlan],entry=d.book.air.roads[d.airPlan];
 const same=route&&race?.id===d.airPlan&&!race.done;
 const label=same?'Resume flight':route?race?.id===d.airPlan?'Fly again':'Fly course':flying?race?'Leave course':q.plane?.sky.mission?'Leave patrol':'Resume flight':'Take off';
 const line=route?route.line:'On the morning the sea took the last post road, a letter fell upwards.';
 const ghost=entry?.strip;
 const legend=route?`<div class="crAirGoals">
   <small>1</small><span>Cross all ${route.marks.length} gates</span>
   <small>2</small><span>Beat ${crewTime(route.pace*120,true)}</span>
   <small>3</small><span>Roll through all ${route.marks.filter(m=>m[3]).length} gold gates</span>
 </div>
 <div class="crAirTune">
    ${crewButton('airguide','Follow '+(d.airGuide?'on':'off'),'lock','','aria-pressed="'+!!d.airGuide+'"')}
    ${ghost?crewButton('echoair','Ghost '+(d.book.air.show?'on':'off'),'Backtime','','aria-pressed="'+d.book.air.show+'"'):''}
    ${same?crewButton('restartair','Restart','Loop'):''}
 </div>`:`<dl class="crAirKeys">${keys.map(([key,action])=>`<div><dt>${key}</dt><dd>${action}</dd></div>`).join('')}</dl>`;
 const hint=route?(touch?'Hold forward for speed. Roll through the gold gates.':(padUI?'RS':'Tab')+' toggles steering help. '+(padUI?'LS forward':'Hold W')+' for speed. '+k.evade+' to roll.'):(q.carbon?'Glide down anywhere on Mount Quire.':'Glide down to any street or rooftop.');
 return header+`<section class="crAirLetter crLeaf">
    ${crewNightTabs(d)}
    <h1><i>The</i> Skylark</h1>
    <p>${line}</p>
    <div class="crAirPilot">${crewFaceArt(crewRole(q.ember||crewLead(q)))}<div><small>At the controls</small><b>${who}</b></div>
       <div><small>Flight plan</small><b>${route?'Time trial':'Free flight'}</b></div>
    </div>
    <div class="crAirRoutes">${[0,1,2].map(i=>crewAirRouteChoice(d,q,i)).join('')}</div>
    ${legend}
    ${lock?crewButton('back',lock,'back','crAirLock'):crewPrime('depart',label,'lark')}
    <small class="crAirNote">${hint}${route||held?'':' Your save waits on solid ground.'}</small>
 </section>`;
}
function crewHangar(d,q){
 const paint=d.airDye,entry=CREW_LIVERIES[paint],air=d.book.air;
 const scores=crewLiveryScores(air),owned=crewLiveryMask(air);
 const ready=!!(owned&1<<paint),using=air.paint===paint;
 const camera=!!d.airShow;
 const living=paint===CREW_PIPER,bright=air.sound.gold===CREW_SOUND_FULL;
 const names=['Nose','Wings','Tail'];
 const item=(e,i)=>{
    const [a,b]=scores[i];
    const label=air.paint===i?(i===CREW_PIPER?'Riding':'Fitted'):a>=b?'Ready':b===1?'Locked':a+' / '+b;
    const tones=e.colors.map(h=>`<i style="background:${h}"></i>`).join('');
    return crewButton('dye-'+i,`<span aria-hidden="true">${tones}</span><b>${e.title}</b><small>${label}</small>`,'','crAirPaint',
       `aria-label="${e.title} · ${label}" aria-pressed="${i===paint}"`);
 };
 const look=(label,i)=>crewButton('lookair-'+i,label,'','',`aria-pressed="${d.airLens===i}"`);
 return `<header class="crHeader">${crewButton('back','Flight plan','back','crBack')}
    <span class="crLine"></span><span class="crFlyName">${crewIcon('lark')} Hangar</span>
 </header>
 <section class="crAirLetter crLeaf crHangar">
    <div class="crCap">${living&&bright?'Nine gold calls':entry.sub}</div>
    <h1>${entry.title}</h1>
    <p>${entry.line}</p>
    <div class="crDyes">${CREW_LIVERIES.map(item).join('')}</div>
    ${camera?`<div class="crAirViews">${names.map(look).join('')}</div>`:''}
    <div class="crDyeCaption">${!ready?entry.goal:living?(bright?'Golden wings':crewCount(air.sound.gold)+' / 9 gold calls')+' · '+(using?'Riding with you':'Ready to fly'):using?'Fitted to the Skylark':'Ready to fit'}</div>
    ${ready&&!using?crewPrime('wearair',(living?'Ride with ':'Fit ')+entry.title,'lark'):crewPrime('back','Flight plan','back')}
 </section>`;
}
