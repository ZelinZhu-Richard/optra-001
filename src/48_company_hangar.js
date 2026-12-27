/* A livery is a memento. Recount stamps from the flight log so a
   traveller can bring two halves of an achievement to the same pier. */
const CREW_LIVERIES=[
 {title:'Penny Red',sub:'The first airmail stamp',line:'The pilot had a little red ink left. It was enough to paint the whole sky.',goal:'Standard issue',colors:['#e53826','#fff4c4','#ffb64f']},
 {title:'Kingfisher',sub:'The racing club',line:'A blue racing stripe for every bridge that nearly took our heads off.',goal:'Collect 3 stamps across the four races',colors:['#1732ab','#48defa','#ffa91c']},
 {title:'Lanternfish',sub:'The reading rooms',line:'Edda gave us two lamps. One for the road and one to read by.',goal:'Bring Edda’s Library home',colors:['#13796d','#fff2ba','#69ffe5']},
 {title:'Midnight',sub:'The broken clock',line:'The brass from the last two clasps made a fine pair of wings.',goal:'Defeat the Index',colors:['#292049','#e4af58','#ed3941']},
 {title:'Aurora',sub:'The ninth stamp',line:'On the back of every Night Mail stamp was one small piece of the northern lights.',goal:'Collect all 9 Night Mail stamps on any difficulty',colors:['#ac61f6','#77edfc','#fc91d8']},
 {title:'Piper',sub:'The fourth voice',line:'We were nearly home when a pair of wings folded up on the empty seat.',goal:'Answer 2 calls each from Cricket, Lune and Trellis',colors:['#14204d','#fa4c4d','#ffe584']}
];
const CREW_PIPER=5;
function crewLiveryScores(air){
 const leads=air.night.map(row=>row.reduce((n,m)=>n|m.flags,0));
 const races=air.roads.reduce((n,r)=>n+crewCount(r.flags),0);
 const n=leads.reduce((k,m)=>k+crewCount(m),0);
 return [[1,1],[races,3],[leads[1]&1,1],[leads[2]&1,1],[n,9],[crewCount(crewSoundChorus(air.sound?.notes||0)),3]];
}
function crewLiveryMask(air){
 return crewLiveryScores(air).reduce((mask,[a,b],i)=>a>=b?mask|1<<i:mask,0);
}
function crewLiveryApply(book,i){
 const air=book.air;
 if(!Number.isInteger(i)||!CREW_LIVERIES[i]||!(crewLiveryMask(air)&1<<i))return false;
 air.paint=i;
 return true;
}
function crewLiveryEarn(q,old){
 const air=q.book.air,newly=crewLiveryMask(air)&~old;
 if(!newly)return;
 const f=q.plane;
 f.unlocks={at:q.t,list:CREW_LIVERIES.filter((l,i)=>newly&1<<i).map(l=>l.title)};
 crewEvent(q,'airPaint',crewLead(q),{newly});
}
