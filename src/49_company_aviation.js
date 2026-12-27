/* Airmail guns remember who fired them. A shell can be in the air
   while its old pilot is in reserve and still place the right ink,
   award that pilot energy and finish a duet. */
const CREW_AIR_GUNS=[
 {name:'Fireflies',action:'Catherine wheel',finale:'Red sunrise',kind:'embers',
  note:'Twin embers. Send four seeking rockets after the nearest flight.',rate:17,speed:115,damage:11.3,turn:3.7,r:.46,count:2},
 {name:'Quills',action:'Kite string',finale:'Eye of the gale',kind:'quill',
  note:'Pierce a line. Pull the flock into one gust and hold it there.',rate:32,speed:148,damage:46,turn:1.78,r:.58,pierce:3},
 {name:'Paper twins',action:'Double exposure',finale:'Black water',kind:'twins',
  note:'Ink hooks return to you. A second plane fires alongside you and draws their fire.',rate:34,speed:101,damage:19,turn:5.9,r:.51,count:2},
 {name:'Sounding lead',action:'Deep anchor',finale:'High tide',kind:'lead',
  note:'Buried charges explode on contact. Chain a target and crack its armour.',rate:65,speed:84,damage:93,turn:1.73,r:.91,splash:13},
 {name:'Stovepipe',action:'Hot piston',finale:'Firebird',kind:'cinders',
  note:'Six hot rivets hit hardest up close. Overheat the guns and fire twice as often.',rate:32,speed:128,damage:8.66,turn:1.21,r:.49,count:6},
 {name:'Downstroke',action:'Needle dive',finale:'Cloudburst',kind:'shaft',
  note:'Punch through armour. Fly through the flock with a shielded lance.',rate:49,speed:184,damage:72,turn:1.44,r:.612,pierce:4},
 {name:'Blue moons',action:'Little dipper',finale:'Equinox',kind:'stars',
  note:'Three stars seek separate targets. Hang an orrery that hunts them for you.',rate:46,speed:92,damage:19,turn:6.1,r:.553,count:3},
 {name:'Echo',action:'The tuning fork',finale:'Night watch',kind:'bell',
  note:'Sound leaps to a neighbour. The tuning fork returns incoming fire and mends your wings.',rate:56,speed:104,damage:73,turn:2.19,r:1.1}
];
// The fitted hand weapon sets the barrel lining. Each case keeps
// its rate, element and firing pattern when the lining changes.
const CREW_LINERS=[
 ['Lacquer','A clean hit charges the burst faster.'],
 ['Flint','Shoot faster and get extra power from a roll.'],
 ['Copper','Larger shots cut deeper into armour.'],
 ['Gilt','Longer traces. A reaction repairs the airframe.'],
 ['Feather','Tighter turns. Roll as you fire to send a smaller volley after the target.']
];
const crewAirDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
function crewCloudDeck(q){
 return {
    born:q.t,next:1,target:0,cycle:0,foes:[],rounds:[],tracers:[],orders:[],zones:[],
    hull:100,armour:0,reflect:0,recover:0,blink:0,echo:0,heater:0,lance:0,echoes:0,
    flare:0,watch:0,mark:0,chain:0,ready:0,band:0,last:0,artist:-1,duet:null,
    stats:{shots:0,hits:0,power:0,kills:0,brushed:0,returned:0,hurt:0,links:0,reactions:0,rolls:0,eight:0}
 };
}
function crewSkyLook(f,id){
 return id?f.sky.foes.find(o=>o.id===id&&o.hp>0&&!o.gone):null;
}
function crewWindTarget(q,a,f,sweep=false){
 const s=f.sky;
 let target=crewSkyLook(f,s.target);
 const last=target?crewYaw(a,target):f.yaw;
 const ship=s.mission?.ship;
 const covered=o=>!!ship&&crewBookCover(ship,a,o,.233)<.99;
 if(!sweep&&target&&!covered(target)&&crewAirDistance(a,target)<235&&(f.lock||Math.abs(angDiff(last,f.yaw))<.978))return target;
 let score=Infinity,pick=null;
 for(const o of s.foes){
    if(!o.hp||o.gone||o.away||sweep&&o===target)continue;
    const d=crewAirDistance(a,o),face=crewYaw(a,o),angle=Math.abs(angDiff(face,f.yaw));
    if(d>278||!f.lock&&!sweep&&angle>1.317&&d>13)continue;
    const rank=sweep?((angDiff(last,face)+TAU)%TAU)*100+d*.271:
       d+angle*29+(covered(o)?164:0)+(o.shell?11:0)+(o.priority||0)-(o.warning?17:0);
    if(rank<score){score=rank;pick=o;}
 }
 target=pick||(sweep?target:null);
 s.target=target?.id||0;
 return target;
}
// Positive root of |d+v*t| = speed*t. Keep a little curvature in the
// path of slow rockets instead of firing at a point past the horizon.
function crewAeroLead(origin,o,speed,max=1.48){
 const x=o.x-origin.x,y=o.y-origin.y,z=o.z-origin.z;
 const vx=o.vx||0,vy=o.vy||0,vz=o.vz||0;
 const dot=x*vx+y*vy+z*vz,sq=x*x+y*y+z*z;
 const m=speed*speed-vx*vx-vy*vy-vz*vz;
 const root=Math.sqrt(Math.max(0,dot*dot+m*sq));
 const t=clamp(sq/Math.max(.163,root-dot),0,max);
 return {x:o.x+vx*t,y:o.y+vy*t,z:o.z+vz*t,t};
}
function crewAeroCourse(q,f,a,c,pull,target){
 const d=crewAirDistance(a,target);
 const desired=crewAeroLead(a,target,Math.max(26.3,f.speed+12.5),clamp(d*.018,.17,1.182));
 const [turn,gas,pitch]=crewTrimCourse(q,a,f,desired,c,pull);
 const chase=ss(31,109,d);
 const thrust=Math.abs(c.y)>.117?c.y:Math.min(gas+.482,lerp(-.919,.941,chase));
 let lift=pitch;
 // Slide above the slipstream, enough to keep the target visible
 // over the upper wing. Always yield to a climb or dive.
 if(!pull)lift=clamp(pitch+.082,-1,1);
 return [turn,thrust,lift];
}
