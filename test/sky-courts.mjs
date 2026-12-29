import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';

const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const fn=(f,name)=>read(f).match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
const kit=duelKit([
 read('60_look').match(/const fxAttr =[^]*?const setInst =.+/)[0],
 read('73_guardians').split('function paperEye(')[0],
 fn('15_stations','spar'),fn('15_stations','steppedSpire'),
 fn('74_first_light','sparkJunk'),read('74_first_sky'),
 read('74_edge'),read('74_storm_ink'),read('74_duel_floor'),read('74_duel_skies'),
 read('74_duel_fleet'),read('74_duel_lanterns'),read('74_duel_moons'),
 read('52_star_flight').match(/const starCount=.+/)[0],
 read('52_north').match(/const northCount=.+/)[0],read('52_north').match(/const northWords=.+/)[0],
 fn('83_duel_ui','dragonAddress'),
 `const duel={},tmpA=new THREE.Color(),tmpB=new THREE.Color();
   const sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight();
   scene.fog=new THREE.Fog(0x556677,128,1200);
   const tint=()=>({value:new THREE.Color()});
   const U={uNoise:{value:null},uSun:{value:new THREE.Vector3()},uSky0:tint(),uSky1:tint(),uSky2:tint(),uSunCol:tint()};
   const polarInk={value:0},polarClock={value:0};
   court.inlay=courtInlay(paper());
   function render(d,t=d.time,open=0,front=false){
      duel.d=d;
      court.root.position.fromArray(d.card.sky);
      camera.position.copy(court.root.position).add(new THREE.Vector3(3,2,11));
      camera.lookAt(court.root.position);
      camera.updateMatrixWorld();
      courtSky(d,t,open,front);
      scene.updateMatrixWorld(true);
      return skyCourts[d.index].home;
   }`
].join('\n'),['courtSail','courtChoir','courtNight','courtEave','courtCable','courtFlagship','courtBrass',
   'courtBeacon','courtPressHouse','dragonAddress','render','skyCourts','polarInk','polarClock']);
const {THREE}=kit;
test('the fleet, lanterns and six clocks are non-solid models beyond the fighting circle',()=>{
 for(const k of [kit.courtFlagship(),kit.courtPressHouse(false),kit.courtPressHouse(true),kit.courtBeacon(),
    kit.courtBrass(false),kit.courtBrass(true)]){
    assert.equal(k.solid,false);assert.ok(k.p.length>100&&k.p.every(Number.isFinite));
 }
 for(let j=0;j<144;j++){
    const t=3.136*j-3.24,turn=(j%17)/16,clear=+(j%19===0);
    const outside=(p,r)=>assert.ok(Math.hypot(p.x,p.z)>r&&Number.isFinite(p.y));
    for(let i=0;i<15;i++)outside(kit.courtSail(i,t,turn,clear),89);
    for(let i=0;i<3;i++)outside(kit.courtChoir(i,t,turn,clear),67);
    for(let i=0;i<6;i++)outside(kit.courtNight(i,t,turn),60);
    for(let i=0;i<9;i++){
       const a=kit.courtEave(i,t,turn),b=kit.courtEave((i+1)%9,t,turn);
       outside(a,62);
       for(const [u,h] of [[0,a],[1,b]]){
          const p=kit.courtCable(a,b,u,t);
          assert.ok(Math.hypot(p.x-h.x,p.z-h.z,p.y-h.top)<1e-9);
       }
       const c=kit.courtCable(a,b,.5,t);
       outside(c,54);assert.ok(c.y<(a.top+b.top)/2-8);
    }
 }
});
test('each word, perfect catch and bell lights only its own position, including split trips',()=>{
 const d=kit.newDuel(2,1);
 assert.equal(kit.dragonAddress(d),undefined);
 assert.equal(kit.dragonAddress(kit.newDuel(0,1),{lit:63}),undefined);
 const p=kit.courtNight(0,8,0);
 assert.ok(!p.echo&&!p.lit&&!p.gold);
 for(let lit=0;lit<64;lit++){
    const page={lit,gold:lit&42,echo:lit&51};
    const note=kit.dragonAddress(d,page);
    assert.equal(note.call.includes('Leave one light'),lit===63);
    assert.ok(!note.intro.includes('undefined'));
    for(let i=0;i<6;i++){
       const q=kit.courtNight(i,3,.292,page);
       for(const key of ['lit','gold','echo'])assert.equal(q[key],!!(page[key]&1<<i));
    }
 }
 assert.match(kit.dragonAddress(d,{lit:63},false).reply,/Will I see/);
 assert.match(kit.dragonAddress(d,{lit:63},true).reply,/I saw/);
});

function readSky(v){
 const instances=[],bones=[];
 v.root.traverse(m=>{
    if(m.isInstancedMesh){
       assert.ok(m.count>0&&m.count<=m.instanceMatrix.count);
       const matrix=new THREE.Matrix4();
       for(let j=0;j<m.count;j++){
          m.getMatrixAt(j,matrix);assert.ok(matrix.determinant()>0);
          instances.push(...matrix.elements);
       }
    }
    if(m.isBone)bones.push(...m.matrixWorld.elements);
    if(m.geometry)for(const name of ['position','centre','dip','letter']){
       const a=m.geometry.getAttribute(name);
       if(a)assert.ok(a.array.every(Number.isFinite));
    }
 });
 return {instances,bones};
}
test('one stage per guardian, all parented to the court, no writes to the book or duel',()=>{
 const k=kit.courtTest(false);
 assert.equal(k.skyCourts.length,0);
 k.journal.wick={north:{lit:63,echo:63,gold:42,rides:2,best:5}};
 const seen=[];
 for(const i of [2,0,1,0,2,1]){
    const d=k.newDuel(i,1);
    let ticks=0;
    for(const t of [-3.24,0,31.13,64.317,92.703]){
       d.b.phase=+(t>16);
       if(t>50){d.b.state='change';d.b.age=.93;}
       const prev=JSON.stringify([d,k.journal]);
       const v=k.render(d,t,t>60?.832:0);
       const sky=k.skyCourts[i];
       assert.equal(JSON.stringify([d,k.journal]),prev);
       if(!seen[i])seen[i]=sky;
       assert.equal(seen[i],sky);
       for(const item of k.skyCourts)if(item){
          assert.equal(item.root.parent,k.court.root);
          assert.equal(item.root.visible,item===sky);
       }
       const state=readSky(sky);
       assert.ok(state.instances.length>0);
       if(i===0){
          assert.equal(v.flags.used(),210);
          assert.ok(state.bones.length>0);
       }else if(i===1){
          assert.equal(v.lines.used(),144);
          assert.ok(v.lights.count>=63&&v.lights.count<=144);
       }else{
          assert.equal(v.lines.used(),288);
          for(let j=0;j<6;j++){
             assert.equal(v.phase.getX(j),1);
             assert.equal(v.phase.getY(j),j%2);
          }
       }
       assert.equal(k.polarClock.value,t);ticks++;
    }
    assert.equal(ticks,5);
 }
});
test('Calm holds the actual rigs, flying ships, rays, buildings and stars through both phases',()=>{
 const k=kit.courtTest(true);
 k.journal.wick={north:{lit:33,echo:1,gold:32}};
 for(const i of [0,1,2]){
    const d=k.newDuel(i,1);
    k.render(d,-1);
    const state=readSky(k.skyCourts[i]);
    for(const t of [1,17.74,122.53]){
       d.b.phase=1;
       d.events.push({type:'hit',x:4,z:3,t});
       k.render(d,t,t>70?1:0);
       assert.equal(k.polarClock.value,0);assert.equal(k.court.inlay.beat.value.w,0);
       assert.deepEqual(readSky(k.skyCourts[i]),state);
    }
 }
});
test('the inlay takes the last landing point from duel time, including a replay seek',()=>{
 const k=kit.courtTest(false),d=k.newDuel(2,1);
 const u=k.court.inlay.beat.value;
 d.events.push({type:'hit',x:.125,z:1,t:2},{type:'perfect',x:2,z:7,t:3},{type:'step',x:9,z:1,t:3.125});
 k.render(d,3.25);assert.deepEqual(u.toArray(),[2,7,.25,1]);
 k.render(d,4.25);assert.equal(u.w,0);
 k.render(d,3.125);assert.deepEqual(u.toArray(),[2,7,.125,1]);
 k.render(d,3.125,0,true);assert.equal(u.w,0);
});
