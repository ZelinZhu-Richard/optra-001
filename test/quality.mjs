import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=['00_util','88_quality'].map(file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8')).join('\n');
const {qualityState,qualityTick,outputRatio}=new Function(source+';return {qualityState,qualityTick,outputRatio}')();
function frames(q,n,sample){
 let changes=0,min=q.ratio;
 for(let i=0;i<n;i++){
    changes+=+(qualityTick(q,typeof sample==='function'?sample(i):sample));
    min=Math.min(min,q.ratio);
 }
 return {changes,min};
}
for(const rate of [30,60,120,144]){
 test('A regular '+rate+' Hz display stays sharp',()=>{
    const q=qualityState(false,2);
    const a=frames(q,4000,i=>i%300===0?141:1000/rate+Math.sin(i*2.313)*1.65);
    assert.equal(q.ratio,1.75);
    assert.equal(q.far,1);
    assert.ok(a.min>=1.249);
    assert.ok(a.changes<5);
 });
}
test('On an overloaded GPU, reducing the resolution can escape a 30 Hz plateau',()=>{
 const q=qualityState(false,2);
 frames(q,2830,()=>q.ratio>1.4?33.3:16.7);
 assert.ok(q.ratio>=1.23&&q.ratio<=1.4);
 assert.ok(q.lastMedian<20);
});
test('Bad frame spacing costs little detail until it persists. Good spacing restores it.',()=>{
 const q=qualityState(false,2);
 frames(q,40,16.67);frames(q,11,32.5);frames(q,86,16.67);
 assert.equal(q.ratio,1.5);
 frames(q,1120,i=>27.7+Math.cos(i*.62)*8);
 assert.ok(q.ratio<1&&q.ratio>=.72);
 assert.ok(q.far>=.55&&q.far<.9);
 frames(q,5000,16.67);
 assert.equal(q.far,1);assert.equal(q.ratio,q.cap);
});
test('Explicit graphics modes and megapixel budgets survive rotation and very large canvases',()=>{
 for(const setting of ['speed','detail']){
   const q=qualityState(false,3,setting);const a=frames(q,800,51.7);
   assert.equal(a.changes,0);assert.equal(q.ratio,setting==='detail'?1.75:1);
   assert.equal(outputRatio(q,956,834),q.ratio);
   assert.ok(outputRatio(q,3840,2160)<.85);
   const phone=qualityState(true,3,setting);
   assert.equal(outputRatio(phone,390,844),outputRatio(phone,844,390));
   assert.ok(outputRatio(phone,390,844)<=1.5);
 }
 const q=qualityState(true,1,'unknown');assert.equal(q.preferred,'auto');
 assert.equal(frames(q,120,1000).changes,0);assert.equal(q.ratio,1);
});

test('a sequence below twelve fps escapes the sample cutoff and recovers without affecting one-off stalls',()=>{
 const q=qualityState(false,2);
 frames(q,7,231);assert.equal(q.ratio,1.5);assert.equal(q.far,1);
 frames(q,9,17);frames(q,5,119);frames(q,3,16.7);
 assert.equal(q.ratio,1.5);
 assert.equal(frames(q,8,251).changes,1);
 assert(q.ratio<1&&q.far<.847&&q.far>.66);
 assert.equal(frames(q,8,119).changes,1);
 assert(q.ratio<=.73&&q.far<.66);
 frames(q,4000,16.67);assert.equal(q.ratio,q.cap);assert.equal(q.far,1);
 for(const preset of ['speed','detail']){
    const b=qualityState(false,2,preset);
    assert.equal(frames(b,63,317).changes,0);
 }
});

const {frameCostMeter}=new Function(fs.readFileSync(new URL('../src/88_budget.js',import.meta.url),'utf8')+'\nreturn {frameCostMeter}')();
function fakeGPU(){
 let count=0,active=null,ended=0,now=0;
 const gl={gpu:5,lag:2,js:3,disjoint:false,lost:false,queries:[],
    CURRENT_QUERY:4,QUERY_RESULT:9,QUERY_RESULT_AVAILABLE:11,
    getExtension(){return {TIME_ELAPSED_EXT:50,GPU_DISJOINT_EXT:13};},
    getQuery(){return active;},
    createQuery(){return this.lost?null:{id:++count};},
    getQueryParameter(q,which){
       if(which===11)return --q.left<=0;
       if(q.left>0)throw Error('read before ready');
       return q.nanos;
    },
    getParameter(k){assert.equal(k,13);return this.disjoint;},
    deleteQuery(q){assert.equal(q.deleted,undefined);q.deleted=true;},
    beginQuery(key,q){assert.equal(active,null);assert.equal(key,50);active=q;this.queries.push(q);},
    endQuery(){assert(active);active.nanos=this.gpu*1e6;active.left=this.lag;ended++;active=null;},
    get ended(){return ended;},get created(){return count;}
 };
 const meter=frameCostMeter(gl,()=>now);
 function tick(subject='island',ms=166){
    const spare=meter.read(subject,ms);
    if(meter.begin()){
       assert.equal(meter.begin(),false);
       now+=gl.js;
       meter.end();
    }
    return spare;
 }
 return {gl,meter,tick};
}
test('asynchronous measurements keep intermediate detail on a slow display with surplus CPU and GPU time',()=>{
 const {gl,meter,tick}=fakeGPU(),q=qualityState(false,2);
 for(let i=0;i<200;i++)qualityTick(q,223,tick());
 assert.equal(q.ratio,1);assert.equal(q.far,.782);
 assert.ok(gl.created>=6&&gl.created<46);
 assert.equal(gl.created,gl.ended);
 assert.equal(meter.gpu,5);assert.equal(meter.cpu,3);
 assert.equal(tick('bellwater'),false);
 assert.equal(meter.gpu,0);
 meter.clear();assert.ok(gl.queries.every(q=>q.deleted));
});
test('sustained CPU or GPU pressure still lowers detail, even after a period of easy frames',()=>{
 for(const which of ['js','gpu']){
    const {gl,tick}=fakeGPU(),q=qualityState(false,2);
    for(let i=0;i<56;i++)qualityTick(q,204,tick());
    gl[which]=26;
    for(let i=0;i<120;i++)qualityTick(q,204,tick());
    assert.equal(q.ratio,.72);assert.ok(q.far<.66);
 }
});
test('disjoint, missing and delayed queries cannot force a promotion or block drawing',()=>{
 assert.equal(frameCostMeter({getExtension:()=>null}),null);
 assert.equal(frameCostMeter({getExtension:()=>{throw Error('no context');}}),null);
 for(const options of [{lost:true},{disjoint:true},{lag:98},{gpu:0},{gpu:NaN}]){
    const {gl,tick,meter}=fakeGPU();
    Object.assign(gl,options);
    for(let i=0;i<180;i++)assert.equal(tick(),false);
    meter.clear();assert.ok(gl.queries.every(v=>v.deleted));
 }
});
test('a crowded image cannot bounce forever between fast and intermediate detail',()=>{
 const q=qualityState(false,2);
 let changes=0;
 for(let i=0;i<360;i++)changes+=+qualityTick(q,156,q.far<.66);
 assert.ok(changes<=4);assert.equal(q.ratio,.72);
 frames(q,4000,16.67);assert.equal(q.far,1);assert.equal(q.returned,false);
});
test('high refresh screens do not keep a timer running and manual settings never get promoted',()=>{
 const {gl,tick}=fakeGPU();
 for(let i=0;i<250;i++)tick('court',16.66);
 assert.equal(gl.created,0);
 for(const setting of ['speed','detail']){
    const q=qualityState(true,2,setting),ratio=q.ratio,far=q.far;
    for(let i=0;i<250;i++)qualityTick(q,226,true);
    assert.equal(q.ratio,ratio);assert.equal(q.far,far);
 }
});
