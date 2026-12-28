// Summarize measurements across navigations. A frame's observations
// first reduce to one number per run, so long runs get no extra weight.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {stats,column,num,q,spread} from './stats.mjs';
import {progress} from './pairs.mjs';

const dir=fileURLToPath(new URL('../out/perf/',import.meta.url));
const names=process.argv.slice(2);
if(!names.length)throw Error('Pass the name(s) of completed benchmark runs');
// Name each long task by the stage it began in, so that a stall in one
// build can be matched with its counterpart in the other.
function stage(row,t){
 const context=row.end+row.waitGraphics,warm=context+row.graphics,ready=row.ready;
 for(const [at,name] of [[row.start,'parse'],[row.end,'startIsland'],[context,'wait'],[warm,'graphics'],
    [warm+row.ink,'shaders'],[ready,'first draw'],[row.clicked??Infinity,'title'],
    [row.clicked+row.clickSync,'click'],[row.clicked+row.play,'introduction']])if(t<at)return name;
 return 'play';
}
function stalls(a,b){
 const groups=[a,b].map(rows=>{
    const by=new Map();
    for(const [i,row] of rows.entries())for(const [t,ms] of row.tasks){
       // A task reported at the boundary starts just before its own mark.
       const name=stage(row,t+Math.min(ms/2,25));
       if(!by.has(name))by.set(name,new Map());
       const runs=by.get(name);runs.set(i,[...(runs.get(i)||[]),ms]);
    }
    return by;
 });
 for(const name of new Set(groups.flatMap(g=>[...g.keys()]))){
    const line=groups.map((g,k)=>{
       const runs=[...(g.get(name)?.values()||[])],n=[a,b][k].length;
       return 'AB'[k]+' '+runs.length+'/'+n+' runs'+(runs.length?', '+runs.flat().length+' tasks, median longest '+num(q(runs.map(r=>Math.max(...r))))+' max '+num(Math.max(...runs.flat())):'');
    });
    const only=groups[1].has(name)&&!groups[0].has(name)&&a.length;
    console.log('tasks >50 ms in '+name.padEnd(12),line.join('   '),only?'  NEW IN B':'');
 }
}
function proof(a,b,kind){
 for(const row of a){
    const other=b.find(r=>r.view===row.view&&r.width===row.width&&r.touch===row.touch);
    if(kind==='shots'){
       console.log(row.view,row.width,'WebGL',row.pixels,'overlay',row.composite);
       if(!b.length)continue;
       assert.deepStrictEqual(row.fixed,other?.fixed);
       for(const key of ['pixels','composite'])assert.equal(row[key],other[key],row.view+' '+row.width+' '+key);
    }else{
       console.log(row.touch?'coarse':'fine',Object.keys(row.arrays).length,'groups',
          Object.values(row.arrays).reduce((n,e)=>n+e.size,0),'bytes');
       if(b.length){
          assert.deepStrictEqual(row.arrays,other?.arrays);
          assert.deepStrictEqual(row.prints,other?.prints);
       }
    }
 }
 if(a.length&&b.length)console.log(kind,'identical');
}
for(const name of names){
 const folder=path.join(dir,name);
 const read=file=>fs.readFileSync(path.join(folder,file),'utf8');
 const plan=JSON.parse(read('plan.json'));
 const log=read('measurements.jsonl').trim().split('\n').map(r=>JSON.parse(r));
 const info=log.find(r=>r.status==='device')?.info;
 console.log(name,info?.renderer);
 console.log(plan.builds);
 for(const r of log){
    if(r.error)throw Error(JSON.stringify(r));
    if(r.status==='interrupted')console.log('Interrupted and repeated',r.observation.case,r.observation.error);
 }
 assert.equal(log.at(-1)?.status,'complete','Incomplete suite');
 const rows=progress(log);
 const discarded=log.filter(r=>r.status==='discarded'),pairs=log.filter(r=>r.status==='pair');
 if(pairs.length||discarded.length){
    console.log('Valid pairs',pairs.length,'discarded for load',discarded.filter(r=>r.why==='load').length,
       'restarted after an interruption',discarded.filter(r=>r.why==='interrupted').length,
       'worst background in a valid pair',Math.max(0,...pairs.map(r=>r.background)),'cores');
    for(const r of discarded)console.log('  discarded',r.pair.kind,r.pair.i,r.why,r.reason);
 }
 let pos=0;
 for(const [i,spec] of plan.runsheet.entries()){
    const views=spec.kind==='shots'?3*(plan.sizes?.length||2):['hash','flight'].includes(spec.kind)?2:1;
    for(let j=0;j<views;j++){
       const row=rows[pos++];
       assert(row&&row.case===i&&row.key===spec.key&&row.kind===spec.kind&&row.i===spec.i,'Missing observation '+i);
       if(row.hidden)throw Error('Tab hidden in sample '+i);
       const route=spec.kind.replace('-slow','');
       if(['bellwater','press','thread'].includes(route)){
          assert.equal(row.route,'company');
          assert.equal(row.destination,{bellwater:'mail',press:'hub',thread:'thread'}[route]);
       }
    }
 }
 assert.equal(rows.length,pos);
 for(const kind of new Set(rows.map(r=>r.kind))){
    const select=k=>rows.filter(r=>r.kind===kind&&r.key===k);
    const a=select('A'),b=select('B'),both=[...a,...b];
    console.log('\n'+kind,'A ×',a.length,'B ×',b.length,'  median [Q1–Q3]  decrease  paired savings [Q1–Q3]  95% CI  verdict  wins');
    if(kind==='shots'||kind==='hash'){proof(a,b,kind);continue;}
    if(kind==='flight'){
       for(const row of both){
          assert.equal(row.path.length,40);
          console.log(row.key,row.calm?'reduced motion':'normal',row.states);
          if(a.length&&row.key==='B'){
             const before=a.find(r=>r.calm===row.calm);
             for(const [i,s] of row.path.entries())assert.deepStrictEqual(before.path[i],s,'Flight frame '+s.frame+' calm '+row.calm);
          }
       }
       if(a.length&&b.length)console.log('flight positions and pixels identical');
       continue;
    }
    if(kind==='profile'||kind==='beach-profile'){
       for(const sample of [a,b].filter(s=>s.length)){
          const times=sample.map(r=>r.costs||Object.fromEntries(r.marks));
          const sorted=Object.keys(times[0]).map(k=>[k,times.map(t=>t[k])]).sort((x,y)=>q(y[1])-q(x[1]));
          console.log(sample[0].key,sorted.slice(0,24).map(([k,v])=>k+' '+spread(v)).join('\n'));
          if(kind==='profile'){
             console.log('Program count',spread(sample.map(r=>r.links.length)),'compile',spread(sample.map(r=>r.compile)));
             for(const method of Object.keys(sample[0].calls)){
                console.log(method,'calls',spread(sample.map(r=>r.calls[method][0])),'ms',spread(sample.map(r=>r.calls[method][1])));
             }
          }else if(sample[0].passes){
             for(const stage of Object.keys(sample[0].passes)){
                const vals=sample.map(r=>r.passes[stage]?.gpu?.p50);
                if(vals.every(Number.isFinite))console.log('GPU',stage,spread(vals));
             }
             if(sample[0].nodes)console.log('Scene nodes and zero-opacity calls',sample[0].nodes);
             console.log('Example frame, including shadow draws',sample[0].geometry);
          }
       }
       continue;
    }
    if(['beach','bench'].includes(kind)){
       const soft=both.some(r=>/swiftshader|llvmpipe/i.test(r.renderer||info.renderer));
       for(const r of both){
          assert.equal(r.renderer,info.renderer);
          assert.deepEqual(r.quality,both[0].quality);assert.equal(r.quality.setting,'detail');
       }
       console.log('Fixed quality',both[0].quality);
       for(const k of soft?['cpu','calls','tris']:['frame','cpu','gpu','throughput','calls','tris']){
          for(const p of ['p50','p95'])stats(a,b,k+'.'+p);
       }
       if(!soft)stats(a,b,'gpuSamples');
       continue;
    }
    for(const k of ['cover','ready','init','startupTask','longest','play','clickSync','playGap.p95','playGap.max','playCPU.p50','playCPU.p95','playCPU.max','directCPU','directGap','nav.received','start','graphics','ink','firstDraw'])stats(a,b,k);
    for(const r of both)assert(r.longTasks,'Long task timing unavailable');
    if(both[0].programs)console.log('programs before and after the first direct frame',...both.slice(0,1).concat(b.slice(0,1)).map(r=>r.key+' '+r.programs));
    if(both[0].qualityEnd)for(const group of [a,b].filter(s=>s.length))console.log(group[0].key,'quality after play',
       [...new Set(group.map(r=>JSON.stringify(r.qualityEnd)))].join(' '));
    if(new Set(both.map(r=>r.recordedAt.slice(0,10))).size>1)console.log('NOTE the run crosses midnight UTC, so the weather changes between pairs');
    if(both[0].tasks)stalls(a,b);
    if(both[0].stalls)for(const group of [a,b].filter(s=>s.length)){
       console.log(group[0].key,'play long tasks',group.flatMap(r=>r.stalls).length,'gaps >50 ms',group.flatMap(r=>r.hitches).length,
          'worst gap',num(Math.max(...column(group,'playGap.max'))));
    }
 }
}
