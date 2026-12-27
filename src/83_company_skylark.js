/* A narrow ship's compass. The course, in five degree divisions, is
   attached to the nose even while the pilot is looking behind them. */
const CREW_FLIGHT_NAMES={fly:'Glide',heavy:'Dive',cut:'Fire',jump:'Climb',evade:'Roll',lock:'Follow',aim:'Next target',use:'Reflect',ride:'Flight plan'};
function crewFlightLabels(q,name){
 if(q.pod){const label={skill:q.pod.town?'Coast':'Pleat',use:'Reply',aim:'Turn back',fly:'Camera',ride:'Flight plan'}[name];if(label)return label;}
 const gun=CREW_AIR_GUNS[crewRole(crewLead(q))];
 return name==='skill'?gun.action:name==='burst'?gun.finale:CREW_FLIGHT_NAMES[name]||'';
}
function crewWingControls(q,u,mark){
 const f=q.plane,k=CREW_KEY,c=q.controls,keys=c.held,buttons=u.controls;
 buttons.mount.b.hidden=buttons.copy.b.hidden=true;
 buttons.ride.b.hidden=false;
 mark('ride',1,true);
 buttons.use.b.hidden=false;
 mark('jump',1,true,0,!!(keys&k.jump));
 mark('heavy',1,true,0,!!(keys&k.heavy));
 mark('evade',1-f.dodge/193,!f.dodge,f.dodge,!!f.roll);
 mark('lock',f.lock?1:0,!!f.lock);
 if(q.pod){
    const p=q.pod;
    buttons.fly.b.hidden=false;
    mark('fly',1,!!p.view);
    mark('skill',1,true,0,!!p.town);
    mark('aim',1,true);
    mark('use',p.near?1:sat(1-(p.range-28)/43),!!p.near,0,!!(keys&k.use));
    return;
 }
 mark('aim',1,!!f.sky.target);
 const a=crewLead(q);
 mark('skill',1-a.skill/crewBio(a).cd,!a.skill&&!f.sky.present,a.skill);
 mark('burst',a.energy*.01,!!f.sky.target&&a.energy>=100&&!a.burstWait&&!f.sky.present,a.burstWait);
 mark('cut',1,!f.silence,f.silence,!!(keys&k.cut));
 mark('use',1-(f.reflect||0)/172,!f.reflect,f.reflect,!!f.guard);
}
function crewFlightTell(d,q,e){
 const touch=touchUI&&!padUI;
 const k=padUI?crewPrompts:touch?CREW_FLIGHT_NAMES:crewLetters;
 if(crewSoundTell(d,q,e))return true;
 switch(e.type){
    case 'takeoff':
       crewSay(d,touch?'Steer on the left   ·   Climb or dive   ·   Tap the wing to glide':
          (padUI?'Steer with LS':'Steer with A D')+'   ·   '+k.jump+' climb   ·   '+k.heavy+' dive   ·   '+k.fly+' glide',5,6);
       crewLiveWords(d,q.book.air.paint===CREW_PIPER?'Flying with Piper':'Skylark in flight');
       break;
    case 'nightMail':{
       const job=CREW_NIGHT_JOBS[e.job];
       crewLiveWords(d,job.name);
       crewSay(d,(touch?'Hold Fire':'Hold '+k.cut+' to fire')+'   ·   '+(touch?'Use a skill':k.skill+' skill')+'   ·   '+k.use+' reflect',3.62,8);
       break;
    }
    case 'airPaint':{
       const list=CREW_LIVERIES.filter((l,i)=>e.newly&1<<i).map(l=>l.title).join(' + ');
       crewLiveWords(d,'Hangar unlocked. '+list);
       crewSay(d,list+' unlocked   ·   '+(padUI?'LT+LS':touch?'Flight plan':'C')+'   ·   Hangar',8.173,10);
       break;
    }
    case 'airVictory':
       crewLiveWords(d,'Night Mail delivered. '+crewTime(e.elapsed));
       crewSay(d,(padUI?'LT+LS':touch?'Flight plan':'C')+'   ·   Next flight',5.32,8);break;
    case 'skyCatch':crewLiveWords(d,'Reflected');break;
    case 'airFinale':crewLiveWords(d,e.eight?'Eightfold':e.all?'Four Signatures':CREW_AIR_GUNS[e.role].finale);break;
    case 'course':
       crewSay(d,(e.guide?'Follow on':'Hand flying')+'   ·   '+(padUI?'LS':touch?'Push forward':'W')+' for speed   ·   '+k.evade+' to roll',4.73,7);
       crewLiveWords(d,CREW_AIRWAYS[e.course].name);break;
    case 'missHoop':crewSay(d,'Turn back   ·   The gate is still open',1.84,3);break;
    case 'skyFollow':crewSay(d,e.lock?'Follow on   ·   Steer to override':'Manual flight',1.51,6);break;
    case 'finishLine':
       crewLiveWords(d,CREW_AIRWAYS[e.course].name+'   ·   '+crewTime(e.time));
       crewSay(d,(padUI?'LT+LS':touch?'Flight plan':'C')+'   ·   Race again or choose a new course',5.37,8);break;
    case 'veer':
       crewSay(d,'Ocean current   ·   Turning inland',1.67,2);
       break;
    case 'skyExit':
       crewSay(d,e.reason==='glide'?'Letter open   ·   '+k.jump+' to drop':'Wings recovering   ·   Glide to safety',2.23,5);
       crewLiveWords(d,'Gliding');break;
    case 'skyTag':crewLiveWords(d,crewBio(crewLead(q)).name+' at the controls');break;
    default:return false;
 }
 return true;
}
function crewLarkCompass(u,f,top){
 const {c,w,x,touch,scale:s}=u;
 const split=w<(touch?948:741),y=split?top+62*s:top+7*s;
 const r=Math.min((split?.227:.163)*w,182*s),mid=split?Math.min(x,w-(touch?132:92)-r):x;
 const size=Math.max(10,12*s),hdg=-f.yaw*36/Math.PI;
 const tone=c.createLinearGradient(mid-r,y,mid+r,y);
 tone.addColorStop(0,'#12253400');tone.addColorStop(.25,'#12253480');tone.addColorStop(.5,'#112334ab');
 tone.addColorStop(.75,'#12253480');tone.addColorStop(1,'#12253400');
 c.fillStyle=tone;c.fillRect(mid-r,y-14*s,2*r,28*s);
 for(let i=Math.floor(hdg)-11;i<=Math.ceil(hdg)+11;i++){
    const n=(i+72)%72,dx=(i-hdg)/11.8;
    if(Math.abs(dx)>1)continue;
    c.globalAlpha=1-ss(.72,1,Math.abs(dx));
    const cx=mid+r*dx;
    if(n%9===0)crewLabel(c,['N','NE','E','SE','S','SW','W','NW'][n/9],cx,y,size,n?crewHUDPaper:'#ff997d');
    else{
       c.fillStyle=(i%3)?'#fff7d791':'#ffe6ac';
       c.fillRect(cx-.6,y+1,1.27,(i%3?4:8)*s);
    }
 }
 c.globalAlpha=1;
 crewLozenge(c,mid,y+15*s,3.161*s,5.15*s,'#fe7056');
}
function crewLarkInstrument(u,q,x,y){
 const {c,w,h,scale:s,compact,touch}=u,f=q.plane,a=crewLead(q);
 const px=Math.max(.81,s);
 const room=w-(touch&&w>720?308:w<506?143:touch?236:207)-x;
 const size=Math.min(199*px,room-10);
 const small=w<660||h<476;
 const alt=Math.round(a.y),speed=Math.round(Math.hypot(a.vx,a.vz)*3.6);
 const bar=size;
 c.save();c.translate(x,y-9*s);
 c.fillStyle='#0b1d32b3';c.beginPath();c.roundRect(-6,-4,bar+12,51*px,9*px);c.fill();
 const threshold=bar*.53;
 if(!small){
    crewLabel(c,q.book.air.paint===CREW_PIPER?'PIPER':'SKYLARK',1,6*px,10.58*px,crewHUDGold,'left');
    crewLabel(c,q.pod?'SOUND':q.carbon?'QUIRE':'BELLWATER',bar,6*px,10.58*px,crewHUDPaper,'right');
 }else{
    crewLabel(c,'SPEED',0,6*px,10.7*px,crewHUDGold,'left');
    crewLabel(c,'ALTITUDE',bar,6*px,10.7*px,crewHUDPaper,'right');
 }
 const tilt=f.climb>2?' ↑':f.climb<-2?' ↓':'';
 crewLabel(c,speed+' km/h',1,26*px,(small?15.8:17.32)*px,'#fff5d8','left','Body',700,.6,threshold-4);
 crewLabel(c,alt+' m'+tilt,bar,26*px,(small?15.8:17.32)*px,'#fff5d8','right','Body',700,.6,bar-threshold);
 crewGauge(c,0,38*px,bar,5.34*px,1-f.dodge/193,f.dodge?'#f9cc77':'#83f7ea','#0e1e32');
 c.restore();
}
function crewFlightHUD(d,q,u){
 const {w,h,c,compact,x,y,touch,scale:s}=u,f=q.plane;
 const left=compact?17:29*s,top=compact?23:31*s;
 c.save();
 if(f.sky.mission){crewNightHUD(d,q,u,left,top);c.restore();return;}
 if(q.pod||f.runway){crewSoundHUD(d,q,u,left,top);c.restore();return;}
 crewLarkInstrument(u,q,left,top);
 crewLarkCompass(u,f,top);
 const status=f.away?'INLAND':f.braking||f.block&&f.age>161?'CLEARING TERRAIN':
    f.age<148?'TAKEOFF':f.thrust>.822?'FULL THROTTLE':f.brake>.45?'AIR BRAKE':'';
 if(f.race)crewRaceGauge(d,q,u,left,top);
 else if(status&&!compact&&w>740)crewLabel(c,status,left,top+56*s,11.67*s,crewHUDGold,'left');
 if(!touch&&w>748&&h>424){
    crewLabel(c,(padUI?'LS':'W / S')+'   Throttle & brake      '+(padUI?'LT+LS':'C')+'   Flight plan',
       left,h-103*s,12.2*s,'#ffe7ae','left');
 }
 c.restore();
}
