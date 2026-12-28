/* The Last Belfry. Each knock starts at the foot of one of the actual
   towers. It strikes on crossing the courier, not on a scripted frame.
   A missed knock repeats. Every set of three rings one more bell. */
const highKnocks=[
 // tower, raised wave, anticipation, time to the centre
 [0,0,98,179],[0,0,39,158],[0,1,94,166],
 [1,1,57,153],[2,0,33,159],[1,1,42,126],
 [2,0,28,136],[1,1,37,110],[0,1,53,125]
].map(([bell,high,wind,reach],i)=>({bell,high:!!high,wind,reach,i}));
const highBelfry=()=>highStops[3];
const inBelfry=()=>trip.high?.game?.kind===3;
function belfryGame(){
 return {kind:3,tick:0,next:0,age:0,grace:0,wait:0,cut:0,passed:false,perfect:false,
    bright:0,misses:0,chain:0,retries:0,swings:0,returning:null};
}
function belfryWave(g,p=P){
 const w=highBelfry(),q=highKnocks[g.next];
 const h=highHouses[3][q.bell];
 const x=w.x+h.x,z=w.z+h.z,y=w.y+(q.high?1.164:.24);
 const start={x,y,z};
 const d=Math.hypot(h.x,h.z);
 const speed=d/(q.reach+(g.retries>=2?42:0));
 const r=Math.max(0,g.age-q.wind)*speed,dist=horiz(p,start);
 const until=q.wind+dist/speed-g.age;
 const yaw=Math.atan2(p.x-x,p.z-z);
 const ready=q.high?until<=32&&until>=-9:until<=71&&until>=16;
 const rise=p.y-w.y;
 const jumping=rise>.479&&(p.state==='air'||p.state==='glide');
 const guard=g.cut>0&&g.cut<=(g.retries>=2?47:37)&&rise<2.607;
 return {q,h,start,d,speed,r,dist,until,yaw,ready,jumping,guard,rise};
}
function belfryStrike(g){
 if(g.cut)return;
 g.cut=1;g.swings=Math.min(1e6,g.swings+1);
 onHigh('swing',highBelfry(),g);
}
function belfryHit(g,a,pass){
 g.passed=pass;
 g.perfect=pass&&(a.q.high?g.cut>=7&&g.cut<=26&&!g.grace:a.rise>=1.077&&P.state==='air');
 g.grace=0;
 g.wait=pass?(g.next===highKnocks.length-1?181:(g.next+1)%3===0?108:52):111;
 g.returning={x:P.x,y:a.start.y,z:P.z,tick:g.tick};
 if(pass){
    if(g.perfect)g.bright++;
    g.chain++;g.retries=0;
    onHigh(a.q.high?'return':'over',highBelfry(),g);
 }else{
    g.misses=Math.min(1e6,g.misses+1);g.chain=0;g.retries=Math.min(99,g.retries+1);
    onHigh('repeat',highBelfry(),g);
 }
}
function belfryStep(h,g,w){
 const slash=IN.grab||IN.slash;
 IN.grab=IN.slash=IN.cast=IN.wing=0;
 if(g.cut&&++g.cut>57)g.cut=0;
 if(g.wait){
    if(!--g.wait){
       if(g.passed&&++g.next===highKnocks.length){
          const log=highLog();
          log.chime=Math.min(log.chime||g.tick,g.tick);
          highSeal(h,w,!g.misses&&g.bright>=6);
          return;
       }
       g.passed=g.perfect=false;
       g.age=g.grace=0;g.returning=null;
    }
    return;
 }
 g.age++;
 const a=belfryWave(g);
 if(g.age===1||g.age===a.q.wind)onHigh(g.age===1?'tell':'knock',w,g);
 if(P.state==='ground'&&Math.abs(IN.x)+Math.abs(IN.y)<.177)P.yaw+=angDiff(a.yaw,P.yaw)*(1-Math.exp(-STEP*9));
 if(slash)belfryStrike(g);
 if(g.grace){
    if(g.cut&&g.cut<=12&&a.rise<2.607&&P.state!=='glide')belfryHit(g,a,true);
    else if(!--g.grace)belfryHit(g,a,false);
    return;
 }
 if(a.until>0)return;
 if(!a.q.high){
    belfryHit(g,a,a.jumping);
 }else if(a.guard&&P.state!=='glide'){
    belfryHit(g,a,true);
 }else g.grace=10;
}
