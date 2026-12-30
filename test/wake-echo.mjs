/* Echo uses the same fixed clock and attack table as Below the Ink. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const read=k=>readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8');
const w=new Function([
 'const STEP=1/120;',read('00_util'),read('53_blackwater'),read('53_wake_echo'),
 'return {wakeNew,wakeStep,wakeNeed,wakeHit,wakeCutWindow,wakeEcho,wakeEchoRank,wakeEchoAge,wakeEchoStep,wakeTwinLights};'
].join('\n'))();
const make=(level,side=-1)=>({...w.wakeNew(level,side),echo:w.wakeEcho(true)});
const knock=(level,kind,age,grade=2)=>Object.assign(make(level),{
 state:'ride',at:300+age,charge:grade>0?grade:0,
 last:{kind,when:300,grade},lane:{done:true,end:300}
});
test('a return can answer once, on exactly the advertised ticks, without repeating the parry',()=>{
 const input=Object.freeze({beat:true});
 for(const level of [0,1,2])for(const kind of ['quill','wave'])for(let age=-1;age<=106;age++){
    const q=knock(level,kind,age),events=[];
    const expected=age>=36&&age<=62?2:age>=19&&age<=77?1:0;
    assert.equal(w.wakeEchoRank(w.wakeEchoAge(q)),expected);
    w.wakeEchoStep(q,input,(e,n)=>events.push([e,n]));
    assert.equal(q.echo.rank,expected);
    assert.equal(q.charge,2+expected);
    if(!expected)continue;
    assert.equal(q.beat,-500);
    assert.equal(q.echo.perfect,+(expected===2));
    assert.deepEqual(events.filter(([e])=>e==='echo'),[['echo',expected]]);
    assert.equal(events.some(([e])=>e==='full'),2+expected===w.wakeNeed(q));
    for(let i=0;i<78;i++)w.wakeEchoStep(q,input);
    assert.equal(q.echo.count,1);
    assert.equal(q.charge,2+expected);
 }
});
test('an echo cannot use a miss, a gap, an early dive, a held guard or the next parry',()=>{
 for(const level of [0,1,2]){
    for(const [kind,n] of [['right',2],['eye',1],['wave',0],['quill',-1]]){
       const q=knock(level,kind,48,n);
       w.wakeEchoStep(q,{beat:true});
       assert.equal(q.echo.count,0);
    }
    for(const command of [{dive:true,beat:true},{held:true},{}]){
       const q=knock(level,'quill',48);
       w.wakeEchoStep(q,command);
       assert.equal(q.echo.count,0);
    }
    const q=knock(level,'wave',48);
    q.lane={kind:'quill',locked:true,end:q.at+1,x:q.x};
    w.wakeEchoStep(q,{beat:true});
    assert.equal(q.echo.count,0);
    assert.equal(q.last.grade,2);
    assert.equal(q.last.kind,'quill');
    assert.equal(q.parries,1);
    const a=knock(level,'quill',47);
    a.charge=w.wakeNeed(a)-1;
    w.wakeEchoStep(a,{beat:true});
    assert.equal(a.echo.gain,1);
    assert.equal(a.charge,w.wakeNeed(a));
    w.wakeEchoStep(a,{dive:true,beat:true});
    assert.equal(a.state,'dive');assert.equal(a.charge,0);
 }
});
function steer(q,echo){
 const h=w.wakeHit(q);
 const direction=h&&!h.beat?(h.a.which*.703-q.x)*5:0;
 return Object.freeze({dive:q.state==='ride'&&q.charge===w.wakeNeed(q),steer:direction,
    beat:w.wakeCutWindow(q)===2||!!(h?.beat&&h.ready&&h.d<=8)||!!(echo&&w.wakeEchoAge(q)>=44)});
}
test('without a second tap, every normal flight and event agrees with the island on every tick',()=>{
 for(const level of [0,1,2])for(const side of [-1,1]){
    const a=make(level,side),b=w.wakeNew(level,side);
    const x=[],y=[];
    for(let i=0;i<15500&&a.state!=='won';i++){
       const p=steer(b,false);
       w.wakeStep(b,p,(...ev)=>x.push(ev));w.wakeEchoStep(a,p,(...ev)=>y.push(ev));
       const {echo,...copy}=a;
       assert.deepEqual(copy,b);
       assert.deepEqual(x,y);
       x.length=y.length=0;
    }
    assert.equal(a.state,'won');assert.equal(a.echo.count,0);
    assert.equal(a.damage,0);assert.equal(a.marks,3);
 }
});
test('Twin Lights requires a silver rescue, an answer on each seal, all three silver cuts and no injury',()=>{
 for(const level of [0,1,2])for(const side of [-1,1]){
    const q=make(level,side);
    for(let i=0;i<15500&&q.state!=='won';i++)w.wakeEchoStep(q,steer(q,true));
    assert.equal(q.state,'won');
    assert.ok(q.echo.perfect>=3);
    assert.ok(w.wakeTwinLights(q));
    for(const change of [{marks:2},{damage:1},{echo:null},{echo:{...q.echo,silver:false}},
       ...[0,1,2,3,4,5,6].map(knots=>({echo:{...q.echo,knots}}))]){
       assert.equal(w.wakeTwinLights({...q,...change}),false);
    }
 }
});
