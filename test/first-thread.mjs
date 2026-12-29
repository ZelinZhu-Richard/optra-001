import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const game=boot('2026-12-29');
const art=rigBoot({terrain:game,
 source:[
   'const {STEP,sparkBasis,sparkSplice,sparkPoint,sparkMarks,sparkParting,sparkLand,sparkHeight,sparkLean,sparkTarget}=terrain;',
   'const camera=new THREE.PerspectiveCamera(58,1,.081,999),scene=new THREE.Scene();',
   read('72_court').split('function flatModel')[0],
   read('74_storm_ink'),read('74_first_light'),read('81_first_steer'),read('81_first_thread'),read('74_first_thread'),
   read('52_first_reply'),read('74_first_reply'),
   'const branchbird=branch(scene),roundFilm={bird:branchbird,halo:{material:{}},wings:[branch(branchbird),branch(branchbird)]};const calls=[];function pilotNote(side){calls.push(side);}'
 ].join('\n'),exports:['camera','scene','sparkCamera','sparkSongbird','pilotThread','pilotListen','pilotSilk','roundFilm','replyLens','replySeat','sparkSteer','pilotCue','pilotLesson','pilotLearning','calls']});
const {THREE,camera,roundFilm:s,pilotCue,pilotLesson,pilotThread}=art;
const vec=p=>new THREE.Vector3(p.x,p.y,p.z);
const a={root:new THREE.Group(),ribbons:[],folds:[new THREE.Group(),new THREE.Group()],thread:{root:{}},flare:new THREE.Sprite()};
const {sparkNew,sparkStep}=game;

// Read only the text prompt at the given cadence. Deliberately tap
// much too briefly at the fork and never read the 3D hint or use
// the pilot's coordinates. 'cue' enables the new coaching intervals.
function tryIt(frame,lag,device,amp,side,dive,late,kind,cue){
 const q=sparkNew(),taps=[];
 let prev=0,held=0,wing=0,rolled=false,catching=false;
 while(q.next<6){
    const t=q.t;
    if(q.tick%frame===0){
       const input={steer:held,dive};
       const reply=t>=12.956&&t<=15.249&&!rolled;
       const rise=t>=18.736&&t<20.5;
       const base=(t>8.867&&t<11.19||t>20.93&&t<22.81&&q.caught<4);
       const g=cue?pilotThread(q,input):null;
       const coach=(base||cue&&pilotLesson(q,g,reply)>.2)&&!reply&&!rise;
       if(coach&&t>8.93+late){
          const v=pilotCue(q,input,false,device==='pad',device==='touch',false,g?.line);
          const cmd=v.lift||v.on?0:v.dir;
          if(cmd!==prev){prev=cmd;taps.push([q.tick+lag,cmd]);}
       }else if(prev!==0){prev=0;taps.push([q.tick+lag,0]);}
    }
    while(taps.length&&taps[0][0]<=q.tick)held=taps.shift()[1]*amp;
    const tap=!q.open&&kind!==2&&t>.976||kind===1&&t>14.286&&!rolled||t>=19.931&&!wing;
    const steer=t<8.4?(t>6.727&&t<6.81?side:0):held;
    sparkStep(q,{steer,dive,tap},e=>{
       if(e==='beat'&&t<15.2)rolled=true;
       if(e==='beat'&&t>=19.9)wing++;
    });
 }
 return q;
}

test('after a missed turn the remaining stars can be flown by the prompts alone',t=>{
 for(const [name,amp] of [['key',1],['touch',.61],['pad',.823]]){
    let flights=0,before=0,after=0,all=0;
    for(const frame of [8,4,2])for(const delay of [17,26,34,45])for(const side of [-1,1])
    for(const dive of [0,1])for(const late of [0,.549,1.764])for(const kind of [1,2]){
       const fly=on=>tryIt(frame,delay,name,amp,side,dive,late,kind,on);
       const old=fly(false),q=fly(true);
       for(const s of [q,old]){
          assert.equal(s.side,side);assert.equal(s.marks[1],0);
       }
       assert.ok(q.caught>=4);
       if(q.caught===5)all++;
       before+=old.caught;after+=q.caught;flights++;
    }
    assert.equal(flights,288);assert.ok(all>219);assert.ok(after-before>flights);
    t.diagnostic(JSON.stringify({name,flights,before,after,all}));
 }
});

test('steering and release agree with the silk through a camera roll and both hairpins',t=>{
 const samples=Array(6).fill(0);
 let views=0,least=9,lit=0,folds=0,silent=0;
 for(const side of [-1,1])for(const d of [-1,0,1])for(let k=0;k<8;k++){
    const q=game.sparkNew(),f={};let note;
    while(q.t<23.47){
       const i=q.next,time=q.t,target=(i===1?side:1)*game.sparkMarks[i][1];
       const way=k<3?Math.max(-1,Math.min(1,(target-q.x)*[.58,.271,1.18][k])):
          k===3?0:k===4?1:k===5?Math.sin(time*1.741):k===6?(Math.cos(time*2.17)>0?-1:1):time<8?0:time<11?1:time<14?-1:1;
       const tap=!q.open?time>[.511,1.71,3.41][k%3]:k%2?q.tick%223===0:time>=14.28&&time<14.32||time>19.9&&time<20;
       const h={steer:k<3?way:side*way,dive:d,tap};
       sparkStep(q,h,e=>{
          if(e==='beat'&&q.t>=12.956&&q.t<15.2&&!note)note={tick:q.tick,grade:1};
       });
       art.pilotListen(f,q,h);
       if(q.t>=23.47||q.tick%4||!q.open||!f.thread)continue;
       const g=f.thread,p=game.sparkPlace(q),v=art.replySeat(q,note,false);
       const tip=pilotCue(q,h,q.next===1,false,false,false,g.line);
       if(g.urge)assert.equal(Math.sign(g.urge),tip.dir);
       if(g.line.lift||g.line.on)assert.equal(g.urge,0);
       if(g.line.lift)assert.equal(tip.lift,true);
       const lesson=pilotLesson(q,g,v?.window);
       if(v?.window||q.t>18.736&&q.t<20.5)assert.equal(lesson,0);
       for(const aspect of [.427,.5625,1,1.78,2.419]){
          views++;camera.aspect=aspect;art.sparkCamera(q,p);
          if(v)art.replyLens(v,p,camera);
          art.sparkSongbird(q,a,p);
          art.sparkSteer(q,a,p,g);
          const goal=vec(game.sparkTarget(g.i,g.i===1?g.side:q.side)).project(camera);
          if(!a.folds[0].visible&&g.urge)silent++;
          for(const m of a.folds)if(m.visible){
             const arrow=m.localToWorld(new THREE.Vector3(.643,0,0)).project(camera);
             assert.ok(arrow.x*goal.x>0&&Math.abs(arrow.x)<.995&&Math.abs(arrow.y)<.95);
             folds++;
          }
          art.pilotSilk(a,q,s,camera,g);
          if(!g.show){assert.ok(!a.silk?.root.visible);continue;}
          samples[g.i]++;
          assert.ok(a.silk.root.visible&&a.silk.lines.used()<=210);
          const pos=s.bird.position.clone().project(camera);
          assert.ok(Math.abs(pos.x)<.954&&Math.abs(pos.y)<.959);
          if(g.show>=.5&&g.left>.57){
             const gap=Math.hypot((pos.x-goal.x)*aspect,pos.y-goal.y);
             least=Math.min(least,gap);lit++;
             assert.ok(gap>.174,'bird over star '+g.i+' at '+q.t);
          }
       }
    }
 }
 assert.ok(views>150000&&lit>67000&&folds>65100&&silent>144);
 assert.ok(samples.every(n=>n>9100));
 t.diagnostic(JSON.stringify({views,lit,samples,folds,silent,least}));
});

test('a settled release fires once per seal, including between frames and after a pause',()=>{
 const q=Object.freeze({...sparkNew(),t:7.114,x:7.08,tick:1220,next:1,marks:[2],open:true,opened:.64});
 const tap=(f,tick,steer)=>art.pilotListen(f,{...q,tick},{steer,dive:0});
 for(const f of [{},{race:{}},{drill:{i:1}}]){
    art.calls.length=0;
    for(let i=0;i<3;i++){
       tap(f,q.tick+i*8,1);
       for(let j=1;j<8;j++){
          tap(f,q.tick+i*8+j,0);
          if(!i&&j<6)assert.deepEqual(art.calls,[]);
       }
    }
    const active=!(f.drill||f.race);
    assert.deepEqual(art.calls,active?[1]:[]);
    if(active){
       assert.equal(f.turn.cue,q.tick+6);
       assert.equal(f.thread.since,17*game.STEP);
    }else assert.equal(f.thread,null);
 }
 assert.equal(pilotThread(q,{steer:1},true),null);
 assert.equal(pilotThread({...q,open:false},{steer:-1}),null);
 const seat={...q,x:0};
 assert.equal(pilotThread(seat,{}).show,0);
 assert.equal(pilotThread(seat,{}).urge,0);
});

test('both threads land on the moving paper and leave no ink on a stored race',()=>{
 const q=Object.freeze({...sparkNew(),t:7.04,x:-6.44,tick:1020,next:1,marks:[2],open:true,opened:1});
 const g=Object.freeze({...pilotThread(q,{}),since:.269});
 function press(aspect){
    camera.aspect=aspect;
    const p=game.sparkPlace(q);art.sparkCamera(q,p);art.sparkSongbird(q,a,p);art.pilotSilk(a,q,s,camera,g);
    const {mesh,used}=a.silk.lines,b=mesh.geometry.attributes.position;
    const vertices=b.array.slice(0,used()*12);
    assert.ok(vertices.every(Number.isFinite));
    assert.ok(mesh.visible&&vertices.length>162*12);
    for(const [i,w] of s.wings.entries()){
       const tip=w.localToWorld(new THREE.Vector3((i*2-1)*.77,.015,.395));
       let min=Infinity;
       for(let j=0;j<used()*4;j++)min=Math.min(min,new THREE.Vector3().fromBufferAttribute(b,j).distanceTo(tip));
       assert.ok(min<.000035);
    }
    return vertices;
 }
 const saved=press(.461);press(1.93);
 art.pilotSilk(a,q,s,camera,null);
 assert.equal(a.silk.root.visible,false);
 assert.deepEqual(press(.461),saved);
});

test('the paper snap returns the audio bus, with or without a stereo panner',()=>{
 const make=new Function(read('71_first_thread')+`
    const samples=[],side=[],bus={},AC={currentTime:0};
    let OUT=bus;
    const hillVoices=play=>play(),tone=(...a)=>samples.push(a),noise=tone;
    function run(pan){
       if(pan)AC.createStereoPanner=()=>({pan:{
         setValueAtTime:n=>side.push(n),linearRampToValueAtTime:n=>side.push(n)},connect(){}});
       pilotNote(-1);return OUT===bus;
    }
    return {run,side,samples};
 `)();
 assert.ok(make.run(false));assert.deepEqual(make.side,[]);
 assert.ok(make.run(true));assert.deepEqual(make.side,[-.51,0]);assert.equal(make.samples.length,6);
 assert.equal(make.samples[2][4],'sine');
});
