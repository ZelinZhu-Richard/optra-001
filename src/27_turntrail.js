/* A double impression. At every fourth physics tick remember the flyer's
   offsets across the current. The second circuit can look up the first by
   position, even if the player changed speed or chose a different line. */
const twinTraceStep=4,twinAnchor=60;
// Rebuild both articulated wingtips from a short strip of poses. These
// samples exist only in memory. The file never contains derived transforms.
const twinTrace=q=>({s:q.s,x:q.dx,h:q.dh,tick:q.tick,u:q.u,tilt:q.tilt,
    bank:q.bank,boost:q.boost,direction:q.direction});
const cloneTwin=q=>({...q,marks:q.marks.slice()});
function openTurn(seed,level){
 const q=twinPilot(seed,level);
 return {q,words:new Uint16Array(TURN_LIMIT),key:[cloneTwin(q)],track:[twinTrace(q)]};
}
function writeTurn(run,word){
 const {q,words,key,track}=run;
 if(twinDone(q)||q.tick>=TURN_LIMIT)return false;
 words[q.tick]=word;
 turnTick(q,word);
 if(q.tick%twinAnchor===0)key.push(cloneTwin(q));
 if(q.tick%twinTraceStep===0||twinDone(q)){
    track.push(twinTrace(q));
 }
 return true;
}
function readTurn(run,tick){
 const t=Number.isFinite(tick)?clamp(Math.round(tick),0,run.q.tick):0;
 const q=cloneTwin(run.key[Math.floor(t/twinAnchor)]);
 for(let i=q.tick;i<t;i++)turnTick(q,run.words[i]);
 return q;
}
function forkTurn(run,tick){
 const q=readTurn(run,tick);
 if(twinDone(q))return null;
 const words=new Uint16Array(TURN_LIMIT);
 words.set(run.words.subarray(0,q.tick));
 return {q,words,key:run.key.slice(0,Math.floor(q.tick/twinAnchor)+1),
    track:run.track.slice(0,Math.floor(q.tick/twinTraceStep)+1)};
}
function matchTrace(run,s,mirror=false){
 const src=mirror?s-TURN_SPAN:s;
 if(src<0||src>run.q.s)return null;
 const a=run.track;
 let i=0,j=a.length;
 while(i+1<j){
    const mid=(i+j)>>1;
    if(a[mid].s<=src)i=mid;else j=mid;
 }
 const low=a[i],high=a[i+1]||{s:run.q.s,x:run.q.dx,h:run.q.dh,tick:run.q.tick};
 const u=low.s===high.s?0:sat((src-low.s)/(high.s-low.s));
 const k=turnCourse(s);
 return {s,x:k.x+(mirror?-1:1)*lerp(low.x,high.x,u),h:k.h+lerp(low.h,high.h,u),
    tick:lerp(low.tick,high.tick,u)};
}

// Soft pencil line through the centres. Holding the offset near the
// arch makes the last half second a straight approach, even on a bend.
function stampThread(q,s){
 let j=0;
 const g=q.gates,c=turnCourse(s);
 while(j<g.length&&g[j].s<s)j++;
 const prev=g[j-1]||{s:0,dx:0,dh:0};
 const next=g[j]||{s:TURN_LENGTH,dx:0,dh:0};
 const k=ss(prev.s+18,next.s-18,s);
 c.x+=lerp(prev.dx,next.dx,k);
 c.h+=lerp(prev.dh,next.dh,k);
 return c;
}
// The mirror shows the line the player actually flew, misses included.
// Resolve against distance. Time is generally different on the two sides.
function mirrorDistance(run,q){
 const d=matchTrace(run,q.s,true);
 return d?Math.hypot(d.x-q.x,d.h-q.h):Infinity;
}

// The teaching flight uses the very same stick and burst limits as
// the human pilot. It is never allowed to write a record.
function letterLesson(seed,level){
 const r=openTurn(seed,level),q=r.q;
 while(!twinDone(q)&&q.tick<TURN_LIMIT){
    const g=q.gates[q.next],m=q.marks[q.next-1];
    const near=g&&g.s-q.s<1.96*twinRules[level].pace;
    const x=near?g.dx/23:0,h=near?g.dh/10.3:0;
    const boost=!!m&&q.time-m.time>.18&&q.spent<q.hits;
    writeTurn(r,twinWord({x,h,boost}));
 }
 return r;
}

// Race standings prioritise work delivered. A tie in seals and ink
// is resolved using the fractional finish, before it is rounded to display.
function compareTurns(a,b){
 if(a.both!==b.both)return a.both-b.both;
 if(a.score!==b.score)return a.score-b.score;
 return b.time-a.time;
}
function turnLeadAt(q,run){
 if(!run||run.q.seed!==q.seed||q.level!==run.q.level)return null;
 if(twinDone(q)&&twinDone(run.q))return q.time-run.q.time;
 const p=matchTrace(run,q.s);
 return p?q.time-p.tick*TURN_TICK:null;
}
function raceStanding(a,b){
 const k=compareTurns(a,b);
 if(!k)return 'Dead heat';
 const lead=k>0?'Won by ':'Lost by ';
 if(a.both!==b.both){
    const pairs=Math.abs(a.both-b.both);
    return lead+pairs+(pairs===1?' pair':' pairs');
 }
 if(a.score!==b.score)return lead+Math.abs(a.score-b.score)+' pts';
 const delta=Math.abs(a.time-b.time);
 return lead+(delta<.01?'under 0.01':delta.toFixed(2))+' s';
}
