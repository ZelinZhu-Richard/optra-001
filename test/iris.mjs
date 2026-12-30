import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {duelKit} from './duel-riglib.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const k=duelKit(['73_guardians','74_edge','74_duel_edge'].map(read).join('\n'),
   ['guardians','makeHawk','poseGuardian','hawkRelease']);
const sheets=h=>[h.body,h.head,h.tail,...h.feathers.flatMap(k=>[k.arm,k.wing,k.foot])]
   .map(n=>n.isMesh?n:n.children.find(c=>c.isMesh));
const uniform=m=>m.material.userData.u;
const eye=h=>uniform(h.head).uHawkGaze.value;
const still={wind:0,attack:0,breakdown:0,phase:0,charge:0,release:0,intro:0};

// CPU reference with 512 directions per side. In sheet order, read
// mean shelter and warm transfer on the front, then on the reverse.
const reference=[
 [.6047,.1984,.8992,.3225],[.5448,.2512,.9355,.5980],[.4426,.0109,.4256,.0131],
 [.5141,.0364,.8265,.0253],[.4562,.0798,.5874,.1226],[.4307,.2267,.9021,.4622],
 [.5161,.0336,.8289,.0228],[.4640,.0791,.6033,.1146],[.4316,.2268,.9022,.4638]
];
test('each fold still matches the lighting study, including the two equal-length sheets',()=>{
 const h=k.makeHawk(),hash=createHash('sha256');
 let size=0;
 for(const [i,m] of sheets(h).entries()){
    const {position,aFace,aReverse}=m.geometry.attributes;
    hash.update(Array.from(position.array,n=>Math.round(n*10000)).join(',')+';');
    assert.equal(aFace.data,aReverse.data);
    assert.deepEqual([aFace.offset,aReverse.offset,aFace.data.stride],[0,4,8]);
    assert.ok(aFace.data.array instanceof Uint8Array);
    size+=aFace.data.array.byteLength;
    const avg=[];
    for(const side of [aFace,aReverse]){
       assert.ok(side.normalized);
       assert.equal(side.count,position.count);
       let shelter=0,warm=0;
       for(let j=0;j<side.count;j++){
          shelter+=(side.getX(j)+side.getY(j)+side.getZ(j))/3;
          warm+=side.getW(j);
       }
       avg.push(shelter/side.count,warm/side.count);
    }
    avg.forEach((v,j)=>assert.ok(Math.abs(v-reference[i][j])<.003,'fold '+i+' channel '+j));
 }
 assert.equal(size,22944);
 // A new crease can change order without changing the triangle count.
 assert.equal(hash.digest('hex'),'96ef9341a31d9c0fb5e45fbea7f2142072a3e3e57af634717f4f8835f9d9bd44');
});
test('releasing either wing keeps the bound folds in place and the blue vanes clear',()=>{
 const a=k.makeHawk(),b=k.makeHawk(true);
 for(const f of [...a.feathers].reverse())k.hawkRelease(f,1);
 for(const [i,m] of sheets(a).entries()){
    const n=sheets(b)[i];
    assert.deepEqual(m.geometry.attributes.aFace.data.array,n.geometry.attributes.aFace.data.array);
    assert.notEqual(uniform(m).uWingArc,uniform(n).uWingArc);
 }
 for(const h of [a,b])for(const f of h.feathers){
    const at=f.sky.geometry.attributes;
    assert.equal(at.position.count,at.aFace.count);
    assert.ok(at.aFace.data.array.every(n=>!n));
    k.hawkRelease(f,0);assert.equal(f.sky.visible,false);
 }
});
test('light follows the final wrist and shoulder pose after a stroke or a bank',()=>{
 const h=k.makeHawk();
 h.move(k.newDuel(),.7,still);
 const arcs=sheets(h).map(m=>uniform(m).uWingArc);
 for(const [a,b] of [[-.52,.217],[1.06,-.18],[.327,1.3]]){
    h.feathers[0].arm.rotation.z=-a;
    h.feathers[1].arm.rotation.z=b;
    const m=(a+b)*.5;
    assert.deepEqual(arcs.map(u=>u.value),[m,m,m,a,a,a,b,b,b]);
 }
});
test('only the face watches the courier, in the local frame of the moving head',()=>{
 const h=k.makeHawk();
 h.root.position.set(-304,10,94);h.root.scale.setScalar(2.261);
 h.root.rotation.set(.49,-1.22,.68);
 h.move(k.newDuel(),.97,still);
 for(const m of sheets(h))assert.equal(uniform(m).uHawkGaze.value.x,m===h.head?1:0);
 for(const side of [-1,1]){
    const aim=h.head.localToWorld(new k.THREE.Vector3(3*side,-4,0)),copy=aim.clone();
    h.watch(aim);
    assert.deepEqual(aim,copy);
    assert.ok(Math.abs(eye(h).y-.071*.6*side)<1e-9);
    assert.ok(Math.abs(eye(h).z+.039*.8)<1e-9);
 }
});
test('Vesper keeps her eyes open on the attack, then wears the sky in both irises',()=>{
 const d=k.newDuel(),a=k.makeHawk(),b=k.makeHawk(true),quiet=k.courtTest(true).makeHawk();
 const t=(Math.PI-.273)/.791;
 a.move(d,t,still);assert.equal(eye(a).w,1);
 quiet.move(d,t,still);assert.equal(eye(quiet).w,0);
 for(const field of ['wind','attack']){
    a.move(d,t,{...still,[field]:1});assert.equal(eye(a).w,0);
 }
 a.move(d,t,{...still,release:1});
 b.move(d,t,still);assert.equal(eye(b).x,2);assert.equal(eye(a).x,2);
 a.move(d,t,still);assert.equal(eye(a).x,1);assert.equal(eye(b).x,2);
});
test('scrubbing a duel restores eyes and folds without touching the fight',()=>{
 const d=k.newDuel(),before=JSON.stringify(d),h=k.guardians[0];
 function draw(t){
   k.poseGuardian(d,t);
   return [...eye(h).toArray(),...sheets(h).map(m=>uniform(m).uWingArc.value)];
 }
 const stamps=[.1,.37,.9,1.11,1.73,3.6,4.2].map(t=>[t,draw(t)]);
 assert.ok(new Set(stamps.map(([,a])=>a[1])).size>4);
 for(const [t,a] of stamps.reverse()){
    assert.ok(a.every(Number.isFinite));assert.deepEqual(draw(t),a);
 }
 assert.equal(JSON.stringify(d),before);
});
