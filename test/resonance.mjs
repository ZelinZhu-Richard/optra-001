import {boot} from './core.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const w=boot(),limits={nx:68,ny:43,nz:68,loss:.018,surface:false};
const mag=a=>a.reduce((t,x)=>t+x*x,0);

test('Pressure crosses 16 metres in eight solver steps and remains symmetric in open water',()=>{
 const g=w.makeResonator(()=>true,{nx:82,ny:81,nz:82,loss:0,surface:false});
 const e=w.emptyEcho(g),p={x:2,y:-158,z:2};
 assert(w.strikeEcho(e,p));
 const rows=Array.from({length:7},()=>[]);
 for(let f=0;f<62;f++){
    w.stepEcho(e);
    for(let j=0;j<7;j++){
       const h=(j+1)*16;
       const v=w.pressureAt(e,{...p,x:p.x+h});
       if(f<54){
          for(const [axis,sign] of [['y',1],['z',-1],['x',-1]]){
             const q=w.pressureAt(e,{...p,[axis]:p[axis]+sign*h});
             assert(Math.abs(v-q)<1e-6);
          }
       }
       rows[j].push(v);
    }
 }
 let last=0;
 rows.forEach((row,j)=>{
    const end=(j+1)*8+2,max=Math.max(...row.slice(0,end)),at=row.indexOf(max)+1;
    assert(max>.003);
    if(j>0)assert(Math.abs((at-last)/w.ECHO_HZ-16/w.ECHO_SPEED)<.045);
    last=at;
 });
});
test('A baffle casts a delayed sound shadow and sends a reflection to the pilot',()=>{
 const p={x:-26,y:-78,z:2},target={...p,x:22};
 function measure(halfWidth){
    const grid=w.makeResonator((x,y,z)=>!halfWidth||Math.abs(x)>3||Math.abs(z-2)>halfWidth,limits);
    const q=w.emptyEcho(grid);
    w.strikeEcho(q,p);
    const forward=[],back=[];
    for(let j=0;j<w.ECHO_FRAMES;j++){
       w.stepEcho(q);
       forward.push(w.pressureAt(q,target));
       back.push(w.pressureAt(q,p));
    }
    const when=forward.findIndex(v=>v>.0019)+1;
    return {when,energy:mag(forward.slice(0,25)),reflection:Math.max(...back.slice(17,31)),max:Math.max(...forward)};
 }
 const open=measure(0),low=measure(14),wide=measure(26),shut=measure(144);
 assert.equal(open.when,18);assert.equal(low.when,25);assert.equal(wide.when,35);
 assert(low.energy<open.energy*.02);assert(wide.energy<open.energy*1e-8);
 assert(wide.max>.0029);assert(wide.reflection>open.reflection*3);
 assert.equal(shut.max,0);assert.equal(shut.energy,0);
});
test('A wet cell has no dry neighbour across a sealed pocket or the free surface',()=>{
 const grid=w.makeResonator((x,y,z)=>y> -108&&Math.hypot(x,z)<91,limits);
 const q=w.emptyEcho(grid);
 assert(!w.strikeEcho(q,{x:0,y:-137,z:0}));assert.equal(q.frame,-1);
 assert(w.strikeEcho(q,{x:0,y:-37,z:0}));
 for(let j=0;j<w.ECHO_FRAMES;j++)w.stepEcho(q);
 assert.equal(w.pressureAt(q,{x:0,y:-126,z:0}),0);
 assert.equal(w.pressureAt(q,{x:920,y:3,z:40}),0);
 assert(mag(q.a)>0);
 w.stepEcho(q);
 assert.equal(q.frame,-1);assert(!q.a.some(Boolean)&&!q.b.some(Boolean)&&!q.ink.some(Boolean));
});
test('The pressure volume matches actual water, stone and echoes after a restart',()=>{
 const m=w.makeBasin();
 const tower=w.sinkColumn(m,-18,122,8,-6,'tower');
 const wall=w.sinkBlock(m,14,-18,147,10,12,6,Math.PI/3);
 for(const b of [tower,wall]){
    assert(!w.insidePage(m,b.x,b.y,b.z));
    const beyond=w.submergedFrame(b,0,0,b.w+1);
    assert(w.insidePage(m,beyond.x,beyond.y,beyond.z));
 }
 const g=w.acousticGrid(m);assert.equal(g,w.acousticGrid(m));
 assert.equal(g.n,576000);assert(g.active>100000&&g.active<g.n/5);
 for(let i=0;i<g.active;i+=171){
    const n=g.index[i],x=n%g.nx,z=Math.floor(n/g.slab),y=Math.floor(n%g.slab/g.nx);
    assert(w.insidePage(m,g.x0+(x+.5)*g.pitch,-(y-.5)*g.pitch,g.z0+(z+.5)*g.pitch));
 }
 const a=w.emptyEcho(g),b=w.emptyEcho(g),spot={x:-9.42,y:-13.9,z:178.21};
 assert(w.strikeEcho(a,spot));assert(w.strikeEcho(b,spot));
 for(let j=0;j<39;j++)w.stepEcho(a);
 for(let j=0;j<39;j++)w.stepEcho(b);
 assert.deepEqual(a.a,b.a);assert.deepEqual(a.ink,b.ink);
 assert(a.ink.some(Boolean));
 assert(a.a.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
});
test('The reverse of a journey reflects the coordinates and never joins a fast travel or rescue',()=>{
 const m=w.makeBasin();
 assert(w.basinFloor(m,0,-45)<-128);
 assert(w.basinFloor(m,0,187)>-36);
 const v=w.pressureTrace(m,[[0,0,187,'r'],[-5,12,171,'g'],[-5,16,167,'h',1],[15,17,147,'h'],[0,58,-50,'k'],[28,2,-68,'r']]);
 assert.equal(v.length,3);assert.equal(v[0].at(-1).x,5);assert.equal(v[1].at(-1).x,-15);
 for(const line of v)for(const [i,a] of line.entries()){
    assert(Math.abs(a.y-w.basinFloor(m,a.x,a.z)-1.18)<1e-6);
    if(i)assert(Math.hypot(line[i-1].x-a.x,line[i-1].z-a.z)<=1.380001);
 }
});

test('Each of 919 fish hears the local pressure and the moving school leaves the simulation unchanged',()=>{
 const d=w.beginSoundings(1225),other=w.beginSoundings(1225);
 w.spawnFry(d);
 const fish=d.fry.shoals.flatMap(g=>g.fish);
 assert.equal(fish.length,919);
 let responses=0,quiet=0,closest=3,resting=0;
 const hit={};
 for(let i=0;i<1320;i++){
    const key={drive:i>96&&i<902?1:0,ping:i===0||i===608,turn:i>507&&i<689 ? .4 : 0};
    w.soundingStep(d,key);w.soundingStep(other,key);
    if(i%4!==3)continue;
    for(const a of fish){
       assert(Number.isFinite(a.x+a.y+a.z+a.vx+a.vy+a.vz+a.hear));
       if(a.hear>.34)responses++;
       if(!a.hear)quiet++;
       if(i%16===3)closest=Math.min(closest,w.nearestStone(d.map,a,1.13,hit).d);
       if(i===1319&&Math.hypot(a.vx,a.vy,a.vz)<.3)resting++;
    }
 }
 assert.deepEqual(d.q,other.q);
 assert(responses>200&&quiet>100000);
 assert(closest>=.35,'Closest approach '+closest);
 assert(resting<60,'Resting '+resting);
});
