/* The tide court keeps a record of the night the last post left
   the Drowned Press. An ordinary win delivers a page and an arm.
   Extra ribbons give no advantage in later fights. */
const CREW_PAGE=[
 {title:'The wrong address',voice:0,voice2:1,forecast:[.02,0,2],prize:[0,1],
  line:'My letter came back this morning. The whole address was gone. Even my name.',
  reply:'Mine too. Hold it up to the sun. Can you see the tooth marks?',
  after:'On the back, in a child’s hand, the word HOME. They tried to cut out the H.',
  note:'Hold attack to chain your cuts. Dodge when the small gold arc reaches the red edge.',
  waves:[[['snip',0,2]], [['hound',-2,-1],['snip',3,-.5]],[['snip',-2.8,-1],['snip',2.8,-1],['hound',0,-5]]],
  goals:[['links',1],['time',36]]},
 {title:'Paper wings',voice:1,voice2:0,forecast:[.11,0,4.2],prize:[1,1],
  line:'Before the flood I used this roof for kites. My little brother ran the string out to the sea.',
  reply:'And now?',
  after:'There is a loop at the end of the line. A boy on the far shore is still holding it.',
  note:'Sen automatically leads a moving target. Tuck can turn a red arrow back with Kindle.',
  waves:[[['quill',-2,-4],['snip',3,0]],[['kite',0,-7],['hound',-4,0],['hound',4,1]]],
  goals:[['ranged',5],['time',45]]},
 {title:'The second hand',voice:2,voice2:3,forecast:[.49,.51,-2.3],prize:[2,1],
  line:'I wrote the evacuation list. Look, Orris. My double is still adding names.',
  reply:'She has missed one. The last person off was you.',
  after:'The last line is still wet. It says MIRI, in somebody else’s hand.',
  note:'Slip through the guard with Miri. Her copy stays behind and mends whoever takes over.',
  waves:[[['wall',0,.3],['binder',3,-6]],[['lance',2,0],['kite',-4,-1],['snip',4,-2]]],
  goals:[['mix',2],['health',120]]},
 {title:'A penny for the ferryman',voice:3,voice2:1,forecast:[.76,.31,-1.7],prize:[3,1],
  line:'We had no room left. The boat was so low my oars struck the street.',
  reply:'Then why is there another fare in your pocket?',
  after:'The penny bears a ship on one side. On the other, a man with an anchor for a hand.',
  note:'Orris can reel in the guards. Hold a heavy attack and release it when the diamond turns gold.',
  waves:[[['stamp',0,.52],['hound',-2,-4]],[['wall',-3,1],['quill',2,-6],['wall',3,1]]],
  goals:[['breaks',2],['charged',2]]},
 {title:'By return of post',voice:0,voice2:2,forecast:[.92,0,-3.7],prize:[0,2],
  line:'Mother wrote every winter. The year she died, the letters stopped. Until today.',
  reply:'All these addresses. They’re being lifted off new mail and put on old envelopes.',
  after:'On the inside flap, an official stamp. RELEASED BY ORDER OF THE HARBOUR MARSHAL.',
  note:'A bright circle around a portrait means the burst is ready. Kindle can also catch a close strike.',
  waves:[[['lance',-2,1],['quill',2,-5],['hound',4,-1]],[['snip',0,-5,{elite:true}],['lance',-4,-3],['binder',4,-5]]],
  goals:[['parries',1],['bursts',2]]},
 {title:'The lost fleet',voice:1,voice2:3,forecast:[.97,.91,-4.74],prize:[1,2],
  line:'No stars tonight. Just red lamps coming up the river, one behind the other.',
  reply:'I know the sound of those screws. That fleet went down six years ago.',
  after:'A sailor signals from the lead boat. We ask for his name. He signals YOURS.',
  note:'Use Crosswind to group the fleet. Add Ember to make a firestorm or Ink to call down healing rain.',
  waves:[[['kite',-3,-2],['hound',0,1],['kite',4,-5]],[['stamp',0,-3],['quill',-5,-6],['binder',5,-6]],[['quill',-3,-1,{elite:true}],['quill',3,-1,{elite:true}]]],
  goals:[['pairs',3],['perfect',2]]},
 {title:'Four signatures',voice:2,voice2:0,forecast:[1,0,1.49],prize:[2,2],
  line:'I can stop the press for one minute. I need four people to sign the order.',
  reply:'You have four people. Give us the pen.',
  after:'The plate cracks clean across. In the silence we hear a bell and a man calling for his daughter.',
  note:'Land a hit with each of the four colours. Reactions fill the shared seal for Four Signatures.',
  waves:[[['snip',-3,1],['hound',2,-2],['wall',0,-3],['quill',5,-5]],[['lance',0,-4,{elite:true}],['binder',-6,-4],['stamp',5,-1]],[['kite',0,-4],['wall',-4,1,{elite:true}],['binder',6,1]]],
  goals:[['chorus',1],['combo',42]]},
 {title:'The ninth bell',voice:3,voice2:4,forecast:[.92,.31,-4.78],prize:[3,2],
  line:'Harrow. You gave up your seat on my boat. You gave it to a little girl.',
  reply:'She writes every month. All I wanted was a way to answer her.',
  after:'Harrow leaves his seal on the quay. The letter in his coat is addressed to the living. It wants a courier.',
  note:'Break his guard. Jump over low waves and rotating spokes. In the second phase, watch for a returning blade.',
  waves:[[['harrow',0,-4]]],
  goals:[['falls',0],['time',92]]}
];
const CREW_GOALS={
 links:'Timed switch',time:'Win in',ranged:'Bow hits',mix:'Reactions',health:'Health restored',
 breaks:'Guards broken',charged:'Perfect charges',parries:'Counters',bursts:'Bursts',pairs:'Different reactions',
 perfect:'Perfect dodges',chorus:'Four Signatures',combo:'Longest combo',falls:'Keep everyone standing'
};
function crewGoalText(goal){
 const [key,n]=goal,part=CREW_GOALS[key];
 return key==='time'?part+' '+n+' s':key==='falls'||n===1?part:part+' × '+n;
}
function crewGoalCheck(goal,q){
 const [key,n]=goal,s=q.stats,sum=a=>a.reduce((x,y)=>x+y,0);
 switch(key){
    case 'time':return q.real<=n*120;
    case 'mix':return sum(s.react)>=n;
    case 'pairs':return s.react.filter(v=>v>0).length>=n;
    case 'bursts':return sum(s.bursts)>=n;
    case 'falls':return s.falls<=n;
    default:return s[key]>=n;
 }
}
function crewPoints(q,goals){
 let n=q.outcome==='won'?1:0;
 if(n)for(const [i,g] of goals.entries())if(crewGoalCheck(g,q))n|=2<<i;
 return n;
}
const CREW_LABS=[
 {title:'Cutting paper',enemy:'dummy',note:'Three posts with endless health. Try the whole armoury here and switch while a stroke lands.'},
 {title:'The last moment',enemy:'snip',note:'Raise Kindle or sidestep just before the arc fills. Jump if the cut is low.'},
 {title:'Return to sender',enemy:'quill',note:'Take a step towards the red arrow. Catch it with Tuck’s Kindle to send it back.'},
 {title:'Crack the shell',enemy:'stamp',note:'A heavy blow at full charge breaks armour. When it slumps, use your hardest hit.'},
 {title:'The wake',enemy:'harrow',note:'Learn Harrow’s first sequence here. You will stay standing on your last point of health.'},
 {title:'Starboard',enemy:'harrow',second:true,note:'Watch for the backhand. Jump over the low spokes, then glide through the gap.'},
 {title:'Redline',enemy:'dummy',player:4,note:'Calder · Punch to build pressure, vent it all, then hand the opening to Tuck.'},
 {title:'Upstroke',enemy:'dummy',player:5,note:'Tavi · Vault above the posts, strike in midair and drive the lance back down.'},
 {title:'Three fixed stars',enemy:'dummy',player:6,note:'Vale · Draw a constellation, change hands, then aim through all three stars.'},
 {title:'Sounding brass',enemy:'quill',player:7,note:'Fenna · Use the face of the gong to send a red arrow home. Strike back with the stored note.'},
 {title:'The Foldsmith',enemy:'dummy',player:0,foldsmith:true,note:'Borrow all eight living weapons. Gather companions and send them into battle together.'}
];
const CREW_FOLD_LESSON=CREW_LABS.findIndex(l=>l.foldsmith);
const CREW_SQUADS=[
 ['snip','lance','hound'],['quill','kite','hound'],['snip','binder','lance'],['wall','quill','kite'],
 ['lance','snip','wall','snip'],['kite','quill','kite','binder'],['hound','stamp','hound'],
 ['lance','binder','kite','quill'],['stamp','wall','snip'],['hound','lance','kite','wall'],
 ['snip','snip','wall','binder'],['lance','hound','hound','kite','quill']
];
function crewSquadAt(seed,index){
 const order=rng((seed+Math.imul(index+1,489399343))>>>0);
 const boss=index%5===4;
 const group=CREW_SQUADS[Math.floor(order()*CREW_SQUADS.length)];
 const scale=1+Math.min(2.36,Math.max(0,index-2)*.059);
 if(boss)return [['harrow',0,-4,{scale:.81*scale,cycle:index%7}]];
 return group.map((kind,j)=>{
    const a=(j+.6)*Math.PI/(group.length+.2)-1.57;
    const x=Math.sin(a)*8;
    const z=CREW_FOES[kind].range?-5+order()*3:.392+Math.sin(index+j*2)*2;
    return [kind,x,z,{scale,elite:index>1&&j===index%group.length}];
 });
}
function crewBoutInfo(type,id,day=''){
 const seed=strHash('Drowned Press • '+day);
 if(type==='thread')return crewThreadInfo();

 if(type==='hart')return crewHartPage(id);
 if(type==='page')return {...CREW_PAGE[id],type,id,seed:173+id*113};
 if(type==='lab'){
    const lesson=CREW_LABS[id];
    const act=lesson.enemy;
    const foes=lesson.foldsmith?[['dummy',0,4.36],['dummy',-4.96,1.61],['dummy',4.96,1.61]]:act==='dummy'?[['dummy',1.62,2],['dummy',-1.62,2],['dummy',0,-1.16]]:
       [[act,0,act==='quill'?-7:act==='harrow'?-3:1.6,{hp:999999,wait:78}]];
    const forecast=lesson.foldsmith?[.639,0,4.912]:[[.34,0,2.1],[.04,.17,4.63],[.91,0,1.3],[.41,.31,1.8]][lesson.player-4]||[.03,0,1.26];
    return {...lesson,type,id,seed:139+id,forecast,goals:[],waves:[foes]};
 }
 const forever=type==='endless';
 const list=forever?null:Array.from({length:5},(_,n)=>crewSquadAt(seed,n));
 return {type,id:0,seed,day,waves:list,goals:[],forecast:[.56+hash2(seed,1)*.36,hash2(seed,3)*.63,hash2(seed,4)*6-3],
    title:forever?'The midnight watch':'The daily crossing',
    note:forever?'Stay on your feet as long as you can. A marshal arrives every fifth wave.':'Five waves. One forecast and one formation for everyone playing today.'};
}
