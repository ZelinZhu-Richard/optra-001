/* The Endless Letter. The wind steers along the fold, the pilot steers
   across it. Predict the instant the nose crosses each ink plane, even if
   that instant falls between physics ticks. There is no handover at the seam. */
const TURN_TICK=1/120,TURN_LIMIT=21600;
const twinOffsets=[155,359,545,737,944,1151];
const rollSpan=82;
const twinRules=[
 {title:'Breeze',pace:43,boost:21,aperture:13,inner:5.52},
 {title:'Gale',pace:56,boost:27,aperture:10,inner:4.03}
];
function twinSeals(seed,level){
 const rngTurn=rng(0x6d93bb+seed*397);
 const rw=twinRules[level],sign=rngTurn()>.5?1:-1;
 const gates=[];
 for(const [j,s] of twinOffsets.entries()){
    const k=turnCourse(s);
    const dx=sign*[0,1,-1,1,1,-1][j]*(j===4?11:18+Math.floor(4*rngTurn()));
    const dh=j===0?0:(level?7:2+Math.round(rngTurn()*2))*(rngTurn()>.5?1:-1);
    for(let face=0;face<2;face++){
       const e=face?-1:1,r=s+TURN_SPAN*face,mirror=turnCourse(r);
       const n=j+6*face;
       gates[n]={n,j,s:r,dx:dx*e,dh,x:(k.x+dx)*e,h:mirror.h+dh,r:rw.aperture};
    }
 }
 return gates;
}
function twinPilot(seed=0,level=0){
 seed=seed&65535;level=level===1?1:0;
 const c=turnCourse(0);
 return {seed,level,gates:twinSeals(seed,level),tick:0,s:0,speed:twinRules[level].pace,length:0,
    x:c.x,h:c.h,u:0,v:0,dx:0,dh:0,bank:0,tilt:0,ds:0,
    boost:0,stock:1,spent:0,direction:1,score:0,streak:0,high:0,
    hits:0,gilt:0,both:0,next:0,marks:[],time:0};
}
const twinDone=q=>q.s>=TURN_LENGTH;
const turnAxes=n=>({x:((n&127)-63)/63,h:((n>>7&127)-63)/63,slow:!!(n&16384),boost:!!(n&32768)});
const twinWord=({x=0,h=0,slow=false,boost=false}={})=>
 (63+Math.round(clamp(x,-1,1)*63))|(63+Math.round(clamp(h,-1,1)*63))<<7|(slow?16384:0)|(boost?32768:0);
function crossStamp(q,g,dx,dh,time){
 const gap=Math.hypot(dx-g.dx,dh-g.dh);
 const value=gap<=twinRules[q.level].inner?2:gap<=g.r?1:0;
 const paired=!!(value&&g.n>=6&&q.marks[g.j].value);
 q.marks.push({n:g.n,value,time,gap,dx,dh,paired});
 q.next++;
 if(!value){q.streak=0;return;}
 q.streak++;q.high=Math.max(q.high,q.streak);
 q.hits++;q.gilt+=+(value===2);q.both+=+paired;
 q.score+=100*value+25*(q.streak-1)+(paired?300:0);
 q.stock=Math.min(3,q.stock+1);
}
function turnTick(q,word){
 if(twinDone(q)||q.tick>=TURN_LIMIT)return;
 const rule=twinRules[q.level],a=turnAxes(word),dt=TURN_TICK;
 if(a.boost&&q.stock&&q.boost===0){
    q.stock--;q.spent++;q.boost=rollSpan;
    q.direction=Math.abs(a.x)>.12?Math.sign(a.x):q.dx>0?1:-1;
 }
 const burst=q.boost?ss(0,38,q.boost):0;
 const v=a.slow?32:rule.pace+rule.boost*burst;
 q.speed=damp(q.speed,v,a.slow?5.65:3.3,dt);
 // Press towards either edge to lean into that lane. Letting go trims
 // the wing back to the centre. The travel budget includes both axes.
 const approach=q.level?3.1:2.83;
 const x=clamp((a.x*23-q.dx)*approach,-23,23);
 const h=clamp((a.h*10.3-q.dh)*3.45,-13,13);
 q.u=damp(q.u,x,11.2,dt);
 q.v=damp(q.v,h,12.4,dt);
 const qx=q.dx+q.u*dt*.5,qh=q.dh+q.v*dt*.5;
 const half=q.s+dt*.5*(q.ds||q.speed);
 const mid=turnCourse(half);
 const ds=turnAdvance(curlFrame(half),mid.x+qx,mid.h+qh,mid.sx,mid.sh,q.u,q.v,q.speed);
 const next=Math.min(TURN_LENGTH,q.s+dt*ds);
 const scale=Math.min(1,(next-q.s)/(ds*dt));
 const mark=q.gates[q.next];
 if(mark&&mark.s<=next){
    const t=(mark.s-q.s)/ds;
    crossStamp(q,mark,q.dx+q.u*t,q.dh+q.v*t,q.tick*dt+t);
 }
 q.dx+=q.u*dt*scale;q.dh+=q.v*dt*scale;
 q.length+=q.speed*dt*scale;
 q.s=next;q.ds=ds;
 const f=turnCourse(q.s);
 q.x=f.x+q.dx;q.h=f.h+q.dh;
 q.bank=damp(q.bank,clamp(-q.u*.0306-f.sx*.664,-.907,.907),6.81,dt);
 q.tilt=damp(q.tilt,q.v*.0208,5.53,dt);
 if(q.boost>0)q.boost--;
 q.time=(q.tick+scale)*dt;q.tick++;
}
const rollPhase=q=>q.boost?ss(.02,.953,1-q.boost/rollSpan)*q.direction:0;
function stampTime(q,g=q.gates[q.next]){
 if(!g)return Infinity;
 // Integrate with a composite midpoint rule, no per-frame tape or physics copy.
 const n=Math.max(1,Math.ceil((g.s-q.s)/18));
 const stride=(g.s-q.s)/n;
 let t=0;
 for(let j=0;j<n;j++){
    const s=q.s+(j+.5)*stride,c=turnCourse(s);
    t+=stride/turnAdvance(curlFrame(s),c.x+q.dx,c.h+q.dh,c.sx,c.sh,0,0,q.speed);
 }
 return t;
}

// Where would the wing cross if this input were held? The last 1.6s
// are integrated, including a roll or brake already in progress.
function turnSight(q,word){
 const g=q.gates[q.next];
 if(!g)return null;
 const time=stampTime(q,g),active=time<1.63;
 let dx=q.dx,dh=q.dh,eta=time;
 if(active){
    const p=cloneTwin(q);
    for(let j=0;j<672&&p.next===q.next;j++){
       turnTick(p,j?word&32767:word);
    }
    const m=p.marks[q.next];
    if(m){dx=m.dx;dh=m.dh;eta=m.time-q.time;}
 }
 const gap=Math.hypot(dx-g.dx,dh-g.dh);
 return {g,active,eta,dx,dh,gap,on:gap<=g.r,centre:gap<=twinRules[q.level].inner};
}
