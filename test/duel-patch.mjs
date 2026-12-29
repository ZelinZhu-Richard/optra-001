import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
const read=unit=>fs.readFileSync(new URL('../src/'+unit+'.js',import.meta.url),'utf8');
const kit=duelKit([
 read('45_review'),read('74_storm_ink'),
 read('83_duel_ui').match(/function patchKept\([\s\S]*?\n\}/)[0],
 `const lines=chaseInk(court.root,18,1248),shine=chaseGlows(court.root,19,28);
 camera.position.set(1,4,13);
 function cast(d){
    const a=ready(d);
    lines.clear();shine.clear();
    courtStitch({lines,shine},d.p);
    lines.finish();shine.finish();
    const ribbon=lines.mesh.geometry.attributes.position.array.slice(0,lines.used()*12);
    const joints=a.body.visible?[a.j.eL,a.j.eR]:[a.coat.j['hand-1'],a.coat.j.hand1];
    const {visible,children}=a.patch||{visible:false,children:[]};
    const pair=children.map(m=>m.matrixWorld.toArray());
    return {visible,pair,ribbon,gloves:joints.map(m=>m.matrixWorld.toArray())};
 }`
].join('\n'),['cast','duelPicture','incoming','patchKept']);

test('the gloves join two folds on the tick the patch is spent, in both coats and on rewind',()=>{
 for(const calm of [false,true])for(const classic of [false,true]){
    const q=kit.courtTest(calm),d=q.newDuel(2);
    q.testCoat(classic);
    d.p.hp=41;const stock=d.p.heals;
    q.court.root.position.set(-844.3,98,712.47);
    q.orderDuel(d,'mend');
    const frames=[];
    for(let j=1;j<=108;j++){
       q.duelStep(d);
       const copy=structuredClone(d),m=q.cast(d);
       assert.deepEqual(d,copy);
       const {visible,pair,ribbon,gloves}=m;
       assert.ok(pair.flat().concat(gloves.flat()).every(Number.isFinite)&&ribbon.every(Number.isFinite));
       if(calm)assert.equal(ribbon.length,0);
       else if(j===43)assert.ok(ribbon.length>0);
       assert.equal(visible,d.p.action==='mend'&&d.p.age<q.SWORD_MOVES.mend.span);
       assert.equal(d.p.hp,j<64?41:83);
       assert.equal(d.p.heals,j<64?stock:stock-1);
       const gap=q.fightingTuck.patch.children[1].position.x;
       assert.equal(gap===0,j>=64);
       if([8,26,48,63,64,81,95].includes(j))frames.push([q.duelPicture(d),m]);
    }
    for(const [frame,m] of frames.reverse())assert.deepEqual(q.cast(frame),m);
 }
});
test('only an interrupted stitch returns the patch, even with damage on adjacent ticks',()=>{
 const q=kit;
 for(const j of [1,21,62,63,64,65,89,107]){
    const d=q.newDuel(0);
    d.p.hp=54;d.b.duration=5;
    const n=d.p.heals;
    q.orderDuel(d,'mend');
    for(let i=0;i<j;i++)q.duelStep(d);
    const state=q.duelPicture(d);
    q.incoming(d,'wing',1,-1);
    const kept=j<64;
    assert.equal(q.patchKept(d,d.time),kept);
    assert.equal(q.patchKept(state,state.time),false);
    assert.equal(d.p.heals,n-(kept?0:1));
    if(kept){
       assert.ok(!q.cast(d).visible);
       assert.equal(q.cast(d).ribbon.length,0);
    }
    for(let i=0;i<134;i++)q.duelStep(d);
    assert.equal(q.patchKept(d,d.time),false);
    assert.equal(d.p.heals,n-(kept?0:1));
 }
});
