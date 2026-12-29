import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=['00_util','42_bestiary','44_duel','45_review','45_foresight','45_silver'].map(name=>
 readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8')).join('\n');
const {newDuel,orderDuel,duelStep,silverRead,duelDanger,counterCue,threadLesson,threadGap}=new Function(src+
 '\nreturn {newDuel,orderDuel,duelStep,silverRead,duelDanger,counterCue,threadLesson,threadGap}')();
function cue(d){
 const read=silverRead(d);
 return threadLesson(d,read,counterCue(d,read));
}
test('every advertised frame of the first dive survives the actual roll, including the receding ring edge',()=>{
 for(const level of [0,1,2])for(const y of [-1,0,1]){
    const d=newDuel(0,level),start=[],gold=[];
    d.input.y=y;
    const plain=structuredClone(d);
    for(let n=0;n<407;n++){
       const read=silverRead(d);
       if(read?.now){
          assert.equal(threadGap(d,read),0);
          const trial=structuredClone(d);
          orderDuel(trial,'roll');
          for(let j=0;j<124;j++)duelStep(trial);
          assert.equal(trial.p.hp,100,JSON.stringify({level,y,n}));
          assert.equal(trial.record.perfect,Number(read.exact));
          start.push(n);
          if(read.exact)gold.push(n);
       }else if(cue(d)==='wait')assert.ok(threadGap(d,read)>0);
       duelStep(d);duelStep(plain);
    }
    assert.ok(start.length>=23&&gold.length>=15);
    assert.equal(start.at(-1)-start[0],start.length-1);
    assert.equal(gold.at(-1)-gold[0],gold.length-1);
    assert.deepEqual(d,plain);
 }
});
test('a neutral roll along the stripe can run out of grace after the old stationary cue',()=>{
 const d=newDuel(0,1);
 for(let i=0;i<273;i++)duelStep(d);
 assert.equal(duelDanger(d).now,true);
 assert.equal(cue(d),'wait');
 for(let i=0;i<5;i++)duelStep(d);
 assert.equal(cue(d),'silver');
});
/* No access to the opponent state. Read the same prompt once per
   frame, then act four 30 Hz frames later. Keep holding forward until
   a hit prompt and keep holding Cut until told to release. */
function follow(d,frames,lag){
 let prev,pending;
 const seen=[];
 for(let n=0;n<frames;n++){
    const next=cue(d);
    if(prev!==next){
       if(next&&next!=='wait')pending={at:n+lag,key:next};
       if(next)seen.push(next);
       prev=next;
    }
    if(pending?.at===n){
       const key=pending.key;pending=null;
       if(key!=='silver')d.input.y=['chase','close','forward'].includes(key)?1:0;
       if(key==='cut'||key==='riposte')d.input.held='cut';
       else if(key==='release')d.input.held='';
       else if(!d.input.y||key==='silver')orderDuel(d,key==='silver'?'roll':key==='gust'?'gale':key);
    }
    for(let j=0;j<4;j++)duelStep(d);
 }
 return seen;
}
test('follow only the rescue prompts through the dive, wingbeat and flying quills on all three difficulties',()=>{
 for(const level of [0,1,2])for(const lag of [3,4]){
    const d=newDuel(0,level),seen=follow(d,450,lag);
    assert.equal(seen[0],'wait');assert.equal(seen[1],'silver');
    assert.equal(seen[2],level===0&&lag===3?'cut':'riposte');
    assert.ok(seen.includes('release'));
    assert.ok(seen.filter(c=>c==='silver').length>=3);
    assert.ok(d.record.hits>=8&&d.record.perfect>=1);
    assert.equal(d.record.damage,0);
 }
});
test('the lesson yields to the real finisher, phase change, later attacks and other guardians',()=>{
 const d=newDuel(0,1);
 for(const b of [{phase:1},{cycle:5},{state:'stagger'}])assert.equal(cue({...d,b:{...d.b,...b}}),'');
 assert.equal(cue({...d,real:19.01}),'');
 assert.equal(cue({...d,record:{...d.record,stagger:1}}),'');
 for(const index of [1,2])assert.equal(cue(newDuel(index)),'');
});
