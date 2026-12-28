/* The Lion at Noon. There is no combat copy of Flyleaf Beach. The dial,
   the lion, the marks that forecast its attacks and Tuck all inhabit the
   same metre frame. The rehearsed visit uses a separate trip kind. */
const noonDial={...atLand(51,176),id:'oriel',title:'Oriel’s sundial',type:'sundial',icon:'☀',ink:'#a84d16',
 hint:'Follow the little suns east of the red flags. Call Oriel at the brass dial to borrow the Bow of Hours.'};
const noonActs=['The long morning','The stolen hour','Totality'];
const noonRules=[
 {name:'Story',coat:10,life:[36,48,60],wind:1.33,pace:.91,grace:.52,white:[.48,.975]},
 {name:'Duellist',coat:6,life:[63,78,93],wind:1,pace:1,grace:.38,white:[.571,.847]},
 {name:'Tempest',coat:4,life:[84,102,120],wind:.81,pace:1.18,grace:.33,white:[.634,.781]}
];
const noonOrder=[
 ['paw','roar','ray','teeth','roar','paw','ray'],
 ['scythe','teeth','paw','ray','scythe','roar'],
 ['eclipse','ray','teeth','scythe','paw','eclipse','roar']
];
const noonAttacks={
 paw:{name:'Lion’s paw',wind:1.78,active:.39,rest:1.77,tip:'Move out of the paw print'},
 roar:{name:'Bell roar',wind:1.29,active:3.12,rest:.92,tip:'Jump over the ring'},
 ray:{name:'Sun lance',wind:1.64,active:.428,rest:1.78,tip:'Step out of the stripe'},
 teeth:{name:'Gilded teeth',wind:1.47,active:1.96,rest:1.62,tip:'Run past the three suns'},
 scythe:{name:'Minute hand',wind:1.46,active:2.6,rest:1.11,tip:'Glide above the sweep'},
 eclipse:{name:'Black sun',wind:2.16,active:2.44,rest:1.34,tip:'Beat your wings above the shadow'}
};
let onNoon=()=>{};
const noonOpen=()=>!!trip.noon;
const noonPractice=()=>trip.kind==='noon';
const noonActive=n=>n&&n.scene==='fight';
const noonEnded=n=>n&&(n.scene==='won'||n.scene==='lost');
const noonRule=n=>noonRules[n.level];
const noonLife=n=>noonRule(n).life[n.act];
const noonCoast=(x,z)=>Math.max(groundAt(x,z),waterAt(x,z));
const noonSafe=()=>!P.on&&!P.carry&&P.match<=0&&!P.burning&&P.fade<=0&&P.stun<=0;
const noonFree=()=>!trip.noon&&canFace()&&isAdventure()&&!isSailing()&&!onLibrary()&&!inChoir()&&!wildEngaged()&&
 !caravan.rider&&!caravan.call&&!caravan.duty&&!onSilkLine()&&!trip.cut&&!trip.firefly&&!trip.wing;
const noonNear=()=>noonFree()&&P.state==='ground'&&noonSafe()&&distanceTo(P,noonDial)<4.5&&!pickupTarget();
const noonReady=()=>noonFree()&&P.state==='ground'&&noonSafe()&&distanceTo(P,noonDial)<16.4;
function noonRelease(){
 IN.nock=IN.slash=IN.wing=IN.gust=IN.fan=IN.roll=IN.cast=0;
}
function closeNoon(why='left'){
 const n=trip.noon;
 if(!n)return;
 trip.noon=null;
 noonRelease();clearHandPress();
 if(!knowsBeat()){trip.beat=trip.roost=0;trip.beaten=false;}
 onNoon(why,n);
}
function freshNoon(level){
 return {version:1,level,act:0,life:noonRules[level].life[0],coat:noonRules[level].coat,scene:'entry',
    age:0,time:0,seconds:0,next:0,turn:0,move:null,shock:0,slow:0,reel:0,glow:0,ring:0,
    charge:0,wait:0,bow:0,kick:0,pulse:0,shower:0,stock:0,grace:0,dash:null,step:0,far:0,
    flying:[],flecks:[],chimes:[],streak:0,stats:{hurt:0,shots:0,hits:0,white:0,high:0,parries:0,storms:0,dodges:0,best:0,beats:0},
    knots:0,medals:0,first:false,record:false,wrong:'',warning:0};
}
function startNoon(level=1,skip=false){
 if(!Number.isInteger(level)||!noonRules[level]||!noonReady())return false;
 return mountNoon(level,skip);
}
function visitNoon(level=0,skip=false){
 if(!Number.isInteger(level)||!noonRules[level])return false;
 resetRun();freshJournal();trip.kind='noon';trip.focus='none';
 placeNoon();return mountNoon(level,skip);
}
function placeNoon(){
 const x=noonDial.x,z=noonDial.z-2.7,y=groundAt(x,z);
 Object.assign(P,{x,y,z,yaw:Math.PI,vx:0,vy:0,vz:0,speed:0,nx:0,ny:1,nz:0,state:'ground',
    good:null,good2:null,safe:[[x,y,z]],safeT:1,on:null,stam:P.max,tired:false,
    fade:0,stun:0,burning:0,match:0,dive:0,jbuf:0,airT:0,coy:0});
}
function mountNoon(level,skip){
 solarClear();
 const n=trip.noon=freshNoon(level);
 trip.sun=null;
 noonRelease();clearHandPress();
 trip.queueWind=trip.queueCut=0;
 IN.cam=Math.PI;IN.pitch=.054;
 if(skip)noonBattle(n);
 onNoon(skip?'ready':'entry',n);
 return true;
}
function repeatNoon(level=trip.noon?.level){
 const n=trip.noon;
 if(!n||!Number.isInteger(level)||!noonRules[level])return false;
 if(noonPractice())return visitNoon(level,true);
 if(!isAdventure()||!noonSafe()||horiz(P,noonDial)>30)return false;
 // Try again on this beach with the same weather, fires, objects, letters
 // and matches. A long return to the dial leaves a break in the route.
 if(distanceTo(P,noonDial)>3.05)STAT.breakLine=true;
 placeNoon();return mountNoon(level,true);
}
function noonBattle(n){
 n.scene='fight';n.age=0;n.next=n.act?.67:1.58;
 n.turn=0;n.move=null;n.slow=0;n.shock=0;n.reel=0;n.warning=0;
 n.life=noonLife(n);
 if(n.level===0&&n.act)n.coat=Math.min(noonRule(n).coat,n.coat+1);
}
function skipNoon(){
 const n=trip.noon;
 if(!n)return false;
 if(n.scene==='entry'||n.scene==='turn'){
   if(n.scene==='turn')n.act++;
   noonBattle(n);onNoon('ready',n);return true;
 }
 return false;
}
function noonChange(n,scene){
 n.scene=scene;n.age=0;n.move=null;n.slow=0;n.reel=0;n.shower=0;n.stock=0;
 n.dash=null;n.step=0;n.bow=0;n.wait=0;n.warning=0;
 n.flying.length=0;
 if(scene==='won')noonStamp(n);
 onNoon(scene,n);
}
function noonStamp(n){
 const f=n.stats;
 n.medals=1|(+!!(f.parries>=3)<<1)|(+!!(f.best>=6)<<2)|(+!f.hurt<<3)|(+!!(f.high>=5)<<4);
 if(!isAdventure())return;
 const all=journal.noon??=readNoonBook();
 const h=all.bests[n.level];
 n.first=!all.wins;n.record=!h.time||n.seconds<h.time;
 if(n.record)h.time=n.seconds;
 all.wins=Math.min(999999,all.wins+1);
 h.medals|=n.medals;h.parries=Math.max(f.parries,h.parries);h.streak=Math.max(f.best,h.streak);
 if(trip.focus==='oriel')trip.focus=STAT.done?'none':'lamp';
}
function readNoonBook(raw){
 const count=x=>Number.isSafeInteger(x)?clamp(x,0,999999):0;
 const bests=noonRules.map((_,i)=>{
    const a=raw?.bests?.[i];
    if(!(Number.isFinite(a?.time)&&a.time>0&&a.time<86400))return {time:0,medals:0,parries:0,streak:0};
    return {time:a.time,medals:1|count(a.medals)&30,parries:count(a.parries),streak:count(a.streak)};
 });
 return {wins:bests.some(h=>h.time)?count(raw?.wins):0,bests};
}
function noonEdge(n){
 return sat((horiz(P,noonDial)-19)/8);
}
const noonEntry=5.16,noonTurn=3.25,noonCurtain=8.76;
function noonStep(dt){
 const n=trip.noon;
 if(!n)return;
 if(!noonPractice()&&(!canFace()||!isAdventure()||isSailing()||onLibrary()||caravan.rider||caravan.duty))
    return closeNoon();
 n.far=horiz(P,noonDial)>27.5||P.y>39?n.far+dt:0;
 if(P.fade>0||n.far>1.16||horiz(P,noonDial)>38){
    if(noonPractice()){
       if(!noonEnded(n)){n.wrong='left';noonChange(n,'lost');}
    }else return closeNoon();
 }
 for(const key of ['shock','glow','slow','reel','ring','kick','pulse','grace','warning','step','wait'])n[key]=Math.max(0,n[key]-dt);
 if(n.dash&&(n.dash.t+=dt)>.57)n.dash=null;
 for(let i=n.flecks.length-1;i>=0;i--)if((n.flecks[i].age+=dt)>.91)n.flecks.splice(i,1);
 const rate=n.slow>0?.22:n.reel>0?.43:1;
 n.age+=dt*rate;n.time+=dt*rate;
 if(!noonActive(n)){
    if(n.scene==='entry'&&n.age>=noonEntry||n.scene==='turn'&&n.age>=noonTurn)skipNoon();
    return;
 }
 n.seconds+=dt;
 const t=noonTarget(n);
 if(n.shower>0){
    n.shower=Math.max(0,n.shower-dt);
    if(n.stock>0&&n.shower<=n.stock*.095)noonArrow(n,'rain',t,n.stock--);
 }
 noonBolts(n,dt,t);
 if(!noonActive(n))return;
 noonHazards(n,dt*rate);
 if(n.scene==='fight'&&n.move&&n.move.elapsed>n.move.span)n.move=null;
 if(n.scene==='fight'&&!n.move&&(n.next-=dt*rate)<=0)noonCast(n);
}
