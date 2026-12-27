function crewHartCrest(){
 return `<svg viewBox="-22 -22 44 44" fill="none" aria-hidden="true">
  <g stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
  ${[-1,1].map(d=>`<g transform="scale(${d} 1)"><path d="M3 0Q5-6 11-9T19-18M8-7Q7-11 9-17M13-10Q12-14 13-18M2 5L5 0 13-1 5 4 3 12 0 15"/>
  <path d="M14-10v6m-3 0h6l-3-4zM4 7l-2-1" stroke-width="1.17"/></g>`).join('')}
  <path d="M0-11l2 4-2 4-2-4zM-2 12h4" fill="currentColor"/></g></svg>`;
}
function crewHartDoor(b){
 const rank=crewHartRank(b);
 return crewButton('hart-'+(rank?1:0),crewHartCrest()+'<span>Aster</span><small>'+(rank?'Rematch':'Rescue')+'</small>',
    '','crHartDoor','aria-label="'+(rank?'Aster · The last crossing':'Aster and the eighth bell')+'"');
}
function crewHartScript(q){
 const end=q.outcome==='won';
 if(q.hart.hard)return end?[
    ['Fenna','Eight names on one envelope. That’s every child from the last crossing.'],
    ['Orris','He kept the receipt.']
 ]:[
    ['Fenna','He keeps pawing at that last bundle of letters.'],
    ['Orris','Four cords this time. One duet for each. Answer a bell with a clean dodge and it counts twice.']
 ];
 return end?[
    ['Fenna','I was the last child across. I told him I’d come back with a blanket.'],
    ['Fenna','I’m sorry it took so long.'],
    ['Fenna','You can follow me this time.']
 ]:[
    ['Fenna','When the river took the road, we tied bells to his antlers. The children followed the sound.'],
    ['Orris','We counted seven crossings. We kept listening for the eighth.'],
    ['Fenna','He’s still tied to the landing. Cut the cords. I’ll get the others.']
 ];
}
function crewHartIntro(d){
 const q=d.q,list=crewHartScript(q),line=list[d.reading],end=q.outcome==='won';
 const last=d.reading===list.length-1;
 const label=last?end?'Continue':q.hart.hard?'Ring the bells':'Rescue Aster':'Next';
 const again=!end&&q.hart.hard&&!d.reading?crewButton('hart-0','First rescue','Backtime','crFirstHart'):'';
 return `<div class="crIntro crHartScript"><div class="crCap">${q.playlist.title}</div>
    ${crewButton('skip','Skip','Skip','crSkip')}
    <div><b>${line[0]}</b><p>${line[1]}</p>
       ${again}${crewButton('read',label,'right','crRead')}</div></div>`;
}
function crewHartControls(s){
 const touch=touchUI&&!padUI,k=padUI?crewPrompts:touch?crewNames:crewLetters;
 const other=padUI?'tap the current direction on the D-pad':touch?'tap your active portrait':'press Z';
 const next=padUI?'the D-pad':touch?'another portrait':'1–4';
 return `Hold ${k.cut} up close. As the hit lands, ${other} for a duet. Break the cord with attacks and answer a bell by dodging, jumping or parrying. Switch colours with ${next}. Use ${k.chorus} when ${s.need===2?'both':'all four'} cords are cut.`;
}
function crewHartResult(d){
 const q=d.q,s=q.hart,rec=q.recorded,win=q.outcome==='won';
 const name=win?s.hard?'The last crossing':'Aster is free':'One more crossing';
 const news=!win?crewHartControls(s):s.hard?'The brass saddle is yours. Aster can now bound twice in midair.':
    'Aster will come when you call in Bellwater and on Mount Quire with the party.';
 const row=(label,n)=>`<div><b>${n}</b><small>${label}</small></div>`;
 const flags=['All four bells rang','Took no damage','Under '+(s.hard?'36':'24')+' seconds'];
 const replay=win&&(s.hard?crewButton('retry','Race again','Backtime'):crewButton('hart-1','Four-duet rematch','guard'));
 return `<div class="crFolio crResult crHartResult">
    <div class="crCap">${q.playlist.title} &nbsp; · &nbsp; ${q.rules.name}</div>
    <h2>${name}</h2><p class="crStoryText">${news}</p>
    <div class="crScores">${row('Time',crewTime(q.real))}${row('Cords',s.binds.length+' / '+s.need)}${row('Duets',q.stats.duets)}${row('Answers',s.clear+q.stats.parries+q.stats.perfect)}</div>
    ${win?`<div class="crObjectives">${flags.map((t,n)=>`<p class="${rec.earned&1<<n?'won':''}"><i></i>${t}</p>`).join('')}</div>`:''}
    <div class="crFinally">
       ${win?crewPrime('homehart',d.hartTrip?'Return with Aster':'Ride in Bellwater'):crewPrime('retry','Try again')}
       ${replay||''}
       ${crewButton('retire',d.hartTrip?'Back to the trail':'The Drowned Press','back')}
    </div></div>`;
}
