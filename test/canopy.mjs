import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const source=['00_util','59_canopy','59_wind_study'].map(f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('\n');
const {
 leafVoice,makeCanopy,leafWidth,leafChord,leafDt,leafCols,leafCount,
 readCanopy,resetCanopy,advanceCanopy,flexCanopy,pressLeaf,leafTable,newWindStudy,pushWind,studyRain,advanceStudy
}=new Function(source+';return {leafVoice,makeCanopy,leafWidth,leafChord,leafDt,leafCols,leafCount,readCanopy,resetCanopy,advanceCanopy,flexCanopy,pressLeaf,leafTable,newWindStudy,pushWind,studyRain,advanceStudy}')();
const origin=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const pilot=()=>({air:{x:0,y:0,z:0},vx:0,vy:-1.5,vz:-8.6,wet:0});
const still=(x,y,z,f)=>Object.assign(f,{x:0,y:0,z:0});
function fly(p=pilot(),sample=still,calm=false){
 const c=makeCanopy();
 readCanopy(c,origin,p,sample,calm);advanceCanopy(c,0);
 return c;
}
function close(x,y,e=1e-9){
 assert.ok(Math.abs(x-y)<e,`${x} expected to be within ${e} of ${y}`);
}
test('Air is measured at nine world points, rotated to the wing and interpolated to every vertex',()=>{
 const c=makeCanopy(),p=pilot();
 p.air={x:2,y:8,z:9};p.vy=-1;
 const quarterTurn=[0,0,-1,0,0,1,0,0,1,0,0,0,5,98,-12,1];
 const seen=[];
 const sample=(x,y,z,f)=>{
    seen.push([x,y,z]);
    Object.assign(f,{x:3+y*.02,y:1+z+12,z:-4+.4*(x-5)});
 };
 readCanopy(c,quarterTurn,p,sample,false);
 assert.equal(seen.length,9);
 assert.deepEqual(seen[4],[5,98,-12]);
 close(seen[0][2],-12+leafWidth/2);close(seen[8][0],5+leafChord/2);
 for(let k=0;k<c.q.length;k+=3){
    const x=c.uv[k]*leafWidth/2,z=c.uv[k+1]*leafChord/2;
    close(c.air[k],-17.6-.4*z);close(c.air[k+1],9-x);close(c.air[k+2],2);
 }
});
test('A narrow thermal lifts the side that actually enters it and rain sags the span',()=>{
 const height=side=>{
    const c=fly(pilot(),(x,y,z,f)=>Object.assign(f,{x:0,y:side*x>1?11:0,z:0}));
    for(let i=0;i<120;i++)flexCanopy(c);
    return [c.q[52*3+1],c.q[64*3+1]];
 };
 const normal=height(0),left=height(-1),right=height(1);
 assert.ok(left[0]>normal[0]+.19&&right[1]>normal[1]+.19);
 close(left[1],normal[1],.015);close(right[0],normal[0],.015);
 function tip(wet){
    const c=fly({...pilot(),wet},still,true);
    for(let i=0;i<240;i++)flexCanopy(c);
    return c.q[52*3+1]+c.q[64*3+1];
 }
 assert.ok(tip(0)-tip(1)>.46);
});
test('All triangles agree on every fold during opening, beating and diving',()=>{
 const c=fly(),mesh=[];
 for(let j=0;j<8;j++)for(let i=0;i<12;i++){
    const k=j*leafCols+i;
    for(const n of [k,k+13,k+1,k+13,k+14,k+1])
      mesh.push(c.uv[n*3]*leafWidth/2,0,c.uv[n*3+1]*leafChord/2);
 }
 const table=leafTable(new Float32Array(mesh)),output=new Float32Array(mesh.length);
 assert.equal(new Set(table).size,117);
 for(let f=0;f<=24;f++){
    const seen=new Map();
    advanceCanopy(c,1/60);
    pressLeaf(c,table,output,f/24,Math.sin(f/24*Math.PI),Math.cos(f/24*Math.PI)**2);
    for(let j=0;j<table.length;j++){
       const here=output.subarray(j*3,j*3+3);
       assert.ok(here.every(Number.isFinite));
       if(seen.has(table[j]))assert.deepEqual(here,seen.get(table[j]));
       seen.set(table[j],here);
    }
 }
});
test('Steady air gives the same solve at 30, 60, 90, 120 and 144 Hz and stays put for photos',()=>{
 let first;
 for(const hz of [30,60,90,120,144]){
    const c=fly();
    for(let i=0;i<2*hz;i++)advanceCanopy(c,1/hz);
    first??=c.q.slice();
    assert.deepEqual(c.q,first);
    const saved=structuredClone(c);
    for(let i=0;i<50;i++)advanceCanopy(c,0);
    assert.deepEqual(c,saved);
    advanceCanopy(c,.312);
    assert.deepEqual(c.q,c.target);
    assert.ok(c.v.every(v=>!v));assert.equal(c.remainder,0);
 }
});

test('Four suspension points stay exact through gusts, diving rain and a 6.7 m/s shear',()=>{
 const c=makeCanopy(),p=pilot(),{q}=c;
 const pins=[];
 for(let i=0;i<leafCount;i++)if(!c.free[i])pins.push(i*3);
 assert.deepEqual(pins,[45,69,279,303]);
 const sample=(x,y,z,s)=>Object.assign(s,{x:p.air.x,y:p.air.y+(x>1?6.7:0),z:p.air.z+2*x});
 let clearance=99,largest=0;
 for(let i=0;i<3200;i++){
    const t=i*leafDt;
    p.vx=6*Math.cos(.62*t);p.vz=-5.9-18*Math.max(0,Math.cos(1.71*t));p.vy=14*Math.sin(.92*t);
    p.wet=.5+.5*Math.cos(1.67*t);
    p.air.x=12*Math.sin(3.42*t);p.air.y=8*Math.cos(2.26*t)+5;p.air.z=9*Math.cos(5.13*t);
    readCanopy(c,origin,p,sample,false);
    if(!i)resetCanopy(c);
    flexCanopy(c);
    for(const r of pins)for(let j=0;j<3;j++)assert.equal(q[r+j],c.target[r+j]);
    for(let k=0;k<c.links.length;k+=5){
       if(c.links[k+3]+c.links[k+4]<.9)continue;
       const a=c.links[k],b=c.links[k+1];
       const ratio=Math.hypot(q[a]-q[b],q[a+1]-q[b+1],q[a+2]-q[b+2])/c.links[k+2];
       largest=Math.max(largest,Math.abs(1-ratio));
    }
    for(let k=0;k<q.length;k+=3){
       if(Math.abs(q[k])<.37&&Math.abs(q[k+2])<.4)clearance=Math.min(clearance,q[k+1]);
    }
 }
 assert.ok(clearance>.14);assert.ok(largest<.07);
});

test('A wind study bends both tips independently without writing to the captured instant',()=>{
 const c=fly(pilot(),still,true);
 for(let i=0;i<240;i++)flexCanopy(c);
 const shot=structuredClone(c);
 const s=newWindStudy(c);
 assert.deepEqual(s.sheet,shot);
 advanceStudy(s,5);assert.deepEqual(s.sheet,shot);
 pushWind(s,3,1,0,1);pushWind(s,4,-1,0,-1);
 for(let i=0;i<90;i++)advanceStudy(s,1/60);
 assert.ok(s.tip[0]<-.19);assert.ok(s.tip[1]>.13);assert.ok(s.peak>.25);
 assert.ok(s.sheet.air[64*3+1]>16&&s.sheet.air[52*3+1]<-13);
 pushWind(s,3,1,0,0);
 advanceStudy(s,1/60);assert.equal(s.jets.size,1);
 pushWind(s,4,-1,0,0);
 studyRain(s);
 for(let i=0;i<120;i++)advanceStudy(s,1/60);
 assert.ok(s.tip.every(x=>x<-.24));assert.ok(s.sheet.soak>.999);
 assert.deepEqual(c,shot);assert.deepEqual(newWindStudy(c).sheet,shot);
});
test('Four fingertips, a rain change and interrupted inputs keep the load finite',()=>{
 const c=fly(),s=newWindStudy(c);
 for(let i=0;i<9;i++)pushWind(s,i,8,-5,14);
 assert.equal(s.jets.size,4);
 assert.deepEqual(s.jets.get(0),{x:1,z:-1,power:1});
 for(let i=0;i<360;i++){
    for(let j=0;j<4;j++)pushWind(s,j,Math.sin(i*.13+j),Math.cos(i*.085-j),j<2?1:-1);
    if(i%21===0)studyRain(s);
    advanceStudy(s,i%40===0?.8:1/30);
    assert.ok(s.sheet.q.every(Number.isFinite));assert.ok(s.sheet.load.every(Number.isFinite));
    assert.ok(s.sheet.air.every(v=>Math.abs(v)<=34));
 }
 s.jets.clear();advanceStudy(s,1/60);
 assert.equal(s.jets.size,0);assert.deepEqual(s.sheet.air,s.origin);
});

test('Two trailing corners drive independent, bounded stereo rustles, muffled by rain',()=>{
 const c=makeCanopy(),out={};
 assert.equal(leafVoice(c,-1,out),out);
 const still=out.gain;
 for(let j=4;j<=8;j++)for(let i=0;i<4;i++){
    const n=j*leafCols+i;c.v[3*n+1]=3;c.load[n]=39;
 }
 const l=leafVoice(c,-1,{}),r=leafVoice(c,1,{});
 assert.equal(r.gain,still);
 assert.ok(l.hz>r.hz*2&&l.gain>r.gain*4&&l.gain<.052);
 c.airspeed=52;
 const fast=leafVoice(c,-1,{});
 c.soak=1;
 const wet=leafVoice(c,-1,{});
 assert.ok(fast.hz<3900&&wet.hz<fast.hz*.7&&wet.gain<fast.gain*.66);
});
