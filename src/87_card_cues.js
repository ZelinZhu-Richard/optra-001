/* Prompts follow the simulation. A shared or re-flown tape may have
   different opportunities, including no fire or no flock within reach. */
// A short approach to the roof is hidden in the pilot’s run. Only offer
// the shortcut if the shared tape still reaches that exact point.
function connectionReady(a){
 if(a.act.id!=='hill'||a.tick!==a.act.length||a.score.change)return false;
 for(let i=0;i<a.act.cue;i++)if(a.words[i]!==a.act.pilot(i))return false;
 return true;
}
function cardCue(a){
 const s=a.score,sea=a.index===2,silk=a.index===3,swallow=a.act.id==='swallow',d=cardDesk;
 const live=d.armed||d.manual,buttons=touchUI&&!padUI;
 const jump=padUI?'A':'Space',use=padUI?'X':'F',key=(button,verb)=>buttons?verb:'<b>'+button+'</b> '+verb;
 const now=a.tick,done=now===a.act.length;
 let value,prompt,hot=false,verb='Jump',facts,gap=0;
 const hill=a.act.id==='hill';
 const result=hill?s.change?'Through ticket':['','First seal','Wing stamp','Golden wake'][s.stamps]:swallow?(s.gold===3?'Three gold swoops':s.stamps===3?'Swallow flight':s.low?'Gold swoop':'Swoop'):silk?(s.gold?'Golden release':s.stamps===3?'Silk flight':''):a.index===0?s.stamps===3?'Wingtip catch':'Swift caught':sea?
    ['','First skip','Second skip','Three skips'][s.stamps]:s.stamps===3?'Above the Flue':s.stamps===2?'Halfway up':'Lift off';
 if(hill){
    const q=trip.classRun,flight=P.state==='glide',rise=trip.thermal>0;
    const steer=['W','W + D','D','S + D','S','S + A','A','W + A'];
    const k=((Math.round((q?.guide||0)*4/Math.PI)%8)+8)%8,arrows='↑↗→↘↓↙←↖';
    verb=flight?'Fold':P.state==='air'?'Open':'Jump';
    value=s.change?'Car 0'+s.car+' · Through ticket':(s.seals||0)+' / 5 seals';
    hot=!!q?.gates&&!q.end;
    prompt=s.change?flight?'Follow the air above the crown':key(jump,verb==='Jump'?'Jump and glide from the crown':'Open your letter'):
       s.stamps===3?'Watch the gold follow the wingtips':hot?
       (buttons||padUI?'Steer '+arrows[k]:key(steer[k],'Steer '+arrows[k])):
       !s.spark?key(use,'Light the grate'):!flight?key(jump,verb):
       rise?'Steer toward the summit':s.seals?'Hold the wing open to glide':'Try the rising air again';
    if(d.connection&&!s.change&&!done){
       if(now<1116&&flight)prompt=padUI?key('↑ + RT','Dive onto the train'):buttons?'Hold ↑ and Dive together':key('W + Shift','Dive onto the train');
       else if(now>1188)prompt='Rewind to the first seal to retry';
    }
    const speed=v=>(Math.abs(v)<.05?0:v).toFixed(1)+' m/s';
    facts=['First Class',['Lift',speed(P.air.y)],['Height',Math.round(P.y)+' m'],
       ['Crosswind',speed(P.air.x)],s.change?['On board',((s.ride||0)/120).toFixed(1)+' s']:['Seals',value]];
 }else if(a.index===0){
    const b=paperBird.flight,k=b.leads[0];gap=Math.max(0,k.dist-wingCall);
    hot=!s.stamps&&gap===0&&b.rest<=0;verb='Beat';
    value=s.stamps?Math.round(s.contact)+' m catch':gap===0?'In reach':Math.ceil(gap)+' m to reach';
    prompt=s.stamps?s.stamps===3?'Caught on the outer fold':'Try the outer fold for three stamps':
       hot?key(jump,'Beat now'):b.rest>0?'Recovering  ·  '+b.rest.toFixed(1)+' s':
       live?key(jump,'Beat when the wings glow'):now<54?'Bank left and climb':now<638?'Climb toward the flock':'Beat once when the wings glow';
    const sheet=+k.page?.name.at(-1);
    facts=['Wing contact',['Speed',b.speed.toFixed(1)+' m/s'],['Reach',wingCall+' m'],
       [s.stamps?'At contact':'Separation',k.dist.toFixed(1)+' m'],['Closest fold',sheet?(k.page.side<0?'L':'R')+' '+sheet:'Far away']];
 }else if(swallow){
    const q=trip.swoop,rise=q&&q.tick<swoopTicks,dive=!!IN.sprint;
    const height=Math.max(0,P.y-groundAt(P.x,P.z));
    hot=!!q?.armed;
    const gold=hot&&q.depth<=swoopLow;
    verb=dive?'Lift':'Dive';
    value=s.stamps+' / 3 swoops';
    prompt=P.state!=='glide'?'Rewind before you touch down':
       s.stamps>=3?'Let the wing carry you':
       hot?key(jump,gold?'Lift now  ·  Gold':'Lift now'):
       dive?'Wait for green':rise&&q.tick<88?'Ride the updraft':
       now<156?'Let the heat lift you':key(jump,'Dive');
    facts=['The wing',['Clearance',height.toFixed(1)+' m'],
       ['Speed',Math.hypot(P.vx,P.vy,P.vz).toFixed(1)+' m/s'],
       ['Best rise',s.high.toFixed(1)+' m'],['Gold',String(s.gold||0)+' / 3']];
 }else if(silk){
    const q=lineRide,held=onSilkLine(),target=silkTarget(),ready=q.mask===7;
    const speed=Math.hypot(P.vx,P.vy,P.vz);
    const arc=sweetArc(),linked=s.linked||0,flight=P.state==='glide';
    const count=(q.mask&1)+(q.mask>>1&1)+(q.mask>>2&1);
    const reach=held?silkDist(P,eyeAt(skyfish[q.id])):0;
    hot=s.stamps<3&&(!!target||ready&&arc);
    value=s.stamps===3?Math.round(s.speed)+' m/s peak':count+' / 3 kites';
    verb=held||P.state==='air'?'Glide':flight?'Fold':'Jump';
    prompt=s.stamps===3?s.gold?'You opened on the upswing':'Open on gold for a speed boost':
       held&&ready?key(jump,arc?'Glide now for speed':'Glide on the upswing'):
       target?(buttons?(held?'Tap Next':'Tap Cast'):key('X',held?'Catch the next kite':'Cast your line')):
       held?buttons?'Listen for the chime':key(padUI?'RT':'Shift','Reel in'):
       ready&&P.state==='air'?key(jump,'Open your letter'):'Rewind to catch a kite';
    facts=[held?'Estimated paths':'Silk line',['Speed',speed.toFixed(1)+' m/s'],
       held?['Line',q.radius.toFixed(1)+' m']:['Peak speed',s.speed.toFixed(1)+' m/s'],
       held?['Slack',Math.max(0,q.radius-reach).toFixed(1)+' m']:['Linked',linked+' of 3'],
       held?['Hold · Glide','1.25 s']:['Rise',s.high.toFixed(1)+' m']];
 }else if(sea){
    const sail=isSailing(),air=loftedSkiff(),wing=P.state==='glide';
    hot=sail&&skiff.crest>0||air;
    value=s.stamps+' / 3 skips';
    prompt=wing?'Fold back into the waves':air?key(jump,'Open the letter'):
       sail?hot?key(jump,'Jump the crest'):live?'Wait for a crest':'Jump on gold, then open the letter':
       'Rewind to return to sea';
    verb=air?'Glide':wing?'Fold':'Jump';
    facts=['The skiff',['Speed',P.speed.toFixed(1)+' m/s'],['Crest',sail?(skiff.crest*1000).toFixed(0)+' ms':'In flight'],
       ['Wave',seaLevel(P.x,P.z).toFixed(2)+' m'],['Airborne',s.air.toFixed(1)+' m']];
 }else{
    const gl=P.state==='glide',air=P.state==='air',f=P.air.fire||0;
    value=Math.round(s.high)+' m rise';
    hot=!gl&&(air||f>2.05||P.match>0);
    verb=air?'Glide':gl?'Fold':'Jump';
    prompt=gl?f>1.2?'Stay in the rising heat':'Glide toward the embers':
       air?key(jump,'Open the letter'):P.match>0?key(use,'Throw the match'):
       !s.spark?THINGS.some(v=>v.kind==='match')?'Watch the paper catch':key(use,'Strike, then throw'):
       f<2.05?'Let the heat build':key(jump,'Jump, then glide');
    facts=['Air at the letter',['Fire lift',f.toFixed(1)+' m/s'],['Ridge lift',(P.air.lift||0).toFixed(1)+' m/s'],
       ['Climb',P.vy.toFixed(1)+' m/s'],['Burning cells',String(burntCells)]];
 }
 if(done){
    prompt=connectionReady(a)?'Catch two seals, then land on the train':s.stamps===3?(d.own?'Save this flight as a postcard':'Try the crucial moment in slow motion'):'Rewind to try a different line';
    hot=false;
 }else if(d.armed&&!hill){
    prompt=swallow?hot?key(jump,'Lift now'):IN.sprint?'Press play, then lift on green':key(jump,'Dive when ready'):buttons?(silk?(lineRide.mask===7?'Tap '+verb:onSilkLine()?'Tap Next or Glide':'Tap Cast'):'Steer, tap or press play'):silk?(padUI?'X cast  ·  A glide':'X cast  ·  Space glide  ·  P resume'):padUI?'Steer with the stick  ·  A to '+verb.toLowerCase():
       a.index===1?'F match  ·  Space jump or glide  ·  P resume':'WASD steer  ·  Space '+verb.toLowerCase()+'  ·  P resume';
 }else if(d.manual&&now-a.score.hit>177&&s.stamps===3&&!s.change)prompt=buttons?'Rewind to try again':padUI?'Hold LT to rewind':'Hold R to rewind';
 else if(!live&&!d.running)prompt=d.foreign?'Play their route or take over':'Drag the timeline or take over';
 else if(live&&s.stamps===0&&a.index===0&&gap>45&&now>1190)prompt='Try rewinding before the turn';
 return {facts,prompt,hot,verb,value,result:now-s.hit<169||done&&s.stamps===3?result:''};
}
function cardInfo(){
 const d=cardDesk,a=d.reel;if(!a)return;
 const end=a.tick===a.act.length;
 const {facts,prompt,hot,verb,value,result}=cardCue(a);
 const touch=touchUI&&!padUI&&(d.manual||d.armed),watch=d.running;
 show('cardStick',touch);show('cardJump',touch);show('cardFire',touch&&(a.index===1||a.act.id==='hill'&&(!a.score.spark||P.state==='glide')||a.index===3&&lineRide.mask!==7));
 setText('cardJump',verb);setText('cardFire',a.act.id==='hill'?P.state==='glide'?'Dive':'Light':a.index===3?(onSilkLine()?'Next':'Cast'):P.match>0?'Throw':'Strike');
 setText('cardResult',result);setText('cardReading',value);
 const ready=hot&&a.act.id==='swallow';
 $('cardPrompt').classList.toggle('hot',hot);
 for(const id of ['cardJump','cardPrompt']){
    $(id).classList.toggle('wingReady',ready);
    $(id).classList.toggle('wingGold',!!(ready&&trip.swoop?.depth<=swoopLow));
 }
 if(d.latest!==prompt){d.latest=prompt;$('cardPrompt').innerHTML=prompt;}
 const pres=$('cardPlay');
 const label=watch?'Pause':end?'Replay':'Play';
 if(label!==pres.getAttribute('aria-label')){
    pres.querySelector('use').setAttribute('href',watch?'#iHold':end?'#iBacktime':'#iPlay');
    pres.setAttribute('aria-label',label);pres.title=label+' (P)';
 }
 const time=cardClockAt(a.tick);
 $('cardSeek').value=String(a.tick);$('cardSeek').setAttribute('aria-valuetext',time);
 $('cardTicks').style.setProperty('--head',100*a.tick/a.act.length+'%');
 setText('cardLabel',d.rewind?'Rewind':d.armed?'Ready':d.manual?(d.slow>0||ready&&a.score.stamps<3?'Slow motion':'In control'):d.foreign?'Received':d.own?'Your flight':'Pilot’s run');
 setText('cardClock',time+' / '+cardClockAt(a.act.length).slice(0,-2));
 setText('cardTake',d.manual||d.armed?'Watch run':connectionReady(a)?'Catch train':end?'Try it':'Take over');
 if(a.act.id==='hill')setText('cardTask',d.connection||a.score.change?'Punch a through ticket on the train roof.':a.act.goal);
 $('cardTake').classList.toggle('taken',d.manual||d.armed);
 $('cardStars').childNodes.forEach((n,i)=>n.classList?.toggle('on',i<a.score.stamps));
 show('cardFacts',d.glass);
 $('postcards').classList.toggle('focusing',!!touch);
 const state=(id,attr,val)=>{const e=$(id);if(e.getAttribute(attr)!==val)e.setAttribute(attr,val);};
 state('cardGlass','aria-pressed',String(d.glass));state('cardGlass','title',(d.glass?'Hide':'Show')+' physics (T)');state('cardGlass','aria-label',d.glass?'Hide physics':'Show physics');
 state('cardSound','aria-label',muted?'Unmute sound':'Mute sound');
 const use=$('cardSound').querySelector('use'),href=muted?'#iMute':'#iSound';if(use.getAttribute('href')!==href)use.setAttribute('href',href);
 if(d.glass){
    const box=$('cardFacts');
    box.classList.toggle('arcs',a.index===3&&onSilkLine());
    if(!box.children.length)box.innerHTML='<strong></strong>'+'<div><span></span><b></b></div>'.repeat(4);
    if(box.firstElementChild.textContent!==facts[0])box.firstElementChild.textContent=facts[0];
    for(let i=1;i<facts.length;i++){
       const row=box.children[i];
       for(let j=0;j<2;j++)if(row.children[j].textContent!==facts[i][j])row.children[j].textContent=facts[i][j];
    }
 }
}
