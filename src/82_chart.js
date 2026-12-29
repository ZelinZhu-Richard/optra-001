/* A north-up chart printed from the height and water fields. Map coordinates
   are measured in metres, never the backing resolution of the canvas. */
let openPage='atlas',currentLayer='quest',chartView=mapWindow(),mapCursor=null,mapPress=null;
const atlasPins=[],atlasCanvas=$('atlasMap');
const layerButtons=document.querySelectorAll('#atlas [data-layer]');
const courtHue='#524068',aquaInk='#226265';
const spotInk=t=>t==='court'?courtHue:t==='rack'?'#975c1c':t==='match'?'#b03225':aquaInk;
const spotMeters=q=>Math.round(distanceTo(P,q))+' m';
const paperLabel=(c,x,z,s,size=29)=>{
   c.font=`italic 600 ${size}px Book,serif`;c.textAlign='center';c.lineWidth=5;
   c.strokeStyle='#fff5dff7';c.strokeText(s,x,z);c.fillStyle='#324350';c.fillText(s,x,z);
};
function chart(){
 const cv=atlasCanvas,c=cv.getContext('2d'),S=cv.width,V=chartView;
 c.setTransform(1,0,0,1,0,0);c.textAlign='center';c.textBaseline='alphabetic';
 c.fillStyle='#c5ddd5';c.fillRect(0,0,S,S);
 const map=(x,z)=>V.toPaper(x,z).map(v=>v*S);
 const sea=currentLayer==='sea',wide=V.limit>MAPX;
 if(wide)seaPlate(c,S,V,journal.sea);
 else{
 const [l,t]=map(-MAPX,-MAPX),size=S*V.zoom;
 c.strokeStyle='#81ada867';c.lineWidth=1;
 for(let i=1;i<15;i++){
   const u=i*size/15;c.beginPath();c.moveTo(l+u,0);c.lineTo(l+u,S);c.moveTo(0,t+u);c.lineTo(S,t+u);c.stroke();
 }
 c.drawImage(islandPrint(S),l,t,size,size);
 }
 const path=(pts,color,width,dash=[])=>{
   c.beginPath();pts.forEach(([x,z],i)=>c[i?'lineTo':'moveTo'](...map(x,z)));
   c.setLineDash(dash);c.lineWidth=width;c.strokeStyle=color;c.stroke();c.setLineDash([]);
 };
 c.lineCap='round';c.lineJoin='round';
 if(!wide){
 const [l,t]=map(-MAPX,-MAPX);
 const road=POSTROAD.map(p=>[p.x,p.z]);
 path(road,'#fff0cdce',trip.focus==='road'?9:6);
 path(road,trip.focus==='road'?'#ae3622':'#915736c4',trip.focus==='road'?6:3,[3,8]);
 for(const part of pathParts)if(part.cross&&completed(part.id)){
   const points=part.cross.map(([a,b])=>[(a[0]+b[0])*.5,(a[2]+b[2])*.5]);
   path(points,'#fff5cd',10);path(points,'#25685a',6);
 }
 if(V.zoom>1){
   const scale=V.zoom*S/(2*MAPX);
   c.fillStyle='#a6755f';c.strokeStyle='#ffedc6';c.lineWidth=2;
   for(const house of HOMES){
     const [x,y]=map(house.x,house.z),w=house.r*1.13*scale;
     c.beginPath();c.rect(x-w/2,y-w/2,w,w);c.fill();c.stroke();
   }
 }
 c.save();c.translate(l,t);c.scale(V.zoom,V.zoom);
 inkRoute(c,S,STAT.track,1,STAT.track.length,5/V.zoom,'#ba301d');c.restore();
 }
 const [px,pz]=map(P.x,P.z);
 const dot=(a,b,r,col,stroke)=>{
   c.beginPath();c.arc(a,b,r,0,TAU);c.fillStyle=col;c.fill();c.strokeStyle=stroke;c.lineWidth=4;c.stroke();
 };
 atlasPins.length=0;
 function pin(id,q,text,hue,minor=false){
   const [a,b]=map(q.x,q.z),active=flights?flightChoice===q:trip.focus===id;
   if(a<0||a>S||b<0||b>S)return;
   atlasPins.push({a,b,id,hue,text,active,minor});
 }
 const places=currentLayer==='places',flights=currentLayer==='air';
 if(!wide&&(places||currentLayer==='quest')&&lineAllowed()&&
   (trip.focus==='train'||caravan.rider||caravan.call||caravan.duty))printTrain(c,path,map);
 if(flights)chartFlights(pin,path);
 else if(sea)chartStations(pin,path,V,map,c);
 else if(currentLayer==='facing'){
   if(isAdventure())pin(passengerBell.id,passengerBell,passengerBell.icon,passengerBell.ink);
   pin('lamp',LAMP,'✦','#315266',true);
 }else if(places){
   if(isAdventure())for(const q of silkPoints){
      const r=q.run,pts=silkPaths[r].segments.map(v=>[v.x,v.z]);
      const width=q.id===trip.focus?7:4;
      path(pts,'#fffbdfc7',width+4);
      path(pts,q.ink,width,journal.silk&1<<r?[]:[9,9]);
      for(let k=1;k<3;k++){
         const v=skyfish[r*3+k];
         dot(...map(v.x,v.z),7,q.ink,'#fff0bf');
      }
   }
   for(const q of atlasPlaces){
     if(!placeById(q.id))continue;
     const minor=q.type==='match'||q.type==='rack';
     if(q.type==='silk')pin(q.id,skyfish[q.run*3],q.icon,q.ink);
     else pin(q.id,q,q.icon,q.ink||spotInk(q.type),minor);
   }
 }else{
   if(isAdventure())for(const n of rainNotes){
      const q=rainAddress(n.id);if(!q)continue;
      if(q.id===trip.focus&&V.zoom>1.05){
         for(const p of village.groups[q.place]||[])dot(...map(p.x,p.z),9,'#336a7b','#ffecc5');
      }
      if(q.id===trip.focus||V.zoom>1.55)pin(q.id,q,n.icon,n.tone,true);
   }
   if(isAdventure())pin(passengerBell.id,passengerBell,passengerBell.icon,passengerBell.ink);
   pin('lamp',LAMP,'✦',STAT.done?'#ae6720':'#222c49');
   MAIL.forEach((m,i)=>pin(m.id,mapGoal(m.id),completed(m.id)?'✓':String(i+1),completed(m.id)?'#166358':sealColor(m)));
 }
 if(!flights&&!sea&&facingBook())facingPins(path,pin);
 if(!wide&&!flights&&!sea&&currentLayer!=='facing')solarAtlas(pin,path,currentLayer);
 if(trip.pin&&!flights)pin('mark',trip.pin,'×','#ad2719');
 if(!flights&&!atlasPins.some(e=>e.id===trip.focus)){
   const q=mapGoal();
   if(q&&trip.focus!=='road')pin(trip.focus,q,q.icon||'✦','#182f3d');
 }
 if(!flights&&!sea){
   const texts=[[-106,113,'Blotter Fen'],[3,217,'Flyleaf Beach'],[3,-83,'Mount Quire'],[125,-103,'Vellum Falls'],[-129,-115,'Windrow'],[5,56,'The Spine'],[148,140,'The Dog-Ear']];
   if(V.zoom>1)texts.push([-176,71,'The Spindle'],[64,-17,'The Inkwell'],[-45,-161,'The Old Post'],[-135,-56,'The Spills'],[110,-157,'Sitting Crane'],[101,112,'The Gutter']);
   for(const [x,z,s] of texts){
      const [a,b]=map(x,z),w=s.length*7.5;
      if(a<w||a>S-w||b<36||b>S-28||a<162&&b<160||a>680&&b>790||Math.abs(a-px)<w+24&&Math.abs(b-pz)<54)continue;
      if(!atlasPins.some(p=>Math.abs(p.a-a)<w+26&&Math.abs(p.b-b+8)<43))paperLabel(c,a,b,s);
   }
 }
 atlasPins.sort((a,b)=>Number(a.active)-Number(b.active)||Number(b.minor)-Number(a.minor));
 for(const p of atlasPins){
   const {a,b,active,hue,text,minor}=p;
   if(active)dot(a,b,35,'#fff2d989','#a23721');
   const rad=minor&&!active?15:23;
   dot(a,b,rad,hue,'#fff6db');
   c.fillStyle='#fff8dd';c.font=`700 ${rad===15?24:30}px Body,sans-serif`;
   c.fillText(text,a,b+(rad===15?8:10));
 }
 c.save();c.translate(px,pz);c.rotate(-CAM.yaw);
 c.beginPath();c.moveTo(0,-30);c.lineTo(17,16);c.lineTo(0,10);c.lineTo(-17,16);c.closePath();
 c.strokeStyle='#fff9ee';c.lineWidth=8;c.stroke();c.fillStyle='#b42b19';c.fill();c.restore();
 if(wide)compassRose(c,83,96,45,Math.atan2(SKY.dz,SKY.dx));
 else{
 c.save();c.translate(76,84);c.fillStyle='#304658';c.font='700 24px Body,sans-serif';c.fillText('N',0,-34);
 c.beginPath();c.moveTo(0,-24);c.lineTo(13,22);c.lineTo(0,13);c.lineTo(-13,22);c.fill();c.restore();
 }
 const dist=wide?(V.zoom>2?25:V.zoom>1?50:100):(V.zoom>2?15:V.zoom>1?25:50),h=S*dist/(4*V.r);
 c.fillStyle='#304658';c.font='700 24px Body,sans-serif';c.fillText(dist+' m',S-90,S-53);
 c.strokeStyle='#304658';c.lineWidth=3;c.beginPath();c.moveTo(S-90-h,S-43);c.lineTo(S-90-h,S-32);c.lineTo(S-90+h,S-32);c.lineTo(S-90+h,S-43);c.stroke();
 if(mapCursor){
    const [x,y]=map(mapCursor.x,mapCursor.z);
    c.save();c.translate(x,y);
    for(const [col,w] of [['#fffcde',9],['#162f3f',4]]){
      c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,18,0,TAU);
      for(let j=0;j<4;j++){c.moveTo(8,0);c.lineTo(31,0);c.rotate(Math.PI/2);}
      c.stroke();
    }
    c.restore();
 }
 $('moreMap').disabled=V.zoom>=3.5;
 $('lessMap').disabled=V.zoom===1;
 cv.classList.toggle('closer',V.zoom>1);
}
function pinRow(id,icon,title,desc){
 return `<button data-pin="${id}" aria-pressed="${trip.focus===id}">${icon}<span>${title}</span><b>${desc}</b></button>`;
}
function chartLegend(){
 const adv=isAdventure(),m=mailFor(trip.focus),dest=mapGoal(),place=placeById(trip.focus),pin=trip.pin;
 const places=currentLayer==='places',flights=currentLayer==='air';
 const icon=(q,c)=>`<i class="seal" style="--wax:${c}">${q}</i>`;
 for(const btn of layerButtons)btn.setAttribute('aria-pressed',String(btn.dataset.layer===currentLayer));
 show('flightTab',adv);
 show('tideTab',tideOpen());
 atlasCanvas.setAttribute('aria-label',chartView.limit===CHARTX?'Sea chart of the Tide Post':'Map of Mount Quire');
 show('clearPin',!flights&&!!pin);
 show('boardBox',flights);
 setText('pinHelp',flights?'Choose a lit address for your flight.':pin?pin.title+'  ·  '+pin.detail:padUI?'Y to mark a spot · LT / RT to zoom':'Tap the map to mark a spot. Use + to zoom.');
 if(flights){flightLegend();return;}
 if(currentLayer==='sea'){tideLegend();return;}
 if(currentLayer==='facing'){facingLegend(icon);return;}
 let heading=niceRegion(),mission='',rows='';
 if(trip.focus==='mark'&&pin){
   heading=pin.title;
   mission='Your pin is '+spotMeters(pin)+' away. The compass will point to it when you resume.';
   if(freeMora()){
      mission=moraMarked()?roamGuide(pin)+' The red circle shows Mora’s turn.':
         'The pin is beyond Mora’s reach. Mark a spot closer to Mount Quire or choose a landing.';
   }
 }else if(nacreOpen()){
   heading=nacreLog()?.wins?'Nacre and the Dredge':'A bell above Windrow Shore';
   mission=nacreGuide();
 }else if(freeMora()){
   const goal=moraPort();
   const aim=freeMoraAim(dest);
   heading=aim?.q===LAMP?'Summit lamp':aim?.type==='place'?aim.q.title||inkMark(aim.q.x,aim.q.z).title:goal.title;
   mission=aim?.type==='place'?'Set a pin here to circle this spot, then glide down on your letter.':roamGuide(goal);
 }else if(inMora()){
   heading='Mora, the Long Night';mission=moraGuide();
 }else if(dest?.type==='highpost'){
   heading=dest.title;mission=highMission(dest);
 }else if(dest?.type==='sunrose'||solarPractice()){
   heading=dest?.type==='sunrose'?dest.title:'The Sun Road';
   mission=solarGuide();
 }else if(dest?.type==='facing'){
   heading=dest.title;
   mission=pageLead(dest);
 }else if(dest?.type==='rain'){
   heading=dest.title;
   mission=dest.lead;
 }else if(places&&!place){
   heading='Island landmarks';
   mission=adv?'Colored diamonds mark kite runs. Link all three kites to restore a wind current.':'Red crosses mark matchbooks. Gold diamonds mark lanterns. Pick a symbol for directions.';
 }else if(place){
   heading=place.title;
   mission=place.id==='grate'&&adv?classLegend(journal.firstClass):place.type==='silk'?silkInstructions(place.run):place===stormBell&&journal.ray?
    'Ravel circles the island now. Ring the storm bell to fly together again.':place.hint;
 }else if(trip.focus==='road'){
   mission='Follow the gold swallow along the dotted trail. Save a match for the thorn gate and one for the lamp.';
 }else if(m){
   heading=inBag(m.id)&&adv||completed(m.id)?m.place:m.title;
   mission=completed(m.id)?m.reply:inBag(m.id)&&!adv?'This letter adds a pleat to your stamina strip.':inBag(m.id)?'Take the letter to the red postbox by the '+m.recipient.toLowerCase()+' at '+m.place+'.':m.clue;
 }else mission=STAT.done?journal.seen?'You brought the light home. The whole island is yours to explore.':'The lamp is lit. Return the remaining letters to fill the lantern hooks.':'Follow the dotted trail, climb the cliffs or ride hot air to the summit. Light the lamp at the top.';
 if(!places&&lineAllowed()&&(caravan.call||caravan.duty||caravan.rider)){
   heading=caravan.duty?'Night Shift':'The Lantern Line';
   mission=lineBrief();
 }
 if(freeMora()){
    const to=freeMoraAim(dest);
    if(to){
       const r=freeMora(),live=r.leg&&moraOnCourse(r)&&to.type!=='place';
       const action=live?nacreFight()?'Continue rescue':'Continue flight':to.type==='nacre'?nacreInvite():to.type==='place'?'Set pin and circle':to.type==='mark'?'Circle your pin':'Fly to this landing';
       rows+='<button id="moraDirect" data-flight-to="1">'+icon(to.type==='port'?'☾':to.type==='nacre'?nacreSite.icon:'×','#af3d28')+
          '<span>'+action+'</span><b>'+spotMeters(to.q)+' →</b></button>';
    }
 }
 if(solarPractice())rows+=returnRows(icon)+sunCinemaRow(icon);
 rows+=solarLegend(icon,pinRow);
 if(pin)rows+=pinRow('mark',icon('×','#ad2719'),'Your pin',spotMeters(pin));
 if(places&&facingBook())rows+=facingRow(icon);
 if(places){
   const list=[nearBy(refillPoints),nearBy(balloonPoints),...(adv?[partyPost,passengerBell,stormBell,diveBell,lineStation,yesterdayPoint,noonDial,...wildDens,...silkPoints]:[]),...crossingPoints,...(adv?watchPoints:[])];
   if(place&&!list.includes(place))list.unshift(place);
   rows+=list.map(q=>{
     const desc=q===nearBy(refillPoints)||q===nearBy(balloonPoints)?'Nearest '+q.title.toLowerCase():q.title;
     const silk=q.type==='silk',done=silk&&(journal.silk&1<<q.run);
     return pinRow(q.id,icon(q.icon,q.ink||spotInk(q.type)),desc,done?'Restored':spotMeters(q));
   }).join('');
 }else{
   rows+=pinRow('lamp','<i class="seal">✦</i>','Summit lamp',STAT.done?'Lit':spotMeters(LAMP));
   if(!STAT.done)rows+=pinRow('road','<i class="seal guideDie"><svg><use href="#iPlane"/></svg></i>','Follow the trail',trip.focus==='road'?'Following':'Guide');
   if(adv)rows+=firstPostRow()+finchRow();
   if(adv&&!freeMora())rows+=pinRow(noonDial.id,icon(noonDial.icon,noonDial.ink),'The Lion at Noon',spotMeters(noonDial));
   if(facingBook())rows+=facingRow(icon);
   if(adv){
      rows+=quireStopReason()?pinRow('carbon',icon(partyPost.icon,partyPost.ink),partyPost.title,spotMeters(partyPost)):
         '<button data-party="yes" class="waterSlip">'+icon(partyPost.icon,partyPost.ink)+'<span>The Carbon Fleet</span><b>Call party</b></button>';
   }
   if(adv)rows+=pinRow('bellwater',icon('⚓','#923438'),'Bellwater ferry',spotMeters(passengerBell));
   if(adv&&lineAllowed())rows+=lineRow(icon);
   if(adv)rows+=wildRow(icon);
   if(adv&&yesterdayAvailable())rows+='<button data-yesterday="yes" class="waterSlip">'+icon('◷','#8d412b')+
     '<span>Dear Yesterday</span><b>'+(journal.yesterday.done||journal.yesterday.live.some(Boolean)?'Return':'Open')+'</b></button>';
   if(adv&&canGoBelow())rows+='<button data-dive="yes" class="waterSlip">'+icon('◉','#145d72')+
     '<span>The Underprint</span><b>'+(journal.deep?'Dive again':'Dive')+'</b></button>';
   if(adv&&canGoBelow())rows+='<button data-turn="yes" class="waterSlip">'+icon('∞','#97452c')+
     '<span>The Endless Letter</span><b>'+(journal.turn?.live?'Resume':'Fly')+'</b></button>';
   if(adv&&dest?.type==='rain')rows+=pinRow(dest.id,icon(dest.icon,'#17616b'),'The Rain Letters',spotMeters(dest));
   rows+=MAIL.map((v,i)=>pinRow(v.id,icon(i+1,sealColor(v)),STAT.found.includes(v.id)&&adv?v.place:v.title,
     completed(v.id)?'Delivered':inBag(v.id)&&adv?'Deliver':STAT.found.includes(v.id)?'Found':spotMeters(postBoxFor(v.id)))).join('');
 }
 setText('where',heading);setText('mission',mission);
 $('legend').innerHTML=rows;
 setText('saveStatus',solarPractice()?roadBookmarks()?'Practice stamps last until you leave. Only a full flight earns a time.':'Practice flight. Your adventure stays saved.':!adv?'Leaving the race returns you to your adventure.':lastSaved?'Saved in this browser.':'Progress is in memory. Keep this tab open.');
}
function redrawChart(){chart();chartLegend();}
function selectLayer(k){
 if(k==='facing'&&!facingBook())return;
 if(!['quest','places','air','sea','facing'].includes(k)||k==='sea'&&!tideOpen())return;
 if(k==='air'&&!isAdventure())return;
 mapPress=mapCursor=null;
 if(k==='air')chooseFlight();
 currentLayer=k;
 if(k==='air'||chartView.limit!==chartLimit())chartView=frameMap();
 redrawChart();
 $('legend').scrollTop=0;
}
function openChart(){
 chartView=mapWindow();mapPress=mapCursor=null;
 selectLayer(tideOpen()&&(offshore()||oceanMark(mapGoal()))?'sea':pageAddress()?'facing':placeById(trip.focus)?'places':'quest');
}
function setChartZoom(direction,point){
 const levels=[1,1.83,3.5],i=levels.indexOf(chartView.zoom),z=levels[clamp(i+direction,0,2)];
 const about=point||mapCursor||(i===0&&currentLayer!=='air'?(mapGoal()||P):chartView);
 chartView=frameMap(z,about.x,about.z);
 chart();
}
$('lessMap').onclick=()=>setChartZoom(-1);
$('moreMap').onclick=()=>setChartZoom(1);
$('nearTuck').onclick=()=>{
 if(chartView.limit===MAPX&&offshore())selectLayer('sea');
 mapCursor=null;chartView=frameMap(Math.max(1.83,chartView.zoom),P.x,P.z);chart();
};
$('clearPin').onclick=()=>{removeMark();saveRun();redrawChart();};
function tapChart(u,v,exact=false){
 const dx=atlasCanvas.width;
 const d=p=>Math.hypot(p.a-u*dx,p.b-v*dx);
 const closest=atlasPins.slice().sort((p,q)=>d(p)-d(q))[0];
 const pick=closest&&d(closest)<clamp(18*dx/atlasCanvas.getBoundingClientRect().width,32,48);
 if(currentLayer==='air'){
    if(pick)selectFlightStop(closest.id);
 }else if(pick&&!exact)track(closest.id);
 else if(editMark(chartView.toGround(u,v))){saveRun();redrawChart();}
 else setText('pinHelp',currentLayer==='sea'?'Choose a point inside the outer current.':'That spot is beyond the island’s waters.');
}
atlasCanvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||mapPress)return;
 mapCursor=null;
 mapPress={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,V:chartView};
 atlasCanvas.setPointerCapture(e.pointerId);
});
atlasCanvas.addEventListener('pointermove',e=>{
 const a=mapPress;if(!a||e.pointerId!==a.id)return;
 const dx=e.clientX-a.x,dy=e.clientY-a.y;
 if(Math.hypot(dx,dy)>6)a.drag=true;
 if(a.drag&&a.V.zoom>1){
   const d=2*a.V.r/atlasCanvas.getBoundingClientRect().width;
   chartView=frameMap(a.V.zoom,a.V.x-dx*d,a.V.z-dy*d);
   chart();
 }
});
atlasCanvas.addEventListener('pointerup',e=>{
 if(!mapPress||mapPress.id!==e.pointerId)return;
 const a=mapPress;mapPress=null;
 if(a.drag)return;
 const r=atlasCanvas.getBoundingClientRect();
 tapChart((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height,e.shiftKey);
});
atlasCanvas.addEventListener('lostpointercapture',()=>{mapPress=null;});
function moveChartCross(direction,precise){
 const [dx,dz]=({up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]})[direction]||[0,0];
 const q=mapCursor||chartView,k=(precise?2:12)/chartView.zoom;
 const bound=currentLayer==='sea'?TIDE_LIMIT-2:226;
 mapCursor={x:clamp(q.x+k*dx,-bound,bound),z:clamp(q.z+k*dz,-bound,bound)};
 const p=chartView.toPaper(mapCursor.x,mapCursor.z);
 if(p.some(u=>u<.05||u>.95))chartView=frameMap(chartView.zoom,mapCursor.x,mapCursor.z);
 chart();setText('pinHelp',padUI?'D-pad to move · RB for fine steps · A to pin · B to cancel':'Arrows move the cross. Enter pins it.');
}
atlasCanvas.addEventListener('keydown',e=>{
 const code=e.code;if(e.ctrlKey||e.altKey||e.metaKey||currentLayer==='air')return;
 const go={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[code];
 if(go)moveChartCross(go,e.shiftKey);else if(code==='Enter'||code==='Space'){
    const q=mapCursor||chartView;mapCursor=null;
    tapChart(...chartView.toPaper(q.x,q.z),true);
 }else if(code==='Equal'||code==='Minus')setChartZoom(code==='Equal'?1:-1);
 else return;
 e.preventDefault();e.stopPropagation();
});
