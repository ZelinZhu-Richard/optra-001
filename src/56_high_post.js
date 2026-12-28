/* Save the ink already in flight and the state of the mechanisms.
   A held key, a camera pose and unsent input do not belong to a save.
   Any invalid fragment is discarded independently of the main book. */
function dawnCopy(v){
 const g=dawnGame(),ok=solarInt;
 for(const [key,max] of Object.entries({tick:86400*120,start:86400*120,delay:91,cool:46,hit:6,shots:300000,white:6,fault:108})){
    if(!ok(v[key],0,max))return null;
    g[key]=v[key];
 }
 if(g.start>g.tick||g.white>g.hit||g.hit>g.shots||g.hit===6&&!g.delay||
    g.delay&&(!g.hit||g.fault)||g.tick<g.hit*72-g.delay)return null;
 if(v.bolt){
    const b=solarBoltCopy(v.bolt);
    if(!b||!g.shots||b.target!==-1||b.hit||b.inside||b.used||b.span>.69||
       distanceTo(b,highStops[1])>19||b.age>1.01)return null;
    g.bolt=b;
 }
 if(g.delay){
    const b=g.bolt;
    if(!b||b.tip!==b.span||b.blocked)return null;
    const t=g.tick-(91-g.delay)-(b.age-b.tip)*120;
    const q=dawnPlace({...g,hit:g.hit-1},t);
    if(!q.lit||distanceTo(q,solarArc(b,b.tip))>=.541)return null;
    g.pick=q;
 }
 return g;
}
function highCopy(v,p,road){
 if(v?.ride||v?.roam||v?.here===4){
    if(!p.free||road?.mask!==solarAll||!road.high||!validSpot([p.x,p.y,p.z])||
       !solarWithin(Math.hypot(p.vx,p.vy,p.vz),0,72))return {};
    if(v.roam)return roamCopy(v,p,road.high);
    return v.ride?nightCopy(v,p,road.high):supperCopy(v,p,road.high);
 }
 if(!v||!p.free||road?.mask!==solarAll||!road.high||
    !['ground','air','glide'].includes(p.state)||!solarInt(v.here,0,3))return {};
 const log=road.high,w=highStops[v.here],feet=solarFeet(v.feet);
 if(!feet||!solarWithin(Math.hypot(p.vx,p.vy,p.vz),0,72))return {};
 if(!(log.seen&1<<w.i)||distanceTo(w,p)>w.r+3.5||
    p.y<w.y-.5||p.y>w.y+10||horiz(p,w)>w.r+.3)return {};
 const h=highNew();
 h.here=w.i;
 if(v.game){
    if(!log.letter||v.game.kind!==w.i)return {};
    if(w.i===0)h.game=moraCopy(v.game,log);
    if(w.i===1)h.game=dawnCopy(v.game);
    if(w.i===2)h.game=quayCopy(v.game,p);
    if(w.i===3)h.game=belfryCopy(v.game,p);
    if(!h.game)return {};
 }else if(solarInt(v.reading,0,moraEndIndex()+moraEnding.length-1)){
    if(v.reading>=moraOpenIndex()){
       if(w.i||log.marks!==7||v.reading>=moraEndIndex()&&!log.mora?.wins)return {};
    }else if(v.reading<highLetters.length){
       if(w.i||horiz(p,w)>3.4&&horiz(p,highDesk(w))>3.34)return {};
    }else if(v.reading!==highLetters.length+w.i-1||!highMark(w.i,log))return {};
    h.reading=v.reading;
 }else return {};
 return {high:{...h,feet}};
}
function highLeaf(){
 if(!trip.high||!isAdventure()||!solarGround()||!solarSafe())return {};
 return highCopy({...trip.high,feet:P},{...P,free:true},journal.road);
}
function restoreHigh(s){
 const v=s.flight?.high,p=s.P;
 if(!v||!highOpen()||!solarGround()||!solarSafe()||trip.noon||P.fade>0)return;
 const h=highCopy(v,p,journal.road).high;
 if(!h)return;
 // The ordinary recovery path starts just above a safe surface. Check
 // the actual floor before resuming a grounded turn on this exact tick.
 if(h.ride){restoreNight(h,s);return;}
 if(h.roam){restoreRoam(h,s);return;}
 const w=h.here===4?supper:highStops[h.here];
 if(nearSurface(p.x,p.y+1.2,p.z,.324))return;
 if(p.state==='ground'){
    const depth=rayHit(p.x,p.y+.278,p.z,0,-1,0,.517);
    if(distanceTo(P,p)>.39||Math.abs(depth-.278)>.068||RAY.solid!==(w===supper?supperLand.land:highLand.group)||
       h.feet.ny<.537||Math.abs(p.y-w.y)>.26)return;
 }else if(p.state==='glide'){
    if(P.state!=='glide'||distanceTo(p,P)>.01)return;
 }else if(!h.game||p.y<w.y||p.y>w.y+9.78||horiz(p,w)>w.r||
    nearSurface(p.x,p.y+.449,p.z,.36))return;
 const {feet,...runtime}=h;
 Object.assign(P,{x:p.x,y:p.y,z:p.z,yaw:p.yaw,state:p.state,vx:p.vx,vy:p.vy,vz:p.vz},feet);
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT;
 trip.high=runtime;
}

function quayCopy(v,p){
 const g=quayGame(),a=quayEye(p);
 if(p.state!=='ground'||Math.abs(a.y)>.039||Math.abs(a.x)>7.62||a.z< -5.443||a.z>7.78)return null;
 for(const [key,limit] of Object.entries({tick:86400*120,plate:2,glued:325,stamp:86400*120,help:369,hints:99999,bright:7})){
    if(!solarInt(v[key],0,limit))return null;
    g[key]=v[key];
 }
 const mask=(1<<(g.plate+!!g.glued))-1;
 if(g.tick<g.plate*147||g.stamp>g.tick||g.bright&~mask||
    g.glued&&(g.help||g.plate<2&&g.glued>147||quayGap(quayPlates[g.plate],a)>1.37))return null;
 g.ready=v.ready===true;
 return g;
}

function belfryCopy(v,p){
 const g=belfryGame();
 for(const [k,max] of Object.entries({tick:86400*120,next:8,age:1100,grace:10,wait:181,
    cut:57,bright:9,misses:1e6,chain:9,retries:99,swings:1e6})){
    if(!solarInt(v[k],0,max))return null;
    g[k]=v[k];
 }
 g.passed=v.passed===true;g.perfect=v.perfect===true;
 if(g.tick<g.age||g.tick<g.next*52+g.age||g.chain>g.next+g.passed||g.retries>g.misses||
    g.bright>g.next+g.passed||g.passed&&!g.wait||g.perfect&&!g.passed||
    g.grace&&(g.wait||!highKnocks[g.next].high)||!!g.wait!==!!v.returning)return null;
 if(g.wait){
    const {x,y,z,tick}=v.returning;
    const max=g.passed?(g.next===8?181:(g.next+1)%3===0?108:52):111;
    if(!solarInt(tick,0,g.tick)||g.tick-tick+g.wait!==max||!validSpot([x,y,z])||
       horiz(highBelfry(),{x,z})>14||y!==belfryWave(g,p).start.y)return null;
    g.returning={x,y,z,tick};
 }
 return g;
}
