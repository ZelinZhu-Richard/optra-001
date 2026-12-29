/* One illuminated page per instrument. Printed into the same frame
   as the island so a crossing need never cut to a loading screen. */
const callPrints=new Map();
const bellSeal=`<svg viewBox="0 0 117 95" fill="none" stroke="#ffcd76" stroke-width="1.3">
  <circle cx="57" cy="46" r="42" stroke-dasharray="1.4 3.1"/><circle cx="57" cy="46" r="37" stroke-opacity=".52"/>
  <path d="M57 10l5 5-5 6-5-6zm0 60 5 6-5 5-5-5zM5 46h25m54 0h27M13 41l5 5-5 5-5-5zm88 0 5 5-5 5-5-5z"/>
  <path d="M37 60l6-11V35q2-10 14-10t14 10v14l6 11Z" fill="#ffcf70"/>
  <path d="m55 26-7 10v14l-5 9h-6l6-10V35q3-9 12-9" fill="#d35e18" stroke="none"/>
  <path d="M34 64h46M52 66q5 7 10 0M40 27Q32 35 34 44m40-17q8 8 6 17"/>
  <path fill="#833411" stroke="none" d="m57 31 9 12-9 12-9-12Zm0 5-5 7 5 6 5-6Z" fill-rule="evenodd"/>
  <path d="M24 58q3 8 9 12m56-12q-3 8-9 12"/>
</svg>`;
const lapTime=t=>{
 const tenths=Math.floor(t*10+.0001);
 return Math.floor(tenths/600)+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+tenths%10;
};
const sealCount=n=>n+(n===1?' seal':' seals');
callPrints.set('bell',{
 crest:bellSeal,headline:'South Bell',play:'Set sail',retry:'Sail again',goal:'Pass between all twelve pairs of amber lanterns.',
 offer:'The bell rope runs all the way to sea. Tucked into the first knot is a note. “Ring three. She’ll hear.”',
 return:'The bronze remembers your wake. Leap from a wave crest and you’ll race ahead when you touch the water.',
 prize:'You won the gold pennant. Leap from a wave crest in open water for a burst of speed when you land.',
 how:()=>key('W sails. A and D turn. Leap with Space just before a winged seal to collect it.','Push up to sail. Steer left and right. Leap just before a winged seal to collect it.'),
 pause:()=>key('W sails. A and D turn. S brakes. Shift trims the sail. Space leaps. E lines you up for the next gate.','Push up to sail and down to brake. Tap Trim for speed and Leap for seals. Tap Reset to line up with the next gate.'),
 intro:'Follow the amber lanterns.',outro:()=>callCount()===1?'The first note went out over the water.':'The sound of bronze rolled out to sea.',
 ending:'South Bell rings',summary:p=>lapTime(p.result.time)+'  ·  '+p.result.stars+' of 3 seals',
 cue:p=>p.stamp===12?'Complete':'Gate '+(p.stamp+1)+' of 12'
});
function callPage(type){
 const p=passage,story=callPrints.get(p.id),r=bestCall(p.id);
 const pause=type==='paused',won=type==='won';
 p.card=type;p.pageT=0;switchTo('callCard');
 const seals=r?r.stars:0;
 $('callCrest').innerHTML=story.crest;
 setText('callPlace',story.headline+'  ·  '+(pause?'Paused':won?'The Tide Post':'A tide post'));
 setText('callTitle',won?story.ending:p.call.name);
 const line=pause?story.pause:won?story.prize:r?story.return:story.offer;
 setText('callLine',typeof line==='function'?line(p):line);
 show('callFacts',!pause);
 setText('callGoal',won?story.summary(p):story.goal);
 const reply=p.id==='hush'?(p.result?.newBest?'You lit more windows than ever before.':'Blot has a new favourite story.'):
   libraryReady()&&!ringing('hush')?'All three notes are ringing. Look for Hushlight on the north side of your sea chart.':
   p.result?.first?callCount()===1?'One post rings. Two more will wake the north.':'One more note will wake the north.':
   p.result?.newBest?'You set a new best in fewer turns.':p.result?.newTime?'You beat your best time.':'Another mark in the register.';
 setText('callHow',won?reply:story.how());
 const record=story.record?story.record(r,p):r?'Best '+lapTime(r.time)+'   ·   '+sealCount(seals)+'   ·   '+r.wins+(r.wins===1?' lap':' laps'):'';
 setText('callRecord',pause?story.cue(p)+'   ·   '+lapTime(p.elapsed):record);
 setText('callAction',pause?'Resume':won?'Return to shore':r?story.retry:story.play);
 show('roofPhoto',pause&&onRoofs());
 show('roofNext',!pause&&roofFromPost(p));
 if(!$('roofNext').hidden)setText('roofNext',roofTitle(roofNext(p.id)));
 show('callAgain',pause||won);setText('callAgain',pause?'Restart':story.retry);
 show('callBack',!won);setText('callBack',pause?'Leave':'Not now');
 $('callCard').scrollTop=0;
 $('callPlay').focus({preventScroll:true});
}
let courseFace='';
function watchState(p,n,prizes){
 const k=p.id+'/'+p.stamp+'/'+p.marks;
 if(courseFace===k)return;
 courseFace=k;
 const story=callPrints.get(p.id);setText('watchLabel',story.cue(p));
 $('watchProgress').innerHTML=Array.from({length:n},(_,i)=>{
    const medal=prizes(i);
    return '<i class="'+(i===p.stamp?'now':i<p.stamp?'filled':'')+(medal?' prize':'')+(medal&p.marks?' caught':'')+'"></i>';
 }).join('');
}
function raceGuidance(p,btn){
 const a=p.target,dist=horiz(P,a);
 const bearing=Math.atan2(P.x-a.x,P.z-a.z);
 const angle=Math.abs(angDiff(bearing,P.yaw));
 const wide=ss(.55,1.42,camera.aspect);
 let call='';
 if(!p.started)call=btn('W','Up','Set sail')+'  ·  '+btn('A D','Stick','Steer');
 else if(p.timeout>.29&&p.resets)call='Back on course';
 else if(!isSailing())call='';
 else if(p.still>1.54||angle>2.06)call=btn('E','Reset','Line up with the gate');
 else if(a.medal&&angle<.76&&dist<50){
   if(dist<Math.max(8,P.speed*.76)&&dist>1.2)call=btn('Space','Leap','Leap now');
   else if(dist>6)call=btn('Space','Leap','Leap to catch the seal');
 }else if(p.elapsed<4.62&&p.stamp===0)call='Sail between the amber lanterns';
 else if(p.elapsed<8.65&&p.stamp===1)call=btn('Shift','Trim','Trim for speed');
 else if(p.elapsed>17&&p.elapsed<19.7&&p.stamp<6)call=btn('S','Down','Brake for sharper turns');
 watchState(p,bellCourse.length,i=>bellCourse[i].medal);
 setText('watchTime',lapTime(p.elapsed));
 setText('watchPrize',p.flash>.099&&p.last?.seal?'Seal caught':'');
 if(touchUI){
    setText('pRun','Trim');setText('pGrab','Reset');setText('pJump','Leap');
    for(const id of ['pGift','pUse','pDrop'])show(id,false);
    for(const id of ['pJump','pRun','pGrab'])show(id,isSailing());
 }
 // Let the lanterns do the work. Only wayward skiffs need a marker.
 const off=angle>.38+.374*wide||Math.abs(angDiff(bearing,CAM.yaw))>.48+.24*wide||dist>60;
 if(off)updateMarker(a,String(p.stamp+1),dist);
 else $('marker').hidden=true;
 return call;
}
function guideCall(p,dt,btn){
 const call=p.id==='bell'?raceGuidance(p,btn):callPrints.get(p.id).guide(p,btn,dt);
 if(call!==callKey){callKey=call;$('taskHint').innerHTML=call;}
}
function switchCallView(next){
 const play=next==='play'&&!!passage;
 show('callWatch',play);show('callFilm',next==='tideCut');show('callCard',next==='callCard');
 document.body.classList.toggle('inPassage',play);
 document.body.classList.toggle('onLibrary',play&&onLibrary());
 document.body.classList.toggle('onRoofs',play&&onRoofs());
 if(!play&&passage?.id==='hush')passage.face='';
 const field=play&&weaving();
 document.body.classList.toggle('atLoom',field);
 show('illumination',field);
 if(!play)courseFace='';
}
