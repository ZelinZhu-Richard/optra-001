function crewArchiveTitle(q){
 const w=q.archive,p=q.port.log.archive;
 if(w.mode==='hunt')return 'Wax clasps  ·  '+crewCountBits(w.seal)+' / 4';
 if(w.mode==='open')return 'Clock unlocked';
 if(w.mode==='duel')return 'Orla  ·  The last minute';
 if(p.clears){
    const duel=p.duels[q.level],race=p.sprints[q.level];
    return (duel?'Orla  ·  '+crewTime(duel):'Orla')+'  /  Midnight Run'+(race?'  ·  '+crewTime(race):'');
 }
 return p.seal===15?'Meet Orla':p.seal?'Wax clasps  ·  '+crewCountBits(p.seal)+' / 4':'A ride with Aster';
}
function crewArchiveDoor(q,atlas=false){
 const w=q.archive,c=q.port;
 const riding=w.mode!=='idle';
 const back=riding&&!w.line;
 const title=back?'Back to First Ferry':'The Walking Archive';
 const block=c.reward||c.threat&&!back||w.line||w.mode==='duel';
 if(!atlas)return crewButton('archive',title,'octavo','crSaddleDoor',block?'disabled':'');
 return crewButton('archive','<i>'+crewIcon('octavo')+'</i><span><b>'+title+'</b><em>'+crewArchiveTitle(q)+'</em></span>'+crewIcon('right'),
    '','crGoal crFinal crOctavoDoor',block?'disabled':'');
}
function crewArchiveStory(q,k){
 const w=q.archive,p=q.port.log.archive;
 const hand=padUI?'your D-pad direction':touchUI?'your portrait':'Z';
 const shoot=padUI?'X':touchUI?'Volley':'J';
 const slot=padUI?'the D-pad':touchUI?'the portraits':'1–4';
 if(k==='archive'){
    if(p.clears)return [['The Walking Archive','The sorting floor is open.','archiveWide']];
    if(p.seal===15)return [['The clock is free','Meet Orla on the sorting floor. Walk to the envelope in the centre and wind the clock.','archiveTop']];
    const lesson=['Ride with Aster',(crewHartRank(q.book)?'':'Octavo remembers Aster. Ride his echo. ')+'Hold '+shoot+' to fire at the four clasps. Match '+slot+' for extra damage. Jump the red rings.','archiveWax'];
    return p.seen?[
       ['The Walking Archive',crewCountBits(p.seal)+' of 4 clasps broken. Aster can run on water in Octavo’s wake.','archiveWide'],lesson
    ]:[
       ['Mara','See that post office walking on the sea? That’s Octavo. When the flood came, Mum put me on the last ferry and ran back to stop its clock.','archiveWide'],
       ['Forty-eight seconds','She held back the tide for us. But she keeps living those same forty-eight seconds. She still thinks I’m six.','archiveFace'],
       ['Mara','I’m sixty-three today. I’ve written to her on every birthday. Would you take her these? All fifty-seven, please.','archiveWharf'],
       lesson
    ];
 }
 if(k==='clock'){
    const lesson=['Keeper of the lost minute','Your strikes come back in the second phase. Tap '+hand+' when a dial turns gold to turn the echo against Orla.','archiveGuard'];
    if(p.clears)return [['Orla','Another round? Mind the long hand. I’ve just had it sharpened.','archiveKeeper'],lesson];
    return [
       ['Orla','Take your hand off that key. The last boat is still out there. If it strikes twelve, the sea will take my little girl.','archiveKeeper'],
       [crewBio(crewLead(q)).name,'She made it across. I’ve got fifty-seven letters to prove it.','self'],
       ['Orla','Then how come I can still see her waving?','archiveKeeper'],lesson
    ];
 }
 if(k==='birthday'){
    const prize=['The spare second','After a perfect dodge, tap '+hand+' to have your partner call back your last hit. It works on both shores.','archiveHome'];
    if(w.result?.run){
       const result=w.result,time=crewTime(result.run);
       const faster=!result.prior||result.run<result.prior;
       const score=faster?'Your fastest crossing.':'Your record is '+crewTime(result.prior)+'.';
       return [
          ['Midnight Run  ·  '+time,score+' You caught '+w.saved+(w.saved===1?' echo':' echoes')+' and won the duel in '+crewTime(result.time)+'.','archiveLetters'],
          result.wings?['Wings of Dawn','Orla made Aster a pair of folding wings from two broken clock hands. They open when he leaps or charges.','archiveWings']:
          crewHasDawn(p)?['Orla','You’re faster than the second hand. Do you think you could teach me?','archiveMother']:
          ['One more minute','Beat two minutes on the full crossing to earn the Wings of Dawn for Aster. You can try again at First Ferry.','archiveHome']
       ];
    }
    if(!w.result?.first)return [
       ['Orla','Forty-eight seconds used to be all the time in the world. These days we can barely get the kettle on.','archiveMother'],prize
    ];
    return [
       ['Midnight','Fifty-seven cards, each addressed in the same hand. The first is in crayon.','archiveLetters'],
       ['Orla','Excuse me. Have you seen a little girl? Red coat. Both mittens on the wrong hands.','archiveMother'],
       ['Mara','You put them on me like that.','archiveDaughter'],
       ['Orla','Mara?','archiveHands'],
       ['Mara','I kept the coat. Had to let the sleeves out a bit.','archiveDaughter'],
       ['Orla','Oh, my love. Look how tall you are.','archiveHug'],
       prize
    ];
 }
 return [];
}
// A short title occupies the water below the rider during the forced
// crossing. The action HUD returns on the approach to the landing.
function crewArchiveCaption(q,u){
 const {c,x,w,h,scale:s}=u,story=q.archive,l=story.line;
 const t=l.age/l.span,fade=ss(.019,.164,t)*ss(.674,.512,t);
 if(fade===0)return;
 const launch=l.kind==='launch',board=l.kind==='board';
 const chapter=board?'OCTAVO':launch&&!l.dive?'FIRST FERRY':'BELLWATER';
 const title=board?'The Sorting Floor':launch?l.dive?'Into the Wake':'The Walking Archive':'First Ferry';
 const y=.805*h+12*(1-ss(.028,.418,t));
 const size=Math.min(44.55*s,w*.066,h*.068);
 const span=Math.min(146*s,.24*w)*ss(.022,.379,t);
 c.save();c.globalAlpha=fade;
 const dark=c.createLinearGradient(0,.599*h,0,.936*h);
 dark.addColorStop(0,'#05152900');dark.addColorStop(.758,'#08132693');dark.addColorStop(1,'#07162bbd');
 c.fillStyle=dark;c.fillRect(0,.599*h,w,.401*h);
 const cap=y-.922*size-8,across=55*s+4;
 const racing=story.race&&story.runAt!=null;
 const caption=racing?crewTime(q.real-story.runAt):chapter;
 for(const sign of [-1,1]){
    const a=x+sign*across;
    c.beginPath();c.moveTo(a,cap);c.lineTo(a+sign*span*.543,cap);
    c.lineWidth=1.019;c.strokeStyle='#ffde95c2';c.stroke();
    crewLozenge(c,a,cap,2.715*s,3.617*s,'#ffe49d','#ffdb80');
 }
 crewLabel(c,caption,x,cap,Math.max(10.4,12.4*s),crewHUDGold,'center','Body',700,.8,across*1.743);
 crewLabel(c,title,x,y,size,crewHUDPaper,'center','Deck',600,.563,w*.846);
 c.restore();
}

function crewArchiveHUD(q,d,u,x,y,room){
 const w=q.archive,a=crewLead(q),{c,scale:s,touch,compact}=u;
 const hunt=w.mode==='hunt',line=w.line;
 let title='THE WALKING ARCHIVE',label=crewArchiveTitle(q),tip='';
 const target=hunt?crewArchiveNearest(q):w.pose;
 if(line){
    label=line.kind==='launch'?'Into the wake':line.kind==='board'?'The sorting floor':'First Ferry';
 }else if(hunt){
    tip=(padUI?'X':touch?'Volley':'Hold J')+'  ·  '+(padUI?'A':touch?'Bound':'Space')+' to jump the rings';
 }else if(w.mode==='open'){
    const top=crewArchiveHere(q);
    label=top?'Wind the clock':'Board Octavo';
    tip=top?'Stand on the envelope':'Ride close and catch the line';
 }else if(w.mode==='home'||w.mode==='last'){
    label='The first minute';
    tip='Visit Mara at the envelope';
 }else if(w.mode==='duel'){
    title='SORTING FLOOR';label=crewTime(q.t-w.duelAt,true);
    if(w.memory?.count===3){title='DUET BLOCKED';label='Heavy or new pair';}
 }
 if(w.race&&w.runAt!=null&&!['last','home'].includes(w.mode)){
    title='MIDNIGHT   /   '+crewTime(q.real-w.runAt);
    if(w.mode==='duel'&&w.memory?.count!==3)label='Duel  ·  '+crewTime(q.t-w.duelAt,true);
 }
 if(room>91&&w.mode==='duel'&&w.echo&&crewArchiveTimer(q,u,x,y,room))return;
 if(room>91){
    crewLabel(c,title,x,y,Math.max(10,11.11*s),crewHUDGold,'left','Body',700,1.21,room);
    crewLabel(c,label,x,y+21*s,Math.max(14,20.3*s),crewHUDPaper,'left','Deck',600,1.16,room);
    if(!line&&hunt){
       for(let i=0;i<4;i++){
          const left=x+(12+i*29)*s,mi=y+46*s,off=crewBit(w.seal,i),ink=crewColorHex(crewDyeFor(i));
          crewLozenge(c,left,mi,(off?6:10)*s,(off?7:12)*s,off?'#abfbcc':'#182439ed',off?'#d4ffee':ink);
          if(!off)crewLabel(c,String(i+1),left,mi,Math.max(11,13*s),ink,'center','Body',800);
       }
    }
    if(!compact&&tip)crewLabel(c,tip,x,y+(hunt?72:45)*s,13.78*s,crewHUDPaper,'left','Body',700,1.17,room);
 }
 if(!line&&target&&!q.port.focus&&(hunt&&crewGap(a,target)>23||w.mode==='open'&&crewGap(a,target)>5)){
    crewCourseMark(d,q,u,{...target,kind:'archive',label:hunt?target.name:'Octavo'});
 }
}
/* Keep the health, posture and boss attack telegraphs in their normal
   place. The letterhead at the left turns into a short score. */
function crewArchiveTimer(q,u,x,y,room){
 const e=q.archive.echo;
 if(!e.strikes.length)return false;
 const {c,scale:s,touch}=u;
 const next=e.strikes.find(v=>!v.hit);
 const b=q.reserve[q.front];
 const active=crewArchiveWindow(q);
 const ready=active&&!q.tagCool&&!b.entry&&!b.action&&!b.stay&&b.hp>0;
 const gold='#ffe5a6',mint='#9affdc',red='#ffb1c4';
 const hue=e.mine?mint:ready?gold:red;
 const key=padUI?'D-pad':touch?'Portrait':'Z';
 const time=next?Math.max(0,next.frame-e.age):0;
 const w=Math.min(room,198*s);
 const count=e.strikes.reduce((sum,v)=>sum+(v.hit?0:1),0);
 const index=next?e.strikes.length-count+1:e.strikes.length;
 const label=q.archive.race&&!ready?crewTime(q.real-q.archive.runAt)+'  ·  '+(e.mine?'YOURS':'ECHO'):e.mine?'YOUR ECHO':ready?'CATCH YOUR ECHO':'ORLA’S ECHO';
 const cue=e.mine?'Time returned':!next?'Fading':ready?key+'  ·  Switch now':active?'Dodge now':key+' on gold  ·  '+(Math.ceil(time/12)/10).toFixed(1)+'s';
 crewLabel(c,label,x,y,Math.max(10,11.11*s),hue,'left','Body',800,1.37,w*.76);
 crewLabel(c,index+' / '+e.strikes.length,x+w,y,Math.max(10,11.13*s),hue,'right','Body',700,1.37,w*.24);
 crewLabel(c,cue,x,y+19*s,Math.max(13,17.63*s),crewHUDPaper,'left','Body',700,1.26,w);
 const bar=y+31*s,span=Math.max(5,s*7);
 crewGauge(c,x,bar,w,span,sat(1-time/168),e.mine?'#3edfc5':ready?'#ffcf63':'#e52d5f','#1e1638eb',true);
 if(!e.mine&&next){
    const zone=w*[52,37,27][q.level]/168;
    c.fillStyle=ready?'#fff6c0':'#ffc04eaa';
    c.fillRect(x+w-zone,bar+1,zone-1,span-2);
    crewLozenge(c,x+w-zone,bar+span*.5,2.74*s,5.42*s,'#ffc042',gold);
 }
 return true;
}
function crewArchiveTicket(q){
 const p=q.port.log.archive,wings=crewHasDawn(p),hand=padUI?'your D-pad direction':touchUI?'your portrait':'Z';
 const rows=CREW_STORY.map(({name},i)=>{
    const time=n=>n?crewTime(n):'—';
    return `<tr class="${i===q.level?'chosen':''}"><th scope="row">${name}</th><td>${time(p.duels[i])}</td><td>${time(p.sprints[i])}</td></tr>`;
 }).join('');
 const unlocked=crewHartRank(q.book)?'You can stow them in his riding menu.':'Rescue him at the eighth bell to ride together on both shores.';
 const info=wings?'Aster has the Wings of Dawn. '+unlocked:
    'Ride the chase and beat Orla in under two minutes to earn the Wings of Dawn for Aster.';
 const marks=['No hits','Catch an echo','Four clasps','Tempest','No falls','Eightfold'].map((name,i)=>{
    const earned=crewBit(p.flags,i);
    return `<li class="${earned?'earned':''}"><span aria-label="${earned?'Earned':'Unclaimed'}">${crewIcon(earned?'ok':'seal')}</span>${name}</li>`;
 }).join('');
 return `<section class="crNightRun" aria-label="The Walking Archive">
 <article>
  <div class="crCap">${crewIcon('octavo')} First Ferry &nbsp; / &nbsp; ${CREW_STORY[q.level].name}</div>
  <h2>The Walking Archive</h2>
  <p>${info}</p>
  <table aria-label="Best times"><thead><tr><th>Best times</th><th>Orla</th><th>Midnight Run</th></tr></thead><tbody>${rows}</tbody></table>
  <ul aria-label="Archive medals" class="crMinutes">${marks}</ul>
  <p class="crSpare">${crewIcon('seal')} <span><b>The spare second</b> &nbsp; After a perfect dodge, tap ${hand} to repeat your last hit.</span></p>
  <div class="crOwlRoutes">
    ${crewButton('forward','Board Octavo','octavo','crTake')}
    ${crewPrime('race','Midnight Run')}
  </div>
  ${crewButton('dismiss','Back','back','crLeaveOwl')}
 </article>
 </section>`;
}
function crewArchiveAdvice(q){
 const w=q.archive,r=w.review;
 const key=touchUI&&!padUI?'Dodge':padUI?'B':'Shift';
 if(!r){
    const race=w.race;
    const jump=touchUI&&!padUI?'Bound':padUI?'A':'Space';
    const tip=race?'All four clasps reset at the start of a timed run.':
       crewCountBits(w.seal)+' of 4 clasps broken. You keep each one you break.';
    return [['Back in the wake',tip+' Use '+jump+' to leap the red rings.','archiveWax']];
 }
 const name=CREW_PLANS[r.key]?.name||'Your echo';
 const best=r.best;
 const tip=best?'Use '+key+' on the gold mark. Follow the mint shadow '+
    (best.perfect?'to slip through the hit.':'to dodge before contact.'):
    r.empty?'A dodge needs 22 stamina. Let it refill before the next windup.':
    r.key==='reprise'?'This time, jump the red circle before it closes.':
    'There was no open dodge window. Leave a little more time after your last attack.';
 return [[name,tip,'archiveReview']];
}
function crewArchiveTimeline(q){
 const r=q.archive.review,n=Math.max(1,r.last-r.first);
 const pos=100*(1-(r.best?.dt||0)/n);
 return `<div class="crLastHit">
   ${crewButton('rewatch',CALM?'Last hit':'Replay','','crStudy')}
   <div>${r.best?`<i style="left:${pos}%"></i>`:''}
     <input id="crWatch" type="range" min="${r.first}" max="${r.last}" value="${r.first}" step="1" aria-label="Inspect the last hit">
   </div>
   <span id="crSeconds">−${(n/120).toFixed(2)} s</span>
 </div>`;
}
function crewArchiveScrub(d,u){
 const slider=$('crWatch');
 if(!slider)return;
 const label=(u.left?'−':'')+(u.left/120).toFixed(2)+' s';
 if(slider.value!==String(u.frame.t))slider.value=u.frame.t;
 const stamp=$('crSeconds');
 if(stamp.textContent!==label)stamp.textContent=label;
}
