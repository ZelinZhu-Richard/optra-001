import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=['00_util','59_vortex'].map(f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('\n');
const {
 makeLeafWake,shedSection,vortexFlow,convect,leaveVortices,wakeSection,
 stirFromLetter,vortexSamples,vortexPeriod
}=new Function(source+';return {makeLeafWake,shedSection,vortexFlow,convect,leaveVortices,wakeSection,stirFromLetter,vortexSamples,vortexPeriod}')();
function shed(w,t,speed=10,wind=0){
 const c={lift:0,wet:0,probes:Array(9).fill({x:wind,y:0,z:0})};
 const p={air:c.probes[0],vx:wind,vy:0,vz:-speed};
 const matrix=[1,0,0,0,0,1,0,0,0,0,1,0,t*wind,4,-speed*t,1];
 shedSection(w.tip,c,p,matrix,[-1.6,0,0,1.6,0,0],0,3,1);
 leaveVortices(w,t);
}
function close(x,y,e=1e-8){
 assert.ok(Math.abs(x-y)<e,`${x} does not match ${y}`);
}
test('Counter-rotating cores descend together and have finite on-axis velocity',()=>{
 const w=makeLeafWake();
 shed(w,0);
 const s=w.tip,h=s.p[1],out=new Float64Array(3);
 for(const x of [-1.6,1.6]){
    vortexFlow(s,s.p,.0225,s.strength,x,h,0,out,0);
    close(out[0],0);close(out[2],0);assert.ok(out[1]<-.12&&out[1]>-.3);
 }
 vortexFlow(s,s.p,.0225,s.strength,1.81,h,0,out,0);
 assert.ok(out[1]>1);
 let curl=0;
 for(let i=0;i<50;i++){
    const old=Math.atan2(s.p[7]-s.p[1],s.p[6]-s.p[0]);
    convect(s,1/60);
    close(s.p[1],s.p[4]);close(s.p[0],-s.p[3]);
    close(s.p[6],-s.p[9]);close(s.p[7],s.p[10]);
    const angle=Math.atan2(s.p[7]-s.p[1],s.p[6]-s.p[0]);
    curl+=Math.atan2(Math.sin(angle-old),Math.cos(angle-old));
 }
 assert.ok(s.p[1]<h-.056);assert.ok(curl<-Math.PI);
});
test('A crosswind carries the released trail and a later turn leaves the old tip behind',()=>{
 const w=makeLeafWake();
 for(let i=0;i<=30;i++)shed(w,i/60,10,3);
 const old=wakeSection(w,30);
 close(old.age,.5);close(old.p[0],-1.6+3*.5);close(old.p[2],0);
 const original=old.p.slice();
 w.tip.p[0]+=1.6;w.tip.p[3]+=1.6;
 leaveVortices(w,.5+vortexPeriod);
 close(old.p[0],original[0]+3*vortexPeriod);
 assert.ok(wakeSection(w,0).p[0]>1.4);
});
test('A 60 Hz strip is independent of the display rate, bounded and reset on seeks',()=>{
 let prior;
 for(const hz of [30,60,75,120,144]){
    const w=makeLeafWake();
    for(let i=0;i<=3*hz;i++)shed(w,i/hz,12,-3);
    assert.equal(w.count,vortexSamples);
    const oldest=wakeSection(w,w.count-1);
    close(oldest.age,(vortexSamples-1)/60);
    prior??=oldest.p.slice();
    for(let i=0;i<18;i++)close(oldest.p[i],prior[i]);
    const record=structuredClone(w);
    leaveVortices(w,3);assert.deepEqual(w,record);
    shed(w,2);assert.equal(w.count,1);
    shed(w,2.34);assert.equal(w.count,1);
    leaveVortices(w,2.34,true);assert.equal(w.count,1);
 }
});
test('A passing wing can lift a fallen leaf outside the tip but has a finite reach',()=>{
 const w=makeLeafWake(),out=new Float64Array(3);
 const b={x:-1.83,y:4,z:0};
 assert.equal(stirFromLetter(w,b,out),false);
 shed(w,0);
 assert.ok(stirFromLetter(w,b,out));assert.ok(out[1]>1.14);
 b.x=-1.31;assert.ok(stirFromLetter(w,b,out));assert.ok(out[1]<-1);
 b.z=3;assert.equal(stirFromLetter(w,b,out),false);
});
test('A wing at rest sheds no ink or circulation',()=>{
 const w=makeLeafWake();
 for(let i=0;i<=120;i++)shed(w,i/60,0);
 assert.equal(w.tip.ink,0);assert.equal(w.tip.strength,0);
 assert.deepEqual(wakeSection(w,63).p,w.tip.p);
});
