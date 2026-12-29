import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const core=boot('2026-12-29');
const read=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const source=['73_blackfin','74_storm_ink','74_blackfin','74_first_light'].map(read).join('\n')+`
 const {sparkParting,sparkHeight,sparkStrike,sparkWindow,sparkLand,sparkMarks,sparkPoint,sparkBasis,sparkSplice}=terrain;
 const camera=new THREE.PerspectiveCamera(58,1,.15,1400);
 const roundFilm={bird:new THREE.Group(),wings:[new THREE.Group(),new THREE.Group()],halo:{material:{}}};
 const SKY={u:3,rain:0},clock=0,waveAt=()=>0;
 `;
const art=rigBoot({source,terrain:core,exports:['finRig','finBend','finRibs','finPitch','finPursuit','finMount','finSurface','finBreakers',
 'sparkCamera','sparkSongbird','finAperture','roundFilm','camera','chaseInk','chaseGlows']});
const {THREE,camera,crewV:V}=art;
const r=art.finRig();
test('the ink eel stays a single skin with every rib joined at the same pitch, including recoil',()=>{
 assert.equal(r.mesh.skeleton.bones.length,art.finRibs+9);
 assert.equal(r.mesh.children.length,1);
 const geo=r.mesh.geometry;
 for(const attr of Object.values(geo.attributes))assert(attr.array.every(Number.isFinite));
 const before=Array.from(geo.attributes.position.array);
 const vert=V(),b=V();
 for(let i=0;i<=48;i++){
    art.finBend(r,i/10,(i%9)/8,.41,Math.sin(i/6),1.227,(i%3)/2);
    r.mesh.updateMatrixWorld(true);
    for(let j=1;j<=art.finRibs;j++){
       const prev=r.j['rib'+(j-1)];
       vert.set(0,0,-art.finPitch).applyQuaternion(prev.quaternion).add(prev.position);
       assert(vert.distanceTo(r.j['rib'+j].position)<1e-6);
    }
    for(let k=0;k<geo.attributes.position.count;k+=131){
       r.mesh.applyBoneTransform(k,b.fromBufferAttribute(geo.attributes.position,k));
       assert(Number.isFinite(b.y)&&b.length()<25.4);
    }
 }
 assert.deepEqual(Array.from(geo.attributes.position.array),before);
});
function flight(d,dive,at,visit){
 const q=core.sparkNew();
 while(!q.ended&&q.t<28.09){
    core.sparkStep(q,{steer:q.t<8.41?d:0,tap:q.t>=at&&!q.save,dive:q.t>20?dive:0});
    if(q.t>21.4&&q.saveAge<.237&&q.tick%7===0)visit(q);
 }
}
test('the spark stays in front of Blackfin and clear of the courier on either shore',()=>{
 const wing=new THREE.Group();
 const spray={lines:art.chaseInk(wing,4,442),shine:art.chaseGlows(wing,5,72)};
 const actor={
    thread:{root:wing,hoop:{rotation:{},material:{color:new THREE.Color()}},rays:{rotation:{}},light:{material:{}}},
    flare:{position:V(),scale:V(),material:{}},
    ribbons:Array.from({length:6},()=>({ribbon:{},p:new THREE.Float32BufferAttribute(new Float32Array(42),3),segments:6}))
 };
 let breaks=0,windows=0;
 for(const d of [-1,1])for(const aspect of [320/804,688/600,16/9])for(const dive of [-1,0,1]){
    camera.aspect=aspect;
    flight(d,dive,dive===1?26.46:dive===0?27.61:Infinity,q=>{
       const p=core.sparkPlace(q),bird=art.roundFilm.bird.position;
       art.sparkCamera(q,p);art.sparkSongbird(q,actor,p);
       const state=art.finPursuit(q,p,bird,aspect);
       art.finMount(r,state,q.t);
       spray.lines.clear();spray.shine.clear();
       art.finBreakers(spray,r,q.t);
       if(spray.lines.used())breaks++;
       assert(spray.lines.used()<442);
       if(q.t<26.33||q.save)return;
       windows++;
       const near=bird.clone().project(camera),far=state.pos.clone().project(camera);
       assert(Math.abs(near.x)<.74&&Math.abs(near.y)<.72,'spark in reach '+near.toArray());
       assert(near.z<far.z&&far.z<1);
       const top=V(p.x,p.y+2.94,p.z).project(camera);
       assert(near.y>top.y+.074,'above fold at '+q.t);
       assert(actor.thread.cue.used()<308);
       const aperture=art.finAperture(q.t);
       if(core.sparkWindow(q)===2)assert(aperture<=art.finAperture(core.sparkStrike-.22));
       if(q.t<core.sparkStrike-.22)assert(aperture>art.finAperture(core.sparkStrike-.22));
    });
 }
 assert(breaks>150&&windows>100);
});
test('the silver chime and impact each fire once per flight at their actual simulation windows',()=>{
 const events=[];
 let q;
 const cue=new Function('core','record',read('71_blackfin')+`
 const hillVoices=f=>f(),noise=()=>{},tone=()=>{},guardianVoice=()=>{},
    tine=()=>record(),sparkWindow=core.sparkWindow,scaleFor=()=>()=>320;
 return finSound;`)(core,()=>events.push(q.tick));
 for(const [at,grade] of [[5e3,-1],[26.4,1],[27.643,2]]){
    for(const frames of [1,2,6,12]){
       events.length=0;
       q=core.sparkNew();const f={heard:15};
       while(!q.ended){
          core.sparkStep(q,{tap:!q.save&&q.t>at});
          if(q.tick%frames===0){
             const count=events.length;
             cue(f,q);cue(f,q);
             if(count!==events.length)assert.equal(core.sparkWindow(q),2);
          }
       }
       assert.equal(q.save,grade);
       assert.equal(events.length,grade===1?0:2);
       assert.equal(f.heard&32,32);
    }
 }
});

test('the greeting sounds once as Vesper banks in and stays quiet on a late start',()=>{
 const calls=[];
 const play=new Function('core','record',read('71_blackfin')+`
 const hillVoices=f=>f(),noise=()=>{},tone=()=>{},guardianVoice=record,
    tine=()=>{},sparkWindow=core.sparkWindow,scaleFor=()=>()=>320;
 return finSound;`)(core,(i,w)=>calls.push([i,w]));
 const f={heard:1};
 for(const t of [15.903,16.01,16.11,16.151,16.2,16.45,16.512])play(f,{t});
 play({heard:1},{t:18.43});
 assert.deepEqual(calls,[[0,.566]]);
});
