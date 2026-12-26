/* The flight page sends a request to the same route planner that moves
   the Nightjar. We do not store any provisional destination in the save. */
let flightChoice=null,voyage=null;
function chooseFlight(){
 const stops=flightStops();
 flightChoice=stops.find(q=>q.id===trip.focus&&distanceTo(P,q)>8)
  ||stops.find(q=>q.id!=='shore'&&distanceTo(P,q)>8)
  ||stops[0];
}
function selectFlightStop(id){
 const stop=flightStops().find(q=>q.id===id);if(!stop)return;
 flightChoice=stop;
 if(chartView.zoom>1)chartView=frameMap(chartView.zoom,stop.x,stop.z);
 redrawChart();
}
function chartFlights(pin,path){
 const ride=flightChoice&&planFlight(flightChoice);
 if(ride){
   const line=Array.from({length:32},(_,i)=>{const {x,z}=airwayPoint(ride,i/31);return [x,z];});
   path(line,'#fdf7ddce',10);path(line,'#713b59',6,[12,11]);
 }
 for(const q of flightStops())pin(q.id,q,q.seal,q.ink||(mailFor(q.id)?sealColor(mailFor(q.id)):'#254354'));
 if(!airReady()){
    for(const q of airStops.slice(1))pin(q.id,q,'·','#797664',true);
 }
}
function flightLegend(){
 const issue=flightIssue(flightChoice),ready=airReady();
 setText('where','The Nightjar');
 setText('mission',!ready?issue:issue||(isSailing()?'The Nightjar can lift you from the skiff.':'Fly to a lit address from open ground.')+(STAT.done?' Jump off in the air to explore.':' Light the summit lamp to jump off in flight.'));
 setText('pinHelp',ready?'Select a lit stop to plot the flight.':'A dot marks each sleeping stop.');
 const stops=flightStops();
 $('legend').innerHTML=ready?stops.map(q=>`<button data-air="${q.id}" aria-pressed="${q===flightChoice}">
  <i class="seal" style="--wax:${q.ink||(mailFor(q.id)?sealColor(mailFor(q.id)):'#254354')}">${q.seal}</i><span>${q.title}</span><b>${distanceTo(P,q)<8?'Here':spotMeters(q)}</b></button>`).join(''):'';
 $('boardBox').innerHTML=ready?`<button class="go" id="takeFlight" ${issue?'disabled':''}><svg><use href="#iPlane"/></svg>Fly to ${flightChoice.title}</button>`:
  `<button class="alt" data-layer="quest">Find a lost letter <svg><use href="#iArrow"/></svg></button>`;
 setText('saveStatus',ready?stops.length+' of '+(airStops.length+denStops.length+(tideOpen()?seaLegs.length:0))+' stops lit': 'Flyleaf Beach is the first stop.');
}
$('atlasSide').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.air){
   const at=document.activeElement===b;
   selectFlightStop(b.dataset.air);
   if(at)Array.from($('legend').children).find(el=>el.dataset.air===b.dataset.air)?.focus({preventScroll:true});
 }
 if(b.id==='takeFlight')boardFlight();
});
function boardFlight(){
 if(mode!=='pause'||currentLayer!=='air')return;
 const route=planFlight(flightChoice);if(!route){flightLegend();return;}
 saveRun();
 const v=CALM?.49:0;
 voyage={route,elapsed:0,u:v,mode:0,power:0,flap:-1,tune:tuneLine(),beat:-1,heading:0,tilt:0,
   paused:false,point:birdPosition(route,v),snap:true,drag:null,pan:0,lift:0};
 switchTo('ferry');
 if(AC)AC.resume();sfx('open');
 setText('airDestination',route.b.title);
 setText('airLeap',key('Space  ·  Open letter','Open letter'));
 syncFlightButtons();
 $('airArrive').focus({preventScroll:true});flyFrame(0);
}
function syncFlightButtons(){
 const V=voyage;if(!V)return;
 const hold=$('airHold');
 hold.setAttribute('aria-label',V.paused?'Resume flight':'Pause flight');
 hold.querySelector('path').setAttribute('d',V.paused?'M7 4v16l12-8Z':'M8 6v12m8-12v12');
 show('airLeap',!!STAT.done&&V.u>=.245&&V.u<=.765);
 $('airLine').firstElementChild.style.transform='scaleX('+(CALM?sat(V.elapsed/3.6):V.u)+')';
}
function finishFlight(jump=false){
 const V=voyage;
 if(mode!=='ferry'||!V||!endFlight(V.route,jump?V.u:null))return;
 voyage=null;nightjar.root.visible=false;for(const t of galeTrails)t.m.visible=false;
 TK.root.rotation.set(0,P.yaw,0,'XYZ');TK.body.position.y=.76;
 camera.up.set(0,1,0);
 resetGuidance();clearHands();letter.open=+jump;closeFolds();
 Object.assign(CAM,{tx:P.x,ty:P.y+(jump?1.9:1.45),tz:P.z,idle:0,yaw:P.yaw,dist:jump?10:6.6,
   pitch:jump?-.31:-.194,cliff:0,fov:jump?66:58});
 inkPage();saveRun();switchTo('play');if(AC)AC.resume();
 sfx(jump?'open':'land');
 puff(P.x,P.y+.6,P.z,13,'star');
 said.nightjar=1;
 if(!jump)say(V.route.b.title,2.8);
 grabMouse();moveCamera(1);draw(0);
}
function holdFlight(pause){
 if(!voyage||mode!=='ferry')return;
 voyage.paused=pause;syncFlightButtons();
 if(pause){voyage.drag=null;if(AC)AC.suspend();}
 else if(AC)AC.resume();
}
function changeFlightView(){
 const V=voyage;if(!V)return;
 V.mode=(V.mode+1)%3;V.pan=0;V.lift=0;
 if(CALM||V.paused){V.snap=true;flyFrame(0);}
}
function flightKey(e){
 if(e.code==='Tab'||e.code==='Enter'&&e.target.closest('button'))return;
 if(e.repeat)return;
 if(e.code==='Escape'||e.code==='Enter')finishFlight(false);
 else if(e.code==='KeyP')holdFlight(!voyage.paused);
 else if(e.code==='KeyV'||e.code==='ArrowLeft'||e.code==='ArrowRight')changeFlightView();
 else if(e.code==='Space'){if(STAT.done)finishFlight(true);else holdFlight(!voyage.paused);}
 else return;
 e.preventDefault();
}
$('airArrive').onclick=()=>finishFlight(false);
$('airLeap').onclick=()=>finishFlight(true);
$('airHold').onclick=()=>holdFlight(!voyage?.paused);
$('airView').onclick=changeFlightView;
/* Keep all motion in world space. Drag around the bird or choose a moving
   shot. With reduced motion there is one held aerial composition. */
function frameNightjar(V,dt){
 const p=V.point,u=V.u,k=CALM?0:Math.sin((u-.17)*5.11)*p.s*V.route.bank;
 const sides=[.38*k,-1.22*V.route.bank+.18*k,Math.PI-.24*k];
 const portrait=Math.max(1,1.11/Math.max(.34,camera.aspect));
 const yaws=V.mode===0?sides[0]:sides[V.mode]*ss(.02,.21,u)*(1-ss(.81,.98,u));
 const clear=V.route.takeoff*(1-ss(.045,.276,u))+V.route.touchdown*ss(.738,.93,u);
 const aim=V.pan+yaws+clear,targetPitch=clamp([.329,.312,.249][V.mode]+V.lift,.028,1.23);
 const s=V.snap||CALM?1:1-Math.exp(-dt*4.13);
 V.heading+=angDiff(aim,V.heading)*s;V.tilt=lerp(V.tilt,targetPitch,s);V.snap=false;
 const open=p.s,dist=lerp(6.63,(V.mode===1?13.6:13.9)*portrait,open);
 const yaw=p.yaw+V.heading,dx=Math.sin(yaw)*Math.cos(V.tilt),dy=Math.sin(V.tilt),dz=Math.cos(yaw)*Math.cos(V.tilt);
 const y=p.y+1.36+open*.04,hit=rayHit(p.x,y,p.z,dx,dy,dz,dist+.45);
 const r=clamp(hit-.38,1.15,dist);
 const x=p.x+r*dx,z=p.z+r*dz;
 camera.position.set(x,Math.max(y+dy*r,groundAt(x,z)+.39),z);
 camera.lookAt(p.x,y-.10,p.z);
 camera.fov=lerp(58,V.mode===1?43:53,open);camera.updateProjectionMatrix();
}
function skyRideLight(){
 const s=voyage.point.s;
 scene.fog.near=Math.max(scene.fog.near,54*s);
 scene.fog.far=Math.max(scene.fog.far,463*s);
 hemi.intensity*=1+s*.11;sun.intensity*=1+s*.11;
 U.uSky1.value.lerp(tmpB.setHex(0xf5ad87),.126*s);
}
function wingSound(V){
 if(!AC||AC.state!=='running'||muted)return;
 const {s}=V.point,t=V.elapsed,k=Math.floor((t+.31)*5.3/TAU);
 setLoop('wind',.043+.105*s,372+314*s);
 setLoop('hiss',.032*s,1420);
 if(k!==V.flap&&!CALM){
    V.flap=k;noise(.45,.107,'lowpass',280,625,.78);noise(.34,.05,'bandpass',2080,360,.54,.038);
 }
 const beat=Math.floor(t/.44);
 if(beat!==V.beat){
   V.beat=beat;
   const n=V.tune[(beat+6)%14];
   if(n!==null&&beat%4!==2)paperVoice(beat%4===1?2:0,n+2,.015,1.91,.061,Math.sin(t)*.35);
   if(beat%5===0)paperVoice(3,-3+(beat%10===0?0:1),0,3.43,.081,0);
 }
}
function flyFrame(dt){
 const V=voyage;
 if(!V||V.paused&&dt>0)return;
 V.elapsed+=dt;
 if(V.elapsed>=(CALM?3.6:V.route.span)){finishFlight();return;}
 V.u=CALM?.49:V.elapsed/V.route.span;
 V.point=birdPosition(V.route,V.u);const q=V.point;
 syncFlightButtons();frameNightjar(V,dt);
 if(!V.paused)wingSound(V);
 const mid=ss(.05,.24,V.u)*(1-ss(.76,.95,V.u)),speed=32*mid;
 // Tuck and the scarf share the in-flight pose only while rendering.
 // The save and world simulation continue to own the takeoff coordinates.
 const old={x:P.x,y:P.y,z:P.z,yaw:P.yaw,vx:P.vx,vy:P.vy,vz:P.vz,state:P.state};
 Object.assign(P,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,state:'air',
    vx:-Math.sin(q.yaw)*speed,vy:0,vz:-Math.cos(q.yaw)*speed});
 try{draw(dt);}finally{Object.assign(P,old);}
}
function bindFlightLook(c){
 c.addEventListener('pointerdown',e=>{
    if(mode!=='ferry'||!voyage||e.button!==0)return;
    voyage.drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    c.setPointerCapture(e.pointerId);
 });
 c.addEventListener('pointermove',e=>{
    const v=voyage,d=v?.drag;if(!d||mode!=='ferry'||d.id!==e.pointerId)return;
    v.pan-=(e.clientX-d.x)*.008;v.lift=clamp(v.lift+(e.clientY-d.y)*.006,-.27,.89);
    d.x=e.clientX;d.y=e.clientY;
    if(v.paused){v.snap=true;flyFrame(0);}
 });
 c.addEventListener('lostpointercapture',()=>{if(voyage)voyage.drag=null;});
}
bindFlightLook(renderer.domElement);
