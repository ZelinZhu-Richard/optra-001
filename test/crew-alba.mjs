import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {boot} from './core.mjs';

const C=crewBoot(),W=boot('2026-12-27',C),paper=W.quirePaper();
const {crewAlbaPose:pose,crewAlbaFrame:frame,crewAlbaPoint:point,crewAlbaUnder:under,
 crewAlbaSweep:hit,CREW_ALBA_LAP:T,CREW_ALBA_CUT:cut,crewLead:lead,CREW_KEY:K}=C;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const close=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,a+' / '+b);

test('the bird clears the island. Its folded sheet is isometric, invertible and continuous at the lap seam',()=>{
 const p=frame();
 let gap=Infinity;
 for(const bank of [1,0,-1]){
    assert.deepEqual(pose(frame(),0,bank),pose(frame(),T,bank));
    for(let i=0;i<T;i+=12){
       pose(p,i,bank);
       for(let k=0;k<cut.length;k++){
          const [x,a,b]=cut[k];
          const forward=point(p,x,a),back=point(p,x,b);
          close(dist(forward,back),b-a);
          if(k)close(dist(p.row[k-1],p.row[k]),x-cut[k-1][0]);
          for(const z of [a,b,.6*a+.4*b,.31*a+.69*b]){
             const u=point(p,x,z);
             const m=under(p,u.x,u.z);
             close(m.x,x);close(m.z,z);close(m.y,u.y);
             assert.ok(m.edge> -1e-8);
             gap=Math.min(gap,u.y-paper.skyline(u.x,u.z,2.5));
          }
          if(k){
             const n=C.crewAlbaNormal(p,k-1);
             assert.ok(n.y>.319);close(Math.hypot(n.x,n.y,n.z),1);
          }
       }
    }
 }
 assert.ok(gap>8,'clearance '+gap);
});

test('each of the 9,600 steps has an exact contact on a changing crease, even at the tip',()=>{
 const p=frame(),q=frame();
 for(let i=0;i<T;i++){
    pose(p,i,-1);pose(q,i+1,-1);
    const [x,a,b]=cut[i%cut.length],z=a+(b-a)*((i%5)/4);
    const r=point(p,x,z,.04),s=point(q,x,z,-.11),u=hit(p,q,r,s);
    assert.ok(u,'missed '+i);close(u.t,4/15);close(u.x,x);close(u.z,z);
    assert.equal(hit(q,p,s,r),null);
    const reverse=hit(q,p,s,r,0,false);
    close(reverse.t,11/15);close(reverse.x,x);close(reverse.z,z);
    assert.equal(hit(p,q,r,s,0,true,.235),null);
 }
});

test('a moving plane can cross twice with both endpoints clear, or three times in one frame',()=>{
 const times=(coeff,one)=>{
    const xs=[];
    C.crewAlbaCrossings(...coeff,1,one,t=>{xs.push(t);return false;});
    return xs.map(t=>Math.round(t*1e6));
 };
 assert.deepEqual(times([.16,-1,1,0],false),[200000,800000]);
 assert.deepEqual(times([.16,-1,1,0],true),[200000]);
 assert.deepEqual(times([-.08,.66,-1.5,1],false),[200000,500000,800000]);
 assert.deepEqual(times([-.08,.66,-1.5,1],true),[500000]);
 assert.deepEqual(times([0,0,0,0],false),[]);
 const p=pose(frame(),310);
 const x=39;
 const a=point(p,x,10.84,1.3),b=point(p,x,10.84,-1.3);
 assert.equal(hit(p,p,a,b),null);
 const c=point(p,x,5,1.3),d=point(p,x,5,-1.3);
 close(hit(p,p,c,d,.26).t,.4);
 close(hit(p,p,d,c,.26,false).t,.4);
});

function journey(x=0,z=0,clock=0,bank=0,front=0){
 const book=C.crewReadRecord({front});
 const q=C.crewCarbonBegin(paper,book,W.readCarbonLedger({visited:true,lead:front}),{x:0,y:paper.bed(0,187),z:187,yaw:0},{quiet:true});
 const foes=q.foes;q.foes=[];
 const w=C.crewAlbaWatch(q,clock,bank);
 C.crewAlbaBoard(q,lead(q),x,z);
 const go=(n,input={})=>{for(let j=0;j<n;j++)C.crewStep(q,typeof input==='function'?input(j):input);};
 return {w,q,go,foes};
}

test('eight couriers rotate through one fixed crease for a full lap without sliding a millimetre',()=>{
 const {q,w,go}=journey(26.83,3.46);
 const x=26.83,z=3.46;
 const passes=[K.sen,K.handoff,K.miri,K.handoff,K.orris,K.handoff,K.tuck,K.handoff];
 const seen=new Set();
 for(let j=0;j<T;j++){
    const tap=j%1200===31?passes[Math.floor(j/1200)]:0;
    go(1,{tap});
    const a=lead(q);
    seen.add(a.role);
    assert.ok(a.ground&&!!a.feather);
    assert.ok(dist(a,point(w.pose,x,z))<.001,'slip at '+j);
 }
 assert.equal(seen.size,8);assert.equal(w.landings,0);
 C.crewAlbaClose(q);
 assert.equal(q.field.floor,paper.floor);assert.equal(q.field.ground,C.crewQuireGround);
 assert.equal(lead(q).feather,null);
});

test('take-off inherits local speed and an ordinary jump comes back to the same wing',()=>{
 let up=-Infinity,down=Infinity,arrivals=0;
 for(let i=0;i<480;i+=16){
    const {q,go,w}=journey(18,1,i);
    const a=lead(q);
    go(1,{tap:K.jump});
    const from=point(w.last,18,1),to=point(w.pose,18,1);
    assert.ok(!a.ground);
    const dy=(to.y-from.y)*120;
    close(a.feather.lift,Math.max(-5.4,Math.min(32,dy)));
    go(1);up=Math.max(up,a.vy);down=Math.min(down,a.vy);
    close(a.x-to.x,to.x-from.x);close(a.z-to.z,to.z-from.z);
    go(260);
    if(a.ground&&a.feather&&w.landings===1)arrivals++;
 }
 assert.ok(up>13&&down<5&&down>2);
 assert.ok(arrivals>=26,'successful flights '+arrivals);
});

test('walk off an edge once, then open the wing and steer clear without a phantom landing',()=>{
 for(const [x,z,dx,dy] of [[0,0,0,1],[16,0,0,-1],[36,6,1,0],[41,9.5,1,0]]){
    const {q,go,w}=journey(x,z);const a=lead(q);
    let elapsed=0;
    while(a.ground&&elapsed++<244)go(1,{x:dx,y:dy,yaw:w.pose.yaw});
    assert.ok(!a.ground);go(30);
    go(1,{tap:K.jump});
    assert.ok(a.glide,'open '+x);
    assert.equal(w.landings,0);
    go(240);
    assert.equal(a.feather,null);
    assert.ok([a.x,a.y,a.z].every(Number.isFinite));
 }
});

function loose(t,x,z,u,v,alter=null,piercing=false){
 const {q,w,go}=journey(x,z,t,1,1);
 const o=C.crewFoe(q,'lance',0,0),a=lead(q);
 C.crewAlbaBoard(q,o,u,v);
 o.stun=10000;o.aware=true;q.focus=o.id;
 const hp=o.hp;
 a.yaw=C.crewYaw(a,o);
 const direct=C.crewSight(q,a,o,.09);
 if(!direct)assert.ok(C.crewCanAim(q,a,o));
 const b=C.crewShot(q,a,o,{power:17,kind:piercing?'pierce':'arrow',key:'light',guard:3},
    {speed:piercing?42:36,r:.19,life:143,steer:piercing?.41:3.81});
 const drift={...b.drift};
 C.crewArrows(q);
 for(let i=0;!b.dead&&i<146;i++){
    if(alter)alter(i,q,w,o);
    go(1);
 }
 assert.deepEqual(b.drift,drift);
 assert.ok(Math.hypot(drift.x,drift.y,drift.z)<.41);
 assert.ok(b.dead&&b.age<=143);
 return {direct,hit:o.hp<hp,age:b.age};
}

test('a bow can loft over a rising crease and shoot under a descending one',()=>{
 let blocked=0;
 for(const pair of [[0,6,0,-6],[2,5,24,-1],[18,2,4,2],[36,3.2,29,7],[22,0,33,4]]){
    for(let t=0;t<T;t+=160){
       const {hit,direct}=loose(t,...pair,null,!!(t%320));
       assert.ok(hit,'missed at '+t+' on '+pair);
       if(!direct)blocked++;
    }
 }
 assert.ok(blocked>12);
});

test('a late dodge still beats guidance and an unexpected upstroke stops a bolt',()=>{
 const a=loose(311,0,5,18,-3,(i,q,w,o)=>{if(i===44)C.crewAlbaBoard(q,o,18,1.83);});
 assert.equal(a.hit,false);
 const b=loose(612,18,2,4,2,(i,q,w)=>{w.bank=-1;});
 assert.equal(b.hit,false);assert.ok(b.age<10);
});
