import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {D,run} from './duel_bench.mjs';

const source=files=>files.map(f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('\n');
const {duelContact,duelDanger}=new Function(source(['00_util','42_bestiary','44_duel','45_foresight'])+
 '\nreturn {duelContact,duelDanger}')();
const {INK_MOVES,DUEL_DT:step}=D;
function setup(move,distance=4.23,level=1){
 const i=D.GUARDIANS.findIndex(card=>card.score.some(row=>row.includes(move)));
 const d=D.newDuel(i<0?0:i,level);
 const duration=INK_MOVES[move].wind*d.rules.wind;
 Object.assign(d.p,{x:0,z:0});
 Object.assign(d.b,{state:'wind',move,angle:Math.PI,x:0,z:-distance,age:duration-.219,
    fromX:0,fromZ:-distance,reach:Math.min(15,INK_MOVES[move].reach||35),
    duration,mark:{x:0,z:0},cycle:1});
 return d;
}
test('forecast the first collision against the real attacks on every difficulty',()=>{
 for(const k of Object.keys(INK_MOVES))for(const level of [0,1,2]){
    const d=setup(k,4.23,level);
    const lead=duelContact(d);
    assert.equal(lead?.move,k);
    const seen=[];
    for(let j=0;j<240&&d.p.hp===100;j++){
       const a=duelDanger(d);
       if(a)seen.push([a,d.time]);
       D.duelStep(d);
    }
    assert.ok(d.p.hp<100,k);
    assert.ok(Math.abs(lead.left-d.time)<2.1*step,k+' '+lead.left+' vs '+d.time);
    assert.ok(seen.some(([a])=>a.now&&a.exact));
    for(const [a,t] of seen)assert.ok(Math.abs(t+a.left-d.time)<2.1*step,[k,t,a.left,d.time].join(' '));
 }
});
test('a cue follows each moving wave, quill or blot and disappears on stepping clear',()=>{
 const d=setup('wing');
 d.b.state='rest';d.b.duration=10;
 d.shots=[{x:-2.97,z:0,dx:10,dz:0,move:'feathers'}];
 d.seals=[{kind:'wave',x:0,z:-2,r:0,age:-.137,move:'double',hit:false}];
 assert.equal(duelDanger(d).move,'feathers');
 d.p.z=.78;
 assert.equal(duelDanger(d).move,'double');
 assert.equal(duelDanger(d).now,false);
 d.seals[0].hit=true;
 assert.equal(duelDanger(d),null);
 d.seals.push({kind:'blot',x:0,z:1,age:-.131,r:1,move:'blot',hit:false});
 assert.ok(duelDanger(d).exact);
 d.p.z=-9;assert.equal(duelDanger(d),null);
 for(const move of ['wing','stoop','flight','script','press','plume']){
    const e=setup(move,8);
    e.p.x=13;
    assert.equal(duelDanger(e),null,move);
 }
});
test('no dodge instruction during an uninterruptible swing, safe roll, stun or finishing cut',()=>{
 const d=setup('bite');
 assert.ok(duelDanger(d).now);
 d.p.action='heavy';d.p.age=.319;
 assert.equal(duelDanger(d).now,false);
 d.p.age=.843;
 assert.ok(duelDanger(d).now);
 D.orderDuel(d,'roll');assert.equal(duelDanger(d).now,false);
 d.p.action='roll';d.p.age=.04;d.p.grace=.35;
 assert.equal(duelDanger(d),null);
 d.p.action='';d.p.stun=.4;
 assert.equal(duelDanger(d).can,false);
 d.p.iframes=.8;assert.equal(duelDanger(d),null);
 d.p.iframes=0;d.b.state='stagger';assert.equal(duelDanger(d),null);
});
test('reading and rewinding an entire fight never mutates a single input or outcome',()=>{
 for(const index of [0,1,2]){
    const key=run(index,1,'trained',54);
    let cues=0;
    const watched=run(index,1,'trained',54,0,d=>{
       const a=duelDanger(d);
       if(!a)return;
       if(a.now)cues++;
       assert.ok(a.left>=0&&a.left<=.53);
       assert.ok(INK_MOVES[a.move]);
       if(d.next%13===0)assert.deepEqual(duelDanger(D.duelPicture(d)),a);
    });
    assert.ok(cues>0);
    assert.deepEqual(watched,key);
 }
});
test('the foil strike is finite, rewindable, compact and quiet in reduced motion',()=>{
 const render=calm=>new Function('CALM',source(['00_util','74_edge'])+
   '\nreturn {edgeGuard,edgeBlow,edgeFlex}')(calm);
 const fire=(api,t,x=0,z=0)=>{
    const out=[];
    const paint=(...values)=>{if(values.some(k=>!Number.isFinite(k)))throw Error(values.join(' '));out.push(values);};
    const a={lines:{eye:{x,y:12,z},line:paint},shine:{dot:paint}};
    api.edgeGuard(a,0,1,0,1.2,.8,false);
    api.edgeBlow(a,0,1,0,t,1.1);
    return out;
 };
 const normal=render(false),still=render(true);
 for(const [x,z] of [[0,0],[1,2],[-3,5]])for(const t of [0,.07,.234,.424,.67]){
    const a=fire(normal,t,x,z);
    assert.ok(a.length<280);
    assert.ok(fire(still,t,x,z).length<=a.length);
    assert.deepEqual(fire(normal,t,x,z),a);
    assert.equal(still.edgeFlex(t),0);
 }
});

const proof=new Function(source(['00_util','42_bestiary','44_duel','45_review','45_foresight'])+
 '\nreturn {counterCue,counterTrial,counterStrokes,duelStep,duelPicture,orderDuel,loosenGrip}')();
function tryCounter(d,key){
 const q=proof.duelPicture(d);
 proof.loosenGrip(q);proof.orderDuel(q,key);
 for(let n=0;!q.outcome&&n<154&&q.record.hits===d.record.hits;n++)proof.duelStep(q);
 if(q.record.hits===d.record.hits)return;
 const impact=q.events.findLast(e=>proof.counterStrokes.has(e));
 assert.ok(impact&&impact.id>d.next,key+' at '+d.real);
 assert.equal(q.record.damage,d.record.damage,'safe while committing');
 const charged=proof.counterStrokes.get(impact);
 assert.equal(Number(impact.text),Math.round(D.SWORD_MOVES[charged.key].damage*1.46*d.rules.force));
 assert.equal(q.p.reward,0);
 return q;
}
test('show only a counter that lands before its bonus expires, for every input and reach',()=>{
 const load=source(['83_duel_ui']);
 const call=new Function('padUI','touchUI',load.slice(load.indexOf('function counterCall'),load.indexOf('function cutHud'))+
    '\nreturn counterCall;');
 for(const [button,pad,touch,gap,ink] of [['cut','X','Cut',1.62,15],['gale','LB','Gust',8,100],['heavy','Y','Heavy',3.14,58]]){
   const d=D.newDuel();
   Object.assign(d.p,{z:d.b.z+d.card.radius+gap,reward:1.37,ink});
   const before=structuredClone(d),cue=proof.counterCue(d,null);
   assert.equal(cue,button);
   assert.ok(call(true,false)(cue).startsWith(pad+' '));
   assert.ok(call(false,true)(cue).startsWith(touch+' '));
   const returned=tryCounter(d,cue);
   assert.ok(returned);
   assert.deepEqual(d,before);
   assert.deepEqual(proof.duelPicture(returned),returned);
   assert.equal(proof.counterCue(d,{now:true}),'');
   d.p.reward=.077;
   assert.equal(proof.counterCue(d,null),'');
   assert.equal(proof.counterTrial(d,button),false);
 }
});
test('counter probes leave the complete recorded fights unchanged on all nine courts',()=>{
 const seen=new Set();
 for(const i of [0,1,2])for(const level of [0,1,2]){
    const {d:plain}=run(i,level,'trained',83);
    let last=-1;
    const {d:watched}=run(i,level,'trained',83,0,d=>{
       const hint=proof.counterCue(d,duelDanger(d));
       if(!['cut','heavy','gale'].includes(hint)||last+.14>d.real)return;
       last=d.real;
       seen.add(i);
       assert.ok(tryCounter(d,hint));
    });
    assert.ok(plain&&watched);
    assert.deepEqual(watched,plain);
 }
 assert.equal(seen.size,3);
});
