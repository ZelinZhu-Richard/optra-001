import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY;
test('all four couriers can walk the nine viaducts in both directions',()=>{
const f=C.crewBellwater();let ticks=0,arrived=0;
for(const road of f.roads)for(const d of [1,-1])for(const front of [0,1,2,3]){
 const a=d===1?road.p:road.q,b=d===1?road.q:road.p;
 const yaw=C.crewYaw(a,b);
 const start={...a,x:a.x+Math.sin(yaw)*4,z:a.z+Math.cos(yaw)*4,yaw};
 const end={...b,x:b.x-Math.sin(yaw)*3,z:b.z-Math.cos(yaw)*3};
 const q=C.crewNew({field:f,front,pos:start,stage:'field'}),h=C.crewLead(q);let n=0;
 for(;n<2490&&C.crewGap(h,end)>.1;n++){
    C.crewStep(q,{y:1,yaw:C.crewYaw(h,end)});ticks++;
    if(n>25&&C.crewGap(h,{x:h.ox,z:h.oz})<.001)break;
 }
 assert(C.crewGap(h,end)<=.1,road.way.tag+' blocked at '+h.x+','+h.z);
 assert(Math.abs(h.y-end.y)<.207);
 arrived++;
}

 assert.equal(arrived,72);
 assert(ticks>90000);
});
test('every district is safe at the bell and the wind ports are open to the sky',()=>{
 const f=C.crewBellwater();
 for(const p of f.stops){
    const h=f.floor(p.x,p.z);
    assert(Math.abs(h-p.y)<.15,p.name);
    assert(h>3.8);
 }
 for(const c of f.gusts){
    assert(f.floor(c.x,c.z)<Math.max(1,c.y+.28),'vent '+c.id);
    assert(f.lift(c.x,c.y+2,c.z,145)>9.46);
 }
});

test('climb from the inlet, round the overhang and gain the ridge in all eight bodies',()=>{
 const f=C.crewBellwater();
 for(const hand of [0,15])for(const front of [0,1,2,3]){
    for(const [x,z,y,yaw] of [[0,251,f.sea-.475,0],[-17,224,32,Math.PI]]){
       const q=C.crewNew({field:f,front,hand,pos:{x,y,z,yaw},stage:'field'}),a=C.crewLead(q);
       for(let t=0;t<1460;t++){
          C.crewStep(q,{y:1,yaw,held:K.jump});
          if(a.ground&&q.events.some(e=>e.type==='vault'))break;
       }
       assert.equal(f.solids[a.deck].kind,x?'tiles':'plaza');
       assert(Math.abs(f.floor(a.x,a.z)-a.y)<.14);
       assert(q.vigor>=1);
    }
 }
});
test('a broad underside stops a climb until the player releases, while kicking off permits flight',()=>{
 const f=C.crewBellwater();
 const q=C.crewNew({field:f,pos:{x:138,y:-1.2,z:136},stage:'field'}),h=C.crewLead(q);
 for(let t=0;t<711;t++)C.crewStep(q,{y:1,yaw:0,held:K.jump});
 assert(h.swim);assert.equal(q.events.filter(e=>e.type==='grip').length,1);
 C.crewStep(q);
 for(let t=0;t<76;t++)C.crewStep(q,{y:1,yaw:0,held:K.jump});
 assert(h.climb);
 C.crewStep(q,{held:K.jump,tap:K.evade});
 assert(!h.climb&&h.vy>5);
 for(let t=0;t<22;t++)C.crewStep(q,{yaw:Math.PI,y:1});
 C.crewStep(q,{tap:K.jump});
 assert(h.glide);
});
test('all eight harbour lifts rise with the tide and carry a rider to dry land',()=>{
 for(const t of [0,C.CREW_TIDE/2]){
    const f=C.crewBellwater({clock:t});
    for(const dock of f.quays){
       const s=f.solids[dock.deck];
       const offset=(dock.cycle-(t+dock.id*348+55)%dock.cycle)%dock.cycle;
       const clock=t+offset;
       f.sea=C.crewSeaAt(clock);C.crewMoveQuays(f,clock);
       const q=C.crewNew({field:f,clock,pos:{x:s.x,y:s.y,z:s.z},stage:'field'}),a=C.crewLead(q);
       assert.equal(a.deck,s.id);
       for(let i=0;i<dock.span+341;i++){
          C.crewStep(q);
          assert.equal(a.deck,s.id);assert(Math.abs(a.y-s.y)<.002);
       }
       for(let i=0;i<78;i++)C.crewStep(q,{x:-dock.side});
       assert(a.ground&&!a.swim&&a.y>=dock.y-.01&&a.deck!==s.id,dock.id+' landing');
    }
 }
});
