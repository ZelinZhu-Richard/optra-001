import {strict as assert} from 'node:assert';
import test from 'node:test';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const W=boot(),{STEP,P,unsent,otherBeat}=W;
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const F=rigBoot({
 terrain:W,
 source:[
    'const {P,STEP,unsent,otherLine,otherFirst,otherCycle,otherBeat,paperBird,sheetSpot,groundAt,trip}=terrain;',
    read('60_look').match(/^const M4 = .+\nconst setInst = .+/m)[0],
    read('52_upstroke'),read('72_court').split('function flatModel')[0],
    read('74_storm_ink'),read('74_first_kindred'),read('74_first_sky'),
    read('74_wick_comet').match(/function wickStitch[^}]+}/)[0],
    read('74_other_ink'),read('74_other_wing'),
    read('81_other_wing').split('onOtherWing=')[0],
    `const camera=new THREE.PerspectiveCamera(59,1,.09,998),scene=new THREE.Scene();
     scene.fog=new THREE.Fog(0xffffff,1,500);
     const CAM={},wingGlass={active:false},mode='play';
     const model=(s,o,r)=>{const m=new THREE.Mesh(sheetGeo(s),new THREE.MeshBasicMaterial());r.add(m);return m;};
     const U={uNoise:{},uSun:{value:crewV(0,1,0)},uDusk:{value:.19}};
     for(const name of ['uSky0','uSky1','uSky2','uSunCol'])U[name]={value:new THREE.Color()};
     const tmpA=new THREE.Color(),tmpB=tmpA.clone(),sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight();
     const wingmateNest={pins:[0,1]},letter={grp:branch(scene),mesh:{geometry:new THREE.PlaneGeometry(4,3)}};
     const art=()=>otherArt;`
 ].join('\n'),
 exports:['art','camera','scene','letter','otherDraw','otherLens','otherShot','otherLight','otherHint','otherFrame','otherPin','U']
});
const {camera,THREE}=F;
const launch={x:39.7,y:38.69,z:124.3,vx:-1.374,vy:-3.17,vz:-6.619,yaw:-.017};
const begin=(side,p=launch)=>{
 const q=unsent.crossing=W.otherNew({side},p);
 Object.assign(P,p);
 return q;
};
function pose(q,aspect){
 Object.assign(P,W.otherBody(q));
 camera.aspect=aspect;
 F.otherLens(q);camera.updateMatrixWorld();
 F.letter.grp.position.set(P.x,P.y+2.1,P.z);
 F.letter.grp.rotation.y=P.yaw;
}
function ruler(q){
 const f=F.otherFrame(q,P),points=[];
 for(const j of f.j){
    for(const [w,y,z] of [[15.64,.84,3.6],[16.71,.35,6.3],[7.39,.88,-1.2],[8.4,.86,3.7]]){
       const k=F.otherPin(j.d*w,y,z,j);points.push(f.world(k.x,k.y,k.z));
    }
 }
 points.push(f.world(0,4.36,-13.8),f.world(0,-2,10.8));
 return points.map(p=>p.project(camera));
}

test('Both wingbeats, the bill, two legs and courier stay in the frame in six shapes of window',t=>{
 let samples=0,fast=0,side=0,up=0,foot=0;
 for(const aspect of [.397,390/844,.67,688/600,16/9,666/312])for(const home of [-1,1]){
    for(const turn of [-1,0,1,2]){
       const q=begin(home);let last;
       for(let n=1;n<W.otherSpan;n++){
          const beat=q.next<6&&n===otherBeat(q.next)+turn*7;
          W.otherWind(q,turn===2?Math.sin(n*.0124):turn,beat);
          if(n%5)continue;
          pose(q,aspect);
          if(last)fast=Math.max(fast,last.angleTo(camera.quaternion)*24);
          last=camera.quaternion.clone();
          for(const y of [0,2.639]){
             const a=new THREE.Vector3(P.x,P.y+y,P.z).project(camera);
             foot=Math.max(foot,Math.abs(a.x),Math.abs(a.y));
             assert.ok(a.z>0&&a.z<1);
          }
          const t=q.tick*STEP;
          if(t<2.7||t>15.41)continue;
          for(const a of ruler(q)){
             side=Math.max(side,Math.abs(a.x));up=Math.max(up,a.y);
             assert.ok(a.z>0&&a.z<1);
          }
          samples++;
       }
    }
 }
 t.diagnostic(JSON.stringify({samples,side,up,foot,fast}));
 assert.ok(foot<.81&&side<.986&&up<.9);
 assert.ok(fast<3.58);
});
test('The swallows, two articulated paper wings and airborne ink stay finite and fit their buffers. No draw writes to the pilot',t=>{
 let total=0,wings=0,mirage;
 for(const home of [-1,1]){
    const q=begin(home);
    for(let n=1;n<=W.otherSpan;n++){
       W.otherWind(q,Math.sin(n*.013),q.next<6&&n===otherBeat(q.next)-9);
       if(n%31!==9)continue;
       pose(q,home<0?1.778:.462);
       const before=JSON.stringify([q,P,W.clock]);
       F.otherLight(q);F.otherDraw();
       const art=F.art();
       assert.equal(JSON.stringify([q,P,W.clock]),before);
       if(!mirage)mirage=art;
       assert.equal(mirage,art);
       assert.ok(art.root.visible&&art.birds.length>500);
       assert.ok(Math.abs(F.U.uSun.value.length()-1)<1e-8);
       let count=0;
       for(const {flock,flap} of art.dress){
          const a=flock.instanceMatrix;
          assert.ok(flock.count<=flap.count&&flap.count===a.count);
          assert.ok(a.array.every(Number.isFinite)&&flap.array.every(Number.isFinite));
          count+=flock.count;
       }
       if(q.tick>=305&&q.tick<1740)assert.equal(count,art.birds.length);
       if(art.rig.root.visible){
          for(const {mesh} of art.rig.wings){
             const v=mesh.geometry.attributes;
             for(const k of ['position','normal','color'])assert.ok(v[k].array.every(Number.isFinite));
             wings++;
          }
       }
       assert.ok(art.lines.used()<1092);
       total+=count;
    }
    unsent.crossing=null;F.otherDraw();assert.equal(F.art().root.visible,false);
 }
 assert.ok(wings>128&&total>48000);
 t.diagnostic(total+' animated swallows, '+wings+' wings');
});
test('The feedback belongs to the wing that struck, even if the next turn has started',()=>{
 for(const d of [-1,1]){
    const q=begin(d);
    for(let i=1;i<=otherBeat(0);i++)W.otherWind(q,d,i===otherBeat(0));
    for(let i=0;i<38;i++)W.otherWind(q,-d,false);
    assert.equal(q.side,-d);
    assert.match(F.otherHint(q,false,false).text,d<0?/Jade/:/Red/);
    while(q.tick<otherBeat(1))W.otherWind(q,-d,false);
    assert.equal(F.otherHint(q,false,false).text,'Space    Beat now');
    assert.equal(F.otherHint(q,true,false).text,'A    Beat now');
    assert.equal(F.otherHint(q,false,true).text,'Beat now');
 }
});

test('Looking back when the call appears never wraps the approach through an extra turn',t=>{
 let fast=0,samples=0;
 for(const aspect of [390/844,16/9])for(let i=0;i<64;i++){
    const yaw=i*Math.PI/32,home=i%2?1:-1;
    const start={x:8*Math.sin(yaw),y:3.7,z:8*Math.cos(yaw),tx:0,ty:1.48,tz:0,fov:63};
    const q=begin(home);
    let prior;
    for(let n=0;n<228;n++){
       q.tick=n;
       const p=W.otherBody(q),a=F.otherShot(q,p,aspect,start);
       const turn=Math.atan2(a.x-a.tx,a.z-a.tz);
       if(n){
          const d=turn-prior;
          fast=Math.max(fast,Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))/STEP);
       }
       prior=turn;samples++;
    }
 }
 t.diagnostic(JSON.stringify({fast,samples}));
 assert.ok(fast<6);
});

test('A perfect three on each side releases a single gold flock, including the last birds in the neck and feet',()=>{
 const q=begin(-1);
 for(let n=1;n<=1984;n++)W.otherWind(q,q.next%2?1:-1,q.next<6&&n===otherBeat(q.next));
 assert.deepEqual(q.paint,[3,3]);assert.equal(q.gold,63);
 pose(q,1.78);F.otherDraw();
 const a=F.art(),flock=a.dress[2].flock;
 assert.ok(flock.count<=flock.instanceMatrix.count&&flock.count>0);
 assert.equal(flock.count,a.birds.length);
 assert.equal(a.dress.filter(b=>b.drawn).length,1);
 unsent.crossing=null;F.otherDraw();
});
