import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const k=duelKit([
 ...['73_guardians','73_blackfin','74_storm_ink','74_wick_comet','74_blackfin','74_first_bonds','74_first_ink','74_duel_snare'].map(read),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 'function rig(){return inkReins;} function quiet(){return courtTest(true);}'
].join('\n'),['guardians','snarePlay','snareBroken','snareCourse','snareLine','snarePulse','rig','quiet','finBarb','finHook','finRibs','finPitch','sparkBonds']);
function arrange(lib){
 const h=lib.guardians[0];
 lib.court.root.position.set(...lib.newDuel().card.sky);
 lib.camera.position.set(2.152,4.381,13.3).add(lib.court.root.position);
 lib.camera.lookAt(lib.court.root.position);
 lib.camera.updateMatrixWorld(true);
 h.root.visible=true;
 h.root.rotation.y=Math.PI;
 h.root.position.set(0,0,-5.16);
 return h;
}
const hawk=arrange(k);

test('each rein spans the moving feather joint and one of the two barbs, even in reverse',()=>{
 const d=k.newDuel(),tape=[];
 function draw(t){
    d.b.state='wind';d.b.duration=1.32;d.b.age=1.32*(.5+.5*Math.sin(t));
    d.b.move='stoop';
    hawk.root.position.x=Math.sin(t*.745)*7;
    hawk.root.rotation.y=Math.PI+.236*t;
    hawk.move(d,t,{wind:d.b.age/1.32,attack:0,breakdown:0,phase:0,charge:.55,release:0,intro:0});
    const v=t>.99?k.rig():null;
    k.snarePlay(d,hawk,t,0,true);
    const rig=k.rig();
    const g=rig.lines.mesh.geometry;
    assert.ok(g.drawRange.count>0&&g.drawRange.count<g.index.count);
    if(v)assert.equal(rig,v);
    const positions=g.attributes.position;
    const point=i=>new k.THREE.Vector3().fromBufferAttribute(positions,i);
    const count=rig.lines.used();
    const span=count/2*4;
    for(const side of [-1,1]){
       const source=k.finBarb(rig,side),dest=k.finHook(hawk,side);
       const path=k.snareLine(dest,source,side,t,.414,.362);
       assert.ok(path(0).distanceTo(dest)<1e-6&&path(1).distanceTo(source)<1e-6);
       const i=side===1?span:0;
       const head=point(i).lerp(point(i+1),.5);
       // The two glints drawn at the horn occupy the final four quads.
       const end=i+span-4*4;
       const tip=point(end-2).lerp(point(end-1),.5);
       assert.ok(rig.root.localToWorld(head).distanceTo(dest)<1e-5);
       assert.ok(rig.root.localToWorld(tip).distanceTo(source)<1e-5);
    }
    return positions.array.slice(0,count*12);
 }
 for(let n=-53;n<=226;n++)tape.push(draw(n/23));
 for(let n=226;n>=-53;n--)assert.deepEqual(draw(n/23),tape.pop());
});
test('the jaw and every spine station stay outside the ring and the body never stretches',()=>{
 const d=k.newDuel(),V=k.THREE.Vector3;
 let samples=0;
 for(let n=-153;n<120*48;n++){
    const t=n/48;
    if(n===1428){d.b.phase=1;d.b.state='change';d.b.duration=2.08;}
    if(n>1528)d.b.state='rest';
    d.b.age=Math.max(0,(n-1428)/48);
    k.snarePlay(d,hawk,t,0,true);
    const rig=k.rig(),mesh=rig.eel.mesh;
    let last;
    for(let i=0;i<=k.finRibs;i++){
       const p=rig.eel.j['rib'+i].getWorldPosition(new V()).sub(k.court.root.position);
       assert.ok(Math.hypot(p.x,p.z)>36);
       if(last)assert.ok(Math.abs(last.distanceTo(p)-k.finPitch*mesh.scale.x)<.00001);
       last=p;samples++;
    }
 }
 assert.ok(samples>110000);
});
test('first phase, change of phase and victory free the actual wings in order',()=>{
 const d=k.newDuel();
 const flags=()=>hawk.feathers.map(({wing})=>k.sparkBonds.get(wing).lines.mesh.visible);
 k.snarePlay(d,hawk,0,0,true);assert.deepEqual(flags(),[true,true]);
 Object.assign(d.b,{phase:1,state:'change',duration:2.08,age:0});
 assert.equal(k.snareBroken(d,1,0),0);
 d.b.age=.93;
 assert.ok(k.snareBroken(d,1,0)>.2&&k.snareBroken(d,1,0)<1);
 d.b.age=d.b.duration;
 k.snarePlay(d,hawk,2,0,true);
 assert.deepEqual(flags(),[true,false]);
 assert.deepEqual(hawk.feathers.map(f=>!!f.sky?.visible),[false,true]);
 d.b.state='free';
 k.snarePlay(d,hawk,3,1,true);
 assert.deepEqual(flags(),[false,false]);
 assert.deepEqual(hawk.feathers.map(f=>!!f.sky?.visible),[true,true]);
 assert.equal(k.rig().lines.used(),0);
 assert.equal(k.snarePlay(d,hawk,3,1,false),false);
 assert.equal(k.rig().root.visible,false);
 for(const index of [1,2])assert.equal(k.snarePlay(k.newDuel(index),hawk,0,0,true),false);
 const calm=k.quiet();
 assert.equal(calm.snarePlay(d,arrange(calm),0,0,true),false);
 assert.equal(calm.rig(),null);
});
test('the response runs from the impact tick, never from a press or a missed cut',()=>{
 const d=k.newDuel();
 d.events.push({type:'swing',t:.37});
 assert.equal(k.snarePulse(d,.42),-1);
 for(const type of ['hit','block','sealbreak']){
    d.events.push({type,t:.82});
    assert.equal(k.snarePulse(d,.807),-1);
    assert.equal(k.snarePulse(d,.82),0);
    assert.ok(k.snarePulse(d,1.126)>.5);
    assert.equal(k.snarePulse(d,1.34),-1);
 }
});

test('only the wing that breaks free catches the blue light, even after a rewind',()=>{
 const d=k.newDuel(),{uPinionL:l,uPinionR:r,uPinionSize:size}=hawk.head.material.userData.u;
 const draw=(t,phase,progress,freed)=>{
    Object.assign(d.b,{state:phase?'change':'wind',phase,age:progress,duration:1,move:'stoop'});
    hawk.move(d,t,{wind:.27,attack:.36,phase:.21,breakdown:0,charge:.403,release:freed,intro:0});
    for(const p of [l,r])assert.equal(p.value.w,0);
    k.snarePlay(d,hawk,t,freed,true);
    let pieces=0;
    hawk.body.traverseVisible(o=>{
       if(!o.isMesh||!o.material.userData.u?.uPinionL)return;
       assert.equal(o.material.userData.u.uPinionL,l);
       assert.equal(o.material.userData.u.uPinionR,r);
       pieces++;
    });
    assert.ok(pieces>=9);
    for(const side of [-1,1]){
       const p=(side<0?l:r).value;
       if(!p.w)continue;
       const at=k.finHook(hawk,side);
       assert.ok(new k.THREE.Vector3(p.x,p.y,p.z).distanceTo(at)<1e-8);
    }
    return [l.value.toArray(),r.value.toArray(),size.value];
 };
 const cues=[[1.17,0,.643,0],[2.364,1,.282,0],[3.254,1,.979,0],[4.59,1,1,.217],[6,1,1,1]];
 const tape=cues.map(row=>draw(...row));
 const power=tape.map(([a,b])=>[Math.sign(a[3]),Math.sign(b[3])]);
 assert.deepEqual(power,[[1,1],[1,-1],[1,0],[-1,0],[0,0]]);
 for(const row of cues.reverse())assert.deepEqual(draw(...row),tape.pop());
 const quiet=k.quiet(),a=arrange(quiet);
 for(const other of [a,...k.guardians.slice(1)]){
    other.body.traverse(o=>{
       if(!o.isMesh)return;
       const light=o.material.userData.u?.uPinionL;
       if(other===a&&light){assert.notEqual(light,l);assert.equal(light.value.w,0);}
       else assert.equal(light,undefined);
    });
 }
 a.leaf.light(-1,new k.THREE.Vector3(0,0,0),1);
 assert.equal(a.head.material.userData.u.uPinionL.value.w,0);
});
