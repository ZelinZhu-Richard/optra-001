/* The Drowned Press. Distances in metres, time in integer 120 Hz
   ticks. World +Y is up. Yaw zero looks down -Z. A local point
   [right, height, forward] lives in the actor's ground frame. */
const CREW_HZ=120;
const CREW_DT=1/CREW_HZ;
const CREW_KEY=Object.freeze({
 cut:1,heavy:2,skill:4,burst:8,evade:16,jump:32,chorus:64,lock:128,
 tuck:256,sen:512,miri:1024,orris:2048,use:4096,aim:8192,next:16384,prev:32768,ride:65536,copy:131072,handoff:262144,mount:524288,fly:1048576,keeper:2097152
});
const CREW_TAGS=[256,512,1024,2048];
const CREW_ALL=15;
const CREW_STORY=[
 {name:'Lantern',health:1.35,force:1.23,enemy:.56,speed:.77,rest:1.2,window:25},
 {name:'Courier',health:1,force:1,enemy:1,speed:1,rest:1,window:15},
 {name:'Tempest',health:1,force:.94,enemy:1.42,speed:1.14,rest:.79,window:10}
];
/* A weapon changes a rule of its owner's moveset. The base arms are
   complete builds. An unlock gives a different reason to rotate. */
const CREW_CAST=[
 {
    id:'tuck',name:'Tuck',element:'Ember',role:'Duelist',class:'Sabre',job:'The courier',
    color:0xff6937,bright:0xffdb77,ink:0x942f18,cloth:0xc43522,
    hp:1250,atk:1,weight:1,reach:1.53,height:1.66,radius:.36,run:6.9,
    skill:'Kindle',burst:'Sunbreak',heavy:'Flame wheel',cd:612,
    practice:'Raise your blade just before a hit. Send the blow back in a pillar of fire.',
    gift:'A rising slash catches attacks. On a parry the flame erupts again and the skill recharges faster.',
    finish:'Send a great burning arc ahead. The trail bursts three times, even after you switch.',
    bio:'Carries three matches in a town where every hearth is wet. He still offers the first one to strangers.',
    line:'I have a match. Who has something dry?',
    arms:[
      ['Red Letter','A perfect dodge sets your next three cuts alight.'],
      ['Sun Dial','A parry charges Sunbreak and opens a second Kindle.'],
      ['Bonfire','A fully charged wheel leaves a burning circle.'],
      ['Breadknife','Each sabre hit saves one ember, up to three. Switch out to heal your partner and throw the embers.']
    ]
 },
 {
    id:'sen',name:'Sen',element:'Wind',role:'Archer',class:'Bow',job:'The kite maker',
    color:0x53efbe,bright:0xe1ffd7,ink:0x086655,cloth:0x09847a,
    hp:980,atk:1,weight:.86,reach:1.5,height:1.79,radius:.35,run:7.24,
    skill:'Crosswind',burst:'Eye of the storm',heavy:'Long draw',cd:734,
    practice:'Gather a crowd with Crosswind. Tag a second fighter into the middle of the gust.',
    gift:'Step out of reach and send a whirlwind to your target. It pulls small enemies together for four seconds.',
    finish:'Draw a storm over the target. Arrows follow the wind and pin foes inside it.',
    bio:'Builds kites that can carry a person. She has never managed to fold one small enough to bring aboard a train.',
    line:'My kite wants to go first.',
    arms:[
      ['Tern','The last shot of a string splits into three arrows.'],
      ['High Tea','Firing in the air holds you up. A full draw adds two arrows.'],
      ['Squall','Crosswind lasts longer and sends out a parting gust.'],
      ['Swallowtail','A charged arrow leaves a kite. For eight seconds, it shoots beside your allies.']
    ]
 },
 {
    id:'miri',name:'Miri',element:'Ink',role:'Skirmisher',class:'Twin knives',job:'The calligrapher',
    color:0x60afff,bright:0xc1f6ff,ink:0x214699,cloth:0x53329a,
    hp:1090,atk:1,weight:.92,reach:1.04,height:1.69,radius:.36,run:7.51,
    skill:'Carbon copy',burst:'High water',heavy:'Undertow',cd:678,
    practice:'Slip through a target. The ink double attacks in your place after you leave.',
    gift:'Dash through an enemy, leaving a double to repeat your cuts. Each cut mends the active fighter.',
    finish:'A flood rises under the party. It strikes in waves and restores everyone, including one fallen friend.',
    bio:'Knows every hand in the post office. When the first blank letter turned up, she recognised her own.',
    line:'No ink left. But I know that crease.',
    arms:[
      ['Ditto','The final pair of cuts mends the whole party.'],
      ['Night Swim','Your double cuts twice more. It gives up its healing to hit harder.'],
      ['Riptide','Finish Undertow from behind for a second hit and a shorter skill wait.'],
      ['Twin Margins','Switch while a double is cutting to trade places. A second double finishes your cuts.']
    ]
 },
 {
    id:'orris',name:'Orris',element:'Brass',role:'Breaker',class:'Anchor',job:'The ferryman',
    color:0xffc342,bright:0xfff4ae,ink:0x8b4c0e,cloth:0x354462,
    hp:1660,atk:1,weight:1.6,reach:2.09,height:2.03,radius:.48,run:6.16,
    skill:'Weigh anchor',burst:'The ninth bell',heavy:'Keelhaul',cd:824,
    practice:'Hook a distant foe. Switch as the chain reels it in to fight behind a brass shield.',
    gift:'Cast a heavy hook that draws in light foes and cracks armour. A shared shield protects the party.',
    finish:'Bring down a harbour bell. The shock breaks guards and leaves a shield with the active fighter.',
    bio:'Once ferried people across the inlet for a penny. When the sea came for the streets he took them all for free.',
    line:'There used to be a crossing here.',
    arms:[
      ['Ballast','Heavy blows and the last swing do extra damage to guards.'],
      ['Tollgate','The anchor pulls a wider circle and grants a thicker shield.'],
      ['Headland','The last swing strikes again in a line of brass teeth.'],
      ['Copper Moon','Your shield stores incoming hits. Your next heavy swing spends them in a shockwave.']
    ]
 }
];
const CREW_PAIRS=[
 {pair:[0,1],name:'Firestorm',text:'Wind feeds the fire. A spinning column gathers targets and burns them.'},
 {pair:[0,2],name:'Steam',text:'The ink boils. A blast throws light foes into the air and opens heavier guards.'},
 {pair:[0,3],name:'Tempering',text:'Hot brass cracks armour and makes the next blows land harder.'},
 {pair:[1,2],name:'Rainfall',text:'Wind carries droplets to nearby foes. Stand in the shower to recover health.'},
 {pair:[1,3],name:'Chime',text:'The bell rings through a group, stunning nearby enemies and striking again.'},
 {pair:[2,3],name:'Etching',text:'The ink binds the target to the floor and eats through shields. A new shield covers the party.'}
];
const CREW_PAIR_ID=[[-1,0,1,2],[0,-1,3,4],[1,3,-1,5],[2,4,5,-1]];
const crewLead=q=>q.heroes[q.front];
const crewGap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const crewYaw=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
const crewPoint=(a,r,h,f,out={})=>{
 const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
 out.x=a.x+c*r-s*f;out.y=a.y+h;out.z=a.z-s*r-c*f;
 return out;
};
function crewFace(a,yaw,amount=1){
 a.yaw+=angDiff(yaw,a.yaw)*amount;
 if(a.yaw>Math.PI||a.yaw< -Math.PI)a.yaw=angDiff(a.yaw,0);
}
function crewRandom(q){
 q.seed=(Math.imul(1664525,q.seed)+1013904223)>>>0;
 return q.seed/4294967296;
}
function crewEvent(q,type,o,details={}){
 const e={id:++q.serial,t:q.t,at:q.real,type,...(Number.isInteger(o.role)?{role:o.role}:{}),x:o.x,y:o.y,z:o.z,yaw:o.yaw||0,...details};
 q.events.push(e);
 if(q.watchTape)crewWatchMark(q,e);
 if(q.events.length>400)q.events.splice(0,64);
 return e;
}
function crewCount(mask){
 let n=0;
 while(mask){mask&=mask-1;n++;}
 return n;
}
