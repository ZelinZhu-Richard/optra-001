import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {flyleaf} from './vesper-route.mjs';
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const w=flyleaf();
const {words,title,bar}=new Function('w',`
 const {P,STAT,MAIL,horiz,hawkField,hawkSix,hawkTarget,hawkBearing,hawkReach,
    hawkGain,hawkRate,hawkCarry,solarPop,STEP}=w;
 const clamp=(n,a,b)=>Math.min(b,Math.max(n,a));
 ${read('81_vesper')}
 ${read('71_vesper').split('function hawkScore(')[0]}
 return {words:hawkWords,title:hawkTitle,bar:hawkBar};`)(w);
const desktop={stick:'A / D',up:'W / S',beat:'Space',drop:'Q',find:'E',run:'Shift',touch:false};
const pad={stick:'Stick',up:'↑ / ↓',beat:'A',drop:'B',find:'Y',run:'RT',touch:false};
const phone={...desktop,stick:'Stick',up:'↑ / ↓',touch:true};

// React to the same visible text as the player. No access to the
// heading, mark positions, wind, steering error or suggested axis.
function readFlight(delay,keys){
 const {IN}=w;
 const pending=[];
 let beat=-180,previous='',changes=0,strokes=0;
 assert.ok(w.hawkLaunch());
 const q=w.trip.hawk;
 while(q.tick<18000&&q.lit<127){
    if(q.tick%4===0){
       const {call}=words(q,keys);
       if(call!==previous){
          const x=call.includes('Right')?1:call.includes('Left')?-1:0;
          const lift=(call.includes('Beat now')||call.includes('Beat on gold'))&&q.tick-beat>112;
          if(lift)beat=q.tick;
          pending.push({at:q.tick+delay,x,lift});
          previous=call;
       }
    }
    if(pending[0]?.at===q.tick){
       const {x,lift}=pending.shift();
       if(IN.x!==x)changes++;
       IN.x=x;
       if(lift){IN.jump=1;strokes++;}
    }
    w.step();
    assert.equal(q,w.trip.hawk);
 }
 assert.equal(q.lit,127);
 assert.ok(changes<=54,'steering changes '+changes);
 assert.ok(strokes>=7&&strokes<=11);
 return {q,changes,strokes};
}
test('read the wind and beat above every address using just the written cues',()=>{
 for(const [i,keys] of [desktop,pad,phone].entries()){
    w.resetRun();
    if(i===1)w.STAT.found=w.MAIL.map(m=>m.id);
    if(i===2){w.STAT.found=['thicket','loft'];w.trip.focus='loft';}
    const {q}=readFlight([12,28,48][i],keys);
    assert.ok(w.solarPop(q.gold)>=2,'gold on cue '+q.gold);
    assert.equal(title(6),'East shore');
    assert.ok(words(q,keys).call.includes('six lights'));
    if(keys.touch)assert.doesNotMatch(words(q,keys).call,/Space/);
    assert.ok(words({...q,tick:q.at+930},keys).call.includes('Seven lights'));
 }
});

test('a wingbeat and a drop are different on every controller',()=>{
 w.resetRun();w.hawkLaunch();
 const q=w.trip.hawk;
 while(q.inside<0&&q.tick<1612)w.step();
 assert.equal(q.inside,0);
 assert.equal(words(q,desktop).call,'Wait for gold');
 assert.match(words(q,pad).guide,/^A +Beat/);
 assert.match(words(q,phone).guide,/^Beat/);
 while(q.inside>=0&&words(q,desktop).call==='Wait for gold'&&q.tick<1800)w.step();
 assert.match(words(q,desktop).call,/^Space +Beat on gold/);
 assert.match(words(q,pad).call,/^A +Beat/);
 assert.match(words(q,phone).call,/^Beat/);
 w.IN.jump=1;w.step();
 assert.equal(q.gold,1);
 assert.match(words(q,desktop).guide,/^Q +Glide/);
 assert.match(words(q,pad).guide,/^B +Glide/);
 assert.match(words(q,phone).guide,/^Glide/);
});

test('the paper score follows the order of the six addresses and leaves the flight alone',()=>{
 const q={marks:[],lit:0,gold:0};
 const line=[2,3,1,0,2,5,1];
 for(const i of [0,4,5,3,2,1]){
    q.marks.push({i});q.lit|=1<<i;
    const old=JSON.stringify(q);
    const bars=Array.from({length:12},(_,j)=>bar(q,line,j));
    assert.deepEqual(bars.flat().filter(b=>b.len===1.78).map(n=>n.v).sort(),q.marks.map(n=>n.i).sort());
    assert.equal(JSON.stringify(q),old);
 }
 q.lit=127;q.gold=127;q.marks.push({i:6});
 for(let j=0;j<192;j++)for(const n of bar(q,line,j)){
    assert.ok(n.v>=0&&n.v<=5&&n.len>0&&Number.isFinite(n.d));
    assert.ok(n.gain>0&&n.gain<.13&&Math.abs(n.side)<1);
 }
});
