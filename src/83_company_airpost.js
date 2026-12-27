function crewNightTabs(d){
 const night=d.airPlan>=CREW_NIGHT_INDEX,sound=d.airPlan===CREW_SOUND_PLAN;
 const tab=(id,label,icon,on)=>crewButton(id,label,icon,'','aria-pressed="'+on+'"');
 return `<div class="crAirTabs">
   ${tab('logbook','Fly & race','lark',!night&&!sound)}
   ${tab('night','Night Mail','sword',night)}
   ${tab('sound','Crossing','chart',sound)}
   ${tab('hangar','Hangar','fold',false)}
 </div>`;
}
function crewNightRow(d,q,i){
 const job=CREW_NIGHT_JOBS[i],row=d.book.air.night[i][q.level];
 const selected=i+CREW_NIGHT_INDEX===d.airPlan;
 const label=row.best?crewTime(row.best):i===0?'Patrol':i===1?'Escort':'Boss';
 return crewButton('night-'+i,`<span class="crSkyOrder">0${i+1}</span><b>${job.title}</b><small>${label}</small>
    ${crewPlate(row.flags,'stamps')}`,'','crAirRoute'+(selected?' crSelected':''),`aria-pressed="${selected}" aria-label="${job.name}"`);
}
function crewPatrolCard(d,q,held,lock,header){
 const id=d.airPlan-CREW_NIGHT_INDEX,job=CREW_NIGHT_JOBS[id],a=q.ember||crewLead(q),touch=touchUI&&!padUI;
 const gun=CREW_AIR_GUNS[crewRole(a)],row=d.book.air.night[id][q.level];
 const current=held&&q.plane?.sky.mission;
 const same=current&&current.id===id&&!current.finish;
 const k=padUI?crewPrompts:crewLetters;
 const action=same?(id===2?'Resume fight':id===1?'Resume escort':'Resume patrol'):current&&current.id===id?'Fly again':id===0?'Start patrol':id===1?'Fly escort':'Challenge the Index';
 const fire=touch?'Hold fire':'Hold '+k.cut+' to fire';
 const art=touch?'Tap Skill':k.skill;
 const counter=touch?'Reflect':k.use;
 const tag=touch?'Tap a portrait':padUI?'D-pad':'1–4 or Z';
 return header+`<section class="crAirLetter crLeaf crFlightBrief">
    ${crewNightTabs(d)}
    <h1><i>Night</i> Mail</h1>
    <p>${job.note}</p>
    <div class="crAirPilot">${crewFaceArt(crewRole(a))}<div><small>${crewBio(a).name}</small><b>${gun.name}</b></div>
       <div><small>${q.rules.name}</small><b>${row.best?'Best '+crewTime(row.best):id===0?'Four waves':id===1?'Escort':'Boss'}</b></div>
    </div>
    <div class="crAirRoutes">${CREW_NIGHT_JOBS.map((_,i)=>crewNightRow(d,q,i)).join('')}</div>
    <div class="crAirGoals">
       <small>${fire}</small><span>${art} · ${gun.action}</span>
       <small>${counter}</small><span>Reflect at the last moment</span>
       <small>${tag}</small><span>Switch pilot after a hit</span>
    </div>
    <div class="crAirTune">
       ${crewButton('airguide','Follow '+(d.airGuide?'on':'off'),'lock','','aria-pressed="'+!!d.airGuide+'"')}
       ${crewButton('flightguide','Pilot guide','fold')}
       ${same?crewButton('restartair','Restart','Loop'):''}
    </div>
    ${lock?crewButton('back',lock,'back','crAirLock'):crewPrime('depart',action,'lark')}
    <small class="crAirNote">${d.airGuide?'The plane follows your target. Steer to override.':(touch?'Follow':k.lock)+' toggles steering help.'} ${touch?'Tap the wing':k.fly} to glide away.</small>
 </section>`;
}
function crewAirManual(d,q){
 const i=d.airManual,actor=q.roster[i],form=crewBio(actor),gun=CREW_AIR_GUNS[i];
 const mod=CREW_LINERS[actor.arm],job=CREW_NIGHT_JOBS[d.airPlan-CREW_NIGHT_INDEX];
 const touch=touchUI&&!padUI,k=padUI?crewPrompts:touch?{...CREW_FLIGHT_NAMES,skill:'Skill',burst:'Burst',chorus:'Seal'}:crewLetters;
 const pilot=(a,index)=>crewButton('pilotread-'+index,crewFaceArt(index)+'<span>'+crewBio(a).name+'</span>','','crAirWho',
    `style="${crewStyle(index)}" aria-pressed="${index===i}" aria-label="Read about ${crewBio(a).name}"`);
 if(d.airPlan===CREW_SOUND_PLAN)return crewSoundManual(d,q,form,q.roster.map(pilot).join(''));
 return `<header class="crHeader">${crewButton('back','Night Mail','back','crBack')}
    <span class="crLine"></span><span class="crFlyName">${crewIcon('fold')} Pilot guide</span>
 </header>
 <section class="crAirLetter crLeaf crAirCodex">
    <div class="crAirSeats">${q.roster.map(pilot).join('')}</div>
    <h1>${form.name} <i>/ ${gun.name}</i></h1>
    <p>${gun.note}</p>
    <dl class="crAirKeys">
      <div><dt>${k.cut} · Hold</dt><dd>${gun.name}</dd></div>
      <div><dt>${k.skill} · Skill</dt><dd>${gun.action}</dd></div>
      <div><dt>${k.burst} · Burst</dt><dd>${gun.finale}</dd></div>
      <div><dt>${k.chorus} · Team</dt><dd>Four Signatures</dd></div>
    </dl>
    <p class="crAirTip"><b>${mod[0]} lining.</b> ${mod[1]}</p>
    <p class="crAirTip">Hit a target, then ${touch?'tap the lead portrait':padUI?'tap the lit direction':'press Z'} for a partner. Change colours for a reaction. Pair all four colours for Eightfold.</p>
    <p class="crAirTip">${k.aim} · Change target &ensp; ${k.lock} · Follow &ensp; ${k.use} · Reflect</p>
    ${job.title==='The Index'?'<p class="crAirTip">Gold tracks pressure. Reflect and switch pilots to break the spine, then spend your burst on the exposed seal.</p>':''}
    <div class="crCap">${job.title} · Postage stamps</div>
    <div class="crAirGoals">
       <small>1</small><span>Complete the flight</span>
       <small>2</small><span>Beat ${crewTime(job.speed*120,true)}</span>
       <small>3</small><span>${job.last}</span>
    </div>
    ${d.airShow?crewPrime('flywith','Choose '+form.name,'lark'):crewPrime('back','Return to flight plan','back')}
 </section>`;
}
