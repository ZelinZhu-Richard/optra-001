/* A Light to Take Home. The night clerk's folded letter is bound to this
   adventure. Each voice has several ways in. They read the original ledgers
   and never award gear or marks back into them. The order of these keys is
   also the reading order around the fold. Store names, not array offsets. */
const wickVoices=[
 ['dawn','First light','Flyleaf Beach',0,0xff912e,'grate',
    'Bring the spark down, or fly through two gold seals above the beach grate.',
    'You brought the morning down in your two hands.'],
 ['post','A doorstep','Mount Quire',1,0xff6242,'mail',
    'Return one of the six lost letters to its red postbox.',
    'Someone put fresh flowers in the bottle by my door.'],
 ['hawk','A bright feather','The guardians',2,0x4eacff,'duels',
    'Free a guardian. Vesper still circles the beach where the mail went missing.',
    'A hawk has tucked a feather in the latch to keep it quiet.'],
 ['train','A window seat','Lantern Line',3,0xff4c24,'train',
    'Board the sky train. Ring the brass bell just east of the launch flags.',
    'Orra saves me a seat by the window, even on the last train.'],
 ['fox','Paw prints','The Wild Post',4,0xff8623,'den0',
    'Free a fox. Follow the orange prints west of the launch flags to Rust.',
    'Muddy paws on every step. I’d know those prints anywhere.'],
 ['wing','A missing wing','Pale Finch',5,0x20ddb4,'heron',
    'Put the three pieces together on the great heron and take flight.',
    'A child drew a wing on my envelope. You drew the other.'],
 ['surf','Sea glass','The Tide Post',0,0x4df6d9,'ravel',
    'Find Ravel, sail to a station or free Blackfin with Vesper.',
    'The tide left a little green window in the sand.'],
 ['ink','A racing line','Courier trials',1,0xfe4a72,'trials',
    'Earn a trial stamp, clear a silk run or pass a test on the Facing Pages.',
    'A red line across the sky. You made it look so easy.'],
 ['sun','Borrowed time','The Lion at Noon',2,0xffbd25,'oriel',
    'Win the sundial duel with Oriel. Return his white shots with the bow.',
    'The lion held the sun still while I finished my rounds.'],
 ['rose','The longest night','The Sun Road',4,0xe594ff,'road',
    'Win Sunstep at the sundial, then reach all seven flowers on the Sun Road.',
    'I found a pinch of gold dust where a moth had slept.'],
 ['deep','Down below','The Underprint',0,0x3fc2ff,'deep',
    'Find a house on the seabed or finish a circuit of the Endless Letter.',
    'I heard a knock from below. I knocked back twice.'],
 ['city','A second shore','Bellwater',3,0x50deff,'city',
    'Deliver a letter in Bellwater or win a fight against the Carbon Fleet on Quire.',
    'They rang the bells across the water. I could feel it in my shoes.'],
 ['crew','Shoulder to shoulder','The Drowned Press',1,0xff6468,'party',
    'Win a chapter with the couriers or rescue the children in The Red Thread.',
    'I thought you needed a hand. You came back with a whole crew.'],
 ['stag','The moving post','Walking Archive',2,0x87e694,'mara',
    'Win a run with Aster or recover a seal on the Walking Archive.',
    'That great stag bowed his head so I could untangle the bunting.'],
 ['sky','A singing sea','Starling Sound',3,0x5abfff,'sound',
    'Learn a call on the Sound, finish an air race or deliver Night Mail.',
    'I only knew the first note. You sang the rest.'],
 ['fold','A paper street','Pleat',4,0xff80d8,'pleat',
    'Light a street in the folding harbour or awaken a living weapon.',
    'They folded a whole street so I could get home before the rain.'],
 ['rain','Three small bells','The Rain Letters',5,0x94a1ff,'rain',
    'Help a neighbour carry a Rain Letter. Look for the blue fish on the beach.',
    'Listen. Three little bells coming up the road together.'],
 ['crane','One more circle','Keeper of the rain',5,0xffebe2,'keeper',
    'Bring the letter home on Alba or complete a watch with Iro.',
    'A white crane circled until the last of us was indoors.']
].map(([id,title,place,wing,color,action,task,line],i)=>({id,i,title,place,wing,color,action,task,line}));
const wickVoice=id=>wickVoices.find(v=>v.id===id);
const wickMasks=(s,b,h,c)=>{
 const clear=row=>row?.some(x=>x?.clears&&x.flags&1);
 return {
    dawn:!!b.wick?.fall||b.firstClass.best>=2,
    post:s.delivered.length>0,
    hawk:Object.keys(b.duels).length>0,
    train:b.line.rides>0||b.line.wins>0||!!b.firstClass.changes,
    fox:b.wild.marks.some(Boolean),
    wing:!!h?.solved,
    surf:!!b.ray||!!b.sea.stations.length||!!b.wick?.wake,
    ink:!!(b.stamps.length||b.silk||b.pages.seals),
    sun:!!b.noon?.wins,
    rose:b.road?.mask===solarAll,
    deep:!!(b.deep?.q.houses||b.turn?.best.some(Boolean)),
    city:!!(b.carbon.won||c?.port.sent),
    crew:!!(c?.pages.some(clear)||c?.thread.rows.some(clear)),
    stag:!!(c?.port.archive.seal||c?.hart.rows.some(clear)),
    sky:!!(c?.air.sound.notes||c?.air.roads.some(x=>x.clears)||c?.air.night.some(clear)),
    fold:!!(c?.pleat.lit||c?.folds),
    rain:!!b.rain.seals,
    crane:!!(c?.crane.clear||c?.vigil.some(x=>x.clears))
 };
};
function wickNames(a){
 if(!Array.isArray(a)||a.length!==3||new Set(a).size!==3||!a.every(wickVoice))return null;
 return a.slice();
}
function wickRecord(raw,lit,kite){
 if(!raw||typeof raw!=='object')return null;
 const b={},f=raw.fall,s=raw.sent;
 const n=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;
 if(f&&[1,-1].includes(f.side)&&[-1,1,2].includes(f.save)&&n(f.caught,6)&&n(f.perfect,f.caught)){
    b.fall={side:f.side,save:f.save,caught:f.caught,perfect:f.perfect};
 }
 const coast=raw.coast;
 if(kite?.wins&&kite.best.some(t=>t>0&&t<86400)&&coast&&n(coast.flights,999999)&&coast.flights&&
    n(coast.lit,15)&&n(coast.gold,15)&&!(coast.gold&~coast.lit)&&n(coast.best,starCount(coast.lit))){
    b.coast={flights:coast.flights,lit:coast.lit,gold:coast.gold,best:coast.best};
 }
 const w=raw.wake;
 if(kite?.wins&&kite.best.some(t=>t>0&&t<86400)&&w&&n(w.wins,999999)&&w.wins&&Array.isArray(w.best)){
    const best=[0,1,2].map(i=>n(w.best[i],10368000)&&w.best[i]>0?w.best[i]:null);
    if(best.some(Boolean))b.wake={wins:w.wins,best,clean:w.clean===true,
       marks:n(w.marks,3)?w.marks:0,show:w.show!==false};
    if(b.wake&&n(w.lamps,7)&&w.lamps){
       b.wake.lamps=w.lamps;
       if(w.lamps===7&&n(w.reply,4)&&w.reply)b.wake.reply=w.reply;
       if(n(w.stars,7)&&w.stars&&(w.stars&w.lamps)===w.stars)b.wake.stars=w.stars;
    }
 }
 const picks=wickNames(raw.picks);
 if(picks)b.picks=picks;
 if(raw.opened===true)b.opened=true;
 if(lit&&s&&wickNames(s.names)&&n(s.best,36)&&n(s.count,999999)&&s.count){
    b.sent={names:s.names.slice(),best:s.best,count:s.count,worn:s.worn!==false};
 }
 return Object.keys(b).length?b:null;
}
function wickStory(s,b,h,c){
 const have=wickMasks(s,b,h,c),earned=wickVoices.filter(v=>have[v.id]).map(v=>v.id);
 const pinned=b.wick?.picks||b.wick?.sent?.names||[];
 const names=[...new Set([...pinned.filter(id=>have[id]),...earned])].slice(0,3);
 return {earned,names,lit:!!s.done,ready:!!s.done&&names.length===3};
}
function wickRefold(story,slot,id){
 const names=story.names.slice(),j=names.indexOf(id);
 if(!Number.isInteger(slot)||slot<0||slot>=names.length||j===slot||!story.earned.includes(id))return names;
 if(j>=0)names[j]=names[slot];
 names[slot]=id;
 return names;
}
function wickSend(b,story,names,score){
 if(!story.ready||!wickNames(names)||!names.every(id=>story.earned.includes(id))||
    !Number.isInteger(score)||score<0||score>36)return false;
 const v=b.wick||(b.wick={}),sent=v.sent;
 v.picks=names.slice();
 v.sent={names:names.slice(),count:Math.min(999999,(sent?.count||0)+1),
    best:Math.max(sent?.best||0,score),worn:sent?.worn!==false};
 return true;
}

/* The small postmark on the walk home is a receipt for the last outing.
   Snapshot the existing collection on arrival. A restored or imported
   adventure should never parade a backlog of stamps across the screen. */
function wickLedger(s){
 return {seen:new Set(s.earned),ready:s.ready,slip:null};
}
function wickCollect(ledger,s,sent=false){
 const more=s.earned.filter(id=>!ledger.seen.has(id));
 for(const id of more)ledger.seen.add(id);
 const home=!ledger.ready&&s.ready&&!sent;
 if(!more.length&&!home)return;
 ledger.ready||=home;
 const last=ledger.slip;
 // If a trip to the other shore brings back several, announce them together.
 const group=last&&last.age<1.42;
 ledger.slip={id:(more.length?more:s.names).at(-1),home:home||!!(group&&last.home),
    pins:s.names.length,count:more.length+(group?last.count:0),age:0};
}
