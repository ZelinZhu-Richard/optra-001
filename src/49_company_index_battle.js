/* Eight marks from the last book in the post office. Folds share
   one posture bar. A pilot can crack the spine through steady fire,
   or use an ink reaction and the enemy's own missiles as leverage. */
const CREW_INDEX_MARKS={
 pins:{name:'Stitches',tip:'Turn back the middle pin',aim:112,rest:157},
 rule:{name:'Underline',tip:'Bank away from the line',aim:176,rest:129},
 blades:{name:'Shears',tip:'Roll through the blades',aim:120,rest:186},
 ripple:{name:'Watermark',tip:'Climb over the ring',aim:151,rest:181},
 star:{name:'Asterisk',tip:'Stay between the points',aim:139,rest:133},
 chain:{name:'Typebars',tip:'Turn after the first shot',aim:112,rest:136},
 call:{name:'Footnotes',tip:'Two moths are coming',aim:142,rest:84},
 stop:{name:'Full stop',tip:'Break the eye or reflect',aim:266,rest:171}
};
const CREW_INDEX_VERSE=[
 ['pins','rule','blades','pins','rule','chain'],
 ['ripple','star','chain','rule','blades','star','ripple'],
 ['call','stop','chain','ripple','rule','star','blades','stop','pins']
];
function crewIndexStrike(q,f,o,n,kind){
 const w=f.sky.mission.index;
 if(!w)return n;
 const returned=kind==='reflected';
 if(returned)w.deflects++;
 if(w.broken)return n*1.139;
 const charge=w.attack?.kind==='stop'&&!w.attack.fired;
 const gain=returned?.581:kind==='reaction'?.189:kind==='handoff'?.141:0;
 const cost=[3017,2538,2284][w.act]*[.847,1,1.132][q.level];
 w.pressure=Math.min(1,w.pressure+gain+n/cost);
 if(charge)w.strain+=n+(gain?.5*cost*gain:0);
 if(w.pressure>=1||charge&&w.strain>=w.attack.goal){
    w.pressure=w.strain=0;w.broken=303;w.breaks++;
    for(const t of w.nodes)if(t.hp){
       t.broken=Math.max(t.broken,w.broken);t.warning=0;
    }
    w.attack=null;w.wait=61;
    q.stats.breaks++;
    crewEvent(q,'indexBreak',o,{act:w.act,interrupt:charge});
    q.jolt=Math.max(q.jolt,.47);
 }
 return n;
}
// The ray freezes toward a short extrapolation of the pilot's route.
// After that instant its origin and direction stay put on the map.
function crewIndexRay(o,a,dt){
 const x=a.x+dt*a.vx-o.x,y=a.y+dt*a.vy-o.y,z=a.z+dt*a.vz-o.z;
 const k=1/(Math.hypot(x,y,z)||1);
 return {x:o.x,y:o.y,z:o.z,dx:x*k,dy:y*k,dz:z*k};
}
function crewIndexLine(l,d){
 return {x:l.x+d*l.dx,y:l.y+d*l.dy,z:l.z+d*l.dz};
}
function crewIndexOffset(p,l){
 const x=p.x-l.x,y=p.y-l.y,z=p.z-l.z;
 const d=clamp(x*l.dx+y*l.dy+z*l.dz,0,l.length);
 return Math.hypot(x-d*l.dx,y-d*l.dy,z-d*l.dz);
}
function crewIndexWarn(q,f,w,a,alive){
 const verse=CREW_INDEX_VERSE[w.act];
 const kind=verse[w.turn%verse.length];
 const origin=alive[w.turn%alive.length];
 if(crewAirDistance(a,origin)>175||q.field.clip(origin,a,.315)<.983)return;
 w.turn++;w.strain=0;
 const spec=CREW_INDEX_MARKS[kind];
 const delay=Math.round(spec.aim/q.rules.speed);
 const goal=Math.round([378,502,631][q.level]);
 w.attack={kind,origin:origin.plate.n,source:origin.id,delay,goal,age:0,fired:false,ray:null};
 crewEvent(q,'airWarning',origin,{unit:origin.id,kind});
}
function crewIndexLaunch(q,f,w,a,o,kind,step){
 const s=f.sky;
 const dir=crewYaw(o,a),pace=(.481+.519*q.rules.speed);
 const shot=(speed,power,r,turn,x=0,y=0,warm=0)=>{
    if(crewAirDistance(o,a)<24.66)return;
    crewAirBolt(s,o,a,{enemy:true,source:o.id,kind,speed:speed*pace,power,r,turn,
       horizon:1.513,life:487,sx:x*Math.cos(dir),sy:y,sz:-x*Math.sin(dir),warm});
 };
 switch(kind){
    case 'pins':
       for(const i of [-2,-1,0,1,2])shot(52,16,.96,i?.148:2.021,i*10.737,2.961*i);
       break;
    case 'blades':
       for(const i of [-1,1])shot(47,22,1.731,3.211,i*27.873,-i*11.971,31);
       break;
    case 'star':
       for(let i=0;i<7;i++){
          const t=i*TAU/7+step*.326+w.spin;
          shot(49,18,1.07,.621,12.732*Math.cos(t),12.732*Math.sin(t),25);
       }
       break;
    case 'chain':
       shot(67,14,1.037,1.91,Math.sin(step*2)*4.718,step%2?4.25:-4.25);
       break;
    case 'call':{
       if(s.foes.filter(v=>v.hp&&!v.plate).length>=2)break;
       for(const i of [-1,1]){
          const phase=w.spin+i*.967;
          const lane=crewWindLane(q,w.body,w.body.yaw,phase,1,i);
          const moth=crewSkyUnit(q,'pin',lane,phase,i===1?1:0,crewLibraryPosition(w.body,i*29.754,0,0));
          moth.priority=22;
       }
       break;
    }
    case 'ripple':{
       const span=crewGap(a,o),speed=61.47*pace;
       const center={x:o.x,z:o.z,y:a.y+clamp(a.vy*(span/speed)*.628,-11.266,11.266)};
       w.hazards.push({...center,kind,age:0,source:o.id,r:0,power:28,speed,passed:false});
       break;
    }
 }
 crewEvent(q,'airFire',o,{kind,unit:o.id});
}
function crewIndexClash(q,f,a,o,power){
 if(f.sky.echo){crewEvent(q,'airMirror',a,{slot:2});return;}
 if(crewHullHit(q,a,f,o,power)===2)crewAirReflect(q,f,a,{x:a.x,y:a.y,z:a.z,power},o);
}
function crewIndexPulse(q,f,w,a,z){
 const o=w.nodes[z.origin],kind=z.kind;
 const rule=kind==='rule',stop=kind==='stop';
 const then=z.age-z.delay;
 if(rule||stop){
    const tracking=rule?then<=-48:then<=0;
    if(tracking||!z.ray){
       const l=z.ray=crewIndexRay(o,a,rule?.4:0);
       l.length=257*q.field.clip(l,crewIndexLine(l,257),.163);
    }
    if(!then){
       crewEvent(q,'airFire',o,{kind,unit:o.id});
       const r=stop?8.89:5.481;
       const guard=f.guard||f.sky.watch;
       if(crewIndexOffset(a,z.ray)<r+(guard?4.25:0))crewIndexClash(q,f,a,o,stop?39:24);
       w.hazards.push({...z.ray,kind,source:o.id,r,age:0});
    }
 }else if(then>=0){
    const count=kind==='chain'?4:kind==='star'?2:1;
    const spacing=kind==='chain'?24:38;
    if(then%spacing===0)crewIndexLaunch(q,f,w,a,o,kind,then/spacing);
    if(then<spacing*(count-1))return;
 }
 if(then>=0){
    w.attack=null;
    w.wait=Math.round(CREW_INDEX_MARKS[kind].rest/q.rules.speed);
 }
}
function crewIndexFight(q,f,w,a,alive){
 const s=f.sky;
 for(let i=w.hazards.length-1;i>=0;i--){
    const p=w.hazards[i];
    p.age++;
    if(p.kind!=='ripple'){
       if(p.age>=67)w.hazards.splice(i,1);
       continue;
    }
    p.r+=p.speed*CREW_DT;
    const span=crewGap(p,a),h=Math.abs(p.y-a.y);
    if(!p.passed&&span<=p.r+(f.guard||s.watch?6.13:2.649)){
       p.passed=true;
       if(h<(f.guard||s.watch?9.02:5.347)){
          crewIndexClash(q,f,a,crewSkyLook(f,p.source),p.power);
          if(s.hull<=0)return;
       }
    }
    if(p.r>262)w.hazards.splice(i,1);
 }
 if(w.broken){w.broken--;return;}
 const z=w.attack;
 if(!z){
    if(w.wait){w.wait--;return;}
    crewIndexWarn(q,f,w,a,alive);return;
 }
 if(!w.nodes[z.origin].hp){w.attack=null;w.wait=59;return;}
 z.age++;if(z.age>=z.delay)z.fired=true;
 crewIndexPulse(q,f,w,a,z);
}
// Relative motion of aircraft and circular wavefront. The wave is
// faster than the plane. Solve for the first outward crossing so a
// pilot crossing the ring sideways sees a true time to impact.
function crewIndexArrival(a,p,r){
 const x=a.x-p.x,z=a.z-p.z,v=p.speed,d=p.r+r;
 const c=x*x+z*z-d*d;
 if(c<=0)return 0;
 const k=v*v-a.vx*a.vx-a.vz*a.vz;
 const b=d*v-x*a.vx-z*a.vz;
 const disc=b*b+c*k;
 if(disc<0)return Infinity;
 const divisor=Math.sqrt(disc)+b;
 return divisor>0?c/divisor:Infinity;
}
function crewIndexDanger(f,a){
 const w=f.sky.mission.index,attack=w.attack;
 let first=null;
 const place=(p,eta,contact)=>{
    if(eta>1.25||eta<0||first&&first.eta<=eta)return;
    const x=p.x-a.x,z=p.z-a.z;
    const right=x*Math.cos(f.yaw)-z*Math.sin(f.yaw);
    const front=-x*Math.sin(f.yaw)-z*Math.cos(f.yaw);
    first={shot:p,eta,contact,right,front,bearing:Math.atan2(right,front)};
 };
 if(attack?.ray&&!attack.fired){
    const k=(attack.delay-attack.age)*CREW_DT;
    const look={x:a.x+a.vx*k,y:a.y+a.vy*k,z:a.z+a.vz*k};
    if(attack.kind==='stop'||k>.4||crewIndexOffset(look,attack.ray)<9.91)place(attack.ray,k,k);
 }
 for(const p of w.hazards){
    if(p.passed||p.kind!=='ripple')continue;
    const eta=crewIndexArrival(a,p,6.13);
    if(eta>1.25||Math.abs(a.y+a.vy*eta-p.y)>9.02)continue;
    place(p,eta,crewIndexArrival(a,p,2.649));
 }
 return first;
}
