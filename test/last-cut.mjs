import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {D,run} from './duel_bench.mjs';
import {duelKit} from './duel-riglib.mjs';

const read=id=>fs.readFileSync(new URL('../src/'+id+'.js',import.meta.url),'utf8');
const ui=read('86_last_cut');
const part=name=>ui.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
const booth=duelKit([
 read('45_last_cut'),read('53_morrow_rescue'),read('74_last_cut'),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 read('74_duel_gift'),read('73_guardians'),read('74_edge'),read('74_duel_edge'),
 read('74_duel_talons'),read('74_duel_ground'),read('74_storm_ink'),read('74_duel_wax'),
 read('74_duel_camera').split('const escapeArrow=')[0],
 ...['lastCutHold','lastCutStep','lastCutHero','lastCutEnd','lastCutToggle'].map(part),
 `const mode='duelReel',duel={reel:'last',score:{first:true}},inkLayer={},hillQuiet=()=>{};
 let liveT=555;
 function open(tape,aspect){
    camera.aspect=aspect;
    court.root.position.set(37,118,-54);
    const q=duel.edit=lastCutBook(tape,CALM);
    q.photo={};q.points=new Map();q.epoch=41;
    return q;
 }
 // Use the real poses, recovery, trail and lens. Leave the WebGL
 // pass to the browser checks.
 function drawCourt(d){
    const beat=poseGuardian(d,d.time);
    if(!d.index)vesperHunt(d,d.time,beat);
    settleGuardian(d);
    poseFencer(d,d.time);pointCourtCamera(d,0);scene.updateMatrixWorld(true);
 }
 const background=()=>liveT;`
].join('\n'),['guardians','lastCutAvailable','lastCutDraw','lastCutStep','lastCutRun','lastCutTurn',
 'lastCutPath','lastCutHero','lastCutEnd','lastCutToggle','lastCutFraction','open','background']);

function win(i,kind='trained'){
 const tape=[];
 const {d}=run(i,1,kind,14,0,frame=>D.takePicture(tape,frame));
 return {d,tape};
}
const wins=[0,1,2].map(i=>win(i));
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const snap=kit=>{
 const a=kit.fightingTuck.arc.mesh;
 return [kit.camera.matrixWorld.toArray(),kit.camera.projectionMatrix.toArray(),
    kit.fightingTuck.blade.root.matrixWorld.toArray(),a.visible,
    ...(a.visible?[Array.from(a.geometry.attributes.position.array.slice(0,(a.geometry.drawRange.count/6+1)*6))]:[])];
};

test('Last cut opens only on a complete victory and never on a study or a loss',()=>{
 for(const a of wins){
    assert.equal(a.d.outcome,'won');assert.ok(booth.lastCutAvailable(a));
    for(const extra of [{study:{}},{correction:{}},{tape:[]},{tape:a.tape.slice(0,-1)},{tape:[a.d]}])
       assert.equal(booth.lastCutAvailable({...a,...extra}),false);
 }
 assert.equal(booth.lastCutAvailable(null),false);
 assert.equal(booth.lastCutAvailable(win(0,'still')),false);
});

test('every exposure survives seeking in reverse, then forward playback at several rates',()=>{
 const g=booth;
 for(const {tape} of wins){
    const original=structuredClone(tape);
    for(const hz of [12,24,61,144]){
       const q=g.open(tape,1.6);
       assert.ok(q.playing);assert.equal(q.at,0);
       for(let i=0;q.playing&&i<8*hz;i++){
          const from=q.at;g.lastCutRun(q,1/hz);
          const u=q.elapsed/q.span,at=tape[0].real+q.length*u*(1.66-.66*u);
          assert.ok(q.at>=from);
          assert.equal(tape[q.at],D.inkFrameAt(tape,at+1e-9));
       }
       assert.equal(q.playing,false);assert.equal(q.at,q.hero);
       g.lastCutToggle(q);assert.equal(q.at,0);assert.ok(q.playing);
       for(let i=q.hero;i>=0;i--){
          g.lastCutStep(q,i);assert.equal(q.at,i);
          assert.equal(q.playing,false);assert.equal(q.tape[i],tape[i]);
          const t=g.lastCutFraction(q);
          close(tape[0].real+q.length*t*(1.66-.66*t),tape[i].real);
       }
    }
    assert.deepEqual(tape,original);
 }
});

test('the crane anticipates a dead-centre crossing without a single-frame reversal',()=>{
 const path=booth.lastCutPath(Array.from({length:183},(_,i)=>({p:{x:0,z:(i-91)*.173},b:{x:0,z:0}})));
 assert.ok(path[91].lift>.98);
 assert.equal(path[0].lift,0);assert.equal(path.at(-1).lift,0);
 for(let i=1;i<path.length;i++){
    assert.ok(Math.abs(path[i].yaw-path[i-1].yaw)<.1);
    assert.ok(Math.abs(path[i].lift-path[i-1].lift)<.11);
 }
});

test('both faces stay inside the printable frame on desktop, portrait and ultrawide',()=>{
 const g=booth;
 for(const {tape,d} of wins){
    const original=structuredClone(tape);
    for(const a of [16/9,688/600,2.4,9/16,320/870,.875]){
       const q=g.open(tape,a),crop=a>=1?16/9:9/16;
       for(const i of [0,13,42,65,81,91,119,142,164,172,q.hero]){
          g.lastCutStep(q,i);g.lastCutDraw(q);
          const head=g.fightingTuck.j.head,eyes=g.guardians[d.index].eyes;
          for(const n of [head,...eyes]){
             const p=n.getWorldPosition(g.crewV()).project(g.camera);
             assert.ok(Math.abs(p.x)<Math.min(1,crop/a)&&Math.abs(p.y)<Math.min(1,a/crop)&&Math.abs(p.z)<1,
                `${d.card.name} ${i} @ ${a} ${p.toArray()}`);
          }
          assert.equal(g.background(),555);
       }
    }
    assert.deepEqual(tape,original);
 }
});

test('Hero pose scouts a real frame in either coat and returns to the same lens and blade trail',()=>{
 for(const g of [booth,booth.courtTest(true)])for(const plain of [false,true]){
    g.testCoat(plain);
    for(const {tape,d} of wins){
       const source=structuredClone(tape);
       const q=g.open(tape,plain?.477:1.78);
       if(g!==booth){assert.equal(q.at,q.hero);assert.equal(q.playing,false);}
       g.lastCutEnd(q);g.lastCutTurn(q,.276,.109,1.131);
       g.lastCutDraw(q);const before=snap(g);
       g.lastCutHero(q);g.lastCutDraw(q);
       assert.equal(q.subject,1);
       assert.equal(q.playing,false);
       assert.ok(q.at<q.hero&&q.at>=q.hero-20);
       assert.equal(tape[q.at].p.action,d.p.action);
       assert.ok(Number.isFinite(q.heroPose.score)&&q.photo.focus>0);
       assert.equal(q.heroPose.at,q.at);
       const picture=snap(g);
       g.lastCutEnd(q);g.lastCutDraw(q);
       assert.deepEqual(snap(g),before);
       g.lastCutHero(q);g.lastCutDraw(q);
       assert.deepEqual(snap(g),picture);
       g.lastCutEnd(q);
       assert.equal(q.subject,0);assert.equal(q.zoom,1.131);
       assert.deepEqual(tape,source);
    }
 }
});

test('expanding a print for the live preview restores the previous viewport even on failure',()=>{
 const before={x:18,y:29,z:512,w:291},seen=[];
 const renderer={
    getViewport:()=>before,getPixelRatio:()=>1.5,
    setViewport(...args){seen.push(args);}
 };
 const reveal=new Function('renderer','canvas','THREE','displayNegative',
    part('lastCutProof')+';return lastCutProof;')(renderer,{width:1260,height:600},{Vector4:class{}},
    ()=>{throw Error('exposure lost');});
 const p={s:{},plate:{},box:{w:.75,h:1}};
 assert.throws(()=>reveal(p),/exposure lost/);
 assert.deepEqual(seen,[[105,0,630,400],[before]]);
 reveal({...p,s:null});assert.equal(seen.length,2);
});

test('cancel, graphics loss or a different duel can invalidate a PNG while the encoder is working',()=>{
 const done=[],posts=[],failed=[],disposed=[];
 const api=new Function('done','posts','failed','disposed',`
    let noPicture=false;
    const duel={},q={name:'Vesper',at:104,photo:{}};
    const setText=()=>{},lastCutProof=()=>{},sunPrintRay=p=>p.plate.count++,
       sunPrintDispose=()=>{},lastCutHold=()=>{},lastCutMeter=()=>{},
       sunPrintDry=p=>{disposed.push(p.plate);p.plate=null;},
       sunPrintDevelop=()=>({toBlob:handler=>done.push(handler)}),
       $=id=>({focus(){}}),lastCutFail=()=>failed.push(true);
    ${part('lastCutDevelop')}
    ${part('lastCutLost')}
    ${part('lastCutCancel')}
    return {open(){
       duel.edit=q;noPicture=false;
       q.photo.plate={count:8,total:9,width:3840,height:2160};
       q.photo.job={deliver:(...args)=>posts.push(args)};
       lastCutDevelop(q);lastCutDevelop(q);
    },other(){duel.edit={};},lost(){noPicture=true;lastCutLost(q);},cancel(){lastCutCancel(q);}};`
 )(done,posts,failed,disposed);
 for(const erase of ['cancel','lost','other']){
    api.open();api[erase]();api.open();
    assert.equal(done.length,2);
    done.shift()('stale');
    assert.equal(posts.length,0);
    api.cancel();done.shift()('stale');
    assert.equal(posts.length,0);
 }
 api.open();done.shift()('card');
 assert.deepEqual(posts,[['card','Deckle-Vesper-104.png','Tuck and Vesper · Last cut']]);
 assert.equal(failed.length,0);
 api.open();done.shift()(null);assert.equal(failed.length,1);
 assert.equal(disposed.filter(Boolean).length,8);
});
