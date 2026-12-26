/* A sound goes out. The town answers. The independent diving clock
   keeps chores, the race and the clockwork in step at every frame rate. */
const UNDER_KEYS=['gate','chord','race','tow','shell','lamp','lodge','none',...MAIL.map(m=>'low-'+m.id)];
const UNDER_LABELS={
 gate:'First toll',chord:'The Glass Choir',race:'Ribbon Reef',tow:'The bell foundry',
 shell:'The Typesetter',lamp:'The other light',lodge:'Flyleaf stair',none:'Open water'
};
const quarterName=['The Glass Choir','Ribbon Reef','The bell foundry'];
const lowBits=[1,2,4];
const lightsBelow=q=>(q.flags&1)+(q.flags>>1&1)+(q.flags>>2&1);
const lettersBelow=q=>MAIL.reduce((n,m,i)=>n+(q.houses>>i&1),0);
function beginSoundings(seed=0){
 const map=pressTown(),p=minnowBody();
 const q={seed:seed&65535,phase:(seed&65535)*TAU/65536,tick:0,p,metres:0,depth:-p.y,
   awake:false,flags:0,houses:0,focus:'gate',guided:false,
   pulse:null,pings:0,last:-520,heard:[-1,-1,-1],tries:0,
   carried:false,cargo:brassBody(CASTING),tow:null,
   run:null,races:0,best:0,perfect:false,ribbon:null,
   shell:null,clear:false,lantern:false,visits:1,wins:0,record:0,unmarked:false};
 const d={q,map,sound:emptyEcho(acousticGrid(map)),stream:{},hit:{},
    ropeTemp:new Float64Array(3*(LINK_COUNT+1)),goal:null,route:null,log:[],id:0};
 return d;
}
function deepSignal(d,what,more={}){
 const mark={what,tick:d.q.tick,id:++d.id,...more};
 d.log.push(mark);if(d.log.length>54)d.log.shift();
 return mark;
}
function aheadBelow(q){
 if(!q.awake)return 'gate';
 if(q.tow)return 'tow';
 if(q.run)return 'race';
 if(!(q.flags&1))return 'chord';
 if(!(q.flags&2))return 'race';
 if(!(q.flags&4))return 'tow';
 if(!q.clear)return 'shell';
 if(q.houses!==63)return 'low-'+MAIL.find((a,i)=>!(q.houses&(1<<i))).id;
 return q.lantern?'none':'lamp';
}
function whereBelow(d,key=d.q.focus){
 const {q,map}=d;
 if(key==='gate')return LOW_QUAY;
 if(key==='chord')return CHOIR_WELL;
 if(key==='race')return map.course[q.run?.index||0];
 if(key==='tow')return q.tow||q.flags&4?CLOCK_CRADLE:q.cargo;
 if(key==='lodge')return MinnowCradle;
 if(key==='shell')return q.shell?NAUTILUS_HOME:BATH_HAIL;
 if(key==='lamp')return overQuire;
 return map.addresses.find(a=>'low-'+a.id===key)||null;
}
function nameBelow(d,key=d.q.focus){
 if(UNDER_LABELS[key])return UNDER_LABELS[key];
 const a=whereBelow(d,key);
 return a&&mailFor(a.id)?.recipient||'Open water';
}
function pointBelow(d,key){
 if(!UNDER_KEYS.includes(key))return false;
 d.q.focus=key;d.route=null;return true;
}
function soundQuarter(d,flag){
 const q=d.q;
 if(q.flags&flag)return;
 q.flags|=flag;
 deepSignal(d,'awaken',{flag});
 if(q.flags===7)deepSignal(d,'movement');
 pointBelow(d,aheadBelow(q));
}
function soundHorn(d){
 const q=d.q;
 if(q.tick-q.last<(q.shell?116:195)||!strikeEcho(d.sound,q.p))return false;
 q.last=q.tick;q.pings++;q.heard.fill(-1);
 q.pulse={...d.sound.source,frame:0};
 deepSignal(d,'sound',{...q.pulse});return true;
}
function newSignal(d,target,range,threshold=.009){
 const {q,sound}=d;
 return !!q.pulse&&distanceTo(q.pulse,target)<range&&pressureAt(sound,target)>threshold;
}
function hearTheTown(d){
 const {q,map,sound}=d,frame=sound.frame;
 if(!q.awake&&newSignal(d,LOW_QUAY,56,.007)){
    q.awake=true;
    deepSignal(d,'gate');
    pointBelow(d,aheadBelow(q));
 }
 if(!q.awake)return;
 if(!(q.flags&1)){
    for(let i=0;i<3;i++){
       if(q.heard[i]>=0||!newSignal(d,GLASS_TONGUES[i],43))continue;
       q.heard[i]=frame;deepSignal(d,'voice',{index:i});
       if(q.heard.every(t=>t>=0)){
          const span=Math.max(...q.heard)-Math.min(...q.heard);
          if(span<=4)soundQuarter(d,1);
          else{q.tries++;deepSignal(d,'harmony',{span});}
       }
    }
    if(frame===28&&distanceTo(q.pulse,CHOIR_WELL)<48&&q.heard.some(t=>t<0)){
       q.tries++;deepSignal(d,'partial',{heard:q.heard.filter(t=>t>=0).length});
    }
 }
 for(const m of map.addresses){
    const mask=1<<m.i;
    if(q.houses&mask||!newSignal(d,m,22,.012))continue;
    q.houses|=mask;
    deepSignal(d,'mirror',{index:m.i});
    if(q.focus==='low-'+m.id)pointBelow(d,aheadBelow(q));
 }
}
function ferryEcho(d){
 const q=d.q;
 if(!q.pulse||(q.tick-q.last)%5)return;
 if(q.tick!==q.last)stepEcho(d.sound);
 if(d.sound.frame<0){q.pulse=null;return;}
 q.pulse.frame=d.sound.frame;
 hearTheTown(d);
}
function openCourse(d){
 const {q,map}=d;
 if(!q.awake||q.tow||q.shell||q.run||distanceTo(q.p,map.course[0])>12)return false;
 q.run={index:1,start:q.tick+REEF_LEAD,jet:0,ink:'',splits:[]};
 pointBelow(d,'race');deepSignal(d,'reef',{index:0});
 return true;
}
function stopCourse(d){
 if(!d.q.run)return;
 d.q.run=null;
 pointBelow(d,'race');deepSignal(d,'leaveRace');
}
function reefSteps(d){
 const {q,map}=d,r=q.run;
 if(!r||reefClock(q)<0)return;
 windReel(q);
 const m=map.course[r.index];
 if(distanceTo(q.p,m)>m.r)return;
 r.index++;r.splits.push(reefClock(q));
 deepSignal(d,'reef',{index:m.i,delta:reefCompare(q)});
 if(r.index<map.course.length){d.route=null;return;}
 const time=Math.max(1,q.tick-r.start),best=!q.best||time<q.best;
 q.races=Math.min(99999,q.races+1);q.run=null;
 if(best){
    q.best=time;
    q.ribbon={ink:r.ink,splits:r.splits};
 }
 if(time<=REEF_GOLD)q.perfect=true;
 const repeat=q.flags&2;
 soundQuarter(d,2);
 if(repeat)pointBelow(d,'race');
 deepSignal(d,'finishReef',{time,best});
}
function lowAction(d){
 const {q}=d;
 if(q.run){wakeJet(d);return true;}
 if(batheLight(d)||enterTypesetter(d)||hookCargo(d)||openCourse(d))return true;
 return false;
}
function chooseGuide(d,on=!d.q.guided){
 const {q}=d;
 q.guided=on;d.route=null;
 if(on&&q.focus==='none')pointBelow(d,aheadBelow(q));
 deepSignal(d,'guiding',{on});
}
function plotKeel(d,at){
 const q=d.q,p=q.p,trace={};
 const goal={x:at.x,y:at.y,z:at.z};
 const path=keelSearch(d.map,p,goal,trace);
 d.route={goal,path,at:q.tick,idx:0,cells:trace.cells};
 return d.route;
}
function waterGuide(d){
 const q=d.q,p=q.p,goal=whereBelow(d);
 if(!goal)return null;
 let path=d.route;
 if(!path||distanceTo(goal,path.goal)>4||q.tick-path.at>=210&&(!path.path.length||p.glide>2)){
    path=plotKeel(d,goal);
 }
 const route=path.path;
 if(!route.length)return null;
 if(q.tick%23===0&&path.idx+1<route.length&&clearWater(d.map,p,route[path.idx+1],FIN_CLEAR-.03)===1)path.idx++;
 const v=route[path.idx];
 if(path.idx<route.length-1&&distanceTo(p,v)<1.55&&clearWater(d.map,p,route[path.idx+1],BELL_RADIUS)===1)path.idx++;
 return route[path.idx];
}
function steerBelow(d,h){
 const q=d.q,p=q.p;
 if(h.guide)chooseGuide(d);
 if(!q.guided||q.shell||Math.abs(h.turn||0)>.09||Math.abs(h.rise||0)>.09||h.drive<0)return h;
 const target=waterGuide(d);
 if(!target)return h;
 const aim=compassHelm(p,target);
 const moving=h.drive>0;
 if(q.tow){
    // Check the *whole* bight of cable and the next six metres. A safe
    // straight line for the pilot can leave the bell below a rock lip.
    const b=q.cargo;
    const fx=Math.sin(p.yaw)*6,fz=-Math.cos(p.yaw)*6;
    let sill=-Infinity;
    for(let j=0;j<=6;j++){
       const t=j/6;
       sill=Math.max(sill,basinFloor(d.map,lerp(b.x,p.x+fx,t),lerp(b.z,p.z+fz,t)));
    }
    aim.depth=Math.max(aim.depth,Math.min(-4,sill+q.tow.rest+CAST_RADIUS+1.34));
 }
 const k=target===d.route.path.at(-1);
 if(k&&!q.run&&!q.tow&&deepside(p,target)<1.79){
    // The arrival bearing has a purpose. Look into the press, along
    // the course or across the choir. Don't circle a buoy at zero range.
    const towards=q.focus==='shell'?NAUTILUS_HOME:
       q.focus==='race'?d.map.course[1]:q.focus==='chord'?GLASS_TONGUES[0]:null;
    aim.turn=towards?compassHelm(p,towards).turn:0;
    aim.drive=0;
 }
 // A clear throw needs a little sea room. Feather the throttle
 // rather than parking the pilot inside the wreck.
 if(k&&q.focus==='tow'&&!q.tow&&!(q.flags&4)&&clearWater(d.map,p,q.cargo,.33)===1){
    aim.drive*=ss(7.18,15.44,distanceTo(p,q.cargo));
 }
 // Leave the inverted lamp in front of the window as Minnow settles
 // to its depth. The open cage is still traversable with manual steering.
 let station=0;
 if(k&&q.focus==='lamp'){
    const space=deepside(p,target);
    aim.drive*=ss(8.16,18.67,space);
    station=ss(13.6,8.84,space);
 }
 const drive=(moving?h.drive:0)*aim.drive;
 if(k&&q.run){
    // Keep momentum through a hoop.
    aim.drive=Math.max(aim.drive,.57);
 }
 return {...h,station,drive:k&&q.run&&moving?h.drive*aim.drive:drive,turn:aim.turn,depth:moving?aim.depth:p.depth};
}
function soundingStep(d,h={}){
 const q=d.q;
 q.tick++;
 if(q.shell){
    typeStep(d,h);
    if(d.fry&&q.tick%4===0)swimFry(d);
    return;
 }
 if(h.hook&&(!q.run||reefClock(q)>0)&&lowAction(d)&&q.shell)return;
 if(q.run&&stageReef(d,h)){
    if(h.guide)chooseGuide(d);
 }else turnMinnow(d,steerBelow(d,h));
 moveCargo(d);
 if(h.ping)soundHorn(d);
 ferryEcho(d);reefSteps(d);
 if(d.fry&&q.tick%4===0)swimFry(d);
}
