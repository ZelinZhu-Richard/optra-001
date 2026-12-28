// Summarize measurements across navigations. A frame's observations
// first reduce to one number per run, so long runs get no extra weight.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const dir=fileURLToPath(new URL('../out/perf/',import.meta.url));
const names=process.argv.slice(2);
if(!names.length)throw Error('Pass the name(s) of completed benchmark runs');
function quantile(vals,p){
 const a=vals.slice().sort((x,y)=>x-y),i=(a.length-1)*p,j=Math.floor(i);
 return a[j]+(a[Math.min(j+1,a.length-1)]-a[j])*(i-j);
}
const q=(a,p=.5)=>quantile(a,p);
const num=x=>Number(x.toFixed(x>10000?0:x>=10?1:3));
const spread=a=>num(q(a))+' ['+num(q(a,.25))+'–'+num(q(a,.75))+']';
const column=(rows,key)=>rows.map(row=>key.split('.').reduce((d,k)=>d?.[k],row));
function stats(a,b,key){
 const x=column(a,key),y=column(b,key);
 if(![...x,...y].every(Number.isFinite))return;
 const delta=x.map((v,i)=>v-y[i]);
 const improvement=a.length&&b.length&&q(x)>0?((1-q(y)/q(x))*100).toFixed(1)+'%':'';
 const diff=a.length&&b.length?spread(delta)+'  '+delta.filter(v=>v>0).length+'/'+a.length:'';
 console.log(key.padEnd(15),...(a.length?[spread(x).padEnd(26)]:[]),...(b.length?[spread(y).padEnd(26)]:[]),improvement.padStart(7),diff);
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
       if(b.length)assert.deepStrictEqual(row.arrays,other?.arrays);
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
 const rows=log.filter(r=>r.kind);
 let pos=0;
 for(const [i,spec] of plan.runsheet.entries()){
    const views=spec.kind==='shots'?6:spec.kind==='hash'?2:1;
    for(let j=0;j<views;j++){
       const row=rows[pos++];
       assert(row&&row.case===i&&row.key===spec.key&&row.kind===spec.kind&&row.i===spec.i,'Missing observation '+i);
       if(row.hidden)throw Error('Tab hidden in sample '+i);
       if(['bellwater','press','thread'].includes(spec.kind)){
          assert.equal(row.route,'company');
          assert.equal(row.destination,{bellwater:'mail',press:'hub',thread:'thread'}[spec.kind]);
       }
    }
 }
 assert.equal(rows.length,pos);
 for(const kind of new Set(rows.map(r=>r.kind))){
    const select=k=>rows.filter(r=>r.kind===kind&&r.key===k);
    const a=select('A'),b=select('B'),both=[...a,...b];
    console.log('\n'+kind,'A ×',a.length,'B ×',b.length,'  median [Q1–Q3]  decrease  paired savings [Q1–Q3]  wins');
    if(kind==='shots'||kind==='hash'){proof(a,b,kind);continue;}
    if(kind==='profile'||kind==='beach-profile'){
       for(const sample of [a,b].filter(s=>s.length)){
          const times=sample.map(r=>r.costs||Object.fromEntries(r.marks));
          const sorted=Object.keys(times[0]).map(k=>[k,times.map(t=>t[k])]).sort((x,y)=>q(y[1])-q(x[1]));
          console.log(sample[0].key,sorted.slice(0,24).map(([k,v])=>k+' '+spread(v)).join('\n'));
       }
       continue;
    }
    if(['beach','bench'].includes(kind)){
       const soft=/swiftshader|llvmpipe/i.test(info.renderer);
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
    for(const k of ['cover','ready','init','startupTask','play','clickSync','playGap.p95','playGap.max','playCPU.p95','playCPU.max','nav.received','start','graphics','ink','firstDraw'])stats(a,b,k);
    if(both[0].stalls)for(const group of [a,b].filter(s=>s.length)){
       console.log(group[0].key,'play long tasks',group.flatMap(r=>r.stalls).length,'gaps >50 ms',group.flatMap(r=>r.hitches).length,
          'worst gap',num(Math.max(...column(group,'playGap.max'))));
    }
 }
}
