/* The Borrowed Second. Watching the stored actors costs no simulation
   steps. Gold changes a single input. Take over replaces all the hands
   from the chosen tick until that particular strike is settled. */
let hourReader=null;
const hourHolding=()=>mode==='noonEcho'&&['drive','ready'].includes(hourReader?.phase);
const hourWatching=()=>mode==='noonEcho'&&['watch','still','done'].includes(hourReader?.phase);
const hourCursor=a=>clamp(Math.floor(a.at),0,a.reel.len);
const hourNeedle=a=>a.analysis.probes[hourCursor(a)]||'';
function hourStudyOpen(index=-1){
 if(mode!=='noon')return;
 const reel=index<0?hourLast(trip.noon):hourDrill(hourDesk.level,index);
 if(!reel)return;
 hourReader={index,page:hourDesk.page,level:hourDesk.level,slow:.5,
    marks:Array(hourStrokes.length).fill(''),over:false,tall:0,lens:{...CAM},art:liveT};
 switchTo('noonEcho');startSound();
 hourStudyLoad(reel,index);
}
function hourStudyNext(index){
 const a=hourReader;
 if(!hourWatching()||a.index<0)return;
 const i=(index+hourStrokes.length)%hourStrokes.length;
 const reel=hourDrill(a.level,i);
 if(reel){clearHands();hourStudyLoad(reel,i);}
}
function hourStudyLoad(reel,index){
 const a=hourReader;
 Object.assign(a,{reel,index,at:0,selected:false,run:null,analysis:hourTrace(reel),
    phase:'watch',acc:0,tempo:0,tone:'',trial:0,holds:0,orbit:0,drag:null,pathAt:-1,path:null});
 hourStudyMarks();
 $('echoSeek').max=reel.len;
 setText('echoTitle',noonAttacks[reel.kind].name);
 $('echoWill').replaceChildren();$('echoWatch').focus({preventScroll:true});
 hourStudyDisplay('watch');hourStudyFrame(0);
}
function hourStudyMarks(){
 const a=hourReader;
 $('echoMarks').innerHTML=a.index<0?'':a.marks.map((m,i)=>{
    const fill=m==='gold'?'#ffcf6e':m==='blue'?'#7ce4ea':'#132840';
    const edge=a.index===i?'#fffbd4':'#e9bd78';
    return '<circle transform="rotate('+i*60+')" cx="0" cy="-23" r="'+(a.index===i?4.7:3.3)+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="1.4"/>';
 }).join('');
}
function hourStudyClose(){
 const a=hourReader;
 if(!a||mode!=='noonEcho')return;
 hourReader=null;liveT=a.art;noonQuiet();clearHands();
 Object.assign(CAM,a.lens);noonLens.owner=null;
 document.body.classList.remove('hourTaking');
 // Restore the original lens and island before putting the letter back.
 switchTo('play');moveCamera(1);draw(0);
 noonPaper(a.page);
 if(a.page==='result'&&hourDesk.level!==a.level){
    hourDesk.level=a.level;hourOptions();
 }
 $(a.index>=0?'hourSchool':'hourStudyOpen')?.focus({preventScroll:true});
}
function hourStudyDisplay(phase){
 const a=hourReader;a.phase=phase;
 const live=hourHolding(),view=hourWatching();
 const panel=$('hourStudy');
 panel.classList.toggle('driving',live);
 panel.classList.toggle('forking',phase==='insert');
 panel.classList.toggle('finished',phase==='done');
 panel.classList.remove('gold','blue');
 document.body.classList.toggle('hourTaking',live);
 document.body.classList.toggle('noonLive',live);
 show('hud',live);show('noonHUD',live);
 show('echoTable',!live);show('echoSplash',phase==='ready');
 show('echoLine',view);show('echoFoot',view);
 show('echoWide',view);show('echoNext',view&&a.index>=0);show('echoShow',view&&a.index>=0);
 if(live){stampInk=bowKeys='';a.drag=null;}
 const label=a.index>=0?noonRules[a.level].name+'  ·  Stroke '+(a.index+1)+'/6':'The borrowed second';
 setText('echoStep',live?'Your turn':phase==='insert'?a.run.demo?'Example  ·  '+(a.index+1)+'/6':'A different ending':label);
 hourStudyLabels();
}
function hourStudyLabels(){
 const a=hourReader;
 if(!a)return;
 const pad=padUI;
 const word=(id,x,k)=>setText(id,(pad?k+'  ·  ':'')+x);
 word('echoExit',a.index>=0?'Dial':'Back','Menu');
 word('echoNext','Next','↓');
 word('echoShow','Example','LT');
 word('echoWide',a.over?'Low view':'Overhead','RB');
 $('echoWide').setAttribute('aria-pressed',String(a.over));
 word('echoWatch',a.phase==='watch'?'Pause':a.phase==='done'||a.at>=a.reel.len?'Replay':'Play','A');
 word('echoRate',a.slow===1?'1×':a.slow===.5?'½×':'¼×','LB');
 const t=a.analysis,canReturn=!t.done||t.bands.some(b=>b.tag==='gold');
 word('echoFind',canReturn?'Find return':t.bands.length?'Find slip':'See hit','Y');
 word('echoTry',!pad&&!touchUI?'K  ·  Slip':'Slip','B');
 word('echoDrive','Take over','X');
}
function hourStudySeek(tick,selected=true){
 const a=hourReader;
 if(!a)return;
 clearHands();
 a.at=clamp(tick,0,a.reel.len);a.selected=selected;a.run=null;
 a.tone='';a.acc=0;hourStudyDisplay('still');
}
function hourStudyToggle(){
 const a=hourReader;
 if(a.phase==='watch'){hourStudySeek(a.at);return;}
 if(a.phase==='done'||a.at>=a.reel.len)hourStudySeek(0,false);
 a.selected=false;hourStudyDisplay('watch');
}
function hourStudyRate(){
 const a=hourReader;
 a.slow=a.slow===1?.25:a.slow===.5?1:.5;
 hourStudyLabels();
}
function hourStudyBands(){
 const a=hourReader,bands=a.analysis.bands,len=a.reel.len;
 $('echoWill').innerHTML=bands.map(b=>`<i class="${b.tag}" style="left:${b.from*100/len}%;width:${(b.to-b.from)*100/len}%"></i>`).join('');
 if(a.analysis.done)hourStudyLabels();
}
function hourStudyFind(){
 const a=hourReader,t=a.analysis;
 if(!t.done){t.step(a.reel.len);hourStudyBands();}
 const b=t.bands.findLast(b=>b.tag==='gold')||t.bands.at(-1);
 hourStudySeek(b?Math.floor((b.from+b.to-1)/2):a.reel.len);
}
function hourStudyTake(insert,demo=false){
 const a=hourReader;
 if(!a||!hourWatching()||demo&&a.index<0)return;
 if(insert&&(a.phase==='done'||a.at>=a.reel.len)){
    hourStudyFind();return;
 }
 const start=insert?Math.min(hourCursor(a),a.reel.len-1):
    !demo&&a.selected&&a.at<a.reel.len?hourCursor(a):a.reel.start;
 clearHands();a.at=start;a.acc=0;a.selected=false;
 a.run=hourFork(a.reel,start);a.run.insert=insert;a.run.demo=demo;
 if(!demo)a.trial++;
 a.tone='';
 a.tempo=.82;
 hourStudyDisplay(insert||demo?'insert':'ready');
 canvas.focus({preventScroll:true});
 if(insert)hourStudyAdvance(1);
}
function hourStudyAdvance(steps){
 const a=hourReader,run=a.run,live=a.phase==='drive';
 for(let j=0;j<steps&&run&&!run.ready;j++){
    const next=live?IN:run.demo?hourExample(run):null;
    const firing=run.insert&&run.at===run.from;
    const count=run.events.length;
    hourPlayTick(run,next,firing);
    if(live)IN.wing=IN.jump=IN.grab=IN.drop=IN.slash=IN.gust=0;
    a.at=Math.min(a.reel.len,run.at);
    if(!muted){
       for(let i=count;i<run.events.length;i++){
          const k=run.events[i].k;
          if(['step','parry','dodge','hurt','burst','draw','crown'].includes(k))hourBand(()=>noonNote(k,run.frame.n));
          if(k==='upstroke')sfx('open');
       }
    }
 }
 if(run?.ready){
    if(run.answer==='returned')a.holds++;
    if(a.index>=0&&!run.demo){
       if(run.answer==='returned')a.marks[a.index]='gold';
       else if(!a.marks[a.index]&&['slipped','clear','broken'].includes(run.answer))a.marks[a.index]='blue';
       hourStudyMarks();
    }
    clearHands();hourStudyDisplay('done');
 }
}
function hourStudyCue(){
 const a=hourReader,r=a.reel,at=hourCursor(a),now=hourNeedle(a);
 let title='',tip='';
 if(a.phase==='done'){
    const run=a.run,answer=run.answer;
    title=({returned:'Sent back',slipped:'Safe slip',broken:'Seal broken',hit:'Hit again',clear:'Clear of the strike',late:'Out of time'})[answer];
    if(answer==='returned'){
       tip='A perfect return. '+(a.holds>1?a.holds+' in this practice.':'Try the same move at full speed.');
    }else if(answer==='slipped')tip='Wait a little longer to send it back.';
    else if(answer==='broken')tip='Your arrow caught the clasp first.';
    else if(answer==='clear')tip='You moved beyond its reach.';
    else{
       const gold=a.analysis.bands.findLast(b=>b.tag==='gold');
       const early=run.insert&&gold&&run.pressed>=0&&run.pressed<gold.from;
       tip=early?'Slip '+Math.round((gold.from-run.pressed)*1000/120)+' ms later to reach gold.':noonAttacks[r.kind].tip+'.';
    }
    if(run.demo)tip=answer==='clear'?'Try it with Take over.':'Try a different route with Take over.';
    else if(a.index>=0&&a.marks[a.index]&&['returned','slipped','clear','broken'].includes(answer)){
       const done=a.marks.filter(Boolean).length,all=a.marks.every(x=>x==='gold');
       tip=all?'Six perfect returns. Head to the dial for the duel.':done===6?
          'All six clear. Turn the blue strokes gold with a perfect return.':
          done+' of 6 clear. '+(answer==='returned'?'Try the next stroke.':'Slip on gold to return the strike.');
    }
 }else if(a.phase==='insert'){
    if(a.run.demo)[title,tip]=hourExampleCue(a.run);
    else{
       title=a.run.answer==='returned'?'Returned':'Your slip';
       tip='One different move';
    }
 }else if(at===r.len){
    title='The point of impact';
    tip=a.analysis.bands.some(b=>b.tag==='gold')?'Find the gold moment, then press Slip.':noonAttacks[r.kind].tip+'. Try taking over.';
 }else if(now==='gold'){
    title='Return now';tip='Slip to send the light back.';
 }else if(now==='blue'){
    title='Safe to slip';tip=a.analysis.bands.some(b=>b.tag==='gold'&&b.to>at)?'Wait for gold to send it back.':'Slip now to avoid the strike.';
 }else{
    title=noonAttacks[r.kind].tip;
    const t=a.analysis;
    tip=t.done&&!t.bands.length?'Slip was unavailable. Take over and move earlier.':
       t.done&&!t.bands.some(b=>b.tag==='gold')?'Slip on blue to dodge. Take over to change course.':
       a.index>=0?'Take over to move, or use Slip on gold.':'Slip on gold to return the strike.';
 }
 const root=$('hourStudy');
 root.classList.toggle('gold',now==='gold'||a.phase==='done'&&a.run.answer==='returned');
 root.classList.toggle('blue',now==='blue');
 if(a.phase==='watch'&&now==='gold'&&a.tone!=='gold')hourBand(()=>noonNote('draw',r.frames[at].n));
 a.tone=now;
 setText('echoHeadline',title);setText('echoHint',tip);
 setText('echoBefore',((r.len-at)/120).toFixed(2)+' s');
 $('echoSeek').value=at;
 $('echoSeek').setAttribute('aria-valuetext',((r.len-at)/120).toFixed(2)+' seconds before impact'+(now==='gold'?', return now':''));
 $('echoPin').style.left=100*at/r.len+'%';
}
function hourStudyFrame(dt){
 const a=hourReader;
 if(!a)return;
 if(!a.analysis.done){
    a.analysis.step(8);hourStudyBands();
 }
 if(a.phase==='watch'){
    a.at+=dt*a.slow*120;
    if(a.at>=a.reel.len)hourStudySeek(a.reel.len,false);
 }else if(a.phase==='ready'){
    a.tempo-=dt;
    setText('echoSplash',a.tempo>.42?'Ready':'Take over');
    if(a.tempo<=0)hourStudyDisplay('drive');
 }else if(a.phase==='drive'||a.phase==='insert'){
    const free=a.phase==='drive';
    if(free)noonRead(controller.frame,a.run.frame.p);
    const tempo=a.run.demo&&a.run.at>a.reel.len+53?1:a.slow;
    a.acc+=dt*(free?1:tempo)*120;
    const ticks=Math.floor(a.acc);a.acc-=ticks;
    hourStudyAdvance(Math.min(ticks,16));
 }
 const at=hourCursor(a),sample=a.run?.stop||a.run?.frame||a.reel.frames[at];
 const live=hourHolding();
 a.tall=CALM?+a.over:damp(a.tall,+a.over,10,dt);
 if(!live)hourStudyCue();
 if(hourWatching()&&a.phase!=='done'&&hourNeedle(a)&&a.pathAt!==at){
    a.pathAt=at;a.path=hourPath(a.reel,at);
 }
 $('echoNeedle').setAttribute('transform','rotate('+at*360/a.reel.len+')');
 hourWith(sample,n=>{
    if(live){noonCamera(n,dt);noonHud(n);}
    else hourStudyCamera(n,a);
    const step=live?dt:a.phase==='done'||a.phase==='still'?0:dt*a.slow;
    liveT=a.art+sample.clock-a.reel.clock;
    draw(step);
 });
}
function hourStudyBlur(){
 if(!hourReader)return;
 if(hourReader.phase==='watch')hourStudySeek(hourReader.at,false);
 else if(hourHolding()||hourReader.phase==='insert')hourStudySeek(hourReader.run.from);
 clearHands();
}

function hourExampleCue(run){
 const t=run.at-run.from,until=run.reel.len-run.at;
 const [jump,beat,shot,rain,right,left]=padUI?['A','Y','X','LB','Stick right','Stick left']:
    touchUI?['Jump','Beat','Bow','Rain','Stick right','Stick left']:
    ['Space','E','J','R','D','Shift + A'];
 switch(run.reel.kind){
    case 'paw':return t<84?['Draw on the move',right+'  ·  Hold '+shot]:
       ['Release on white','Let go of '+shot+' to strike the clasp.'];
    case 'roar':return until>56?['Watch the ring','Let it draw close.']:['Jump the ring',jump+'  ·  One jump is enough.'];
    case 'ray':return until>88?['Wait for the sun lance','A thin line tracks your feet.']:
       ['Run across the stripe',left+'  ·  Move as the light locks.'];
    case 'teeth':return t<54?['Run past the suns',right+'  ·  Stay ahead of the gold.']:
       ['Call down Sunfall',rain+'  ·  Spend a full sun while you move.'];
    case 'scythe':case 'eclipse':{
       const early=run.reel.kind==='eclipse',at=early?t:135-until;
       if(at<0)return ['Watch the sweep','Give the hand time to swing.'];
       if(at<(early?33:29))return ['Jump',jump+'  ·  Leave the sand.'];
       if(at<(early?68:55))return ['Unfold the letter',jump+' again  ·  Start gliding.'];
       return ['Beat your wings',beat+'  ·  Pull up over the light.'];
    }
 }
}
