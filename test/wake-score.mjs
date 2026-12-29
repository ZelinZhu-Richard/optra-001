import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=k=>readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8');
function bench(){
 const tape=[],log=id=>(...args)=>{
    for(const a of args)if(typeof a!=='string')assert.ok(Number.isFinite(a),id+' '+a);
    tape.push([id,...args]);
 };
 const a=new Function('log',[
    read('00_util'),'const STEP=1/120,WX={tune:Array.from({length:16},(_,i)=>i/16)},AC={state:"running"};',
    'const muted=false,hillVoices=f=>f(),scaleFor=()=>i=>240*Math.pow(2,i/5);',
    ...['paperVoice','paperDrum','sweepQuill','guardianVoice','finHorn','tine','tone','noise','setLoop'].map(k=>'const '+k+'=log("'+k+'");'),
    read('53_blackwater'),read('71_wake_music'),
    'return {wakeNew,wakeStep,wakeHit,wakeNeed,wakeCutWindow,wakeAccent,wakeScore,wakeToll,wakeRules};'
 ].join('\n'))(log);
 return {...a,tape};
}
test('silver opens after two audible ticks on every speed, with room above the score for the warning',()=>{
 const w=bench();
 for(let level=0;level<3;level++){
    const q=w.wakeNew(level),f={q};let at=-1,notes=0;
    while(q.tick<500){
       w.wakeStep(q,{dive:true},(e,k)=>{
          w.tape.length=0;w.wakeAccent(q,e,k);
          if(e==='tell'){
             const bells=w.tape.filter(([id])=>id==='paperVoice');
             assert.equal(bells.length,2);assert.equal(bells[0][3],0);
             at=q.at+bells[1][3]*240;
          }
          if(e==='silver'){
             assert.ok(Math.abs(q.at-at)<.001);assert.equal(w.tape[0][0],'tine');notes++;
          }
       });
       w.tape.length=0;w.wakeScore(f);
       if(w.wakeHit(q)?.d<80)assert.equal(w.tape.filter(([id])=>id!=='setLoop').length,0);
    }
    assert.equal(notes,1);
 }
});
test('hit-stop does not repeat the drum or forget the bell, and an idle loss can finish in silence',()=>{
 const w=bench();
 for(const fly of [false,true]){
    const q=w.wakeNew(2),f={q};let heard=0;
    for(let i=0;i<120*102&&q.state!=='lost'&&q.state!=='won';i++){
       const h=w.wakeHit(q),input=fly?{
          steer:h&&!h.beat?(h.a.which*.703-q.x)*4:0,
          beat:h?.beat&&h.d<=4&&h.ready||w.wakeCutWindow(q)===2,dive:q.charge===w.wakeNeed(q)
       }:{};
       w.wakeStep(q,input,(e,k)=>{
          w.tape.length=0;w.wakeAccent(q,e,k);
          if(e==='break'){
             heard++;assert.equal(w.tape.filter(([kind,,,,,,delay])=>kind==='tone'&&delay>=.094).length,5);
          }
       });
       if(i%5===0){
          w.wakeScore(f);w.tape.length=0;w.wakeScore(f);
          assert.ok(w.tape.every(([id])=>id==='setLoop'));
       }
    }
    assert.equal(q.state,fly?'won':'lost');assert.equal(heard,fly?3:0);
 }
});
test('the night boat returns one partial with each knot',()=>{
 const w=bench(),g=[];
 for(let i=0;i<=3;i++){
    w.tape.length=0;w.wakeToll(i,1);
    g.push(w.tape.filter(a=>a[0]==='tone').map(a=>a[4]));
    if(i)assert.deepEqual(g[i].map((v,j)=>v>g[i-1][j]),[0,1,2,3,4].map(j=>j===1+i));
 }
});
