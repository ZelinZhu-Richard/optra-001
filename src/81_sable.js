/* A Bell for Three. On the same return ticket as Pale Finch. A direct
   visit is also available in CALM, with neither approach nor departure. */
const sableReply=['I','was','with','you','all','along.'];
function sableTicket(){
 const w=journal.wick?.wake;
 if(w?.lamps!==7||!hasGift('kite')||starBlocked()||passage||isHeronZone())return '';
 const ok=sableAccess();
 return `<button class="wakePass starCall" data-sable-bells ${ok?'':'disabled'}>
    <svg viewBox="0 0 70 62" aria-hidden="true">
      <circle fill="#192344" cx="33" cy="31" r="28"/>
      <path fill="none" stroke="#8bdac7" stroke-width="2" d="M11 20 Q31 48 56 20 M33 6 V21 M18 16 V33 M48 16 V33"/>
      ${[18,33,48].map(x=>`<g transform="translate(${x} ${x===33?22:34})">
         <circle r="3.2" cy="5" fill="#fa6437"/>
         <path fill="#ffd069" d="M-8 4 C-4 0 -7 -9 0 -9 S4 0 8 4Z"/>
         <path d="M-4 -1 L4 -1" stroke="#c56028" stroke-width="2"/>
      </g>`).join('')}
    </svg>
    <span><small>${w.reply?'Sable  ·  '+(w.reply-1)+' of 3 stars':'An answer from Sable'}</small>
      <b>A Bell for Three</b><span>${ok?'Visit Sable  ·  Ring three bells with your echoes':'Stand on steady ground to visit Sable'}</span></span>
    <svg><use href="#iArrow"/></svg>
 </button>`;
}
function sableHint(q,pad,touch){
 const s=q.isle;
 const say=(text,mode='')=>({text,mode});
 const jump=touch?'Jump':pad?'A':'Space',bell=touch?'Ring':pad?'Y':'E';
 if(s.drop)return say('Sable  ·  A Bell for Three');
 if(s.sail)return say(s.sail<722?(touch?'Beat your wings':jump+'   Beat your wings'):'Pale Finch');
 if(s.finish){
    if(!q.calm&&s.finish<188)return say(s.score===7?'Three golden voices':'Hear them together','won');
    if(!q.calm&&s.finish<=509)return say('A reply from Sable','won');
    return say(touch?'Fly to Pale Finch':bell+'   Fly to Pale Finch','jump');
 }
 if(s.lit===7)return say('Your echoes are coming');
 if(s.reel)return say(s.misstep?'Back to the clock':s.lit===s.score?'Golden echo!':'Echo saved','won');
 if(s.near>=0){
    const last=s.traces.length===2;
    return say(touch?(last?'Ring together':'Ring to leave an echo'):bell+(last?'   Ring together':'   Leave an echo'),'jump');
 }
 const i=sableNext(s);
 const name=['left','upper','right'][i],dir=['left','up','right'][i];
 if(s.beat)return say('A star!  Ring the bell','won');
 if(s.take&&P.state!=='ground')return say('Land in a circle');
 if(s.take&&horiz(P,sableOrigin)<3.52)return say(touch?'Jump for a star':jump+'   Jump for a star');
 if(s.take&&horiz(P,sableOrigin)>4&&sableBells.some(b=>horiz(P,b)<2.48&&s.lit&b.bit))return say('Try the '+name+' bell');
 if(!s.take&&s.traces.length===0&&s.time<272)return say(touch?'Drag to any bell':pad?'Stick   Run to any bell':'A   W   D     Run to a bell');
 if(s.take&&horiz(P,sableOrigin)>3.33&&sableBells.some(a=>!(s.lit&a.bit)&&horiz(P,a)<4.78))return say(touch?'Ring in the circle':bell+'   Ring in the circle');
 const aim=touch?'Drag '+dir:pad?'Stick '+dir:['A','W','D'][i];
 return say(aim+'   '+(s.traces.length===2?'Last bell':'To the '+name+' bell'));
}
function sableGuide(q){
 const s=q.isle,lead=$('starLead'),row=$('northLetters'),page=$('northPage');
 const touch=touchHints()&&!padUI,word=sableHint(q,padUI,touch);
 document.body.classList.add('sableBack');
 lead.hidden=false;
 if(lead.dataset.cue!==word.mode)lead.dataset.cue=word.mode;
 setText('starWord',word.text);
 setText('starBail',touch?'':key('Q','Land')+'   Land at Pale Finch');
 const sail=s.sail>0,done=s.finish>0&&(q.calm||s.finish>509);
 if(touchUI){
    const free=!s.reel&&!s.drop&&s.lit!==7;
    show('pGrab',!sail&&(done||free));show('pDrop',true);
    show('pJump',free||sail&&s.sail<731);
    setText('pJump',sail?'Beat':'Jump');setText('pDrop','Land');
    setText('pGrab',done?'Fly':'Ring');
    $('pGrab').dataset.starCue=done||s.near>=0?'gold':'';
    $('pJump').dataset.starCue=!sail&&free&&s.take&&horiz(P,sableOrigin)<3.52?'gold':'';
 }
 const posted=s.finish>0||s.lit!==7?s.lit:s.lit^(1<<s.last);
 const ref=['bells',posted,s.score,!!s.drop,!!s.finish,sail].join('.');
 if(page.dataset.words===ref)return;
 page.dataset.words=ref;
 row.hidden=!!s.drop||sail;
 setText('northLine',s.drop?'':sail?'The journey home':s.finish?'A reply from Sable':
    posted?'Echoes   '+starCount(posted)+' / 2':'A Bell for Three');
 const words=[];
 for(let j=0;j<6;j++){
    const k=1<<(j>>1),a=row.children[j];
    a.textContent=posted&k?sableReply[j]:j%2?'·':'✦';
    a.className=posted&k?(s.score&k?'shining':'inked'):'';
    if(posted&k)words.push(sableReply[j]);
 }
 row.setAttribute('aria-label',starCount(posted)+' of 3 bells. '+words.join(' '));
}
function sableChart(q){
 const s=q.isle;
 if(s.sail){
    $('wingPlan').setAttribute('aria-label','Pale Finch and its folded heron');
    drawFinchPlan();
 }else sablePlan(s);
 $('wingLetter').innerHTML=`<div class="cap">Sable   ·   ${starCount(s.score)} of 3 stars</div>
 <h3>A Bell for Three</h3>
 ${s.finish?'<p>“I was with you all along.”</p>':'<p>Run from the clock to any bell. Press <b>'+key('E','Ring')+'</b> in its circle to leave an echo. It repeats your last ten seconds when you move, then waits on the rope. Ring all three to hear the reply.</p>'}
 <p>${s.sail?'Lean left or right. Beat your wings with <b>'+key('Space','Beat')+'</b>.':
   'For gold, jump through each star with <b>'+key('Space','Jump')+'</b> on the way to its bell.'}</p>
 <p>Your journey saves on the pier at Pale Finch. Echoes last one visit.</p>
 <button class="go" data-finch="touchdown">Land at Pale Finch <svg><use href="#iArrow"/></svg></button>
 ${s.sail?'':'<button class="alt" data-finch="reprise">Start the bells again</button>'}`;
}
function sablePlan(s){
 const a=$('wingPlan'),c=a.getContext('2d');
 a.setAttribute('aria-label','Three bells around a clock. Left, ahead, right.');
 c.save();c.clearRect(0,0,a.width,a.height);c.scale(a.width/940,a.height/888);
 const line=(x,z,u,v,ink,w)=>{
    c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=ink;c.stroke();
 };
 const disc=(x,z,r,ink)=>{
    c.beginPath();c.arc(x,z,r,0,TAU);c.fillStyle=ink;c.fill();
 };
 const text=(x,z,t,col)=>{
    c.font='700 28px Body';c.textAlign='center';c.fillStyle=col;c.fillText(t,x,z);
 };
 const dark='#123c50',red='#b33223',sun='#ffc553',teal='#137475';
 disc(470,563,422,'#4795972b');disc(470,563,305,'#fff7dfba');
 for(const b of sableBells){
    const x=470+b.u*303,z=563+b.v*303,ink=(s.lit&b.bit)?teal:dark;
    line(470,563,x,z,ink,7);
    disc(x,z,75,ink);disc(x,z,60,(s.score&b.bit)?sun:'#fff1c9');
    text(x,z+9,s.lit&b.bit?'✓':b.u===0?'↑':b.u<0?'←':'→',ink);
    text((470+x)*.5,(563+z)*.5+12,'✦',red);
 }
 disc(470,563,54,dark);text(470,573,'XII',sun);
 for(const a of s.traces)for(let i=1;i<a.frames.length;i+=5){
    const p=sableAt(a,i);disc(470+(p.x+112)*40.9,563+(p.z-324)*40.9,5,teal);
 }
 disc(470+(P.x+112)*40.9,563+(P.z-324)*40.9,16,red);
 c.restore();
}
function sableSound(event,s,i){
 hillVoices(()=>{
    const note=k=>[155.563,207.652,246.942][k];
    if(event==='record'||event==='answer'||event==='hold'){
       bronzeNote(note(i??s.last),event==='answer'?.31:.62);
       noise(.401,.059,'bandpass',1107,219,.75);
    }else if(event==='chord'){
       for(let k=0;k<3;k++)bronzeNote(note(k),.49,.047*k);
       noise(2.745,.093,'bandpass',268,1862,.752);
    }else if(event==='rise'||event==='spark'){
       tine(event==='rise'?622.254:note(i)*4,.051,.012,1.33);
       replyCallVoice(i===0||s.finish===117,false);
    }else if(event==='back'||event==='rescue'){
       noise(.663,.081,'bandpass',1242,223,.617);
    }else if(event==='start'||event==='leave'){
       noise(1.774,.099,'bandpass',172,1483,.781);
       bronzeNote(103.826,.65);
    }else if(event==='pier')sfx('land',P.x,P.y,P.z,.56);
 });
}
onSable=(event,s,i)=>{
 if(event==='start'){
    if(!s.direct)otherStartCamera(unsent.crossing);
    clearHands();afterDark=0;saveRun();
 }else if(event==='chord')saveRun();
 sableSound(event,s,i);
};
