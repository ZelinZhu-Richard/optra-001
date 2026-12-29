import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Bot} from './bot.mjs';
const source=['00_util','42_bestiary','44_duel','45_breath','45_review','45_foresight','45_silver','45_rally']
 .map(f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('\n');
const {DUEL_DT,newDuel,duelStep,takePicture,silverRead,orderDuel,threadLesson,counterCue,
   breathNew,breathWatch,breathDelta,breathTime}=new Function(source+
   '\nreturn {DUEL_DT,newDuel,duelStep,takePicture,silverRead,orderDuel,threadLesson,counterCue,breathNew,breathWatch,breathDelta,breathTime}')();

function signal(d,move){
 if(move!=='silver')d.input.y=['chase','close','forward'].includes(move)?1:0;
 if(move==='cut'||move==='riposte')d.input.held='cut';
 else if(move==='release')d.input.held='';
 else if(!d.input.y||move==='silver')orderDuel(d,move==='silver'?'roll':move==='gust'?'gale':move);
}
// One glance per rendered frame. The driver knows only the displayed
// controls. Once the initial tips are gone it reacts to the normal
// silver flash as well. The second simulation sees only the input tape.
function rescue(hz,delay,{level=1,enabled=true,seconds=21,compare=false,idle=false}={}){
 const d=newDuel(0,level),breath=breathNew(enabled),a={d,thread:{breath}};
 const copy=newDuel(0,level),tape=[],shadow=[];
 let pending,last,accum=0,slow=0,frames=0,most=0;
 const frame=1/hz;
 while(!d.outcome&&frames<seconds*hz){
    const read=silverRead(d);
    const coach=threadLesson(d,read,counterCue(d,read))||(read?.now?'silver':'');
    breathWatch(a,read);
    if(coach!==last){
       if(coach&&coach!=='wait'&&!idle)pending={move:coach,due:frames+Math.ceil(delay*hz-1e-9)};
       last=coach;
    }
    if(pending&&frames>=pending.due){
       signal(d,pending.move);pending=null;
    }
    const delta=breathDelta(a,frame);
    if(delta<frame){
       assert.ok(read?.now&&read.exact&&read.can&&!read.queued);
       assert.ok(d.input.press!=='roll'&&d.p.action!=='roll');
       slow++;
    }
    most=Math.max(breath.used,most);
    accum+=delta;frames++;
    while(accum>=DUEL_DT&&!d.outcome){
       if(compare)Object.assign(copy.input,d.input);
       duelStep(d);accum-=DUEL_DT;
       if(compare){
          takePicture(tape,d);duelStep(copy);takePicture(shadow,copy);
       }
    }
    assert.ok(Math.abs(frames/hz-breathTime(a)-accum)<1e-8);
 }
 if(compare){assert.deepEqual(d,copy);assert.deepEqual(tape,shadow);}
 return {d,most,spent:breath.spent,slow,elapsed:breathTime(a)};
}
test('The rescue carries a delayed response from teaching cues to the ordinary fifth dive',()=>{
 for(const hz of [18,24,30,60,120])for(const lag of [.19,.28,.326,.371]){
    const {d,spent,slow,most}=rescue(hz,lag);
    const details=JSON.stringify([hz,lag,d.record]);
    assert.equal(d.record.damage,0,details);
    assert.ok(d.record.perfect>=5&&d.record.hits>=10,details);
    assert.ok(spent>.01&&spent<2.6&&slow>5&&most<=.74);
 }
});
test('Playing back the exact same input steps reproduces combat and every review frame',()=>{
 for(const level of [0,1,2])rescue(30,.312,{level,compare:true});
});
test('Full speed and Tempest keep the old clock. Ignoring silver still gets you hit',()=>{
 for(const options of [{enabled:false},{level:2}]){
    const r=rescue(30,.28,{...options,seconds:15});
    assert.equal(r.spent,0);assert.equal(r.slow,0);
    assert.equal(r.d.real,r.elapsed);
    assert.ok(r.d.record.damage);
 }
 const normal=rescue(30,.28,{seconds:15,enabled:false}),assisted=rescue(30,.28,{seconds:15});
 assert.equal(normal.d.record.damage,65);
 assert.equal(assisted.d.record.damage,0);
 const stay=rescue(30,0,{idle:true});
 assert.ok(stay.d.record.damage>0);assert.equal(stay.d.p.swings,0);
 assert.equal(stay.d.record.perfect,0);assert.ok(stay.most<=.74);
});

test('Assistance tapers across attacks, stops on a press and never grants an automatic roll',()=>{
 const ready={now:true,exact:true,can:true,queued:false};
 const q=breathNew(),d=newDuel(),a={d,thread:{breath:q}};
 d.b.cycle=1;
 const fresh=structuredClone(d);
 for(const read of [null,{...ready,exact:false},{...ready,can:false},{...ready,queued:true}]){
    breathWatch(a,read);assert.equal(breathDelta(a,.036),.036);
 }
 const tryIt=()=>{breathWatch(a,ready);return breathDelta(a,.05);};
 assert.equal(breathDelta({d},.05),.05);
 let first=tryIt();
 assert.ok(first<.016);
 assert.deepEqual(d,fresh);
 const wait=q.spent;
 d.input.press='roll';assert.equal(tryIt(),.05);assert.equal(q.spent,wait);
 d.input.press='';a.study=true;assert.equal(tryIt(),.05);
 a.study=null;
 for(let i=0;i<31;i++)tryIt();
 assert.ok(q.used<=.74&&q.used>.73);assert.equal(tryIt(),.05);
 d.b.cycle=5;const fifth=tryIt();
 d.b.cycle=8;const eighth=tryIt();
 d.b.phase=1;d.b.cycle=1;const last=tryIt();
 assert.ok(first<fifth&&fifth<eighth&&eighth<last&&last<.05);
 for(const index of [1,2]){
    a.d=newDuel(index);a.d.b.cycle=1;
    assert.equal(tryIt(),.05);
 }
});

test('Time spent on a silver cue appears in the result, best time and loaded book',()=>{
 const b=new Bot(),w=b.W;b.idle(.62);
 const {spent}=rescue(24,.347);
 const d=w.newDuel(0);
 d.real=41.235;d.outcome='won';d.b.hp=0;
 const seconds=breathTime({d,thread:{breath:{spent}}});
 assert.ok(seconds>d.real);
 assert.ok(w.recordDuel(d,spent).first);
 assert.equal(d.real,41.235);
 assert.equal(w.journal.duels.kite.best[1],seconds);
 const restored=new Bot();
 assert.ok(restored.W.loadRecord(JSON.parse(JSON.stringify(w.snapshot()))));
 assert.equal(restored.W.journal.duels.kite.best[1],seconds);
 assert.equal(w.recordDuel(d,spent),null);
 const quick=w.newDuel(0);
 quick.real=d.real+.01;quick.outcome='won';quick.b.hp=0;
 assert.ok(w.recordDuel(quick).faster);
 assert.equal(w.journal.duels.kite.best[1],quick.real);
});
