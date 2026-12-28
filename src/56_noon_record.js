/* Optional live leaf in the island book. Only a free courier over the
   dial can carry a fight across a reload. Invalid or future leaves drop
   the encounter without sacrificing the rest of the adventure. No live
   scene references, arbitrary keys or executable commands are stored. */
const noonFootFields=['nx','ny','nz','airT','cool','rest','jbuf','coy','speed','step','safeT','push','flare','bank','heat','scorch'];
function noonLeaf(){
 const n=trip.noon;
 if(!n||!isAdventure()||noonEnded(n)||P.on||P.carry||P.match>0||P.burning||P.fade>0)return {};
 const feet={tired:P.tired,stun:P.stun,squash:P.squash||0,roost:trip.roost,jumped:!!P.jumped,feathered:P.feathered};
 for(const k of noonFootFields)feet[k]=P[k];
 return copyNoon({n,feet},P);
}
function copyNoon(v,p){
 const u=v?.n;
 if(!u||u.version!==1||!Number.isInteger(u.level)||!noonRules[u.level]||
    !['entry','fight','turn'].includes(u.scene)||!Number.isInteger(u.act)||u.act<0||u.act>2||
    u.scene==='entry'&&u.act!==0||u.scene==='turn'&&u.act===2||
    !['ground','air','glide'].includes(p.state)||horiz(p,noonDial)>30||p.y>42||p.y<-.6||
    ![p.x,p.y,p.z,p.vx,p.vy,p.vz,p.stam,p.dive,p.yaw].every(Number.isFinite)||
    Math.hypot(p.vx,p.vy,p.vz)>67||Math.abs(p.yaw)>1e5)return {};
 const n=freshNoon(u.level),ok=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
 const integer=(x,hi)=>Number.isInteger(x)&&x>=0&&x<=hi;
 const numbers=(from,to,keys,lo,hi)=>{
    for(const k of keys){
       if(!ok(from?.[k],lo,hi))return false;
       to[k]=from[k];
    }
    return true;
 };
 n.act=u.act;n.scene=u.scene;
 if(!integer(u.life,noonLife(n))||(u.life===0)!==(u.scene==='turn')||!integer(u.coat,noonRule(n).coat)||!u.coat||
    !integer(u.turn,1e5)||!integer(u.stock,9)||!integer(u.streak,999999)||!ok(u.charge,0,noonMax)||
    !ok(u.bow,0,1.05)||u.knots!==n.act+(n.scene==='turn'?1:0)||
    !numbers(u,n,['life','coat','turn','charge','stock','knots','streak'],0,999999)||
    !numbers(u,n,['age','time','seconds'],0,86400)||
    !numbers(u,n,['shock','slow','reel','glow','ring','wait','bow','kick','pulse','shower','grace','step','far','warning'],0,2)||
    !ok(u.next,-.1,2))return {};
 const length=noonCount(n.level,n.act+1)-n.life;
 n.chimes=noonChimes(u.chimes,n.level,length,Math.round(n.seconds/STEP))?u.chimes.slice():null;
 n.next=u.next;n.wrong=typeof u.wrong==='string'&&Object.hasOwn(noonAttacks,u.wrong)?u.wrong:'';
 for(const k in n.stats){
    if(!integer(u.stats?.[k],999999))return {};
    n.stats[k]=u.stats[k];
 }
 if(u.move){
    const m=u.move;
    if(n.scene!=='fight'||typeof m.kind!=='string'||!Object.hasOwn(noonAttacks,m.kind)||Math.abs(m.side)!==1||
       !Number.isInteger(m.side)||!integer(m.sent,7)||!integer(m.hit,7))return {};
    const spec=noonAttacks[m.kind],rule=noonRule(n);
    const wind=spec.wind*rule.wind,active=spec.active/rule.pace,span=wind+active+spec.rest/rule.pace;
    const attack=n.move={kind:m.kind,wind,active,span,side:m.side,teeth:[],elapsed:m.elapsed,hit:m.hit,sent:m.sent};
    if(!numbers(m,attack,['x','z','ox','oz'],-350,350)||horiz(m,noonDial)>39||
       !ok(m.elapsed,0,span)||!Array.isArray(m.teeth)||m.teeth.length>3||
       (m.kind==='teeth')!==!!m.teeth.length)return {};
    for(const point of m.teeth){
       const q={};if(!numbers(point,q,['x','z'],-350,350)||horiz(q,noonDial)>39)return {};
       attack.teeth.push(q);
    }
 }
 if(u.dash){
    const d=n.dash={returned:u.dash.returned===true};
    if(!numbers(u.dash,d,['x','y','z','dx','dz','t'],-350,350)||horiz(d,noonDial)>39||!ok(d.t,0,.57)||
       Math.abs(Math.hypot(d.dx,d.dz)-1)>.00001)return {};
 }
 if(!Array.isArray(u.flying)||u.flying.length>14||!Array.isArray(u.flecks)||u.flecks.length>16)return {};
 for(const b of u.flying){
    const q={kind:b?.kind,high:b?.high===true};
    if(typeof q.kind!=='string'||!Object.hasOwn(noonKinds,q.kind)||!numbers(b,q,['x','y','z','tx','ty','tz'],-350,350)||
       !numbers(b,q,['ax','ay','az','vx','vy','vz'],-575,575)||!numbers(b,q,['age','span'],0,1.5)||
       q.age>q.span+.14||q.span<.09)return {};
    if(!Array.isArray(b.trail)||b.trail.length>18)return {};
    q.trail=[];
    for(const p of b.trail){
       if(!Array.isArray(p)||p.length!==3||![p[0],p[1],p[2]].every(x=>ok(x,-350,350)))return {};
       q.trail.push([p[0],p[1],p[2]]);
    }
    n.flying.push(q);
 }
 for(const f of u.flecks){
    const q={kind:f?.kind};
    if(typeof q.kind!=='string'||!Object.hasOwn(noonKinds,q.kind)||!numbers(f,q,['x','y','z'],-350,350)||
       !ok(f.age,0,.91)||!integer(f.damage,6))return {};
    n.flecks.push({...q,age:f.age,damage:f.damage});
 }
 const a=v.feet,feet={tired:!!a?.tired,jumped:+!!a?.jumped,feathered:!!a?.feathered};
 if(!numbers(a,feet,noonFootFields,-1e9,1e9)||!ok(a.roost,0,.31)||!ok(a.stun,-.02,1.31)||!ok(a.squash,0,1)||
    Math.hypot(a.nx,a.ny,a.nz)>1.11||!ok(a.jbuf,-1e9,.14)||!ok(a.coy,-1e9,.2)||
    !ok(a.flare,0,1)||!ok(a.bank,0,bankSeconds)||!ok(a.speed,0,100)||
    !ok(a.heat,0,2)||!ok(a.scorch,0,2))return {};
 feet.roost=a.roost;feet.stun=a.stun;feet.squash=a.squash;
 return {noon:{n,feet}};
}
function restoreNoon(s){
 const a=s.P,r=s.noon;
 if(!r||!a.free||!isAdventure()||!canFace()||onSilkLine()||s.flight?.silk||s.flight?.returnSail||
    s.book?.ferry?.away||s.book?.deep?.active||s.book?.carbon?.active||s.couriers?.active||
    caravan.duty||caravan.rider||trip.firefly||enclosedByHome(a.x,a.y,a.z))return;
 const floor=noonCoast(a.x,a.z);
 if(a.y<floor-.15||a.state==='ground'&&a.y>floor+.35||nearSurface(a.x,a.y+1.11,a.z,.31))return;
 const {roost,...feet}=r.feet;
 Object.assign(P,feet,{x:a.x,y:a.y,z:a.z,vx:a.vx,vy:a.vy,vz:a.vz,dive:a.dive,state:a.state,stam:clamp(a.stam,0,P.max)});
 STAT.breakLine=s.S.breakLine;STAT.trackT=s.S.trackT;
 trip.noon=r.n;trip.beaten=s.flight?.beaten===true;trip.roost=roost;
 // A fold is accepted after rookBeat on this tick. Keep the last lifted
 // pose for the intervening frame, even on the way back to free fall.
 trip.beat=trip.beaten?clamp(s.flight?.beat||0,0,beatSpan):0;
 IN.cam=noonDirection(r.n);IN.pitch=.04;
}
