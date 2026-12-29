/* Wingmates. The existing five seals are the clock. A second rider
   crosses each one on the forecast tick, whether or not Tuck follows.
   Nothing here advances a wing, edits a seal or enters the save. */
const wingmateWindow=24;
function wingmatePlace(side,p,t){
 const wake=ss(.44,1.585,t),lift=ss(1.506,2.859,t),away=ss(2.783,4.171,t);
 const x=side*(3.443+.218*(1-wake)+.188*lift-.388*away);
 const y=-5.02+6.573*wake+.893*lift+.45*away+.246*Math.sin(6.416*t)*(1-away);
 const z=1.372-2.851*wake-.14*lift-.761*away;
 return {x:p.x+x,y:p.y+y,z:p.z+z};
}
function wingmatePoint(g,side){
 // Inside the rim, on the shoulder the pilot chose at dawn. The
 // offset lies in the plane of the gold seal even on a rising bend.
 const h=Math.hypot(g.nx,g.nz),r=side*g.r*.526;
 const up=g.r*.319;
 return {x:g.x+(-g.nz*r-g.nx*g.ny*up)/h,
    y:g.y+1.234+h*up,z:g.z+(g.nx*r-g.nz*g.ny*up)/h,tick:g.due};
}
function wingmateCourse(q,p,side){
 const first={...wingmatePlace(side,p,4.2),tick:0};
 const road=[first,...q.gates.map(g=>wingmatePoint(g,side))];
 const ends=road.length-1;
 for(let i=0;i<=ends;i++){
    const a=road[Math.max(0,i-1)],b=road[Math.min(ends,i+1)];
    const k=1/(b.tick-a.tick);
    road[i].slope={x:(b.x-a.x)*k,y:(b.y-a.y)*k,z:(b.z-a.z)*k};
 }
 return {q,side,road,paired:0,bits:0,latest:-1,turn:null,last:-1,final:road[ends].tick};
}
function wingmateAlong(w,n){
 const r=w.road;
 let i=1;
 while(i<r.length-1&&n>r[i].tick)i++;
 const a=r[i-1],b=r[i],ticks=b.tick-a.tick;
 const u=(n-a.tick)/ticks,v=1-u;
 const point=key=>u>1?b[key]+b.slope[key]*(n-b.tick):u<0?a[key]+a.slope[key]*n:
    lerp(a[key],b[key],ss(0,1,u))+u*v*ticks*(v*a.slope[key]-u*b.slope[key]);
 return {x:point('x'),y:point('y'),z:point('z')};
}
function wingmateScore(w,q){
 const i=q.next-1;
 if(!w||w.q!==q||i<0||i>=q.gates.length||w.last>=i)return false;
 w.last=i;
 const delta=q.tick-q.gates[i].due;
 if(!(q.bits&1<<i)||Math.abs(delta)>wingmateWindow)return false;
 w.paired++;w.bits|=1<<i;w.latest=q.tick;
 if(w.paired===3)w.turn=q.tick;
 return true;
}
function wingmateClock(q){
 return q.gates?q.tick+Math.max(0,(q.end-STEP)*120):q.armed;
}
// Class time stops on the finish line. The rim can keep unfolding
// while the result is up, without advancing a stopped clock.
function wingmateFlash(q){
 return Math.max(0,q.flash-Math.max(0,q.end-STEP));
}
function wingmateCue(w,n){
 const goal=w.road[w.q.next+1];
 if(!goal)return false;
 return Math.abs(goal.tick-n)<=wingmateWindow;
}
function wingmateTumble(w,n){
 return w.turn==null?0:ss(.044,1.148,(n-w.turn)*STEP);
}
function wingmateTravel(w,n,p){
 if(n===0)return wingmateClimb(w.side,p,4.2);
 const here=wingmateAlong(w,n),a=wingmateAlong(w,n-3),b=wingmateAlong(w,n+3);
 const dx=b.x-a.x,dz=b.z-a.z;
 const side=w.side,begin=ss(0,66,n),t=n*STEP;
 const yaw=Math.atan2(-dx,-dz);
 const pitch=Math.atan2(b.y-a.y,Math.hypot(dx,dz));
 const turn=wingmateTumble(w,n);
 const lift=Math.sin(turn*Math.PI);
 const age=(n-w.final)*STEP,finish=ss(.013,1.536,age);
 // Lift over a real wing in a crosswind. Heading stays tangent to
 // the road. Only the courier gets to change their own line.
 const gap=Math.hypot(here.x-p.x,here.z-p.z);
 const rise=ss(4.336,2.276,gap)*ss(-2.41,1.53,here.y-p.y+1)*ss(0,18,n);
 here.y+=rise*Math.max(0,p.y+4.266-here.y)+1.261*lift;
 here.y+=12.167*finish;
 const off=side*(.971*lift+6.824*finish);
 here.x+=Math.cos(yaw)*off;here.z-=Math.sin(yaw)*off;
 const start=wingmateClimb(side,p,4.2);
 return {at:here,side,
    yaw:lerp(start.yaw,yaw,begin)+side*.511*finish,
    pitch:lerp(start.pitch,pitch*.862+.116*Math.sin(t*4.216),begin)+.716*finish,
    bank:lerp(start.bank,.22*side*Math.sin(t*3.157),begin)-side*turn*TAU-.813*finish*side,
    span:lerp(start.span,side<0?2.984:3.531,ss(0,97,n))*ss(1.714,.921,age)*ss(45,26,gap),
    drive:lerp(start.drive,.36,begin)+lift*.617,
    glow:w.latest>=0?ss(.47,0,(n-w.latest)*STEP):start.glow*(1-begin),
    steer:lerp(start.steer,-.41*side*lift,begin)};
}
function wingmateClimb(side,p,t){
 const rise=ss(.358,1.359,t),look=ss(1.067,1.846,t)*ss(3.672,2.228,t);
 const reach=ss(2.461,4.162,t),blue=side<0;
 const span=blue?4.72-1.196*reach:3.428+.969*reach;
 return {side,at:wingmatePlace(side,p,t),span:span*ss(.461,1.162,t),
    yaw:side*((blue?2.831:2.271)*look+.427*(1-rise)),
    pitch:.15+(1-rise)*.833+.015*look+.094*Math.sin(t*4.373)*(1-reach),
    bank:side*((blue?.163:-.136)+(blue?.393:.225)*look-.294*reach),
    drive:.923-.69*rise+.37*reach,glow:.214+.326*look,steer:side*(.59*look-.184)};
}
