/* A broken harness, not a hunt. Any two different colours can carry
   the children home. The second crossing asks for all four. */
function crewHartPage(id){
 const hard=id===1;
 return {
    type:'hart',id:+hard,seed:hard?9854:8751,goals:[],forecast:hard?[.769,.117,5.7]:[.946,0,2.98],
    title:hard?'The last crossing':'Aster and the eighth bell',
    note:hard?'Ring all four pairs before you gather the eight. Repeat a duet to revive a fallen pair.':
       'Free Aster. Land two different duets, then call all eight couriers together.',
    waves:[[['aster',0,-2.274,{wait:hard?36:92}]]]
 };
}
function crewHartStart(q){
 const hard=!!q.playlist.id,o=q.foes[0];
 q.hart={id:o.id,hard,need:hard?4:2,mask:0,ready:0,flight:0,beat:0,flash:0,
    binds:[],since:-1000,pulse:-1000,glint:-1000,catch:0,last:-1,clear:0,answered:-1000};
 o.level*=hard?1.23:.83;
 o.poise=(hard?499:327)*(1+q.level*.17);
 o.loose=0;
 q.focus=o.id;
 crewHartArrange(q);
 q.team=0;
 for(const a of q.heroes)a.energy=hard?37:69;
}
const CREW_HART_ORDER=[
 ['knell','hartRun','hartRake','snowPrint'],
 ['hartRake','snowPrint','hartRun','knell'],
 ['hartRing','hartRain','hartRun','hartSpin'],
 ['hartSpin','hartFall','hartRake','snowPrint']
];
function crewHartArrange(q){
 const s=q.hart,n=crewCount(s.mask);
 s.max=s.cord=Math.round((s.hard?[3540,4220,4710,5580][n]:[2020,3140][n])*[.75,1,1.16][q.level]);
 s.pending=-1;s.tolls=s.sounded=0;
 s.key=0;s.delay=0;s.pattern=s.hard?n:n*2;
 s.responses=q.stats.perfect+q.stats.parries+s.clear;
}
const crewHartQuota=s=>s.hard?2:1;
const crewHartOrder=s=>CREW_HART_ORDER[s.pattern][s.sounded%4];
function crewHartBeat(q,o){
 const s=q.hart,p=o.plan;
 let bell=false;
 if(p&&p.age>=p.wind&&s.key!==p.serial){
    s.key=p.serial;
    s.sounded++;
    // A volley must leave the bow and actually cross the floor.
    const flight=p.form==='arrows'?clamp(Math.ceil(crewGap(crewLead(q),o)*120/p.speed),39,237):0;
    s.delay=q.t+Math.max(flight,Math.min(79,p.hit-1));
 }
 if(s.delay&&(s.delay<=q.t||p&&p.form!=='arrows'&&(p.spent||p.cleared))){
    s.delay=0;s.tolls++;bell=true;
 }
 const defences=q.stats.perfect+q.stats.parries+s.clear;
 const answer=defences>s.responses;
 if(answer||bell){
    s.responses=defences;
    s.cord=Math.max(0,s.cord-Math.ceil(s.max*(answer?.376:.12)));
    if(answer){
       s.delay=0;s.tolls=crewHartQuota(s);s.answered=q.t;
       crewEvent(q,'echoToll',o,{slot:q.front,foe:o.id});
    }
 }
 if(!s.cord&&s.pending>=0&&s.tolls>=crewHartQuota(s))crewHartBreak(q,o);
}
/* Each seal keeps the duet even if its cord has some tension left.
   A perfect defence can answer a whole pair of incoming attacks. */
function crewHartDuet(q,a,o){
 const s=q.hart,i=a.slot;
 if(o.id!==s.id||s.ready)return;
 if(q.heroes.some(h=>!h.hp))crewHealParty(q,42,true);
 if(s.pending>=0)return;
 if(s.mask&1<<i){
    s.since=q.t;s.last=i;
    crewEvent(q,'refrain',o,{slot:i});
    return;
 }
 s.pending=i;s.since=q.t;s.last=i;
 if(s.catch){q.slow=Math.min(q.slow,23);s.catch=0;}
 crewEvent(q,'attune',o,{slot:i,foe:o.id});
}
function crewHartBreak(q,o){
 const s=q.hart,i=s.pending;
 s.mask|=1<<i;s.glint=s.since=q.t;s.last=i;
 s.binds.push({slot:i,t:q.t});
 const n=crewCount(s.mask);
 q.duetMask=s.mask;s.pending=-1;
 if(n!==s.need)crewHartArrange(q);
 crewEvent(q,'unbind',o,{slot:i,n,need:s.need,foe:o.id});
 q.shots=q.shots.filter(b=>!b.foe);
 if(s.catch){q.slow=Math.min(q.slow,23);s.catch=0;}
 if(n===s.need){
    s.ready=q.t;
    o.plan=null;o.phase='yield';o.vx=o.vz=o.kx=o.kz=0;o.age=0;
    o.open=o.stun=o.angry=o.root=o.shield=0;o.pull=null;
    o.fracture=o.flash=0;o.anchored=true;
    q.signs=CREW_ALL;q.team=100;q.sealWait=0;
    q.focus=o.id;q.duetMask=s.mask;
    crewFreeze(q,6,52,.51);
    crewEvent(q,'eightReady',o,{foe:o.id});
 }else if(n===s.need/2){
    crewTwinPhase(q,o);
    o.shield=0;
    o.angry=s.hard?106:160;
    o.safety=Math.min(o.angry-18,s.hard?55:81);
    crewHealParty(q,s.hard?43:109,true);
 }else{
    o.plan=null;o.open=o.stun=97;o.fracture=0;o.phase='break';o.age=0;
    crewFreeze(q,4,36,.57);
 }
}
/* Slow the WORLD on impact, without extending a successful move or
   synthesising an input. A bow still needs its arrow to get there. */
function crewHartImpact(q,a,o,h,n){
 const s=q.hart;
 if(s.ready||s.id!==o.id)return;
 s.cord=Math.max(0,s.cord-n);
 if(s.hard||s.pending>=0||a!==crewLead(q)||q.tagCool||!h.key||h.key==='tag'||h.key==='burst'||
    h.passive||h.reaction||s.mask&1<<a.slot||q.t-s.pulse<238||q.reserve[a.slot].entry||q.reserve[a.slot].stay)return;
 if(crewGap(a,o)>5.36&&!crewRanged(q.reserve[a.slot]))return;
 s.pulse=q.t;s.catch=1;
 q.assist=Math.max(q.assist,38);
 crewFreeze(q,3,103,.331);
 crewEvent(q,'invite',a,{slot:a.slot,foe:o.id});
}
/* The four separate clappers fall on the four actual impacts of
   Eightfold. The last one opens the gate. A normal seal never does. */
function crewHartChime(q,e,i,j){
 const s=q.hart,o=q.foes[0];
 if(!s.ready||!e.eight||!o||s.beat!==j||crewGap(e,o)>e.r+o.r)return;
 s.beat++;s.flash=q.t;s.last=i;o.loose|=1<<i;
 crewEvent(q,'clapper',o,{slot:i,beat:j,foe:o.id});
 if(j!==3)return;
 s.flight=q.t;o.friend=true;
 q.focus=q.soft=0;
 q.shots.length=0;
 crewEvent(q,'released',o,{foe:o.id});
}
function crewHartTick(q){
 const s=q.hart,o=q.foes[0];
 if(s.catch&&(!q.assist||q.t-s.pulse>=38))s.catch=0;
 if(!s.ready)crewHartBeat(q,o);
 if(!s.ready){
    // The ring in this encounter is charged by couriers who have
    // signed together, never by unrelated elemental reaction points.
    q.team=crewCount(s.mask)*100/s.need;
    q.signs=q.duetMask=s.mask|(s.pending>=0?1<<s.pending:0);
    return;
 }
 if(!s.flight){
    if(!q.stats.eightfold){
       q.team=100;q.signs=CREW_ALL;q.duetMask=s.mask;
    }
    return;
 }
 const t=q.t-s.flight;
 if(t>=44){
    q.outcome='won';crewClear(q);crewEvent(q,'win',crewLead(q));
 }
}
function crewHartStill(q,o){
 const s=q.hart;
 o.age++;
 o.kneel=ss(0,83,q.t-s.ready);
 o.look=Math.sin(q.clock*.013)*.137;
 o.closed=ss(0,144,q.t-s.ready)*.746;
 if(!o.ground)crewMomentum(q,o);
 crewHartMotion(q,o);
}
function crewHartBook(raw){
 const get=i=>crewArray(raw?.rows?.[i],3,crewEntry);
 return {rows:[get(0),get(1)],riding:crewNat(raw?.riding,3),stay:raw?.stay===true,foldWings:raw?.foldWings===true};
}
function crewHartRank(book){
 const won=i=>book?.hart?.rows?.[i]?.some(r=>r.clears&&r.flags&1);
 return won(1)?2:won(0)?1:0;
}
function crewHartScore(book,q,record){
 const s=q.hart;
 if(!s?.flight||s.beat!==4){record.won=false;return record;}
 const before=crewHartRank(book),i=+s.hard;
 const row=book.hart.rows[i][q.level];
 record.earned=1|(q.stats.taken===0?2:0)|(q.real<120*(s.hard?36:24)?4:0);
 record.added=record.earned&~row.flags;row.flags|=record.earned;row.clears++;
 row.chain=Math.max(row.chain,q.stats.combo);row.damage=Math.max(row.damage,q.stats.damage);
 record.fast=!row.best||row.best>q.real;
 if(record.fast)row.best=q.real;
 record.best=row.best;
 record.joined=!before;
 record.saddle=before<2&&s.hard;
 return record;
}
