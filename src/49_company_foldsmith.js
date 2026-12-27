/* Ida's road. Each bench stands on ordinary walkable ground.
   Bellwater's heights are the fixed paving of the four wards.
   Quire's are read directly from the folded sheet, including resets. */
const CREW_BENCHES=[
 {place:'The south beach',x:-13,z:192,kind:'snip',gap:1.71,turn:0,par:6,
    plans:['chop','cross'],move:'Unfold the fox. Land a heavy hit before it folds back up.'},
 {place:'The eastern shelf',x:92,z:40,kind:'kite',gap:5.46,turn:-.818,par:6,
    plans:['bolt','fan'],move:'Call the kestrel, then hold a heavy shot. Release when the circle turns gold.'},
 {place:'The western terrace',x:-86,z:-79,kind:'binder',gap:1.73,turn:1.18,par:7,
    plans:['flood','darts'],move:'Call the carp, switch couriers and land a heavy hit with your new lead.'},
 {place:'The high ridge',x:-36,z:-66,kind:'wall',gap:2.37,turn:.64,par:6,
    plans:['knock','sweep'],move:'Call the ram. Make one light attack to crack the guard, then hit it with a heavy blow.'},
 {place:'Cinder Ward',x:-114,y:16,z:89.8,kind:'stamp',gap:1.64,turn:1.412,par:8,
    plans:['crash','gong'],move:'Hold attack to build three bars of heat. Spend them on Flashpoint, then land a heavy hit.'},
 {place:'The Kiteworks',x:-105,y:33,z:-76.8,kind:'lance',gap:1.677,turn:-.613,par:6,
    plans:['lance','sweep'],move:'Vault, land an air cut and follow with a heavy hit. You can finish on the ground.'},
 {place:'The Ink Gardens',x:111,y:6.24,z:89.8,kind:'quill',gap:5.221,turn:-.96,par:6,
    plans:['bolt','fan'],move:'Bring out the manta. Let it catch a red feather, then send it back with a heavy hit.'},
 {place:'Brass Basin',x:102,y:11.4,z:-80.8,kind:'wall',gap:2.038,turn:1.184,par:6,
    plans:['chop','lance'],move:'Call the tortoise. Let a blow strike your shield, then return its force with a heavy hit.'}
];
const crewFoldShore=i=>i<4?'Mount Quire':'Bellwater';
function crewBenches(q){
 if(!q?.port&&!q?.carbon)return [];
 if(q.benches)return q.benches;
 const n=q.port?4:0;
 return q.benches=CREW_BENCHES.slice(n,n+4).map((b,j)=>({
    ...b,id:n+j,y:b.y??q.field.paper.bed(b.x,b.z),role:n+j,r:3.14,kind:'fold',
    label:CREW_BEASTS[n+j].name,line:b.place
 }));
}
function crewFoldNear(q){
 const a=crewLead(q);
 if(!a.hp||a.travel||a.stun||a.swim||a.climb||!a.ground||q.plane||q.foldTrial)return;
 return crewBenches(q).find(p=>crewGap(p,a)<=p.r&&Math.abs(a.y-p.y)<2.19);
}
function crewFoldVisit(q){
 const c=q.port||q.carbon;
 if(!c||c.focus||c.dialog||c.threat||c.reward||q.outcome)return false;
 const p=crewFoldNear(q);
 if(!p)return false;
 c.focus={kind:'fold',id:p.id,label:(crewArmOwned(q.book,p.id,4)?'Revisit ':'Meet ')+CREW_BEASTS[p.id].animal};
 if(crewConsume(q,CREW_KEY.use)){
    c.dialog={kind:'fold',id:p.id};crewClear(q);
 }
 return true;
}
function crewFoldGold(book,i){
 return !!(book.foldBest?.[i]&&book.foldBest[i]<=CREW_BENCHES[i].par*CREW_HZ);
}

// A fitting borrows the exact field and camera. Patrols, overprints,
// the courier's real kit and the archive clock stay on the shore.
// Only a real successful counter is returned to the expedition log.
function crewFoldStart(home,id){
 const c=home?.port||home?.carbon,j=CREW_BENCHES[id];
 if(!c||!j||c.threat||c.reward||home.outcome||home.foldTrial||
    c.dialog&&c.dialog.kind!=='fold'||crewFoldNear(home)?.id!==id)return null;
 const p=crewBenches(home)[id%4],book=crewReadRecord(home.book);
 crewHandArms(book,id)[id%4]=4;
 book.port.worn=0;
 const hand=home.hand&~(1<<(id%4))|(id>=4?1<<(id%4):0);
 const field={...home.field,before:crewFoldBefore,after:crewFoldAfter};
 const point={...p,yaw:j.turn},start=crewPoint(point,0,0,-j.gap*.5),end=crewPoint(point,0,0,j.gap*.5);
 start.y=field.floor(start.x,start.z,p.y+.71);start.yaw=j.turn;
 const q=crewNew({field,book,pos:start,stage:'field',level:home.level,front:id%4,hand,
    clock:home.clock,climate:{...home.climate},seed:9672+id});
 q.playlist={...home.playlist};q.weather=home.weather;
 const town={...c,log:book.port,dialog:null,focus:null,boss:null,save:false,threat:1,
    notices:[],afterFlight:null,presses:crewStampDesk()};
 if(home.carbon){
    q.carbon={...town,ledger:{...c.ledger},trace:crewTraceDesk(),shots:[],ink:0,warning:0,copyAt:0};
 }else q.port=town;
 const o=crewFoe(q,j.kind,end.x,end.z,{ceiling:p.y+.729,yaw:j.turn+Math.PI,aware:true,
    wait:[251,144,217,131,178,251,34,34][id]});
 o.statue=true;o.anchored=true;o.foldTest=true;
 q.focus=q.soft=o.id;
 q.foldTrial={id,bench:p,foe:o,cycle:0,met:0,due:0,done:0,miss:0,exit:0,elapsed:0};
 crewClear(home);home.onSample=null;
 return q;
}
function crewFoldBefore(q){
 const t=q.foldTrial,o=t.foe;
 if(t.done||q.outcome)return;
 const list=CREW_BENCHES[t.id].plans;
 if(!o.wait&&!o.plan&&!o.stun){
    const plan=crewPlan(q,o,list[t.cycle++%list.length]);
    plan.power=Math.max(1,Math.round(.58*plan.power));
 }
}
function crewFoldReady(q,b,attacker,hit){
 const i=q.foldTrial.id;
 if(!b||b.role!==i)return false;
 const test=q.foldTrial.foe;
 switch(i){
    case 0:return true;
    case 1:return crewRole(attacker)===1&&(hit.force||1)>1.117;
    case 2:return crewRole(attacker)!==2;
    case 3:return b.landed>0&&test.cracked>0;
    case 4:return b.heat>=3;
    case 5:return b.landed>0;
    case 6:case 7:return b.caught>0;
 }
 return false;
}
function crewFoldPromise(q,flock,a,o,h){
 const t=q.foldTrial;
 if(t.done||t.foe!==o)return;
 const b=flock.find(b=>b.role===t.id);
 if(crewFoldReady(q,b,a,h)){
    t.due=b.id;t.met=q.t;
 }else t.miss=q.t;
}
function crewFoldLand(q,b){
 const t=q.foldTrial;
 if(!t||t.done||t.due!==b.id||t.id!==b.role)return;
 t.done=q.t;t.elapsed=q.real;
 t.foe.plan=null;t.foe.safety=280;t.foe.phase='flinch';t.foe.stun=246;
 q.shots.forEach(s=>{if(s.foe)s.dead=true;});
 crewEvent(q,'madeFold',t.foe,{role:t.id,slot:t.id%4,elapsed:t.elapsed});
 crewFreeze(q,6,69,.38);
}
function crewFoldAfter(q){
 const t=q.foldTrial,a=crewLead(q);
 if(t.done){
    if(q.t-t.done>=89)q.outcome='won';
    return;
 }
 if(q.outcome)return;
 // Throw away no time on a missed attempt. Skill recovery is short
 // at the bench and attacks and misses still obey the real timings.
 for(const h of q.roster)h.skill=Math.min(h.skill,204);
 const r=crewGap(a,t.bench);
 if(r>13||a.y<t.bench.y-7||a.swim)t.exit++;
 else t.exit=0;
 if(t.exit>=58||r>23||a.y<t.bench.y-18)q.outcome='away';
 if(t.due&&q.t-t.met>234)t.due=0;
}
function crewFoldSettle(home,q){
 const t=q?.foldTrial,book=home.book;
 if(!t||!t.done||!t.elapsed||t.settled||home.field.floor!==q.field.floor||
    crewBenches(home)[t.id%4]!==t.bench)return false;
 t.settled=true;
 const id=t.id,old=book.foldBest[id];
 book.folds|=1<<id;
 book.foldBest[id]=old?Math.min(old,t.elapsed):t.elapsed;
 if(book.foldPin===id)book.foldPin=-1;
 const c=home.carbon||home.port;c.save=true;
 return true;
}

function crewFoldTrack(q){
 const id=q.book?.foldPin;
 if(!Number.isInteger(id)||id<0||q.foldTrial||q.plane||!!q.carbon!==(id<4))return;
 return crewBenches(q).find(p=>p.id===id);
}
