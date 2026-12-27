/* A city's receipt lives beside the eight court letters. Masks are
   derived in one direction. A delivery implies that the keeper is gone,
   and only the delivery entitles us to equip the district's weapon. */
const CREW_READER=Object.freeze({x:9.85,y:98.201,z:-209.87,r:3.14,kind:'reader'});
const CREW_RECEIVER=Object.freeze({x:0,y:21.37,z:-276,r:4.22,kind:'receiver'});
const CREW_LANDING=Object.freeze({x:0,y:32,z:242,r:3.81,kind:'ferry'});
const CREW_BINDING=Object.freeze({x:0,y:42,z:-178,r:4.87,kind:'bind'});
function crewPortRead(raw){
 const sent=crewNat(raw?.sent,15),held=crewNat(raw?.held,15)&~sent;
 const inked=crewCountBits(sent)>=3&&raw?.inked===true;
 const fifth=inked&&sent===15&&raw?.fifth===true;
 const bells=crewNat(raw?.bells,255)|1,home=crewNat(raw?.home,7);
 const v=raw?.mark;
 const mark=v&&[v.x,v.y,v.z,v.yaw].every(Number.isFinite)&&
    Math.hypot(v.x,v.z)<354&&v.y>3.93&&v.y<158?
    {x:v.x,y:v.y,z:v.z,yaw:Math.atan2(Math.sin(v.yaw),Math.cos(v.yaw))}:null;
 return {...crewStampRead(raw),archive:crewArchiveRead(raw?.archive),faced:crewNat(raw?.faced,31),asked:(crewNat(raw?.asked,15)|sent),sent,held,bells,home:crewBit(bells,home)?home:0,
    been:crewNat(raw?.been,255)|bells,cleared:crewNat(raw?.cleared,(1<<CREW_PATROLS.length)-1),
    inked,fifth,read:fifth&&raw?.read===true,mark,
    dusk:fifth&&raw?.read===true?crewNat(raw?.dusk,2000000000):0,
    clock:crewNat(raw?.clock,2000000000)||2683,visited:!!raw?.visited,
    path:Number.isInteger(raw?.path)&&raw.path>=-1&&raw.path<=16&&raw.path!==8?raw.path:0,
    slots:crewArray(raw?.slots,4,v=>crewNat(v,100)),lead:crewNat(raw?.lead,3),
    team:crewNat(raw?.team,100),signs:crewNat(raw?.signs,15),duetMask:crewNat(raw?.duetMask,15),
    falls:crewNat(raw?.falls),time:crewNat(raw?.time)};
}
function crewHarborPlace(id){
 const quarter=CREW_QUARTERS[id];
 if(!id)return {x:0,y:32,z:227,yaw:0};
 const [u,v]=quarter.bell;
 const p=crewTownPt(id,u,v);
 // A diagonal walk up to the bell leaves both the courier and keeper
 // in view. Keep the whole sweep behind them clear for a tall viewport.
 const yaw=[0,0,12,-2,3,-16,-2,0][id]*Math.PI/18;
 return {...crewPoint({...p,yaw},id===2?1.164:-1.164,0,-2.977),yaw};
}
function crewPortResume(f,p){
 const m=p.mark;
 if(m&&Math.abs(f.floor(m.x,m.z,m.y+.4)-m.y)<.18){
    const base={...m,y:m.y+.189},cap={...m,y:m.y+2.024};
    if(f.clip(base,cap,.144)>=1)return {...m};
 }
 return crewHarborPlace(p.home);
}
function crewPortBegin(book=crewReadRecord(),land=-1,ferry=false){
 const p=book.port;
 const qClock=p.clock;
 const f=crewBellwater({clock:qClock});
 if(Number.isInteger(land)&&land>=0&&land<f.stops.length&&crewBit(p.bells,land)){
    p.home=land;p.mark=null;
 }
 const pos=ferry?crewHarborPlace(0):crewPortResume(f,p);
 const q=crewNew({field:f,clock:qClock,book,pos,stage:'field',level:book.level,front:p.visited?p.lead:book.front});
 q.weather=37984;
 q.playlist={type:'city',title:'Bellwater',id:0};
 q.port={log:p,presses:crewStampDesk(),counter:-1,focus:null,dialog:null,save:true,threat:0,clear:0,age:0,active:[],
    last:'',ward:-1,onBell:-1,seen:{kills:0,parries:0,perfect:0,links:0,chorus:0,react:Array(6).fill(0),bursts:Array(4).fill(0)}};
 f.before=crewPortBefore;f.after=crewPortAfter;
 for(const a of q.heroes)a.energy=p.visited?p.slots[a.slot]:41;
 q.team=p.team;q.signs=p.signs;q.duetMask=p.duetMask||0;
 crewPortNests(q);
 crewTideTick(q);crewWakeStreets(q);
 crewArchiveBegin(q);
 crewSaddle(q);
 const first=!p.visited;p.visited=true;p.lead=q.front;
 if(first)crewPortTalk(q,'arrival');
 else crewPortAnnounce(q,'land',p.home);
 return q;
}
function crewPortSave(q){
 if(!q?.port)return;
 const c=q.port,p=c.log;
 const h=crewLead(q);
 const s=q.field.solids[h.deck];
 // A moving tray, a wave, or the middle of a fight isn't a reliable
 // resume point. Keep the last patch of solid ground in that case.
 if(h.hp&&h.ground&&!h.swim&&s?.static&&!c.threat&&h.y>3.93&&Math.hypot(h.x,h.z)<354){
    p.mark={x:h.x,y:h.y,z:h.z,yaw:q.controls.yaw};
 }
 p.lead=q.front;p.clock=q.clock;
 p.team=Math.floor(q.team);p.signs=q.signs;p.duetMask=q.duetMask;
 for(const a of q.heroes)p.slots[a.slot]=Math.floor(a.energy);
 crewRecordExpedition(q,c,p);
 c.save=false;
 return p;
}
function crewRecordExpedition(q,c,p){
 p.time+=q.real-c.age;c.age=q.real;
 const t=q.book.totals;
 for(const k of ['kills','parries','perfect','links','chorus']){
    t[k]+=q.stats[k]-c.seen[k];c.seen[k]=q.stats[k];
 }
 for(const k of ['react','bursts'])for(let i=0;i<t[k].length;i++){
    t[k][i]+=q.stats[k][i]-c.seen[k][i];c.seen[k][i]=q.stats[k][i];
 }
 t.combos=Math.max(t.combos,q.stats.combo);
}
function crewPortAnnounce(q,kind,id=0){
 const c=q.port;
 c.last={kind,id,at:q.t};
 crewEvent(q,'city',crewLead(q),{kind,index:id});
}
function crewPortTalk(q,kind,id=0){
 if(q.port.dialog)return false;
 q.port.dialog={kind,id};q.port.save=true;
 crewClear(q);
 return true;
}
function crewPortBefore(q){
 crewTideTick(q);
 if(q.archive?.mode==='duel'&&!q.archive.line)crewArchiveFootage(q,q.t-1);
 if(!(q.t%12))crewWakeStreets(q);
}
function crewPortAfter(q){
 const c=q.port;
 crewStampsTick(q);
 crewArchiveTick(q);
 crewPortBattle(q);
 if(q.outcome==='lost'){
    c.log.falls++;c.log.mark=null;
    c.dialog=null;crewPortTalk(q,'rescue',c.log.home);
    return;
 }
 crewPortVisit(q);
 if(!(q.t%563))c.save=true;
}
