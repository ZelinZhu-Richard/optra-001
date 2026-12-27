function crewMapOverlay(d,q,u,x,y,boss){
 const {c,w,h,scale:s,compact,touch}=u;
 const a=crewLead(q),p=q.port.log,target=crewFoldTrack(q)||crewPortAim(q);
 const tiny=w<591,narrow=w<796,close=q.port.threat;
 const place=CREW_QUARTERS[q.port.ward>=0?q.port.ward:crewTownID(a.x,a.z)];
 const label=target&&!boss?target.label:place.name;
 const title=target&&!boss?target.line.toUpperCase():'BELLWATER';
 const room=tiny?w-(touch&&w>505?242:173):boss?w*.233:touch?w*.473:w*.489;
 if(q.archive&&q.archive.mode!=='idle')return crewArchiveHUD(q,d,u,x,y,room);
 const base=12.79*s;
 if(room>93){
    crewLabel(c,title,x,y,Math.max(10,base*.866),crewHUDGold,'left','Body',700,1.21,room);
    crewLabel(c,label,x,y+22.1*s,Math.max(14,20.53*s),crewHUDPaper,'left','Deck',600,1.17,room);
 }
 if(!compact&&!close){
    const key=padUI?'LS':touch?'Art':'C';
    crewLabel(c,q.stag?.on?crewStagHint(q,touch):key+'  ·  '+CREW_PASS[q.front].name,x,y+45.4*s,14.27*s,'#e6fff6','left','Body',700,1.137,room);
 }
 if(q.t<761&&!close&&p.time<=1400&&d.book.cues&&q.t>62&&!q.port.focus){
    const starter=padUI?'Use LS to try your field art':touch?'Drag left to move. Tap Art to travel.':'WASD to move   ·   C to travel   ·   M for the atlas';
    if(d.overlay.last!==starter||d.age>d.overlay.end)crewSay(d,starter,Math.max(.5,(761-q.t)/120),1);
 }
 if(!close&&!a.swim&&a.climb&&!q.port.focus)crewSay(d,padUI?'Jump away with A':touch?'Jump to let go':'Space to leap away',.28,2);
 if(!close&&!boss&&target&&(!q.port.focus||crewGap(a,target)>6))crewCourseMark(d,q,u,target);
 if(q.front===3&&q.tow&&!q.tow.enemy&&!a.travel&&!close){
    const spot=crewProject(u,d.view.cam,q.tow.end,.34);
    if(spot?.inFrame&&spot.y>58){
       const px=spot.x,py=spot.y;
       c.beginPath();c.arc(px,py,12.77*s,0,TAU);c.strokeStyle='#ffea92';c.lineWidth=2*s;c.stroke();
       crewLozenge(c,px,py,4.43*s,5.842*s,'#ffe197','#0f1c31');
    }
 }
}
function crewCourseMark(d,q,u,target){
 const {c,w,h,scale:s}=u,a=crewLead(q);
 const distance=crewGap(a,target),r=Math.round(distance);
 const p=crewProject(u,d.view.cam,target,target.kind==='bell'?5.011:3.51);
 const left=53*s,right=w-(w>701?207:117)*s;
 const low=clamp(h*.162,82,134),foot=Math.min(h-114*s,h*.74);
 if(distance<3&&Math.abs(target.y-a.y)<3)return;
 const ang=angDiff(d.view.eye.yaw,crewYaw(a,target));
 const pin=p?.inFrame&&p.x>=left&&p.x<=right&&p.y>=low&&p.y<=foot;
 const x=pin?p.x:clamp(w*.5+Math.sin(ang*.5)*w*.748,left,right);
 const y=pin?p.y:ang>1.11||ang< -1.11?low+32*s:clamp(p?.y||low,low,foot);
 c.save();c.translate(x,y);
 const tilt=pin?0:clamp(ang*1.271,-2.636,2.636);
 if(!pin)c.rotate(tilt);
 c.beginPath();c.moveTo(0,-15*s);c.lineTo(10*s,6*s);c.lineTo(0,2.65*s);c.lineTo(-10*s,6*s);c.closePath();
 if(pin){
    crewLozenge(c,0,0,8.81*s,12.9*s,'#112135e1','#ffdf8e');
    crewLozenge(c,0,0,4.1*s,5.9*s,'#ffdb77','#ffdb77');
 }else{
    c.lineWidth=2.147*s;c.strokeStyle='#2f2c32';c.stroke();c.fillStyle='#ffda64';c.fill();c.rotate(-tilt);
 }
 const above=target.y-a.y>7?' ↑':target.y-a.y< -7?' ↓':'';
 const text=r+' m'+above;
 c.fillStyle='#132335c9';c.beginPath();c.roundRect(-31*s,16*s,62*s,21*s,5*s);c.fill();
 crewLabel(c,text,0,26.54*s,Math.max(11,13.73*s),crewHUDPaper,'center','Body',700,0,57*s);
 c.restore();
}
function crewWritHUD(q,u,o,pos){
 const {w,c,x,scale:s}=u,writ=o.writ;
 if(!writ)return;
 const i=writ.slot,cast=crewBio(q.heroes[i]),key=padUI?['↑','→','↓','←'][i]:touchUI?'':i+1;
 const ally=q.heroes[i].hp>0;
 const step=ally&&writ.step===0;
 const tip=step?i===q.front?'Use '+cast.element+' now':(key?key+'  ·  ':'')+'Switch to '+cast.name:'Dodge the volley';
 const y=pos+(w<=590?65:69)*s;
 const span=Math.min(w*.39,214*s);
 c.fillStyle='#111e2de6';c.beginPath();c.roundRect(x-span*.56,y-15*s,span*1.12,33*s,6*s);c.fill();
 const col=step?crewColorHex(cast.bright):'#ffcdad';
 crewLabel(c,tip,x,y-2*s,Math.max(11,14.317*s),col,'center','Body',700,.71,span*.956);
 crewGauge(c,x-span*.5,y+8*s,span,5.23*s,1-writ.age/writ.span,writ.locked?'#ff7e54':col);
}
function crewPortTell(d,q,e){
 const i=e.index;
 const kind=e.kind;
 if(kind==='land'||kind==='bell'){
    const name=CREW_QUARTERS[i].name;
    if(kind==='bell')crewChime('wear',q.front);
    crewSay(d,kind==='bell'?name+'  ·  Bell restored':name,1.71,4);
 }else if(kind==='street'){
    crewSay(d,CREW_PATROLS[i][0]+'  ·  Street cleared',2.04,5);
    crewChime('wear',q.front);
 }else if(kind==='town')crewSay(d,CREW_QUARTERS[i].name,1.66,3);
 else if(kind==='letter')crewSay(d,CREW_ADDRESSES[i].title+'  ·  Letter recovered',2,6);
}
