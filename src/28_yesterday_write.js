/* A bookmark contains just the dynamical state, at most four couriers
   and the current positions of the folds. Input remains in fixed-size
   tapes. Rewinding a frame needs at most 35 forward ticks. */
const yesterdayStride=36;
function yesterdayMark(q){
 const {tick,stamp,finder,done,falls,keys,changed,heard}=q;
 return {tick,stamp,finder,done,falls,keys,changed,heard,
    actors:q.actors.map(a=>({...a})),floors:q.floors.map(f=>({...f}))};
}
function yesterdayReset(q,m){
 for(const k of ['tick','stamp','finder','done','falls','keys','changed','heard'])q[k]=m[k];
 for(let i=0;i<q.actors.length;i++)Object.assign(q.actors[i],m.actors[i]);
 for(let i=0;i<q.floors.length;i++)Object.assign(q.floors[i],m.floors[i]);
}
function yesterdayRun(index=0,copies=[],duo=false){
 const q=yesterdayScene(index,copies,duo);
 return {q,history:[yesterdayMark(q)],end:0};
}
function yesterdayWrite(r,a,b=0){
 const q=r.q;
 if(!yesterdayStep(q,a,b))return false;
 if(q.tick<=r.end)r.history.length=Math.floor((q.tick-1)/yesterdayStride)+1;
 if(q.tick%yesterdayStride===0)r.history.push(yesterdayMark(q));
 r.end=q.tick;
 return true;
}
function yesterdaySeek(r,t){
 const q=r.q;
 if(!Number.isFinite(t))return false;
 t=clamp(Math.floor(t),0,r.end);
 if(t===q.tick)return true;
 const i=Math.floor(t/yesterdayStride);
 if(q.tick>t||q.tick<yesterdayStride*i)yesterdayReset(q,r.history[i]);
 while(q.tick<t)if(!yesterdayStep(q,q.live[q.tick],q.guest?.[q.tick]||0))return false;
 return true;
}
function yesterdayDuplicate(r){
 const q=r.q;
 if(!q.tick||q.copies.length>=YDAY_MAX||q.done)return null;
 const cut={side:q.hero.side,words:q.live.slice(0,q.tick)};
 return yesterdayRun(q.page.id,[...q.copies,cut],q.duo);
}
const yesterdayAgain=(r,undo=false)=>yesterdayRun(r.q.page.id,undo?r.q.copies.slice(0,-1):r.q.copies,r.q.duo);
/* A pressed key and a latched bell tell different stories. This is read
   from the chosen instant so rewinding also restores the right advice. */
function yesterdayTeam(q){
 const i=q.page.id,n=q.copies.length;
 if(i===2&&(q.heard&2))return q.stamp>0?'Take the letter on the right.':'The bridge stays open. The stamp is left of the letter.';
 if(i===5&&(q.heard&4))return 'The high bell has rung. Cross the gold bridge.';
 if(i===7&&(q.heard&4))return 'The last bridge will stay open. Take it north.';
 if(i===8&&q.keys===3)return 'The letter is waiting on the other side.';
 if(!q.duo)return '';
 switch(i){
    case 0:return q.keys&1?'Hold that key while your partner crosses.':'One holds the blue key. The other crosses.';
    case 1:
       if(q.keys===3)return 'Both keys are down. The left bridge reaches the letter.';
       return !n?'Red, make a copy on the left key.':'One takes the right bridge to the key. The other waits at the left bridge.';
    case 2:return 'One waits on the left lift. The other holds the right key until the bell rings.';
    case 3:return q.keys&1?'Stay on the key. Your partner jumps from the ferry to the post office.':'Board the ferry first. Have your partner jump to the left key.';
    case 4:return q.keys&1?'Hold the key. Jump from the minute hand when it points north.':'One rides the hand. The other jumps up the right path and holds the key.';
    case 5:
       if(!n)return 'Red, stand on the left lift and make a copy.';
       if(q.keys&2)return 'Keep holding the right key. The middle lift is rising.';
       return 'Board the middle lift. Hold the right key once Blue reaches the low lift.';
    case 6:
       if(q.keys===3)return 'Hold both keys. Your partner jumps from the far edge of the ferry.';
       return !n?'Red, make a copy on the right key.':'One boards the ferry. The other takes the left bridge to the far key.';
    case 7:
       if(!n)return 'Red, jump up the right path and make a copy on the key.';
       if(q.keys&2)return 'Stay on the keys while the middle lift rises.';
       return 'One takes the middle lift. The other rides the hand and jumps to the far key.';
    case 8:return n?'One stands on the other key. The third courier crosses.':'Red, make a copy on either key.';
 }
 return '';
}
function yesterdayHint(q){
 const i=q.page.id;
 const team=yesterdayTeam(q);if(team)return team;
 if(i===0){
    if(q.copies.length)return 'Follow the bridge to the letter.';
    if(q.keys&1)return 'Copy this walk while you stand on the key.';
    return 'Stand on the blue key to your left.';
 }
 if(i===2){
    if(q.copies.length)return 'Stand on the right key until the bell rings.';
    if(q.hero.foot===1)return 'Copy this walk while you ride the lift.';
    return 'Walk to the low lift on the left.';
 }
 return q.page.tips[Math.min(2,q.copies.length)];
}

/* Two and a half seconds of rehearsal on a detached machine. In the
   field, ask what the carbon copies would do if we released the sticks
   here. During a rewind, show the branch the player is about to replace.
   Nothing on this machine writes a tick into the live tapes. */
function yesterdayForecast(r,prior=false,cache=null){
 const q=r.q,step=10,span=300;
 const other=cache?.source===q?cache:{source:q,sim:yesterdayScene(q.page.id,q.copies,q.duo),
    trails:q.actors.map(a=>({i:a.i,role:a.role,points:Array.from({length:1+span/step},()=>({}))}))};
 const s=other.sim;
 yesterdayReset(s,q);
 const end=Math.min(q.tick+span,prior?r.end:YDAY_END);
 let n=0;
 do{
    for(const a of s.actors){
       const v=other.trails[a.i].points[n];
       v.x=a.x;v.y=a.y;v.z=a.z;v.fell=a.fell;v.foot=a.foot;v.tick=s.tick;v.keys=s.keys;
    }
    n++;
    if(s.tick===end||s.done)break;
    const next=Math.min(end,s.tick+step);
    while(s.tick<next&&!s.done)yesterdayStep(s,prior?q.live[s.tick]:0,prior?q.guest?.[s.tick]||0:0);
 }while(n<=span/step);
 other.count=n;other.prior=prior;other.start=q.tick;return other;
}
