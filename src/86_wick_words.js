/* Read the clerk's own sentence from each chosen mark. The hand rests
   for the line after a last counter and before the next steering cue. */
function wickFlightWords(f){
 const {q}=f,t=q.time,phase=Math.min(2,q.phase),i=6*phase;
 const v=wickVoice(q.names[phase]),k=q.knots[q.next],prior=q.knots[q.next-1];
 const beat=wickAim(q),moth=!!(beat?.show&&k.cut),age=(q.tick-q.last)/120;
 const title=t<-1.007,turn=q.next>0&&q.next%6===0;
 const section=turn?q.next/6-1:-1,bar=t-section*20.5;
 const voice=turn&&bar>=18.053&&bar<(section===2?22.035:21.221);
 const waiting=!!(turn&&bar>=17.52&&bar<21.232);
 const ticket=t>=-1.145&&t<61.34;
 show('wickTicket',ticket);show('wickHands',wickPlayable(q));
 show('wickSkyTitle',title);show('wickVoice',voice);
 if(title){
    const a=$('wickSkyTitle');
    a.firstElementChild.textContent='Epilogue  ·  Mount Quire';
    a.lastElementChild.textContent='A light to take home';
    a.style.opacity=CALM?1:ss(-3.89,-3.419,t)*ss(-1.007,-1.551,t);
 }
 if(voice){
    const id=q.names[section];
    const line=id==='surf'&&journal.wick?.wake?'I’d know that bell in any weather.':wickVoice(id).line;
    setText('wickVoice','“'+line+'”');
    $('wickVoice').style.opacity=CALM?1:ss(18.053,18.313,bar)*(section===2?ss(22.035,21.618,bar):ss(21.221,20.87,bar));
 }
 if(ticket){
    if(f.stamp!==phase){
       $('wickFlightSeal').innerHTML=wickSeal(v);
       setText('wickFrom',v.title);f.stamp=phase;
    }
    setText('wickLeg',(q.assist?'Guided ': 'Leg ')+(phase+1)+'/3  ·  '+q.score+' / 36');
    const marks=$('wickKnots');
    for(let j=0;j<6;j++){
       const n=q.marks[i+j],e=marks.children[j];
       const c=(q.knots[i+j].cut?'cut ':'')+(['miss','catch','perfect'][n]||'');
       if(e.className!==c)e.className=c;
    }
    marks.setAttribute('aria-label',q.marks.slice(i,i+6).filter(Boolean).length+' of 6 caught this leg');
 }
 const label=ticket&&age<1.385;
 show('wickReward',label);
 if(label){
    const n=q.marks[q.next-1];
    const gain=!n?(prior.cut?'Moth slipped past':'Just wide'):n===2?(prior.cut?'Silver return':'Perfect')+'  +2':(prior.cut?'Returned':'Caught')+'  +1';
    setText('wickReward',gain+(n&&q.streak>=3?'   ·   '+q.streak+' in a row':''));
    $('wickReward').style.opacity=CALM?1:ss(1.385,.982,age);
    $('wickReward').style.transform='translateY('+(CALM?0:5*ss(.289,0,age))+'px)';
 }
 const control=wickPlayable(q)&&!waiting&&q.next<18;
 show('wickInput',control);
 if(control){
    const button=$('wickAction'),now=beat.now,open=beat.soon,first=q.next===0;
    const touch=touchUI&&!padUI;
    const steer=touch?'Drag on the left':padUI?'Move the stick':'A / D';
    const side=k.x-q.x-q.vx*.095;
    const pointing=side<-1.671?'←':side>1.671?'→':'';
    const turn=pointing&&(beat.show||first)&&!moth&&!k.cut;
    const message=moth?now?'Now!':open?'Return on silver':q.next<4?'Moth! Match the rings':'Watch the rings':
       first&&!q.assist?steer+(touch?' to steer':'  ·  Fly through the star'):
       turn&&!q.assist?(side<0?'←  Steer left':'Steer right  →'):q.assist?'Guided flight':'';
    setText('wickInstruction',message);
    button.firstElementChild.textContent=padUI?'A':'E';
    const action=moth?now?'Return!':open?'Return':'Wait':touch?'Beat':'Wingbeat';
    const el=button.lastElementChild;if(el.textContent!==action)el.textContent=action;
    const c=moth?now?'silver':open?'open':'wait':q.wing?'rest':'';
    if(button.className!==c)button.className=c;
    if(q.wing)button.style.setProperty('--return',(100-q.wing*100/129)+'%');
 }
 const box=ss(-.916,-2.367,t)+ss(62.412,64.517,t);
 $('wickShade').style.setProperty('--bars',CALM?'0':(Math.min(4.689,3.239*camera.aspect)*box).toFixed(2)+'vh');
 $('wickIris').style.opacity=CALM?0:Math.max(ss(66.26,66.8,t),ss(-3.436,-3.85,t)*.69);
}
