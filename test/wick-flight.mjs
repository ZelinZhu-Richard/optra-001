import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const W=boot('2026-12-29'),{THREE}=rigBoot();
const all=W.wickVoices.map(v=>v.id);
const episodes=all.map((id,i)=>[id,all[(i+2)%18],all[(i+7)%18]]);
const bits=q=>{
 const v=W.wickAim(q);
 const dx=v&&!v.k.cut?v.k.x-q.x-q.vx*.096:0;
 return {steer:Math.abs(dx)>.36?Math.sign(dx):0,tap:!!v?.now};
};
function travel(ids,sample,assist=false,fall=null,chunk=1){
 const q=W.wickNew(ids,fall,assist),events=[];
 const send=(e,k,mark)=>events.push([q.tick,e,k?.index??k??null,mark]);
 let cmd;
 for(let j=0;j<12000&&!q.ended;j++){
    if(j%chunk===0)cmd=sample(q);
    W.wickStep(q,cmd,send);
 }
 assert(q.ended);
 assert.equal(q.phase,3);
 assert.equal(q.marks.length,18);
 for(const [k,n] of [['launch',1],['go',1],['chorus',3],['north',1],['window',1]])assert.equal(events.filter(a=>a[1]===k).length,n);
 assert.equal(events.filter(a=>['gather','miss','cut'].includes(a[1])).length,18);
 return {q,events};
}
test('all 4,896 ordered sets have exactly eighteen knots with common endpoints and tangents',()=>{
 let choices=0;
 const base=episodes[0],joins=[0,20.5,41,61.5].map(t=>W.wickBasis(base,t));
 for(const a of all)for(const b of all)for(const c of all){
    const names=[a,b,c],q=W.wickNew(names);
    if(new Set(names).size<3){assert(!q);continue;}
    choices++;
    assert.equal(q.knots.length,18);
    assert.equal(q.knots.filter(k=>k.cut&&k.j===5).length,3);
    for(const [i,t] of [0,20.5,41,61.5].entries()){
       const p=W.wickBasis(names,t),lead=joins[i];
       for(const k of ['x','y','z'])assert(Math.abs(p[k]-lead[k])<1e-10);
       assert(Math.abs(p.fx-lead.fx)+Math.abs(p.fz-lead.fz)<.0013);
    }
    assert(q.knots.every((k,i)=>i===k.index&&Math.abs(k.x)<7&&Number.isFinite(k.p.y)));
 }
 assert.equal(choices,4896);
 const a=W.wickNew(base,{side:1}),b=W.wickNew(base,{side:-1});
 assert.notEqual(a.knots[0].verse,b.knots[0].verse);
 assert.deepEqual(a.knots.slice(6),b.knots.slice(6));
});
test('each voice in each slot can be perfect with steering and taps at 15, 30 and 120 Hz',()=>{
 const before=JSON.stringify([W.P,W.STAT,W.journal,W.clock]);
 for(const path of episodes)for(const side of [-1,1])for(const chunk of [1,4,8]){
    const {q}=travel(path,bits,false,{side},chunk);
    assert.equal(q.score,36,path+' at '+120/chunk+' Hz, '+q.marks.join(''));
    assert.equal(q.best,18);
    assert.equal(q.assistHits,0);
    assert(q.age>58*120&&q.age<78*120);
    const copy=structuredClone(q);
    W.wickStep(q,{steer:1,tap:true});assert.deepEqual(q,copy);
 }
 assert.equal(JSON.stringify([W.P,W.STAT,W.journal,W.clock]),before);
});
test('a missed cut never strands a rider. Guiding hands collect the strands and keep silver for the player',()=>{
 for(const path of episodes){
    const {q}=travel(path,()=>({}));
    assert(q.score<18&&q.marks.includes(0));
    const assist=travel(path,()=>({}),true).q;
    assert(assist.assistHits>2&&assist.marks.every(x=>x>=1));
    const slow=travel(path,bits,true).q;
    assert.equal(slow.score,36);
    const tapped=new Set();
    const early=travel(path,s=>{
       const v=W.wickAim(s),tap=!!(v?.k.cut&&v.left<=157&&!tapped.has(s.next));
       if(tap)tapped.add(s.next);
       return {...bits(s),tap};
    }).q;
    assert.equal(tapped.size,early.knots.filter(k=>k.cut).length);
    assert(early.knots.every((k,i)=>!k.cut||early.marks[i]===1));
 }
});
test('a buffered blow lands once, the silver edge gives two points and the hit pause holds all transforms',()=>{
 const events=[];
 for(const [left,mark] of [[183,0],[169,1],[132,1],[27,1],[26,2],[1,2]]){
    const q=W.wickNew(episodes[0]),k=q.knots.find(v=>v.cut);
    q.tick=k.at-201;q.next=k.index;
    const send=e=>events.push(e);
    let hold=0,at;
    while(q.tick<k.at+33){
       W.wickStep(q,{tap:q.tick===k.at-left},send);
       if(q.freeze){
          const p=W.wickHorizon(q);
          if(at)assert.deepEqual(at,p);
          at=p;hold++;
       }
    }
    assert.deepEqual(q.marks,[mark]);
    assert.equal(hold,mark===2?13:mark?6:0);
 }
 assert.equal(events.filter(k=>k==='cut').length,5);
});
test('both wingtips, lens, rider and the view through every bend clear the island and the Spindle',()=>{
 const camera=new THREE.PerspectiveCamera(58,1,.15,1400);
 const project=p=>new THREE.Vector3(p.x,p.y,p.z).project(camera);
 const modes=[[2.31,false],[1.6,false],[.78,false],[390/844,false],[.45,true]];
 const front=W.wickNew(episodes[0]);
 for(const names of episodes)for(const sign of [-1,1]){
    const q=W.wickNew(names);
    const lenses=modes.map(([ratio,calm])=>({ratio,calm,last:null,seen:q.knots.map(()=>0)}));
    for(let r=-W.wickPrelude;r<=W.wickArrive;r+=6){
       q.tick=r;q.time=r/120;
       const f=Math.min(1,Math.max(0,(r+123)/120))*Math.min(1,Math.max(0,(W.wickLast+160-r)/160));
       q.x=sign*9.6*f;q.bank=-.625*sign*f;
       const p=W.wickHorizon(q);
       for(const j of [-4.5,0,4.5]){
          const l=W.sparkPoint(p,j,Math.sin(p.bank)*j,0);
          assert(l.y>Math.max(0,W.groundAt(l.x,l.z))+1);
          assert(!W.nearSurface(l.x,l.y,l.z,1.1),'wing '+names+' '+q.time);
       }
       const next=front.knots.find(k=>k.at>r);
       for(const v of lenses){
          const {eye:e,look:l,roll,fov}=W.wickLens(q,p,v.ratio,v.calm);
          assert(e.y>Math.max(0,W.groundAt(e.x,e.z))+.5);
          assert(!W.nearSurface(e.x,e.y,e.z,.61));
          const gap=new THREE.Vector3(p.x-e.x,p.y-e.y,p.z-e.z);
          const len=gap.length();gap.normalize();
          assert(W.rayHit(e.x,e.y,e.z,...gap.toArray(),len)>=len-.35);
          if(v.calm)assert.equal(roll,0);
          camera.aspect=v.ratio;camera.position.set(e.x,e.y,e.z);
          camera.lookAt(l.x,l.y,l.z);camera.rotateZ(roll);
          camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
          if(v.last)assert(v.last.angleTo(camera.quaternion)<.138,'smooth turn '+q.time);
          v.last=camera.quaternion.clone();
          const bird=project(p);
          assert(Math.abs(bird.x)<.21&&Math.abs(bird.y)<.466&&Math.abs(bird.z)<1);
          const k=next&&q.knots[next.index];
          if(!k||k.cut||k.at-r>255||k.at-r<13)continue;
          const point=project(k.p);
          if(Math.max(Math.abs(point.x),Math.abs(point.y))<.887&&point.z<1&&point.z>0&&
             (Math.abs(point.x-bird.x)*v.ratio>.363||point.y-bird.y>.14))v.seen[k.index]+=6;
       }
    }
    for(const {seen,ratio} of lenses)for(const k of q.knots)if(!k.cut){
       assert(seen[k.index]>=102,'advance sight '+names+' '+k.index+' '+ratio+' '+seen[k.index]);
    }
 }
});
test('a wingbeat lifts the rider gradually and cannot steal the last shot',()=>{
 const q=W.wickNew(episodes[0]),accents=[];
 let previous;
 while(!q.ended){
    const old=q.tick;
    W.wickStep(q,{tap:true},e=>{if(e==='beat')accents.push(old);});
    if(previous!==undefined)assert(Math.abs(q.rise-previous)<.12);
    previous=q.rise;
 }
 assert(accents.length>8);assert(accents.every(t=>t<W.wickLast+17));
 assert.equal(q.wing,0);
});
