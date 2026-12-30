/* A chart printed from the current hinge transforms. The drawing is an
   oblique projection. Redrawing it after a fold shows the change in reach. */
function finchRow(){
 const h=unsent;
 return `<button type="button" data-finch="story"><i class="seal" style="--wax:#166968"><svg><use href="#iPlane"/></svg></i><span>Pale Finch</span><b>${returnPost.read?'Pip & the heron':h.solved?'Beat the wings':h.mask?countSeals(h.mask)+' / 3 seals':'Fly to the heron'} →</b></button>`;
}
function drawFinchPlan(){
 const flight=paperBird.flight;
 const relay=flight?.relay;
 const canvas=$('wingPlan'),c=canvas.getContext('2d');
 const ink='#123f51',teal='#206f72',ivory='#fff1c8',gold='#eeb357',red='#b73e21';
 const line=(points,col,w=3,close=false,fill='')=>{
    c.beginPath();points.forEach((q,i)=>{i?c.lineTo(...q):c.moveTo(...q);});
    if(close)c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke();}
 };
 function dot(x,y,r,fill,border,w){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
    if(border){c.lineWidth=w;c.strokeStyle=border;c.stroke();}
 }
 const label=(message,x,y,col,font='700 26px Body')=>{
    c.font=font;c.fillStyle=col;c.textBaseline='middle';c.textAlign='center';c.fillText(message,x,y);
 };
 const project=q=>{
    if(relay){
       const x=q.x-flight.x,z=q.z-flight.z,c=Math.cos(flight.heading),s=Math.sin(flight.heading);
       return relayProjection(x*c+z*s,z*c-x*s,q.y-flight.y);
    }
    const [u,v]=alongFinch(q.x,q.z);
    return [470+v*5.12,707-u*3.71-(q.y-8)*1.64];
 };
 c.clearRect(0,0,940,888);c.fillStyle='#d5e1ce';c.fillRect(0,0,940,888);
 c.lineJoin=c.lineCap='round';
 const random=rng(4217);
 for(let i=0;i<484;i++){
   const x=938*random(),y=878*random(),r=random()*6+4;
   line([[x-r,y],[x-r*.35,y+3],[x,y+1],[x+r*.45,y-1],[x+r,y+1]],'#49818931',1.9);
 }
 for(let i=0;i<8;i++){
    const points=[];
    for(let j=0;j<90;j++){
       const a=j*TAU/90,r=128+i*57+17*Math.sin(3*a+i*.37);
       points.push([470+Math.cos(a)*r,466+Math.sin(a)*r*.762]);
    }
    line(points,'#f2edd889',2.8,true);
 }
 c.strokeStyle='#19556a6e';c.lineWidth=2;c.strokeRect(14,14,912,860);
 c.strokeRect(22,22,896,844);
 for(let i=0;i<4;i++){
    const x=i%2?918:22,y=i<2?22:866;
    dot(x,y,8,ink);dot(x,y,4,gold);
 }
 if(!relay){
    const coast=finch.outline.map(([x,y,z])=>project({x,y,z}));
    line(coast,ivory,14,true,'#84a881');line(coast,ink,3,true);
 }
 const root=heartSpot();
 for(const p of paperBird.pages){
    const pts=p.corners.map(project);
    const hue=p.sector==='port'?teal:p.sector==='starboard'?red:p.sector==='neck'?'#555887':ink;
    line(pts.map(([x,y])=>[x+4,y+14]),'',0,true,'#14394d2b');
    line(pts,ink,4,true,hue);
    const a=pts.map(q=>q.slice());
    for(let k=0;k<4;k++){
       const b=pts[k%2===0?k+1:k-1];
       a[k][0]=lerp(pts[k][0],b[0],.356);a[k][1]=lerp(pts[k][1],b[1],.356);
    }
    line(a,ivory,2,true,ivory);line([pts[0],pts[1]],gold,5);
    for(const k of [0,1]){
       const begin=pts[k],end=pts[3-k];
       for(let i=0;i<3;i++){
         const t=i/3+.05;
         const at=f=>begin.map((a,n)=>lerp(a,end[n],f));
         const edge=at(t+.13),centre=project(midSheet(p,t+.13));
         line([at(t),at(t+.23),edge.map((a,i)=>lerp(a,centre[i],.57))],gold,1,true,gold);
       }
    }
 }
 dot(...project(root),12,ink,ivory,4);
 if(relay){
    drawRelayChart(flight,relay,{c,line,dot,label,project,ink,teal,ivory,gold,red});
    return;
 }
 for(const q of wingLetters){
    const set=sealedWing(q),start=project(featherSpot(q)),end=project(floatingLetter(q));
    c.setLineDash([5,8]);line([start,end],ink,3);c.setLineDash([]);
    dot(...start,32,q.color,ivory,5);dot(...start,24,q.color,gold,2);
    label(set?'✓':String(wingLetters.indexOf(q)+1),...start,ivory,'700 30px Body');
    if(!set)dot(...end,7,ivory,q.color,4);
 }
 if(isHeronZone()){
    const [px,py]=project(P),x=clamp(px,41,899),y=clamp(py,41,847);
    const sign=x>712?-1:1,side=y>648?-1:1;
    const tx=x+100*sign,ty=y+62*side;
    line([[x,y],[x+49*sign,ty],[tx,ty]],ivory,9);
    line([[x,y],[x+49*sign,ty],[tx,ty]],ink,4);
    c.beginPath();c.roundRect(tx-43,ty-21,86,42,12);
    c.fillStyle=ink;c.fill();c.lineWidth=3;c.strokeStyle=ivory;c.stroke();
    label('You',tx,ty,ivory);
    dot(x,y,17,ink,ivory,3);dot(x,y,12,'#f8ad22');dot(x,y,5,ivory);
 }
 label('PALE FINCH',470,838,ink,'700 24px Body');
 label('The Unsent',174,78,ink,'600 italic 55px Book');
 label('TIDE POST     •     05',163,124,teal,'700 18px Body');
 label('Wingspan',795,767,ink,'600 37px Book');
 const a=midSheet(paperBird.byName.port3,1),b=midSheet(paperBird.byName.starboard3,1);
 label(Math.round(Math.hypot(a.x-b.x,a.z-b.z))+' m',795,816,red,'700 29px Body');
}
const wingHints=[
 'Stand on the green wing’s round mark and raise it. Stay put as you rise.',
 'Raise the red wing from its mark. Jump halfway up to catch the light.',
 'Raise the head. Run down the beak and glide to the blue lantern.'
];
function openWingPage(){
 if(unsent.crossing){otherChart(unsent.crossing);return;}
 $('wingPlan').setAttribute('aria-label',airborneShoal?'The heron over Mount Quire. The gold marker shows your heading.':'The heron above Pale Finch, with one seal on each wing and one at the crown');
 if(airborneShoal){openAerialJournal(paperBird.flight);return;}
 const here=isHeronZone(),h=unsent,issue=here?'':callToFinch(),n=countSeals(h.mask);
 const action=key('E','Raise'),back=key('Q','Recall');
 const buttons=here?`<div class="row">
      <button class="alt" data-finch="retry">Recall to the last mark</button>
      <button class="alt" data-finch="shore">Return to shore</button>
      </div>`:`<button class="go" data-finch="depart" ${issue?'disabled':''}>Fly to Pale Finch <svg><use href="#iArrow"/></svg></button>`;
 const steps=wingLetters.map((q,i)=>`<div class="sealStep">
    <i class="seal" style="--wax:${q.color}">${sealedWing(q)?'✓':i+1}</i>
    <div><b>${q.name}</b><p>${sealedWing(q)?q.words:wingHints[i]}</p></div>
    </div>`).join('');
 $('wingLetter').innerHTML=`<div class="cap">Pale Finch   ·   ${n} of 3 seals</div>
  <h3>The Unsent</h3><p>${trip.kind==='wingbeat'?'Take the helm again or explore the folded wings on foot. You can find the three seals in your adventure.':n===3?'A letter from the keeper to a child who drew half a bird. You gave it a second wing.':
  'A folded heron lies over the southern sea. Three lanterns hold pieces of a letter with no address.'}</p>
  <div class="wingSteps">${steps}</div>
  <p>${here?'Use <b>'+action+'</b> to turn the paper. <b>'+back+'</b> takes you back to the last mark on foot.':
  'Your journey waits here. Open the map on Pale Finch to fly back.'}</p>
  ${here&&h.solved?'<button class="go" data-finch="rise">Take flight <svg><use href="#iPlane"/></svg></button>':''}
  ${buttons}${pagePip()}${wingRaceRecord()}${issue?'<p class="wingReason" role="status">'+issue+'</p>':''}`;
 drawFinchPlan();
}
function useWingJournal(button){
 const k=button.dataset.finch;
 if(useRelayJournal(k,button)||swiftJournal(button,k))return;
 if(k==='story'){
    openJournal('wingPage');
    const f=$('wingLetter').querySelector('button:enabled');
    if(f)f.focus({preventScroll:true});
    return;
 }
 if(k==='reprise'&&unsent.crossing?.isle&&!unsent.crossing.isle.sail){
    sableStart(unsent.crossing,true);resume();moveCamera(1);return;
 }
 if(k==='touchdown'&&unsent.crossing){
    resume();otherLand(unsent.crossing);return;
 }
 if(k==='rise'){
    if(leavePerch()){resume();saveRun();moveCamera(1);}
    return;
 }
 if(k==='dock'){
    if(moorHeron()){resume();saveRun();moveCamera(1);}
    return;
 }
 if(k==='skyPhoto'){enterPhoto();return;}
 if(k==='depart'){
    if(!borrowFlight()){openWingPage();return;}
    resetGuidance();afterDark=0;
    clearHands();resetWingCamera();
    if(!CALM&&unsent.elapsed<.04&&!unsent.mask){
       arriveAtFinch();return;
    }
    resume();saveRun();moveCamera(1);
    say(unsent.solved?'Pale Finch  ·  You can fly again.':'Pale Finch  ·  Gather the three seals.',2.52);
    return;
 }
 if(k==='shore'||k==='retry'){
    recallWing(k==='shore'?'shore':unsent.recall,true);resume();saveRun();moveCamera(1);
 }
}
$('endVisit').onclick=()=>{
 if(!closeFinch())return;
 resetGuidance();clearHands();resetWingCamera();resume();saveRun();moveCamera(1);
 if(festivalReady()&&!journal.seen)pendingFestival=1.54;
 say('Back on your route.',2.13);
};
function openAerialJournal(b){
 if(b.relay){
    $('wingPlan').setAttribute('aria-label','Wing to Wing. Your route above the heron and the three swifts.');
    drawFinchPlan();aerialRelayPage(b.relay);return;
 }
 const canvas=$('wingPlan'),c=canvas.getContext('2d');
 const s=888,m=s/1152,x=444+b.x*m,z=444+b.z*m;
 c.save();c.translate(26,0);
 seaPlate(c,s,{r:576,x:0,z:0},journal.sea,false);
 c.strokeStyle='#19414e';c.lineWidth=3;c.strokeRect(11,11,866,866);
 c.beginPath();c.arc(444,444,airRim*m,0,TAU);c.strokeStyle='#0f53766b';c.setLineDash([9,8]);c.stroke();c.setLineDash([]);
 c.textAlign='center';c.font='600 32px Book';c.fillStyle='#173e48';c.fillText('Mount Quire',444,305);
 compassRose(c,778,126,55,Math.atan2(SKY.dz,SKY.dx));
 if(b.age>=riseSpan)addFlockChart(c,b,m);
 c.translate(x,z);c.rotate(b.heading);
 c.fillStyle='#ffca50';c.strokeStyle='#0c313e';c.lineWidth=4;c.lineJoin='round';c.beginPath();
 for(const q of [[28,0],[0,10],[-10,40],[-10,6],[-22,0],[-10,-6],[-10,-40],[0,-10]])c.lineTo(...q);
 c.closePath();c.fill();c.stroke();c.restore();
 if(b.answer||b.age<riseSpan){
    $('wingLetter').innerHTML=`<div class="cap">Pale Finch   ·   ${Math.round(b.y)} m</div>
       ${airborneWords(b)}
       <div class="row"><button class="alt" data-finch="skip">Skip the scene</button></div>`;
    return;
 }
 const guide=b.walk?[
   [key('W A S D','Move'),'Explore the wings'],
   [key('Space','Jump'),'Jump, then glide'],
   [key('Q','Helm'),'Take the helm']
 ]:[
   [padUI?'Left stick':key('A D','Left / right'),'Steer'],
   [padUI?'Up / down':key('W S','Up / down'),'Climb or dive'],
   [key('Space','Beat'),'Beat both wings'],
   [key('E','Walk'),'Walk along the wings'],
   [key('Q','Land'),'Land at Pale Finch']
 ];
 $('wingLetter').innerHTML=`<div class="cap">The Unsent   ·   ${Math.round(b.y)} m</div>
  ${wingInvitation(b)}
  ${airborneWords(b)}
  <div class="wingSteps">${guide.map(([k,label])=>`<div class="airKey"><b>${k}</b><span>${label}</span></div>`).join('')}</div>
  ${trip.kind==='wingbeat'?'<p>Free flight leaves your save untouched. In your adventure, open Map and choose Pale Finch to find the three seals.</p>':''}
  <p>${(b.distance/1000).toFixed(2)} km in flight　·　${b.beats} ${b.beats===1?'wingbeat':'wingbeats'}</p>
  <div class="row">
    <button class="alt" data-finch="skyPhoto">Photo mode</button>
    <button class="alt" data-finch="dock">Land at Pale Finch</button>
  </div>`;
}

function startWingbeat(link=false){
 if(mode!=='title'&&!(mode==='pause'&&trip.kind==='wingbeat'))return;
 if(!link)startSound();
 turnPage();
 if(!flyWingbeat()){goHome();return;}
 prepScene();switchTo('play');
 resetWingCamera();skyLook.first=true;
 moveCamera(1);
 if(!link)grabMouse();
 sayT=sayGap=0;
 say(padUI?'Steer with the left stick. A beats both wings.':
    key('Steer with WASD. Press Space for a wingbeat.','Steer with your thumb. Tap Beat to rise.'),4.36);
}
$('wingsDoor').onclick=()=>startWingbeat();
