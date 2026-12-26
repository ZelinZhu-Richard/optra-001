/* The Rain Letters. Keep identities and routes separate from the
   envelopes. A town survives the water even when a name doesn't. */
const rainNotes=[
 {place:0,id:'rain0',to:1,title:'A fish in the sky',tone:'#226c8d',icon:'Ⅰ',
  writing:'I lost both oars. Your blue fish kept swimming above the beach, so I pointed my little tin boat at its tail.',
  reminder:'Look for a blue fish flying on a pole.',
  road:'Search between the beach and the red flags by the grate.',
  lead:'The wind is all that keeps it swimming. Ask Ivo, with the blue fish on a stick.',
  reply:'I put that kite up for my cat. She’d sit on the wall and scold it. Wait till I tell her it saved a life.',
  stitch:'I’ll sew you a blue fish, too. For finding your way back.'},
 {place:1,id:'rain1',to:3,title:'One, two, three',tone:'#a04a20',icon:'Ⅱ',
  writing:'Then the fog took the shore. I counted the three little brass voices in your hand. One, two, three. I counted all the way in.',
  reminder:'Listen for three little bells.',
  road:'Take the lower road over the Gutter. Turn toward the market just beyond the bridge.',
  lead:'Wren carries three bells. Each one is tuned to the voice of a different sister.',
  reply:'For years I rang the third bell in case you were still out there. All that time, you’d made it home.',
  stitch:'Three gold bells in a row. Give the last one a little shake for me.'},
 {place:2,id:'rain2',to:8,title:'One green mitten',tone:'#5f5280',icon:'Ⅲ',
  writing:'You found me first. Through a long brass eye, you saw a green mitten where everyone else saw a wave. I was waving.',
  reminder:'Find the stargazer with a brass telescope.',
  road:'In rain, take the high road over the Flue. On the west side, drop to the gold stones by the cottages.',
  lead:'Sol looks for stars with that brass telescope. Sometimes a little too close to the ground.',
  reply:'Oh, the mitten! I had a bet on a new comet that night. You were a much better find.',
  stitch:'This silver star is yours, little comet.'}
];
const byStreet=[
 'The post washed up under the grate this morning. I hung the letters on a line with my socks.',
 'My fish likes a crosswind. If it points inland, the big kites by the arch are flying.',
 'Tea? It’s a bit smoky. The launch grate does double duty as my kettle stove.',
 'My sisters built the arch. One made the clock, one made the kites. I got the bells.',
 'That parcel hanging under the arch has been there longer than my last three gardens.',
 'One loaf for the keeper. And one to eat on the way, in case it’s a long climb.',
 'I sew silk onto the cliff so you can see which handholds are dry. Gold is good.',
 'We set a gold stone wherever a postman lost a button. You can follow them right along the ledge.',
 'Stand here on a clear night. Look at the north shore. See that little wink of green?',
 'A warm patch of grass lifts a letter over these trees. A very warm patch lifts a postman.',
 'I like to fly downhill and walk home. The swifts do it the other way round.',
 'If you go to the mill, ask about the coal in the flour tin. I never did get my tin back.',
 'We hang our brightest lanterns on the north coast. I wanted to do the same with my socks.',
 'If you hear wings and see no bird, look for a crease in the clouds.',
 'You can see a whale’s breath from here. I used to think it was a chimney.',
 'The falls tear the edges off paper. Cross the water above them or well below.',
 'I walked up here to hear myself think. Now all I can hear is water.',
 'After a long swim, a minute by a fire does wonders for your matches.',
 'The reed maker taught me to fold a path. It takes a very long strip of paper.',
 'Some nights you can see the lamp in every little pool. A whole second island, upside down.',
 'The long way round is a good way up. Ask your map for the trail.',
 'The gold swallow knows every bend in the road. Tends to wait if you get behind.',
 'The thorns don’t like a flame. My coat doesn’t either. Keep your distance.',
 'Have you tried opening your letter over a fire? Works better than a ladder.',
 'From this side of the hill, Mount Quire looks like a great big envelope.',
 'The night clerk keeps the coals warm. I think the chimney wants to fly away.',
 'A house with a light on is a good place to land. The Nightjar knows them all.',
 'Come down the Spine at sunset. For a moment you can see the shadow of the whole mountain.',
 'Last time I climbed this high the sea fit in the palm of my hand.',
 'The keeper used to say the lamp has two jobs. Show the way out and the way back.'
];
const newRainPost=()=>({taken:false,seals:0,help:0,met:0,worn:false,saw:false});
function readRainPost(v){
 const book=newRainPost();
 if(!v)return book;
 if(Number.isSafeInteger(v.met)&&v.met>=0&&v.met<2**townsfolk.length)book.met=v.met;
 if(v.taken!==true)return book;
 book.taken=true;
 for(const key of ['seals','help'])if(Number.isInteger(v[key])&&v[key]>=0&&v[key]<=7)book[key]=v[key];
 book.worn=book.seals>0&&v.worn===true;
 book.saw=book.seals===7&&v.saw===true;
 return book;
}
const rainCount=(bits=journal.rain.seals)=>(bits&1)+((bits>>1)&1)+((bits>>2)&1);
const rainFound=i=>!!(journal.rain.seals&(1<<i));
const rainKnows=i=>!!(journal.rain.help&(1<<i));
const hemMask=()=>canUseGifts()&&journal.rain?.worn?journal.rain.seals:0;
const hasRainGrip=()=>hemMask()===7;
function rainAddress(id=trip.focus){
 if(!canUseGifts())return null;
 if(id==='rainKit'&&!journal.rain.taken){
    const {x,z}=village.all[0]||wards[0];
    return {id,x,y:groundAt(x,z),z,icon:'?',type:'rain',place:0,title:'Kit  ·  Flyleaf Beach',lead:'Ask Kit or any passerby about the mail that washed ashore.'};
 }
 if(!journal.rain.taken)return null;
 const note=rainNotes.find(a=>a.id===id);
 if(!note||rainFound(note.place))return null;
 const {place,to,icon}=note,ward=wards[place],resident=rainKnows(place)&&village.all[to];
 const {x,z}=resident||ward;
 return {id,x,y:groundAt(x,z),z,icon,type:'rain',place,title:ward.name,lead:rainKnows(place)?note.lead:note.reminder};
}
function localEnvelope(p){
 const i=p.who.r;
 return rainNotes[i]&&journal.rain.taken&&!rainFound(i)?rainNotes[i]:null;
}
function speakTo(p){
 if(!p||!canUseGifts()||!village.awake||village.all[p.who.id]!==p||streetTalker()!==p)return false;
 journal.rain.met|=1<<p.who.id;
 return true;
}
function takeRainPost(p){
 if(!speakTo(p)||journal.rain.taken)return false;
 journal.rain.taken=true;
 if(trip.focus==='rainKit')trip.focus=STAT.done?'none':'lamp';
 return true;
}
function giveRainPost(p,ask=false){
 if(!speakTo(p))return null;
 const n=localEnvelope(p);
 if(!n)return null;
 const post=journal.rain,i=n.place;
 if(ask||p.who.id!==n.to){
    post.help|=1<<i;
    return {given:false,note:n,known:p.who.id===n.to};
 }
 if(!post.seals)post.worn=true;
 post.seals|=1<<i;
 if(trip.focus===n.id)trip.focus=STAT.done?'none':'lamp';
 return {given:true,note:n,last:post.seals===7};
}
function streetTalker(){
 if(!canUseGifts()||!village.awake||passage||airborneShoal||P.state!=='ground'||P.burning>0||
    P.fade>0||P.stun>0||P.match>0||P.carry||trip.cut||P.on||P.speed>6.9)return null;
 let near=null,best=3.16;
 for(const p of village.all){
    const dx=P.x-p.x,dz=P.z-p.z,dy=P.y-p.y;
    if(Math.abs(dx)>3.14||Math.abs(dz)>3.14||Math.abs(dy)>1.38||p.mood===2)continue;
    const distance=Math.hypot(dx,dy,dz);
    if(distance>=best||distance>.05&&!clearLine(P.x,P.y+1.31,P.z,p.x,p.y+1.21*p.who.size,p.z))continue;
    best=distance;near=p;
 }
 // Stage actions and loose objects always take precedence over conversation.
 if(!near||activeDelivery()||nearestGuardian()>=0||atStormBell()||atDiveBell()||canSetSail()||pickupTarget())return null;
 return near;
}
