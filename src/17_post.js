/* Coordinates in this file are world coordinates. Every course, compass target and
   animated path is built from this data, so the physics and the drawing agree. */
const atLand=(x,z,up=0)=>({x,z,y:groundAt(x,z)+up});
const GRATE=atLand(0,180.8),UPDRAFT=atLand(-118,48),LOFT_HEAT=atLand(POST.x,POST.z);
const MAIL=[
 {id:'thicket',seal:'Reed',title:'The hedge of shreds',recipient:'Reed maker',place:'Blotter Fen',...atLand(-87,102),color:0x587340,
  clue:'A letter rustles in a ring of dry paper. Stand upwind and throw a match, or drop in from above.',
  note:'I found your weaving in the window, still holding back the rain. There’s enough light in my lantern for the two of us.',
  reply:'The reed maker folds a dry path across the fen.'},
 {id:'parcel',seal:'Star',title:'Special handling',recipient:'Lantern maker',place:'The Dog-Ear',...atLand(115,88),color:0xdb6029,
  clue:'Look up under the folded arch. Light a match, aim for the string, then throw.',
  note:'The storm tore the lanterns from their strings last night. For a moment I thought the stars had come down to help.',
  reply:'A flight of lanterns rises west of the arch. Step into their wake and glide.'},
 {id:'falls',seal:'Drop',title:'Inside the rain',recipient:'Gardener',place:'Rain garden',...atLand(124,-60),color:0x226b88,
  clue:'Swim through the curtain of water at Vellum Falls. Look for the shelf on the far side.',
  note:'I walked all night cupping the flame in my hands. That first great leaf above your gate felt like a roof.',
  reply:'The gardener opens a canopy. Matches stay dry under the leaves.'},
 {id:'tarn',seal:'Wing',title:'A letter that sank',recipient:'Crane keeper',place:'Sitting Crane',...atLand(98,-130.8),color:0x714888,
  clue:'The letter rests on the lake bed. Carry the glass weight from the northwest shore into the Inkwell. Drop it to surface.',
  note:'I could see your white bird through the storm. If you hadn’t left a light on her wing, I’d never have found the village.',
  reply:'The crane has spread a wing across the inlet. Walk west to the village.'},
 {id:'spindle',seal:'Sun',title:'A weather report',recipient:'Miller',place:'West mill',...atLand(-121,51),color:0xad6b26,
  clue:'Climb the gold stitches on the offshore stack. Rest on each bookmark. Blue stitches mean the rock is wet.',
  note:'The last sail held until dawn. I’ve left a coal in the flour tin. There’s a little of the summit in it.',
  reply:'The sails unfurl. Open your letter above the swirling husks.'},
 {id:'loft',seal:'Moon',title:'Last collection',recipient:'Night clerk',place:'North sorting house',...atLand(-51,-127),color:0x994444,
  clue:'The Old Post still has a chimney. Catch its rising air, or climb over the roof and drop into the shaft.',
  note:'Six houses lit, and no flame left to take home. If a courier comes by, send them up with a blank sheet. They’ll know what to do.',
  reply:'The night clerk opens the launch and lights the northern mail route.'}
];
const mailFor=id=>MAIL.find(m=>m.id===id);
const postBoxFor=id=>LETTERS.find(l=>l.id===id);
const completed=id=>STAT.delivered.includes(id);
const inBag=id=>STAT.found.includes(id)&&!completed(id);
const festivalReady=()=>!!STAT.done&&MAIL.every(m=>completed(m.id));
const reground=m=>[m.x,m.y,m.z];
const horiz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const distanceTo=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const pathParts=[];
const PAPER_SPAN=[
 [96.5,groundAt(96.5,-132)+.09,-132],
 [90,11.65,-132.1],[83,13.38,-132.4],[74,14.16,-133],[64,groundAt(64,-134)+.07,-134]
];
/* Plates only become solid when unfolded. All support faces are generated here. */
function walkway(id,line,width){
 const group=newGroup(),cross=[];
 for(let i=0;i<line.length;i++){
  const p=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
  const dx=b[0]-a[0],dz=b[2]-a[2],k=.5*width/Math.hypot(dx,dz);
  const point=n=>[p[0]-n*k*dz,p[1],p[2]+n*k*dx];
  // The near end fans out to meet the postbox, so the direct diagonal
  // onto the wing is supported as well as its narrow outer tip.
  const entry=id==='tarn'?[2.12,1.76,1.26,1,1][i]:1;
  cross.push([point(-entry),point(1)]);
  if(i){const [A,B]=cross[i-1],[C,D]=cross[i];addSolid(A,B,C,group,1);addSolid(B,D,C,group,1);}
 }
 groupOn[group]=0;pathParts.push({id,group,cross});
}
walkway('tarn',PAPER_SPAN,5.2);
walkway('thicket',[[-88,2.1,103],[-84,2.7,108],[-79,2.8,115],[-75,2.45,121],[-71,groundAt(-71,126)+.2,126]],3.1);
const leaves=[[121,-58],[117,-55],[112,-52]];
for(const [x,z] of leaves){
 const group=newGroup(),y=Math.max(groundAt(x,z),13.3)+4.2;
 shelter(x,z,4.4,y+.1,group);groupOn[group]=0;
 pathParts.push({id:'falls',group,x,y,z});
}
const clerkLaunch=atLand(-45,-128),lanternLaunch=atLand(111,89);
shelter(clerkLaunch.x,clerkLaunch.z,5,clerkLaunch.y+5);
shelter(GRATE.x,GRATE.z,5.1,GRATE.y+4);
shelter(POST.x,POST.z,2.1,POST.y+2);
const trialFloors=[[126,14.7,-45],[121.5,14.85,-45],[117,15,-45],[112.5,15.2,-45],[108,15.5,-45]];
const trialDeck=newGroup();
for(const [x,y,z] of trialFloors){
 const r=1.29,A=[x-r,y,z-r],B=[x-r,y,z+r],C=[x+r,y,z+r],D=[x+r,y,z-r];
 addSolid(A,B,C,trialDeck,1);addSolid(C,D,A,trialDeck,1);
}
groupOn[trialDeck]=0;
const TRIALS=[
 {name:'Mill run',subject:'Flight',rule:'Steer through all five hoops before touching down. Use short turns. Stay level and let the letter fly.',start:[-127,48,43],yaw:-Math.PI/2,
  gates:[[-116,47.3,43],[-103,45.4,49.6],[-90,42.9,43],[-76,40.2,36.5],[-62,37.7,43]],radius:5.2},
 {name:'Raindance',subject:'Precision',rule:'Jump from leaf to leaf without getting wet. Land on all four gold seals in order.',start:trialFloors[0],yaw:Math.PI/2,gates:trialFloors.slice(1),radius:1.64},
 {name:'Chimney post',subject:'Lift',rule:'Jump, open the letter, then ride one updraft to the golden seal in the loft. Release movement to rise vertically.',start:[POST.x,POST.y+.15,POST.z+.58],yaw:0,gates:[[POST.x,POST.y+14.35,POST.z-.35]],radius:1.67},
 {name:'The Sky Post',subject:'Facing Pages',fold:'sky',
  rule:'Walk through red to open your glider high above the island. Steer through the three gold seals. Keep the wing level.',
  entry:[6,176,-.12,8],exit:[130,46,47,-2.12],radius:4.15,
  gates:[[11,44.67,0],[29,41.9,2.4],[49,38.98,-2.2]].map(([d,h,t])=>
    [130+Math.sin(-2.12)*d+Math.cos(-2.12)*t,h,47+Math.cos(-2.12)*d-Math.sin(-2.12)*t])},
 {name:'A single spark',subject:'250 metres',fold:'spark',
  rule:'Light the summit lamp from the beach. Strike a match, sight the brass bowl through the red page and throw. Stay on this side.',
  entry:[-15.45,181.97,.029,4],exit:[0,groundAt(0,-39.5)+.36,-39.5,Math.PI],radius:1.64,
  gates:[[LAMP.x,LAMP.y,LAMP.z]]},
 {name:'The triple fold',subject:'Crosswinds',fold:'loop',
  rule:'Fly through the red page three times. Each pass turns the crosswind. Steer into it, then straighten out before you reach the frame.',
  entry:[32,84,0,11,58],exit:[32,61.32,108,Math.PI],radius:3.28,
  gates:[[32,60.8,84],[32,60.8,84],[32,60.8,84]]}
];
