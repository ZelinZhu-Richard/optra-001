import {boot} from './core.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const w=boot();
w.openVillages();

test('Every pair of public stops is connected on the folded surface',()=>{
 let pairs=0;
 for(const [r] of w.wards.entries()){
    const district=w.streetAt(r);
    assert(district.nodes.length>60);
    assert.equal(new Set(district.ports).size,6);
    for(const goal of district.ports)for(const origin of district.ports){
       if(goal===origin)continue;
       let a=origin;
       const route=w.walkRoute(a,goal);
       assert(route.length&&route.length<80);
       for(const e of route){
          assert(a.links.includes(e));
          assert.equal(w.laneDanger(e),0);
          assert(e.to.main&&e.d<2.89);
          a=e.to;
       }
       assert.equal(a,goal);pairs++;
    }
 }
 assert.equal(pairs,300);
});
test('The route goes around a new fire, refuses an impassable destination and returns after the flames clear',()=>{
 const [a,b]=w.streetAt(0).ports;
 const first=w.walkRoute(a,b),e=first[first.length>>1];
 for(const cell of e.cells)w.cFire[cell]=1;
 const detour=w.walkRoute(a,b);
 assert(detour.length>first.length);assert.equal(detour.at(-1).to,b);
 assert(detour.every(k=>w.laneDanger(k)!==2));
 w.cFire[b.cell]=1;
 assert.equal(w.walkRoute(a,b).length,0);
 w.cFire[b.cell]=0;for(const cell of e.cells)w.cFire[cell]=0;
 assert.deepEqual(w.walkRoute(a,b).map(e=>e.to.id),first.map(e=>e.to.id));
});
test('A pedestrian can reverse on a footpath while a grass fire spreads',()=>{
 const p=w.startVillage(w.townsfolk[0]);
 const route=w.walkRoute(p.at,w.streetAt(0).ports[1]);
 const e=route.find(l=>l.to.cell!==l.a.cell||l.to.cell!==l.b.cell);
 p.at=e.a===e.to?e.b:e.a;p.next=e;p.walked=.71;
 p.rest=0;
 w.watchResident(p,[p],.1);
 const {x,y,z}=p,origin=p.at,dest=p.next.to;
 w.cFire[dest.cell]=1;
 w.watchResident(p,[p],.1);
 assert.equal(p.next.to,origin);
 assert(Math.hypot(x-p.x,y-p.y,z-p.z)<.46);
 assert(Math.hypot(x-origin.x,z-origin.z)>Math.hypot(p.x-origin.x,p.z-origin.z));
 w.cFire[dest.cell]=0;
});
test('Residents keep to dry ground, share crossings and shelter in showers',()=>{
 w.closeVillages();w.openVillages();
 let rain=0,shade=0,umbrellas=0;
 for(let t=0;t<4720;t++){
    w.readWeather(t*.1);w.stepVillages(.1);
    for(const g of w.village.groups)for(const p of g){
       const {x,y,z}=p;
       if(w.SKY.rain>.5){rain++;if(p.at.roof)shade++;if(p.umbrella>.65)umbrellas++;}
       assert.equal(w.groundAt(x,z),y);
       assert(w.waterAt(x,z)<y);
       assert(!w.nearSurface(x,y+.54,z,.34)&&!w.nearSurface(x,y+1.36,z,.36));
       assert(!w.enclosedByHome(x,y,z));
       assert(Math.hypot(x-p.ox,y-p.oy,z-p.oz)<.45);
       for(const q of g)if(q!==p)assert(Math.hypot(x-q.x,y-q.y,z-q.z)>1.2);
    }
 }
 assert(rain>0&&shade>.19*rain&&umbrellas>.15*rain);
 assert(w.village.all.every(p=>p.arrivals>=6));
});
test('Saves restore a validated edge and distance for every neighbour, including moving ones',()=>{
 w.readWeather(0);w.closeVillages();w.openVillages();
 for(let i=0;i<72;i++)w.stepVillages(.1);
 const {village:v}=w;
 assert(v.all.some(p=>p.next));
 const before=v.all.map(p=>[p.x,p.y,p.z,p.at.id,p.next?.to.id]);
 const packed=w.packJourney(w.snapshot());
 assert(packed.length<16000);assert(w.loadRecord(w.unpackJourney(packed)));
 assert.equal(v.all.length,30);
 for(let i=0;i<v.all.length;i++){
    const [x,y,z,id,next]=before[i],q=v.all[i];
    assert(Math.hypot(x-q.x,y-q.y,z-q.z)<1e-8);
    assert.equal(q.at.id,id);assert.equal(q.next?.to.id,next);
 }
 const bad=w.recordCopy(w.snapshot());
 bad.walkers[0]=[999,82,Infinity,1,-99,NaN,null,2,235,4,Array(100).fill(2)];
 bad.walkers[1]=['hello'];bad.walkers[3]=null;bad.walkers[5]={};
 assert(w.loadRecord(bad));
 assert.equal(v.all[0].at,w.streetAt(0).ports[0]);
 assert.equal(v.all[1].at,w.streetAt(0).ports[1]);
 for(const p of v.all)assert(p.at.main&&Number.isFinite(p.x+p.y+p.z+p.walked));
 const old=w.recordCopy(w.snapshot());
 delete old.walkers;
 assert(w.loadRecord(old));assert.equal(v.awake,false);
 w.openVillages();assert.equal(v.all.length,30);
 w.makePostcard(3);assert.equal(v.awake,false);
});

test('Conflicting reservations reset only the affected neighbourhood on restore',()=>{
 w.closeVillages();w.openVillages();
 w.readWeather(0);
 for(let i=0;i<98;i++)w.stepVillages(.1);
 const saved=w.snapshot();
 const fresh=w.streetAt(0),cells=fresh.nodes;
 const pairs=new Map();let cross;
 for(const {a,b} of fresh.edges){
    if(a.i===b.i||a.j===b.j)continue;
    const key=[a.i+b.i,a.j+b.j].join(',');
    if(pairs.has(key)){cross=[a.id,b.id,...pairs.get(key)];break;}
    pairs.set(key,[a.id,b.id]);
 }
 assert(cross&&new Set(cross).size===4);
 const [a,b,c,d]=cross;
 const spare=cells.find(q=>!cross.includes(q.id)).id;
 const rest=w.village.all.slice(3).map(p=>[p.x,p.y,p.z]);
 assert(rest.length===27);
 for(const [x,y,u,v] of [[a,-1,a,-1],[a,b,b,a],[a,b,b,-1],[b,-1,a,b],[a,b,c,d]]){
    const bad=w.recordCopy(saved);
    bad.walkers[0]=[x,y,.5,13];bad.walkers[1]=[u,v,.5,13];bad.walkers[2]=[spare,-1,0,13];
    assert(w.loadRecord(bad));
    const g=w.village.groups[0];
    for(const [i,p] of g.entries()){
       assert.equal(p.at,fresh.ports[i]);assert.equal(p.next,null);
       assert.equal(w.village.all[i],p);assert(p.rest<6);
    }
    assert.deepEqual(w.village.all.slice(3).map(p=>[p.x,p.y,p.z]),rest);
 }
});
