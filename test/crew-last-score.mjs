import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {crewBoot} from './crew-core.mjs';

const C=crewBoot();
const part=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const util=part('00_util'),sheet=part('71_company_last_score'),players=part('71_company_last');
function section(source,name,end){
 const start=source.indexOf(name),to=end?source.indexOf(end,start+name.length):source.length;
 assert.ok(start>=0&&to>start);return source.slice(start,to);
}
const score=new Function('"use strict";\n'+util+'\n'+sheet+'\nreturn crewPostScore;')();

test('The orchestra fits the entire print and the final bell lands on the final shot',()=>{
 const notes=score(),voices=new Set(notes.map(n=>n.id));
 assert.deepEqual(notes,score());
 assert.ok(notes.length>1000&&voices.size>=12);
 let at=-1;
 for(const n of notes){
    assert.ok(Number.isInteger(n.tick)&&n.tick>=at&&n.tick<10800);
    assert.ok(Number.isInteger(n.n)&&n.v>0&&n.v<2&&n.span>0&&n.span<4);
    assert.ok(Math.abs(n.side)<=1);
    at=n.tick;
 }
 for(let i=0;i<8;i++){
    const start=C.CREW_LAST_TIMES[i],end=C.CREW_LAST_TIMES[i+1];
    const scene=notes.filter(n=>n.tick>=start&&n.tick<end);
    assert.ok(scene.length>30);
    assert.ok(scene.some(n=>n.id==='bell'));
 }
 const end=notes.filter(n=>n.id==='bell'&&Math.abs(n.tick-C.CREW_LAST_TIMES[7]-821)<=3);
 assert.equal(end.length,2);assert.equal(Math.abs(end[1].n-end[0].n),24);
});

test('A variable display clock plays every attack once at all three transport speeds',()=>{
 const play=new Function('crewPostInstrument','crewPostScore','CREW_DT',
    '"use strict";let crewPostParts;'+section(players,'function crewPostPlay','function crewPostCues')+'\nreturn crewPostPlay;')
    ((m,n,t,rate)=>{assert.ok(t>=m.now);m.events.push(n);},score,1/120);
 for(const rate of [1,.5,.25]){
    const m={events:[],now:0},staff={};
    for(let frame=0;m.now*rate<90.2;frame++){
       play(m,staff,Math.min(10800,m.now*rate*120),rate,m.now);
       m.now+=[.016,.042,.007,.014,.069,.03][frame%6];
    }
    assert.deepEqual(m.events,score());
 }
});

test('Overlapping stereo renders discard the ramp at every internal seam',async()=>{
 const frames=C.CREW_LAST_END,joins=[],updates=[];
 const mix=new Function('crewLastStem','masterFilm','printBreath','CREW_LAST_END',
    '"use strict";\n'+util+'\n'+section(players,'async function crewLastMaster')+'\nreturn crewLastMaster;')(
    async(job,a,b)=>{
       assert.ok(a>=0&&b<=frames&&b-a<=1440);
       joins.push([a,b]);
       const left=new Float32Array((b-a)*400),right=new Float32Array(left.length);
       left.fill(.375);right.fill(-.625);
       // A fresh graph starts in silence and tapers into silence.
       if(a){left.fill(0,0,1000);right.fill(0,0,1000);}
       if(b<frames){left.fill(0,-20640);right.fill(0,-20640);}
       return {getChannelData:i=>i?right:left};
    },()=>{},async()=>{},frames);
 const sound=await mix({},k=>updates.push(k));
 assert.equal(sound.length,4320000);
 assert.equal(sound.sampleRate,48000);
 assert.equal(sound.duration,90);
 assert.ok(joins.length>=8&&joins.every(([a,b],j)=>!j||a<joins[j-1][1]&&b>joins[j-1][1]));
 assert.ok(updates.every((k,i)=>k>(updates[i-1]||0)));
 assert.equal(updates.at(-1),1);
 assert.ok(sound.getChannelData(0).every(v=>v===.375));
 assert.ok(sound.getChannelData(1).every(v=>v===-.625));
});

test('Film plans preserve the selected moment and land all eight cuts on a key frame',()=>{
 const plan=new Function('crewLastPack','CREW_LAST_END','CREW_LAST_TIMES',
   '"use strict";'+section(part('86_company_post_movie'),'function crewLastPlan','function crewLastClearRoll')+'\nreturn crewLastPlan;')(
   tick=>C.crewLastPack(tick,null,()=>172),C.CREW_LAST_END,C.CREW_LAST_TIMES);
 for(const rate of [24,30]){
    const p=plan({width:1280,height:720,rate},6358);
    assert.equal(p.frames,rate*90);assert.equal(p.samples,p.frames*48000/rate);
    assert.deepEqual(p.keyCuts.map(n=>n*120/rate),C.CREW_LAST_TIMES.slice(0,-1));
    assert.deepEqual(C.crewLastUnpack(p.tape,()=>172),{tick:6358,i:4,from:0,age:0,strip:[]});
 }
 assert.throws(()=>plan({rate:29}));assert.throws(()=>plan({rate:24},10801));
});
