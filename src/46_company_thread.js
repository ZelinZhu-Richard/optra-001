/* Two hands on the same letter. A pilot owns two colours and
   the two weapons behind each. The two queues, aim, tag cooldowns and
   stamina meters are independent. Hits, enemy time, the team seal and
   the party shield all live on the original encounter. */
const CREW_THREAD_KEYS=['front','controls','queue','tagCool','assist','focus','soft','lastHint','vigor','rest'];
// Split the four colours on the first bit the two leads do not
// share. Each pilot then owns exactly two colours for the entire run.
const crewThreadSeat=(q,n)=>+!!((q.thread.first^n)&q.thread.divide);
const crewThreadMate=(q,n)=>n^(q.thread.divide===1?2:1);
function crewThreadPlayer(q,index){
 const t=q.thread;
 return q.heroes[(index===t.side?q:t.other).front];
}
// Synchronous, scoped access to the existing move and parry resolvers.
// A second player's perfect dodge may hit-stop the first player's swing
// but can never spend their attack, skill buffer or movement credit.
function crewThreadSide(q,side,resolve,...args){
 const t=q.thread,swap=t.side!==side;
 if(!swap)return resolve(q,...args);
 crewThreadTurn(q);
 try{return resolve(q,...args);}
 finally{crewThreadTurn(q);}
}
function crewThreadTurn(q){
 const t=q.thread,b=t.other;
 for(const key of CREW_THREAD_KEYS){
    const a=q[key];q[key]=b[key];b[key]=a;
 }
 t.side=1-t.side;
}
function crewThreadJoin(q,second,person=false){
 if(q.thread||!(second>=0&&second<4)||!Number.isInteger(second)||second===q.front)return false;
 const a=crewLead(q),b=q.heroes[second];
 const other={front:second,controls:{...q.controls},queue:[],tagCool:0,assist:0,focus:0,soft:0,lastHint:-180,vigor:100,rest:0};
 crewClear(other);
 a.x-=2.428;b.x+=2.428;b.fade=1;
 for(const h of [a,b]){crewGround(q,h);crewRemember(h);}
 const t=q.thread={first:q.front,divide:(q.front^second)&1?1:2,side:0,other,person:!!person,
    down:[0,0],help:[0,0],steps:[-121,-121],paired:0,spark:[0,0],hue:[-1,-1],lit:[0,0],rung:0,unpick:0,
    glide:0,cross:null,pass:0,bond:0,ask:[0,0],assist:{},flares:[],silk:[],arcs:[],
    rescues:0,crosses:0,cuts:0,perfect:0,split:[0,0],pins:[],message:0,firstCut:-1,lastCut:-1};
 crewThreadString(q,true);
 return t;
}
function crewThreadPartner(q,command){
 const t=q.thread;
 if(!t.person)command=crewThreadGuide(q);
 crewHands(q,command||{});
}
function crewThreadTickSeat(q){
 for(const k of ['tagCool','assist','rest'])if(q[k]>0)q[k]--;
 const a=crewLead(q);
 if(!q.rest&&a.ground&&!a.swim)q.vigor=Math.min(100,q.vigor+.244);
 crewBuffer(q);
}
function crewThreadOrders(q){
 const t=q.thread;
 if(!crewLead(q).hp){crewClear(q);return;}
 crewLock(q);
 if(t.cross)return;
 if(crewConsume(q,CREW_KEY.use)){
    if(t.unpick)crewDeny(q,q.front,'Meet to repair the thread');
    else if(t.pass>28)crewDeny(q,q.front,'Cross-stitch  ·  '+(t.pass/120).toFixed(1)+' s');
    else t.ask[t.side]=q.t+108;
 }
 if(t.ask[0]>=q.t&&(!t.person||t.ask[1]>=q.t))return;
 crewOrders(q);
}
function crewThreadTurnBoth(q){
 const t=q.thread;
 crewThreadSide(q,1,crewThreadTickSeat);
 crewThreadLife(q);
 if(q.outcome)return;
 crewThreadOrders(q);
 crewThreadSide(q,1,crewThreadOrders);
 crewThreadPass(q);
 for(const a of q.roster){
    const side=crewThreadSeat(q,a.slot);
    if(a.fade||a.stay||a===crewThreadPlayer(q,side))
      crewThreadSide(q,side,crewHeroStep,a);
 }
}
function crewThreadHurt(q,a,o,source){
 const side=crewThreadSeat(q,a.slot);
 if(a!==crewThreadPlayer(q,side))return false;
 return crewThreadSide(q,side,crewHurt,a,o,source);
}
function crewThreadFall(q,a){
 const t=q.thread;
 const b=crewThreadPlayer(q,1-t.side);
 t.spark[t.side]=0;t.down[t.side]=q.t||1;t.help[t.side]=0;
 t.cross=null;a.fade=1;a.stay=0;a.kx=a.kz=a.vy=a.vx=a.vz=0;
 a.y=crewFloor(q,a.x,a.z);a.ground=true;
 crewClear(q);
 if(b.hp<=0){
   q.outcome='lost';crewEvent(q,'last',a,{slot:a.slot});
 }else crewEvent(q,'down',a,{slot:a.slot,side:t.side});
}
function crewThreadLife(q){
 const t=q.thread;
 for(let i=0;i<2;i++){
    if(!t.down[i])continue;
    const a=crewThreadPlayer(q,i),b=crewThreadPlayer(q,1-i);
    if(!a.hp&&b.hp>0){
       const n=crewGap(a,b)<3.47&&!b.stun?1:-2;
       t.help[i]=Math.max(0,t.help[i]+n);
       if(t.help[i]>=83){
          a.hp=Math.round(a.max*.415);b.safety=Math.max(b.safety,86);
          t.rescues++;q.stats.rescues++;
          crewEvent(q,'revive',a,{slot:a.slot});
       }
    }
    // A healing burst can lift the fallen courier directly.
    if(a.hp>0){
       a.safety=182;a.fade=1;a.stun=a.fallen=0;a.action=null;
       t.down[i]=t.help[i]=0;
    }
 }
}
// A target is held through the tell. Threat changes only between
// attacks. An archer aims at a specific courier, but an arrow can hit
// the other one if they step into its path.
function crewThreadMark(q,o){
 const p=crewThreadPlayer(q,0),r=crewThreadPlayer(q,1);
 let index=o.bait;
 if(index==null||!o.plan&&q.t>=(o.watchUntil||0)){
    const a=crewGap(o,p),b=crewGap(o,r);
    const bias=index===0?1.325:index===1?-1.325:0;
    const tag=o.owner!==undefined&&q.t-o.last<99?crewThreadSeat(q,o.owner):null;
    const focus=tag===null?0:tag===0?1.445:-1.445;
    index=a-b>bias+focus?1:0;
    o.watchUntil=q.t+36;
 }
 o.bait=!p.hp?1:!r.hp?0:index;
 return o.bait?r:p;
}
function crewThreadSolid(q){
 const t=q.thread,a=crewThreadPlayer(q,0),b=crewThreadPlayer(q,1);
 if(t.cross)return;
 if(b.hp>0&&!crewBlocks(b,'dodge')&&!crewFormOf(b)?.through){
    if(a.hp>0&&!crewBlocks(a,'dodge')&&!crewFormOf(a)?.through)crewSeparate(q,a,b);
    for(const o of q.foes)if(o.hp>0&&!o.asleep&&!o.gone)crewSeparate(q,b,o);
 }
 crewGround(q,a);crewGround(q,b);
}
