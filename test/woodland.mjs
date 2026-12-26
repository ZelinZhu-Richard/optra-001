import assert from 'node:assert/strict';
import test from 'node:test';
import {boot} from './core.mjs';
import {Bot} from './bot.mjs';
const W=boot();
test('Woodland boughs, leaves and branches use valid folds at both levels of detail',()=>{
 const kinds=new Set(W.COPSES.map(W.groveSpecies));
 assert.equal(kinds.size,W.treePalette.length);
 for(const k of kinds){
   const layers=W.treeSheets(k);assert.deepEqual(layers,W.treeSheets(k),'seeded');
   for(const [name,s] of Object.entries(layers)){
     assert.equal(s.solid,false);
     assert.ok(s.c.length<=500,name+' budget');
     assert.equal(s.c.length*9,s.p.length);
     assert.equal(s.c.length,s.h.length);
     for(const color of s.c)assert.ok(Number.isInteger(color)&&color>0&&color<=0xffffff);
     for(let i=0;i<s.p.length;i+=9){
       const [x,y,z,a,b,c,d,e,f]=s.p.slice(i,i+9);
       const area=Math.hypot((b-y)*(f-z)-(c-z)*(e-y),(c-z)*(d-x)-(a-x)*(f-z),(a-x)*(e-y)-(b-y)*(d-x));
       assert.ok(Number.isFinite(area)&&area>.00001,'fold '+k+' '+name+' '+i);
       assert.ok(Math.max(Math.abs(x),Math.abs(z))<.66&&y>=-.2&&y<1.15);
     }
   }
 }
});
function drop(q){
 return {...q,vx:0,vy:0,vz:0,age:0,life:10,phase:4,sink:1.2,spin:.8,pitch:0,yaw:0,roll:.42,rest:true};
}
test('A leaf can settle, lift off with Tuck’s grate and return in a shower',()=>{
 const b=drop(W.GRATE);b.y+=.036;
 W.moveFolioLeaf(b,.016,0);assert.ok(b.rest);W.currents[0].heat=6;
 for(let j=0;j<45;j++)assert.ok(W.moveFolioLeaf(b,1/60,j/60));
 assert.ok(b.y>W.GRATE.y+2&&!b.rest);
 W.currents[0].heat=0;
 W.setWX({key:'shower',wind:[{t:0,a:1.2,u:.1},{t:9999,a:1.2,u:.1}],rain:[{t0:0,t1:200,k:1}],salt:3,tune:[]});
 W.readWeather(15);
 for(let j=0;j<480;j++){
   W.moveFolioLeaf(b,1/60,j/60+1);
   assert.ok(b.y>=Math.max(W.groundAt(b.x,b.z),W.waterAt(b.x,b.z)));
 }
 assert.ok(b.rest);
 for(let j=0;j<90;j++)W.moveFolioLeaf(b,1/60,j/60+10);
 assert.equal(W.moveFolioLeaf(b,.01,12),false);
});
test('Running through fallen leaves disturbs them without touching the courier or terrain',()=>{
 const b=drop(W.GRATE);b.y+=.05;
 W.P.x=b.x;W.P.y=b.y;W.P.z=b.z;W.P.vx=W.P.speed=6;
 const snapshot=JSON.stringify(W.snapshot());
 W.moveFolioLeaf(b,.08,0);
 assert.ok(!b.rest&&b.vy>0&&b.vx>0);
 assert.equal(JSON.stringify(W.snapshot()),snapshot);
});

test('Cottage thresholds follow their local slopes. All lamps, windows and tiles form complete folds.',()=>{
 const V=boot();
 assert.equal(V.HOMES.length,57);
 assert.equal(V.WINDOWS.length,690);
 const sheet=new V.Sheet(false);
 for(const home of V.HOMES){
   assert.equal(home.doors.length,2);
   for(const door of home.doors){
     const gap=door.y-V.groundAt(door.x,door.z);
     assert.ok(Math.abs(gap-.045)<1e-6,'sill '+home.seed);
     assert.ok(door.sill+home.scale*2.28<home.h);
   }
   V.dressHome(sheet,home);
 }
 assert.equal(V.eaveLamps.length,114);
 assert.ok(V.eaveLamps.flat().every(Number.isFinite));
 assert.ok(V.WINDOWS.flat(2).every(Number.isFinite));
 assert.equal(sheet.c.length*9,sheet.p.length);
 assert.ok(sheet.c.length<90000);
 for(let i=0;i<sheet.p.length;i+=9){
   const [x,y,z,a,b,c,d,e,f]=sheet.p.slice(i,i+9);
   const area=Math.hypot((b-y)*(f-z)-(c-z)*(e-y),(c-z)*(d-x)-(a-x)*(f-z),(a-x)*(e-y)-(b-y)*(d-x));
   assert.ok(Number.isFinite(area)&&area>.000001,'triangle '+i/9);
 }
});

test('Fire landing to the upper wall follows a walkable lane through the western village',()=>{
 for(const sprint of [false,true]){
    const b=new Bot('2027-08-27'),{W,P}=b,stones=W.westernStones;
    assert.equal(stones.length,36);
    for(const {x,y,z} of stones){
       assert.ok(!W.nearSurface(x,y+1.14,z,1.01));
       assert.ok(!W.enclosedByHome(x,y,z));
       assert.ok(y>59.5&&y<60.6);
    }
    Object.assign(P,stones[0],{state:'ground'});b.idle(.44);
    assert.ok(b.path(stones.slice(1).map(q=>[q.x,q.z]),{tol:.67,sprint}));
    assert.equal(b.S.falls,0);assert.ok(W.clock<13);
 }
});

test('Dog-Ear binding follows the arch, has nondegenerate facets and leaves the solid sheet intact',()=>{
 const s=new W.Sheet().at(7,2,8,1.5),m=s.m;
 W.bindDogEar(s);
 assert.equal(s.m,m);assert(s.solid);
 assert(s.c.length>300&&s.c.length<2300);
 assert.equal(s.c.length*9,s.p.length);
 const {x:X,y:Y,z:Z,yaw}=W.DOGEAR,co=Math.cos(yaw),si=Math.sin(yaw);
 for(let i=0;i<s.p.length;i+=9){
    const [x,y,z,a,b,c,d,e,f]=s.p.slice(i,i+9);
    const area=Math.hypot((b-y)*(f-z)-(c-z)*(e-y),(c-z)*(d-x)-(a-x)*(f-z),(a-x)*(e-y)-(b-y)*(d-x));
    assert(Number.isFinite(area)&&area>.00001,'fold '+i);
    assert(Math.abs((x-X)*co-(z-Z)*si)<12);
    assert(y-Y>=-1.3&&y-Y<=28.3);
    assert(Math.abs((x-X)*si+(z-Z)*co)<4.4);
 }
});
