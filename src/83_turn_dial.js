/* The little plane inside the compass forecasts where the centre will
   land if the current input is held. The sky can tilt through 360°.
   Left on this dial always means the player's own left. */
function turnBindings(r){
 if(!r)return;
 if(turnMenuPart(r.part))turnClue(r);
 if(r.part==='fly'){
    const visible=!r.watch&&touchHints();
    show('turnHand',visible);show('turnThumb',visible);
    $('turnFlight').classList.toggle('turnTouch',visible);
 }
}
function stampCompass(r,a){
 const c=$('turnNeedle');
 if(!a){show('turnNeedle',false);return;}
 show('turnNeedle',true);
 const w=c.clientWidth,h=c.clientHeight;
 const scale=Math.min(2,devicePixelRatio||1);
 if(c.width!==Math.round(w*scale)||c.height!==Math.round(h*scale)){
    c.width=Math.round(w*scale);c.height=Math.round(h*scale);
 }
 const ctx=c.getContext('2d');
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
 const {g,on,active,centre}=a;
 const k=Math.min((w-10)/76,(h-6)/43);
 const x=v=>w*.5+k*v,y=v=>h*.5-k*v;
 const p=x(g.dx),b=y(g.dh),rad=g.r*k;
 const gold='#ffcb62',ice='#84fff2',milk='#fffae6';
 ctx.lineCap='round';ctx.lineWidth=1.14;ctx.strokeStyle='#fff5d16b';
 ctx.beginPath();ctx.moveTo(x(-33),y(0));ctx.lineTo(x(33),y(0));
 for(let j=-3;j<=3;j++){
    const a=x(j*10);
    ctx.moveTo(a,y(0)-2);ctx.lineTo(a,y(0)+2);
 }
 ctx.stroke();
 ctx.lineWidth=2.4;
 ctx.beginPath();ctx.arc(p,b,rad,0,TAU);ctx.fillStyle=on&&active?'#55fbe362':'#f5c94f36';
 ctx.fill();ctx.strokeStyle=on&&active?ice:gold;ctx.stroke();
 ctx.beginPath();ctx.arc(p,b,twinRules[r.q.level].inner*k,0,TAU);ctx.fillStyle='#f5ce6585';ctx.fill();
 const sign=(z,y1,alpha)=>{
    ctx.save();ctx.translate(x(z),y(y1));ctx.globalAlpha=alpha;
    ctx.beginPath();ctx.moveTo(-10,3);ctx.lineTo(0,-4);ctx.lineTo(10,3);ctx.lineTo(0,1);ctx.lineTo(-10,3);
    ctx.lineJoin='round';ctx.strokeStyle='#152631';ctx.lineWidth=3;
    ctx.stroke();ctx.fillStyle=centre&&active?ice:milk;ctx.fill();ctx.restore();
 };
 if(active){
    sign(r.q.dx,r.q.dh,.35);
    ctx.beginPath();ctx.moveTo(x(r.q.dx),y(r.q.dh));ctx.lineTo(x(a.dx),y(a.dh));
    ctx.strokeStyle=milk;ctx.lineWidth=1;ctx.stroke();
 }
 sign(a.dx,a.dh,1);
}
function readAim(r,a){
 if(!a)return 'Homeward';
 if(r.watch)return r.lock?'Replay held':'Replay';
 const {g,active,on,centre,eta}=a;
 if(on&&active)return (centre?'Perfect':'On target')+' · Hold';
 if(eta>2.81)return (g.n<6?'To ':'Return · ')+MAIL[g.j].seal;
 const key=!padUI&&!touchHints();
 const horiz=g.dx<-5?key?'A':'Left':g.dx>5?key?'D':'Right':'';
 const vert=r.level&&Math.abs(g.dh)>5?g.dh>0?key?'W':'Up':key?'S':'Down':'';
 const press=[horiz,vert].filter(Boolean).join(' + ');
 const verb=press?(key?'Hold ':'')+press:'Let go';
 return verb+'  ·  '+Math.ceil(eta*10)/10+' s';
}
function turnDisplay(r){
 const {q,watch}=r;
 const input=watch?r.run.words[q.tick]||twinWord():twinWord(turnControl(r));
 const a=turnSight(q,input);
 if(r.stamp!==q.next){
    r.stamp=q.next;
    $('turnRings').innerHTML=waxRow(q,true);
    $('turnRings').setAttribute('aria-label',q.hits+' stamps, '+q.both+' pairs');
 }
 const status=q.s<TURN_SPAN?q.hits+' / 6 stamps':q.both+' / 6 pairs';
 setText('turnCount',status+'  ·  '+q.score.toLocaleString('en-US'));
 setText('turnNext',readAim(r,a));
 $('turnNext').classList.toggle('green',!!(a?.on&&a.active));
 stampCompass(r,a);
 const time=turnTime(q.time);
 let lead='';
 if(r.showGhost&&r.ghost){
    const delta=turnLeadAt(q,r.ghost);
    if(delta!==null)lead='   '+(Math.abs(delta)<.005?'±':delta>0?'+':'−')+Math.abs(delta).toFixed(2);
 }
 setText('turnReading',time+lead+'  ·  '+Math.round(q.speed)+' m/s');
 setText('turnGun','◆'.repeat(q.stock)+'◇'.repeat(3-q.stock)+(q.boost?'  Roll!':''));
 $('turnGo').classList.toggle('noRoll',!q.stock);
 const last=q.marks[q.next-1],dt=last?q.time-last.time:3;
 let note='';
 if(r.dry>q.time&&!q.stock&&q.next<12)note='Catch a stamp to roll';
 else if(last&&dt<1.39){
    const name=MAIL[last.n%6].seal;
    note=!last.value?name+' missed':(last.paired?'Pair · ':'')+name+(last.value===2?' · Bullseye':' · Stamped');
 }else if(Math.abs(q.s-TURN_SPAN)<72)note='Follow your gold thread';
 else if(q.s>TURN_LENGTH-126)note=q.both===6?'Six pairs. Look up.':'Homeward';
 setText('turnNews',note);
 if(watch){
    setText('turnRoll',r.lock?'Play':'Hold');
    $('turnSeek').value=q.tick;
    $('turnTake').disabled=twinDone(q);
 }else{
    const help=q.time<6.8?trailPrompt(r):q.time<11.3?'Hold the little plane inside the circle':
       q.time<16.3&&q.stock&&q.spent===0?(padUI?'A':touchHints()?'Roll':'Space')+' · Spend one diamond to surge':
       r.practice?'Practice · Unranked':r.showGhost&&r.ghost&&q.time<22.2?
          (r.shared?'Violet glider · Your rival':'Violet glider · Personal best'):'';
    setText('turnHint',help);
 }
}
function turnSubtitle(r){
 const p=r.part==='enter',t=r.age;
 let s=p?'One sheet of paper. Two shores.':r.q.both===6?'A reply, written in gold.':'Every line finds its way back.';
 if(p&&t>Math.max(.69,2.56-r.startAt))s='Catch the six seals on both sides.';
 if(!p&&t>2.85&&r.q.both===6)s='Look for me when you fly.';
 setText('turnWords',s);
}
