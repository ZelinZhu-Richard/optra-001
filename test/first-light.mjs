import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const w=boot('2026-12-29');
const {sparkNew,sparkStep,sparkMarks,sparkLand,sparkStrike,sparkAward,sparkWindow,sparkPlace,sparkTarget,STEP}=w;
const viewCode=['00_util','74_first_light'].map(file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8')).join('\n');
const {THREE}=rigBoot();
const camera=new THREE.PerspectiveCamera(58,1,.15,1400);
const frame=new Function('w','THREE','camera',`
 const {sparkBasis,sparkPoint,sparkParting,sparkLand,sparkHeight,sparkSplice}=w,CALM=false;
 ${viewCode}
 return {place:sparkCamera,reverse:sparkClose};`)(w,THREE,camera);

function pilot(side,beat=true){
 return q=>{
    const i=q.next,aim=(sparkMarks[i]?.[1]||0)*(i===1?side:1);
    const steer=Math.max(-1,Math.min(1,(aim-q.x)*.81));
    const tap=!q.open&&q.t>1.2||beat&&q.t>20&&q.t<20.08||sparkWindow(q)===2;
    return {steer,tap};
 };
}
function fly(aim=()=>({}),watch=()=>{}){
 const q=sparkNew(),events=[];
 while(!q.ended&&q.tick<6000){
    sparkStep(q,aim(q),(id,grade)=>events.push({id,grade,at:q.tick}));
    watch(q);
 }
 assert.equal(q.ended,true);
 assert.ok(q.tick*STEP>35&&q.tick*STEP<49);
 return {q,events};
}
test('an early unfold is buffered, the last spark waits for the player and an idle flight still lands',()=>{
 const {q,events}=fly();
 assert.deepEqual([q.open,q.manual,q.save,q.beats],[true,false,-1,0]);
 assert.equal(q.caught,1);
 assert.deepEqual(events.filter(e=>['fall','unfold','perch','assist','home'].includes(e.id)).map(e=>e.id),
   ['fall','unfold','assist','perch','home']);
 const early=fly(q=>({tap:q.tick===4})).q;
 assert.equal(early.manual,true);assert.ok(early.opened<.45);
 assert.equal(early.beats,0);assert.equal(early.save,-1);
});
test('both flocks can be flown perfectly and the high star rewards a well-timed beat',()=>{
 for(const side of [-1,1]){
    const {q,events}=fly(pilot(side));
    assert.equal(q.side,side);assert.equal(q.perfect,6);
    assert.equal(q.beats,1);assert.equal(q.best,6);
    assert.deepEqual(q.marks,[2,2,2,2,2,2]);
    assert.equal(q.save,2);assert.equal(sparkAward(q),'A perfect dawn');
    assert.equal(events.filter(e=>e.id==='rescue').length,1);
    const plain=fly(pilot(side,false)).q;
    assert.equal(plain.caught,6);
    assert.deepEqual(plain.marks,[2,2,2,2,1,2]);
    assert.equal(sparkAward(plain),'Keeper of the light');
 }
});
test('the first visible rescue prompt accepts a press and the silver edge rewards a later press',()=>{
 // Sample either side directly, then press at the next live tick.
 assert.equal(sparkWindow({t:sparkStrike-.221}),1);
 assert.equal(sparkWindow({t:sparkStrike-.219}),2);
 for(const [delta,save] of [[-1.97,1],[-1.1,1],[-.23,1],[-.21,2],[.089,2],[.14,1],[.23,-1]]){
    let spent=false,pause=0;
    const {q,events}=fly(q=>{
       const tap=!spent&&q.t>=sparkStrike+delta;
       if(tap)spent=true;
       return {tap};
    },q=>{if(q.hold>0)pause++;});
    assert.equal(q.save,save,'offset '+delta);
    assert.equal(events.filter(e=>e.id==='rescue'||e.id==='assist').length,1);
    if(save>0)assert.ok(pause*STEP>.09&&pause*STEP<.16);
 }
});
test('the flight clock is independent of the island and frame batches, including a dropped frame',()=>{
 const before=JSON.stringify([w.P,w.journal,w.STAT,w.trip,w.clock]);
 const input=pilot(1),acts=[];
 const normal=fly(q=>{const a=input(q);acts.push(a);return a;});
 const q=sparkNew(),events=[];let i=0,remaining=0;
 while(!q.ended&&i<5000){
    remaining+=[.1,1/60,1/48,1/144,1/24][i++%5];
    while(remaining>=STEP&&!q.ended){
       sparkStep(q,acts[q.tick],(id,grade)=>events.push({id,grade,at:q.tick}));remaining-=STEP;
    }
 }
 assert.deepEqual({q,events},normal);
 assert.equal(before,JSON.stringify([w.P,w.journal,w.STAT,w.trip,w.clock]));
});
test('even full deflection, dive or repeated lifts clear the real terrain on both routes',()=>{
 for(const steer of [-1,1])for(const dive of [-1,0,1])for(const beat of [false,true]){
    const {q}=fly(q=>({steer,dive,tap:beat&&q.tick%24===0}),q=>{
       if(q.t<=0||q.t>=sparkLand)return;
       const p=sparkPlace(q),sea=Math.max(0,w.groundAt(p.x,p.z));
       assert.ok(p.y>sea-.001,'terrain '+q.t);
       if(q.t<33)assert.ok(p.y-sea>3.6,'safe in the turn at '+q.t);
    });
    assert.equal(q.side,steer);
 }
 const p=sparkPlace({...sparkNew(),t:sparkLand});
 assert.equal(p.x,0);assert.equal(p.z,w.P.z);assert.equal(p.y,w.P.y);
});
test('the tracking camera clears both branches and keeps the early stars above the folded canopy',()=>{
 const project=p=>new THREE.Vector3(p.x,p.y,p.z).project(camera);
 for(const side of [-1,1])for(const ratio of [16/9,688/600,390/844]){
    const clear=sparkMarks.map(()=>0);
    let last=null,previous=false;
    camera.aspect=ratio;
    fly(pilot(side),q=>{
       if(q.t<.018||q.t>=sparkLand)return;
       const p=sparkPlace(q);
       frame.place(q,p);
       const c=camera.position;
       assert.ok(c.y>Math.max(0,w.groundAt(c.x,c.z))+.5,'camera above horizon '+q.t);
       const reverse=!!frame.reverse(q),cut=reverse!==previous;
       previous=reverse;
       if(!q.open)return;
       if(last&&!cut)assert.ok(last.angleTo(camera.quaternion)<.05,'no single frame snap in the turn '+q.t);
       last=camera.quaternion.clone();
       const body=project({...p,y:p.y+1.3});
       assert.ok(Math.abs(body.x)<.84&&Math.abs(body.y)<.92&&Math.abs(body.z)<1,'on screen '+q.t);
       const i=q.next;if(i>=6)return;
       const secs=sparkMarks[i][0]-q.t;
       if(secs>3.1||secs<.24||i===1&&q.t<5.53)return;
       const roof=project({...p,y:p.y+2.82}),target=project(sparkTarget(i,side));
       if(Math.max(Math.abs(target.x),Math.abs(target.y))<.9&&
         (Math.abs(target.x)*ratio>.3||target.y-roof.y>.06))clear[i]+=STEP;
    });
    for(const [i,n] of clear.entries())assert.ok(n>=1.52,'star '+i+' at '+ratio+' visible for '+n);
 }
});
