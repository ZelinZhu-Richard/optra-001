/* Three storm letters folded themselves into guardians. The journal and the
   duels read the same cards. All distances below are in metres. */
const ARENA=16.8;
const GUARDIANS=[
 {
   id:'kite',name:'Vesper',title:'The Marginal Hawk',home:'Flyleaf Beach',
   seal:'Wing',color:0x355392,accent:0xffc44b,
   shrine:[13.4,173.5],sky:[-59,102,164],light:.39,
   intro:'A wing made of torn addresses. She still circles the first place the mail went missing.',
   tip:'Step aside when the line fills. Close in after the dive and strike while her wings are down.',
   reply:'Vesper folds one bright feather into your scarf. Now the wind will lift you on command.',
   gift:'Tailwind',power:'Press R while gliding to catch a gust. Rest on land to refill it.',
   radius:1.44,hp:504,poise:118,pace:3.9,
   score:[['stoop','wing','feathers','wing','stoop','plume'],['stoop','plume','feathers','wing','gust','stoop','wing']],
   away:['stoop','feathers','stoop'],shift:.46
 },
 {
   id:'seal',name:'Carmine',title:'The Wax Warden',home:'The Dog-Ear',
   seal:'Star',color:0xb63328,accent:0xff9729,
   shrine:[137,62],sky:[155,114,76],light:.58,
   intro:'The storm shattered the postmaster’s seal. Its two halves still snap at every passing shadow.',
   tip:'Roll through the ripples. Heavy cuts crack the wax. When the shell opens, strike up close.',
   reply:'Carmine stamps the blade in red wax. Send the edge of a gust through thorns and hanging strings.',
   gift:'Quillcut',power:'Press J on foot to cut thorns or sever a hanging parcel’s string from a distance.',
   radius:2.18,hp:907,poise:155,pace:3.24,
   score:[['press','pincer','stamp','scuttle','pincer','blot'],['press','blot','pincer','scuttle','double','stamp','pincer']],
   away:['scuttle','press','blot'],shift:.51
 },
 {
   id:'wyrm',name:'Palimpsest',title:'The Last Draft',home:'The Back Pages',
   seal:'Moon',color:0x167577,accent:0x5ef8db,
   shrine:[-38.5,-125.6],sky:[-14,155,-107],light:.87,
   intro:'The wind has made a dragon of all the words scratched out and written over. One sentence is still unfinished.',
   tip:'Read the floor. Dodge through the tail, step between the rays and save a gust for the storm.',
   reply:'A second feather catches the light. The sky is yours to cross twice before touching land.',
   gift:'Second wind',power:'Use Tailwind twice between landings. The watch dragon will fly again.',
   radius:2.01,hp:1660,poise:187,pace:4.05,
   score:[['bite','script','tail','stars','storm','flight','bite','rays'],['flight','double','tail','script','bite','stars','rays','storm','bite']],
   away:['flight','stars','rays','storm'],shift:.54
 }
];
const DUEL_RULES=[
 {name:'Story',wind:1.24,damage:.59,force:1.24,dodge:.5,space:1.29,heals:3},
 {name:'Duellist',wind:1,damage:1,force:1,dodge:.35,space:1,heals:2},
 {name:'Tempest',wind:.82,damage:1.24,force:1,dodge:.29,space:.82,heals:1}
];
/* Every shape has one definition for both the forecast and the actual hit.
   wind is the lead time. reach includes the monster's own radius. */
const INK_MOVES={
 stoop:{name:'Low flight',shape:'rush',wind:1.32,span:.72,rest:1.72,damage:19,width:1.88,reach:19,
   advice:'Dodge sideways off the long stripe just before Vesper dives.'},
 wing:{name:'Wingbeat',shape:'arc',wind:1.13,span:.34,rest:1.42,damage:16,reach:5.95,angle:1.91,
   advice:'Move behind her, or fold through the wing as it comes down.'},
 feathers:{name:'Falling quills',shape:'fan',wind:1.35,span:.47,rest:1.45,damage:14,rays:5,fan:1.34,speed:10.4,
   advice:'Stay between the gold lines. A gust blows loose feathers away.'},
 plume:{name:'Downburst',shape:'circle',wind:1.29,span:.43,rest:1.58,damage:18,reach:5.35,
   advice:'Get outside the red circle, or dodge as it fills.'},
 gust:{name:'Sky ripple',shape:'wave',wind:1.28,span:.55,rest:1.66,damage:17,waves:1,speed:10.8,
   advice:'Dodge toward the moving ring just before it reaches your boots.'},
 pincer:{name:'Pincers',shape:'arc',wind:1.09,span:.38,rest:1.23,damage:21,reach:6.7,angle:1.62,
   advice:'Circle the open claw and cut from behind.'},
 press:{name:'Seal press',shape:'wave',wind:1.39,span:.5,rest:1.79,damage:20,waves:1,speed:12.3,
   advice:'Fold through the moving ring. Retreating keeps you in its path.'},
 stamp:{name:'Wax seal',shape:'circle',wind:1.57,span:.57,rest:1.89,damage:26,reach:6.93,
   advice:'Watch the filled disk. Dodge at the instant the shell lands.'},
 scuttle:{name:'Red tide',shape:'rush',wind:1.28,span:.76,rest:1.68,damage:21,width:2.5,reach:17,
   advice:'Strafe out of the broad stripe. Counter as the claws dig into the paper.'},
 blot:{name:'Hot wax',shape:'drops',wind:1.33,span:.44,rest:1.65,damage:17,radius:2.64,count:4,
   advice:'Move out of each wax seal and keep moving until the last one bursts.'},
 double:{name:'Double impression',shape:'wave',wind:1.49,span:1.21,rest:1.76,damage:20,waves:2,speed:11.81,
   advice:'Two rings. Dodge through the first, then wait for the second to catch up.'},
 bite:{name:'Bite',shape:'arc',wind:1.01,span:.36,rest:1.21,damage:19,reach:6.55,angle:1.33,
   advice:'Slip across the dragon’s chin and attack from the side.'},
 script:{name:'Black letter',shape:'beam',wind:1.3,span:.68,rest:1.43,damage:22,width:2.05,reach:35,
   advice:'The ink stays on the page. Leave the stripe before it turns black.'},
 tail:{name:'Tail sweep',shape:'circle',wind:1.22,span:.42,rest:1.48,damage:23,reach:7.84,
   advice:'Clear the outer circle or roll through the tail as the dragon turns.'},
 stars:{name:'Lost stars',shape:'fan',wind:1.17,span:.58,rest:1.55,damage:16,rays:9,fan:1.9,speed:13.25,
   advice:'Stay between the lines. A gust clears the stars around you.'},
 storm:{name:'Ink rain',shape:'drops',wind:1.12,span:.88,rest:1.73,damage:18,radius:2.81,count:6,
   advice:'Move between the marks. The center follows you until the dragon exhales.'},
 flight:{name:'Skywriting',shape:'rush',wind:1.14,span:.75,rest:1.62,damage:21,width:2.46,reach:24,
   advice:'Move off the stripe after the dragon draws back its head.'},
 rays:{name:'Compass rose',shape:'spokes',wind:1.6,span:.57,rest:1.71,damage:24,width:1.05,reach:35,rays:7,
   advice:'Watch the lines settle. Stand in an empty wedge and wait for your opening.'}
};
const SWORD_MOVES={
 first:{wind:.105,span:.345,damage:11,guard:7,reach:1.92,step:.91},
 second:{wind:.124,span:.358,damage:13,guard:9,reach:2.03,step:1.01},
 wheel:{wind:.189,span:.54,damage:21,guard:15,reach:2.4,step:1.25},
 heavy:{wind:.49,span:.918,damage:31,guard:35,reach:2.45,step:1.48},
 gale:{wind:.205,span:.66,damage:43,guard:42,reach:12,step:.48},
 finish:{wind:.4,span:1.08,damage:72,guard:0,reach:3.25,step:2.16},
 dive:{wind:.717,span:1.134,damage:29,guard:14,reach:2.413},
 mend:{wind:.53,span:.84},
 parry:{wind:.567,span:.901},
 partner:{wind:.487,span:.801,reach:2.54},
 roll:{wind:.019,span:.569}
};
const swingKeys=['first','second','wheel'];
const fmtRace=s=>{
 const ticks=Math.floor(s*100+.00001);
 return fmtTime(ticks/100)+'.'+String(ticks%100).padStart(2,'0');
};
