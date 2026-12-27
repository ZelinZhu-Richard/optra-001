/* Pattern zero is always Sen's original letter. A lamp earns the
   design. The courier must still meet its maker to take it home. */
const CREW_GLIDERS=[
 {name:'Folded letter',art:'Free flight',ink:0x85bdff,
    line:'A sheet of paper, two good creases and a name to fly home to.',
    move:'Use your courier’s usual airborne attacks.'},
 {name:'Petrel',art:'Fair wind',ink:0x66ffd2,cool:877,
    line:'I took the mill apart to see where the wind was hiding. It followed me home.',
    move:'Raise a column of wind. Ride it up or draw enemies into its centre.'},
 {name:'Red Claw',art:'Crosscut',ink:0xff9253,cool:839,
    line:'When Garnet lost a claw, I traced it twice. See how the tips just meet?',
    move:'Send two scissor blades along crossing arcs. Catch a foe between them to break guard.'},
 {name:'Salt Lily',art:'Rain garden',ink:0x97d6ff,cool:1249,
    line:'I saved a spring shower in the folds. Hold out your hand.',
    move:'Grow a garden below. Stay close to heal the party as four waves stagger enemies.'},
 {name:'Hour Moth',art:'Second hand',ink:0xffdf82,cool:1193,
    line:'A moth lives only for a day. I made her one with twice as many hours.',
    move:'Echo your next three hits. Switch courier before the echo lands to double its power.'}
];
function crewGliderAccess(q){
 return !!q&&!!(q.pleat||q.carbon||q.port)&&q.stage==='field'&&!q.outcome&&!q.plane&&!q.thread&&
    !q.stag?.on&&!q.pod&&!q.pleat?.arrival&&!q.pleat?.active&&!q.foldTrial&&
    (!q.archive||q.archive.mode==='idle');
}
function crewGliderReady(q,a){
 return a.glide&&a.hp>0&&!a.action&&!a.stun&&q.t>=(q.gliderNext||0)&&!q.gliderUsed&&
    q.book.pleat?.wing&&crewGliderAccess(q);
}
function crewGliderStall(b,h=0){
 return crewPleatPoint(b,b.r-4.537,-6.26,h);
}
function crewGliderNear(q){
 if(!q.pleat||q.pleat.active)return -1;
 const a=crewLead(q),b=crewPleatSide(q),p=crewPleatLocal(b,a);
 if(!a.ground||a.swim||a.action||a.climb||a.stun||a.travel||Math.abs(a.y-CREW_PLEAT.y) >2.14||
    Math.abs(p.r-b.r+4.59)>4.166||p.s> -4.107||p.s< -11.3)return -1;
 return b.i;
}
function crewGliderOwns(log,key){
 return key===0||Number.isInteger(key)&&key>=1&&key<=4&&!!(log.gliders&1<<(key-1));
}
function crewGliderTake(q,key){
 if(!crewGliderAccess(q)||!Number.isInteger(key)||key<0||key>4)return false;
 const l=q.book.pleat;
 if(!crewGliderOwns(l,key)){
    if(crewGliderNear(q)!==key-1||!(l.lit&1<<(key-1)))return false;
    l.gliders|=1<<(key-1);
 }
 l.wing=key;
 if(q.pleat)q.pleat.save=true;
 crewEvent(q,'gliderWear',crewLead(q),{i:key});
 return true;
}
