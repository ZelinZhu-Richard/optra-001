import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const read=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const w=boot(),{P,IN,trip}=w;
const source=[
 'const {P,STEP,GRATE,currents,trip,horiz}=terrain;',
 'let journal={},clock=0,matchHand={tick:0},mode="play";',
 'const isAdventure=()=>true,firstUpdraft=()=>true;',
 'const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,1,.09,1137);',
 read('60_look').match(/^const M4 = .+\nconst setInst = .+/m)[0],
 read('72_court').split('function paintDie')[0],
 'const TK={root:branch(scene),body:branch(scene)};',
 ...['74_storm_ink','74_first_kindred','74_other_wing','74_match_wings'].map(read),
 'function paint(t,held,yaw,offscreen=false){clock=t;mode=offscreen?"company":"play";matchHand=held?{tick:1}:null;TK.body.position.set(P.x,P.y+.76,P.z);TK.body.rotation.y=yaw;matchWingDraw();return matchFan;}',
 'function spark(){clock=0;mode="play";matchLight(currents[0],"case");}',
 'function swap(){journal={};}',
].join('\n');
const B=rigBoot({terrain:w,source,exports:['matchFanTime','matchVanes','matchFlightPath','matchWingShape','matchWingArt','matchWingFrame','camera','scene','spark','paint','swap']});
const {THREE,crewV:V,camera}=B;

test('All 42 swallows can leave their feathers without touching, even in a tall window',t=>{
 const v=B.matchWingArt(),geo=v.flock.flock.geometry;
 // Bound the folded tips, including the full vertex-shader flap.
 let bound=0,closest=20,steps=0;
 const tip=new THREE.Vector3();
 for(let j=0;j<geo.attributes.position.count;j++){
    tip.fromBufferAttribute(geo.attributes.position,j);
    const wing=tip.z<=.5&&Math.abs(tip.x)>=.18,span=Math.abs(tip.x)-.18;
    const radius=wing?Math.hypot(Math.hypot(tip.y,.18)+span,tip.z):tip.length();
    bound=Math.max(bound,radius);
 }
 assert(bound>1.4);
 for(const aspect of [.297,.354,.41,.573,.761,.92,1.14,1.824,2.416]){
    let prev=[];
    for(let j=0;j<=582;j++){
       const flying=[],s=j/240;
       for(const d of [-1,1])for(const [i,vane] of B.matchVanes.entries()){
          const m=B.matchFlightPath(vane,d,i,aspect,1,s+.285,s);
          if(m.scale<.002)continue;
          const k=d===1?i:i+B.matchVanes.length;
          if(prev[k])assert(m.p.distanceTo(prev[k])<.193);
          prev[k]=m.p;
          assert(m.p.x*d>0);
          for(const q of flying){
             const gap=m.p.distanceTo(q.p)/(q.scale+m.scale);
             closest=Math.min(closest,gap);
             assert(gap>bound);
          }
          flying.push(m);steps++;
       }
    }
 }
 t.diagnostic(JSON.stringify({steps,bound,closest}));
});

test('The folded primaries frame the courier on both tall and wide screens',t=>{
 const v=B.matchWingArt(),m=new THREE.Matrix4(),p=V();
 let samples=0;
 for(const aspect of [.39,.43,.462,.565,.714,.839,1,1.122,1.516,16/9,2.219]){
    for(const radius of [0,Math.min(1,1.42*aspect)])for(const jump of [-.1,.154,.216]){
       const rise=jump>0?.52*Math.min(1,jump/.213):0;
       camera.aspect=aspect;camera.updateProjectionMatrix();
       camera.position.set(-radius*2.74,.65-rise,6.66);
       camera.lookAt(-radius*1.02,.252-rise,-.2);camera.updateMatrixWorld();
       B.matchWingFrame(v,{grow:1,jump,sail:0},aspect,V(0,0,-.167),0);
       assert.equal(v.layers.reduce((n,l)=>n+l.count,0),42);
       assert(!v.flock.flock.visible);
       for(const layer of v.layers){
          const attr=layer.geometry.attributes.position;
          assert(layer.instanceMatrix.count===layer.count);
          for(let i=0;i<layer.count;i++){
             layer.getMatrixAt(i,m);m.premultiply(v.root.matrixWorld);
             assert(m.determinant()>0);
             for(let j=0;j<attr.count;j++){
                p.fromBufferAttribute(attr,j).applyMatrix4(m).project(camera);
                samples++;
                assert(Math.abs(p.x)<.995&&Math.abs(p.y)<.948);
             }
          }
       }
    }
 }
 t.diagnostic(JSON.stringify({samples}));
});

test('Manual and held launches follow the real ground and glider on Flyleaf Beach',t=>{
 let runs=0,low=Infinity,birds=Infinity,poses=0;
 const m=new THREE.Matrix4(),p=V();
 for(const aspect of [.404,.754,1.8])for(const side of [-1,0,1])for(const hold of [true,false]){
    w.resetRun();w.freshJournal();trip.kind='adventure';
    Object.assign(IN,{use:1,x:0,y:0,cam:0,jump:0,sprint:false});
    w.step();B.spark();runs++;
    const jump=hold?90:14,gap=hold?34:side?16:53;
    let eye=1.45+P.y,full=0,count=0,last;
    for(let i=0;i<427;i+=1){
       if(i===jump||i===jump+gap)IN.jump=1;
       IN.y=side?1:0;IN.x=side*.622;w.step();
       eye+=(P.y+(P.state==='glide'?1.9:1.45)-eye)*.104;
       camera.aspect=aspect;camera.updateProjectionMatrix();
       camera.position.set(P.x,eye-.495,P.z+6.64);
       camera.lookAt(P.x,eye,P.z);camera.updateMatrixWorld();
       const v=last=B.paint(i/120,hold&&i<jump+3,P.yaw);
       if(!v?.root.visible)continue;
       const flock=v.flock.flock;
       count=Math.max(count,flock.count);
       if(v.layers.reduce((n,l)=>n+l.count,0)===42)full++;
       for(const l of v.layers){
          assert(l.count<=l.instanceMatrix.count);
          const f=l.geometry.attributes.position;
          for(let j=0;j<l.count;j++){
             l.getMatrixAt(j,m);m.premultiply(v.root.matrixWorld);
             for(const k of [0,3,6,8,11,14,23,25,28,34,39,44,51]){
                p.fromBufferAttribute(f,k).applyMatrix4(m);
                low=Math.min(low,p.y-w.groundAt(p.x,p.z));
             }
          }
       }
       for(let j=0;j<flock.count;j++){
          flock.getMatrixAt(j,m);m.premultiply(v.root.matrixWorld);
          p.setFromMatrixPosition(m);
          birds=Math.min(birds,p.y-w.groundAt(p.x,p.z)-m.getMaxScaleOnAxis()*1.61);
          poses++;
       }
       assert(v.stroke.used()<458);
    }
    assert(!last.root.visible);
    assert(full>10&&count===42);
 }
 assert(low>.16&&birds>.26&&poses>100000);
 t.diagnostic(JSON.stringify({runs,low,birds,poses}));
});

test('A dropped grip folds back quietly and a different journey never inherits a plume',()=>{
 const a={at:0,leap:null,open:null,release:null},p={state:'ground'};
 let prev=0;
 for(let j=0;j<186;j++){
    const {grow}=B.matchFanTime(a,j/120,p,j<69);
    if(j>0)assert(j<69?grow>=prev:grow<=prev+.00001);
    assert(Math.abs(grow-prev)<.069);
    prev=grow;
 }
 assert.equal(prev,0);
 w.resetRun();w.freshJournal();trip.kind='adventure';
 Object.assign(IN,{use:1,x:0,y:0,cam:0,jump:0});w.step();B.spark();
 assert(B.paint(.63,true,0).root.visible);
 assert(!B.paint(.63,true,0,true).root.visible);
 B.swap();assert(!B.paint(.73,true,0).root.visible);
});
