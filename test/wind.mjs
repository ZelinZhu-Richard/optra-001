import {strict as assert} from 'node:assert';
import test from 'node:test';
import {boot} from './core.mjs';

const w=boot('2026-12-25');
const approx=(a,b,tol=.0001)=>assert(Math.abs(a-b)<tol,String(a)+' differs from '+b);
test('Ribbons integrate wind in metres per second and stop at the ground',()=>{
  const values=new Float32Array(6*13);
  function breeze(x,y,z,o){Object.assign(o,{x:3,y:-2,z:4,lift:-2,hot:0});}
  const steps=w.sampleStream(values,0,0,2,10,.32,12,.125,breeze,()=>0);
  assert.equal(steps,8);
  for(let i=0;i<steps;i++){
    approx(values[6*i],3*i/8);approx(values[6*i+1],2-2*i/8);
    approx(values[6*i+2],10+4*i/8);approx(values[6*i+3],.32+i/8);
    assert(values[6*i+1]>0);
  }
  assert.equal(w.sampleStream(values,0,0,3,0,0,12,.1,(x,y,z,o)=>Object.assign(o,{x:0,y:0,z:0}),()=>0),0);
});
test('The midpoint method bends a stream in a rotating field',()=>{
  const values=new Float64Array(6*81);
  function turn(x,y,z,o){Object.assign(o,{x:-z,y:0,z:x,lift:0,hot:0});}
  assert.equal(w.sampleStream(values,0,4,1,0,0,80,Math.PI/160,turn,()=>0),81);
  approx(values.at(-6),0,.001);approx(values.at(-4),4,.001);
});
test('Heat, slope lift, downdraft and shelter report distinct local measurements',()=>{
  const read=(y,hot=0,expo=1)=>w.windReading({x:3,y,z:4,hot,expo});
  assert.deepEqual(read(11,10),['Heat',11,'↑','hot']);
  assert.deepEqual(read(2),['Lift',2,'↑','lift']);
  assert.deepEqual(read(-2.5),['Downdraft',2.5,'↓','sink']);
  assert.deepEqual(read(0,0,.18),['Shelter',5,'','lee']);
  assert.deepEqual(read(0),['Wind',5,'','wind']);
});
test('The beach grate creates steep hot paths, and sampling them does not move the courier or advance the clocks',()=>{
  const b=boot();const {IN,P}=b;
  const traces=level=>{
    const hot=[],rows=[];
    b.windSeeds({stream(x,y,z,t,step,alpha){
      assert([x,y,z,t,step,alpha].every(Number.isFinite));
      const samples=new Float32Array(6*18);
      const n=b.brushWind(samples,0,x,y,z,t,17,step);
      if(n<3)return;
      for(let i=0;i<n;i++)assert(samples[i*6+1]>b.groundAt(samples[i*6],samples[i*6+2]));
      rows.push([x,y,z,t,alpha]);
      if(samples[4]>2&&samples[6*(n-1)+1]>y+9)hot.push(samples[4]);
    }},P,level);
    return {hot,rows};
  };
  const before=traces(1);
  assert.equal(before.hot.length,0);
  IN.use=1;b.advance(.1);
  const snapshot=JSON.stringify([b.snapshot(),b.SKY,P,IN]);
  const fine=traces(1),fast=traces(0);
  assert(fine.hot.length>=8&&fast.hot.length>=4);
  assert(fine.rows.length>fast.rows.length&&fine.rows.length<=156);
  assert.deepEqual(fine,traces(1));
  assert.equal(JSON.stringify([b.snapshot(),b.SKY,P,IN]),snapshot);
});
test('Each matchbook has a raised base in the headless world',()=>{
  for(const [x,z] of w.MATCHBOOKS){
    const top=w.groundAt(x,z)+.15;
    assert(w.nearSurface(x,top+.05,z,.099),'surface at '+x+','+z);
    approx(w.NEAR.d,.05,.002);
  }
});
test('The thorn gate leaves room to look up the lane and has a roof',()=>{
  const {x,y,z}=w.GATE;
  const tests=[[81.8,55.71,-88.5],[79.48,55.42,-91.13]];
  for(const [px,py,pz] of tests){
    const dx=x-px,dy=y-py,dz=z-pz,d=Math.hypot(dx,dy,dz);
    const dist=w.rayHit(px,py+1.47,pz,dx/d,dy/d,dz/d,d);
    assert(dist>d-3.7,'Blocked sightline at '+dist);
  }
  const ceiling=w.rayHit(x,y+3.12,z,0,1,0,3.5);
  assert(ceiling<2&&ceiling>.36);
});
