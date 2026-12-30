import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {control} from './duel_bench.mjs';
import {rngOf} from './rng.mjs';
const read=id=>fs.readFileSync(new URL('../src/'+id+'.js',import.meta.url),'utf8');
const source=['00_util','42_bestiary','44_duel','45_foresight','45_parry','45_partner','45_quill',
   '45_quill_cup','45_rally','45_review','45_star_dive','53_morrow_rescue','58_cup_print','58_morrow_print','58_movie','58_quill_cup','58_quill_post','58_tape'];
const exports=['newDuel','takePicture','duelPicture','duelStep','orderDuel','loosenGrip','partnerCall','partnerSign',
 'quillBlank','quillPress','quillFrame','quillEdge','quillWorker','quillAdvance','quillPrefix','quillPack','quillRead',
 'cupPack','cupRead','cupFileLimit','cupPacket','cupSameStart','cupCode','cupDecode','cardTapeLimit',
 'betweenDuelists','cupLetters','cupEntry','cupTime','cupSplit','cupNext',
 'quillFeather','quillDecode','quillCode','quillRival','quillAttempt','quillRace','quillScore','quillHead','quillSteps','quillMaxTaps','quillMaxBytes','morrowTether',
 'cardCrc','stampPng','readPaperPng','movieLabel','readMovieNegative','readPressTape','isoBox','isoJoin','isoWords','isoText'];
const R=new Function('const morrowLimit=5000,filmTapeLimit=66304;\n'+source.map(read).join('\n')+'\n'+read('58_turn_code').match(/function readPressTape\([\s\S]+?\n\}/)[0]+'\nreturn {'+exports+'}')();
const camera={at:81,subject:1,angle:1.28,rise:-.248,zoom:.9665,still:true,portrait:{turn:-2.34,tilt:-.161}};
function scene(d){
 const a={d,pen:R.quillBlank(),tape:[]};R.takePicture(a.tape,d);return a;
}
function step(a){
 R.quillFrame(a);R.duelStep(a.d);R.takePicture(a.tape,a.d);
}
function train(a,seed=14,level='trained'){
 const d=a.d,r=rngOf(seed);
 let next=0;
 for(let i=0;i<30000&&!d.outcome;i++){
    if(i>=next){
       const until=d.input.until;
       control(d,level,r,.1);
       if(d.input.until!==until)R.quillEdge(a,d.input.press);
       next=i+Math.round(12*(.72+.58*r()));
    }
    step(a);
 }
 return a;
}
function encode(a,view=camera){
 const bytes=R.quillPack(a,{...view,tape:a.tape});
 assert.ok(bytes);
 return bytes;
}
function develop(bytes,limit=423){
 const item=R.quillRead(bytes);
 if(!item)return null;
 const work=R.quillWorker(item);
 for(let n=0;n<=item.pen.ticks;n++){
    const result=R.quillAdvance(work,limit);
    if(result)return result===1?work:null;
 }
 throw Error('Reader did not finish');
}
const wins=[0,1,2].map(i=>train(scene(R.newDuel(i,1))));
test('each guardian arrives at the same instant with the same last 183 poses, even across holds and chunk boundaries',()=>{
 for(const a of wins){
    const state=structuredClone(a);
    const bytes=encode(a);
    assert.ok(bytes.length<3000);
    for(const chunk of [3,480,60000]){
       const w=develop(bytes,chunk);
       assert.deepEqual(w.d,a.d);
       assert.deepEqual(w.tape,a.tape);
       assert.deepEqual(w.item.pen,a.pen);
       assert.equal(w.item.at,camera.at);
       const {at,...rest}=camera;
       assert.deepEqual(w.item.view,rest);
       assert.deepEqual(w.before.at(-1),w.tape[0]);
       assert.equal(w.before.length,183);
    }
    assert.deepEqual(a,state);
 }
});
test('Silver Feather, including missed or bypassed roll, recreates the short practice cords, never the adventure copy',()=>{
 for(const roll of [null,0,1,2])for(const save of [-1,1,2]){
    const a=train(scene(R.morrowTether(roll,{side:save<0?-1:1,save})));
    const w=develop(encode(a));
    assert.equal(w.d.card.hp,240);
    assert.deepEqual(w.d,a.d);
    assert.deepEqual(w.tape,a.tape);
    assert.equal(w.d.dawn.roll,roll);
 }
});
test('precise analogue deflections, a held cut, two presses on one tick, pause and signed couriers survive the round trip',()=>{
 for(const [i,key] of ['Sen','Miri','Orris'].entries()){
    const a=scene(R.morrowTether(2,{side:1,save:2})),{d}=a;
    const tap=k=>{assert.ok(R.quillPress(d,k));R.quillEdge(a,k);};
    d.input.x=Math.PI/10;d.input.y=Number.MIN_VALUE;
    step(a);
    tap('heavy');tap('clear');tap(key);
    d.input.x=-.122248574738772;d.input.y=.176515555;
    for(let k=0;k<99;k++){
       if(k===87)tap('sign');
       step(a);
    }
    d.input.held='cut';step(a);tap('clear');
    train(a,i+1);
    const b=encode(a),w=develop(b);
    assert.deepEqual(w.d,a.d);
    assert.deepEqual(w.tape,a.tape);
    assert.equal(w.d.deliveries.gold,1);
 }
});

test('sending a quicker or slower counter back retains the exact same handoff for both players',()=>{
 const r=R.quillRace(develop(encode(wins[0])));
 const untouched=structuredClone(r),times=new Set();
 for(let i=0;i<7;i++){
    const a=R.quillAttempt(r);
    a.race=r;
    assert.equal(a.d.real,r.before.at(-1).real);
    assert.equal(a.pen.ticks,r.start);
    assert.notEqual(a.d.p,r.before.at(-1).p);
    for(let t=0;t<28*i&&!a.d.outcome;t++)step(a);
    train(a,13+i);
    const score=R.quillScore(r,a.d);
    assert.equal(score.won,true);
    assert.equal(score.ticks+r.start,a.pen.ticks);
    assert.equal(score.hurt,a.d.record.damage-r.damage);
    times.add(score.ticks);
    const work=develop(encode(a));
    assert.deepEqual(work.d,a.d);
    assert.deepEqual(work.tape,a.tape);
    const reply=R.quillRace(work);
    assert.deepEqual(reply.before,r.before);
    assert.equal(reply.length,score.ticks);
    assert.equal(reply.start,r.start);
    const b=R.quillAttempt(reply);
    b.race=reply;
    train(b,27);
    const second=develop(encode(b),7);
    assert.deepEqual(second.d,b.d);
    assert.deepEqual(second.tape,b.tape);
    assert.deepEqual(second.before,r.before);
 }
 assert.ok(times.size>2);
 assert.deepEqual(r,untouched);
});
test('only the last strip moves when a title holder sends a faster answer',()=>{
 let beats=0;
 for(const original of [...wins,...[1,2,3].map(i=>train(scene(R.morrowTether(2,{side:-1,save:2})),i))]){
    const r=R.quillRace(develop(encode(original)));
    for(const kind of ['trained','mash','smash','pace']){
       const a=R.quillAttempt(r);a.race=r;
       train(a,6,kind);
       const score=R.quillScore(r,a.d);
       if(!score.ahead)continue;
       beats++;
       const reply=develop(encode(a));
       assert.deepEqual(reply.before,r.before);
       assert.deepEqual(reply.tape,a.tape);
       assert.ok(reply.tape[0].real<r.before.at(-1).real);
       assert.equal(R.quillRace(reply).length+score.lead,r.length);
    }
 }
 assert.ok(beats>0);
});
test('the original PNG and MP4 both open at the supplied shutter without exposing a saved journey',()=>{
 const packet=encode(wins[1]);
 const expected=R.quillRead(packet);
 const movie=R.isoJoin([R.movieLabel(packet),R.isoBox('moov',new Uint8Array(30))]);
 const chunk=(kind,n)=>R.isoJoin([R.isoWords(n),R.isoText(kind),new Uint8Array(n+4)]);
 const cover=R.isoJoin([Uint8Array.of(137,80,78,71,13,10,26,10),
    chunk('IHDR',13),chunk('IDAT',7),chunk('IEND',0)]);
 const image=R.stampPng(cover,packet);
 assert.deepEqual(R.readMovieNegative(movie,R.readPressTape),{quill:expected});
 assert.deepEqual(R.readPaperPng(image,R.quillMaxBytes,R.readPressTape),{quill:expected});
 assert.equal(R.readPaperPng(cover,R.quillMaxBytes,R.readPressTape),null);
 assert.deepEqual([...Object.keys(expected)].sort(),['at','check','dawn','index','level','pen','start','view']);
 assert.equal(R.readPaperPng(R.stampPng(image,packet),R.quillMaxBytes,R.readPressTape),null);
});
function edit(source,change){
 const b=source.slice(),v=new DataView(b.buffer);
 change(b,v);
 v.setUint32(b.length-4,R.cardCrc(b,0,b.length-4));
 return b;
}
test('bad truncations, flags, holds, analogues, taps or a false finish never start a rematch',()=>{
 const b=encode(wins[1]),head=R.quillHead;
 for(let i=0;i<b.length;i++){
    assert.equal(R.quillRead(b.subarray(0,i)),null);
    const corrupt=b.slice();corrupt[i]^=1;
    assert.equal(R.quillRead(corrupt),null);
 }
 for(const change of [
    x=>x[2]=2,x=>x[3]=3,x=>x[4]=9,x=>x[6]=1,x=>x[7]=1,x=>x[10]=183,x=>x[11]=3,x=>x[11]=8,
    (x,v)=>v.setUint16(8,0),(x,v)=>v.setUint16(8,R.quillSteps+1),
    (x,v)=>v.setUint16(56,5),(x,v)=>v.setUint16(56,65534),
    (x,v)=>v.setFloat64(16,Infinity),(x,v)=>v.setFloat64(24,NaN),
    (x,v)=>v.setFloat64(32,.298),(x,v)=>v.setFloat64(40,48),(x,v)=>v.setFloat64(48,.52),
    (x,v)=>v.setUint16(head,0),x=>x[head+2]=3,x=>x[head+2]=128,
    (x,v)=>{x[head+2]=12;v.setFloat64(head+3,NaN);},
    (x,v)=>{x[head+2]=12;v.setFloat64(head+3,1.1);},
    x=>{x[head+2]=64;x.fill(16,head+3,head+22);},
    x=>{x[head+2]=64;x[head+3]=32;}
 ])assert.equal(R.quillRead(edit(b,change)),null,String(change));
 const wrong=edit(b,x=>x[12]^=1);
 assert.ok(R.quillRead(wrong));
 assert.equal(develop(wrong),null);
 const impossible=edit(b,x=>{x[head+2]=64;x[head+3]=9;});
 assert.equal(develop(impossible),null);
 assert.equal(R.quillPack(scene(R.newDuel()),camera),null);
 assert.equal(R.quillRead(new Uint8Array(R.quillMaxBytes+1)),null);
});
test('a long duel or excessive input leaves play and the plain photograph alone',()=>{
 const a=scene(R.newDuel());
 const state=structuredClone(a.d);
 a.pen.ticks=R.quillSteps;
 R.quillFrame(a);assert.equal(a.pen,null);assert.deepEqual(a.d,state);
 const b=scene(R.newDuel());
 for(let i=0;i<=R.quillMaxTaps;i++)R.quillEdge(b,'roll');
 assert.equal(b.pen,null);assert.deepEqual(b.d,state);
 R.quillEdge(b,'cut');R.quillFrame(b);assert.equal(b.pen,null);
});

test('the Silver Feather print shares a real take, with every change in the original health bar and an earlier clean finish',()=>{
 const code=R.quillFeather;
 const bytes=Uint8Array.from(Buffer.from(code,'base64url'));
 assert.equal(R.quillCode(bytes),code);
 const w=develop(bytes,1);
 assert.deepEqual(R.quillDecode(code),w.item);
 const r=R.quillRace(w);
 assert.equal(w.d.record.perfect,2);
 assert.deepEqual([w.d.dawn.save,w.d.dawn.roll,w.d.dives.gold,w.d.pair.gold,w.d.deliveries.gold],[2,2,1,1,1]);
 assert.deepEqual([r.start,r.length,w.item.pen.ticks,r.before.at(-1).b.hp,w.item.at],[1194,364,1558,62,172]);
 assert.deepEqual(w.marks.map(m=>[m.tick,m.hp]),[
    [0,240],[204,192],[742,106],[1019,92],[1068,76],[1124,62],[1445,42],[1494,26],[1546,4],[1558,0]
 ]);
 for(const [i,m] of w.marks.entries()){
    assert.equal(R.quillRival(r,m.tick),m.hp);
    if(i)assert.equal(R.quillRival(r,m.tick-1),w.marks[i-1].hp);
 }
 assert.equal(R.quillRival(r,9999),0);
 const a=R.quillAttempt(r);
 a.race=r;
 a.d.input.held='heavy';R.quillEdge(a,'heavy');R.orderDuel(a.d,'heavy');
 while(!a.d.outcome&&a.pen.ticks<1558)step(a);
 assert.deepEqual(R.quillScore(r,a.d),{ticks:168,lead:196,hurt:0,won:true,ahead:true});
 const reply=develop(encode(a));
 assert.deepEqual(reply.d,a.d);
 assert.deepEqual(reply.before,r.before);
 assert.deepEqual(reply.tape,a.tape);
 assert.equal(R.quillRace(reply).length,168);
});
test('a scouted hero portrait can sit below the manual tilt stop',()=>{
 const view={...camera,rise:-.338-.253,portrait:{...camera.portrait,tilt:.253}};
 const w=develop(encode(wins[1],view));
 assert.equal(w.item.view.rise,view.rise);
 assert.equal(w.item.view.portrait.tilt,.253);
 assert.equal(develop(encode(wins[1],{...view,rise:-.72})),null);
});
test('only canonical short links are accepted and a longer recording still fits inside its PNG',()=>{
 const code=R.quillFeather;
 for(const bad of [null,'',code+'=',code+'A',code+'#',code.slice(1),code.replace('_','/'),'A'.repeat(1741)])
    assert.equal(R.quillDecode(bad),null);
 const a=structuredClone(wins[1]),{pen}=a;
 // Split holds at every tick without repeating a tap.
 let n=0;
 pen.runs=pen.runs.flatMap(command=>{
    const out=[];
    while(n<command.until)out.push({...command,until:++n,taps:out.length?null:command.taps});
    return out;
 });
 const b=encode(a);
 assert.ok(b.length>1305);
 assert.equal(R.quillCode(b),'');
 assert.deepEqual(develop(b).tape,a.tape);
});

function cupMatches(full){
 return R.cupLetters.map((code,i)=>{
    const item=R.cupEntry(i,full),w=R.quillWorker(item);
    for(let batch=0;batch<item.pen.ticks;batch+=143){
       assert.equal(R.quillAdvance(w,143),batch+143<item.pen.ticks?0:1);
    }
    return w;
 });
}
test('the three Cup prints are ordinary winning letters with exact 60 Hz handoffs',()=>{
 const short=cupMatches(false),full=cupMatches(true);
 assert.equal(short.length,3);
 assert.deepEqual(short.map(w=>w.item.index),[0,1,2]);
 assert.deepEqual(short.map(w=>w.start),[2732,3660,6404]);
 assert.deepEqual(short.map(w=>w.item.at),[98,79,55]);
 assert.deepEqual(short.map(w=>R.quillRace(w).length),[363,364,364]);
 assert.deepEqual(full.map(w=>R.quillRace(w).length),[3095,4024,6768]);
 for(const [i,w] of short.entries()){
    const v=full[i],race=R.quillRace(w);
    assert.equal(w.item.dawn,null);
    assert.equal(v.start,0);
    assert.equal(v.before.length,1);
    assert.equal(Math.round(w.before.at(-1).real*120),w.start);
    assert.deepEqual(w.d,v.d);
    assert.deepEqual(w.tape,v.tape);
    assert.deepEqual(w.marks,v.marks);
    const bytes=encode({pen:w.item.pen,d:w.d,race,tape:w.tape},{...w.item.view,at:w.item.at});
    assert.equal(R.quillCode(bytes),R.cupLetters[i]);
 }
 assert.equal(R.cupEntry(3,false),null);
 assert.equal(R.cupEntry(-1,true),null);
});
test('one Cup clock adds original ticks before rounding and displays a carried minute',()=>{
 const short=cupMatches(false),full=cupMatches(true);
 for(const [list,text] of [[short,'9.092 s'],[full,'1:55.725']]){
    const won=list.map(w=>R.quillScore(R.quillRace(w),w.d));
    const total=R.cupSplit(won);
    assert.deepEqual([total.count,total.lead],[3,0]);
    assert.equal(R.cupTime(total.ticks),text);
    assert.equal(total.hurt,won.reduce((n,s)=>n+s.hurt,0));
 }
 assert.equal(R.cupTime(-1),'0.008 s');
 assert.equal(R.cupTime(7199),'59.992 s');
 assert.equal(R.cupTime(7200),'1:00.000');
 assert.equal(R.cupTime(7201),'1:00.008');
});
test('retries, pauses, losses and repeat openings of the result never bank extra rounds',()=>{
 const matches=cupMatches(false);
 const race={...R.quillRace(matches[0]),cup:{matches,rounds:[]}};
 const a=R.quillAttempt(race),before=JSON.stringify(a.d);
 assert.equal(R.cupNext(race,a.d),null);
 assert.equal(R.cupNext(race,{...matches[0].d,outcome:'lost'}),null);
 const r2=R.cupNext(race,matches[0].d);
 const retry=R.cupNext(race,matches[0].d);
 assert.deepEqual(r2.cup.rounds,retry.cup.rounds);
 assert.equal(JSON.stringify(R.quillAttempt(race).d),before);
 assert.deepEqual(race.cup.rounds,[]);
 assert.equal(r2.item.index,1);
 assert.equal(r2.cup.rounds.length,1);
 const r3=R.cupNext(r2,matches[1].d);
 assert.equal(r3.item.index,2);
 assert.equal(r2.cup.rounds.length,1);
 assert.equal(r3.cup.rounds.length,2);
 assert.equal(R.cupNext(r3,matches[2].d),null);
 const prior=r3.cup.rounds,s=R.quillScore(r3,matches[2].d);
 const won=R.cupSplit(prior,s);
 assert.deepEqual(won,{count:3,ticks:1091,lead:0,hurt:0});
 assert.equal(R.cupSplit(prior,{...s,ticks:s.ticks-1,lead:1}).lead,1);
 assert.equal(R.cupSplit(prior,{...s,ticks:s.ticks+1,lead:-1}).lead,-1);
 assert.deepEqual(R.cupSplit(prior,{...s,won:false}),R.cupSplit(prior));
 assert.equal(prior.length,2);
});
test('both Cup lengths accept new inputs and play back the reply on the same starting tick',()=>{
 for(const full of [false,true])for(const w of cupMatches(full)){
    const race=R.quillRace(w),a=R.quillAttempt(race);
    a.race=race;
    train(a);
    assert.equal(a.d.outcome,'won',w.item.index+' at '+w.start);
    const reply=develop(encode(a),213);
    assert.ok(reply);
    assert.equal(reply.start,w.start);
    assert.deepEqual(reply.before,w.before);
    assert.deepEqual(reply.d,a.d);
    assert.deepEqual(reply.tape,a.tape);
 }
});
test('the same two opening wins can still lose, edge ahead or come back with Gust',()=>{
 const matches=cupMatches(false);
 for(const [finish,expected] of [['cut',-108],['heavy',4],['gale',45]]){
    let race={...R.quillRace(matches[0]),cup:{matches,rounds:[]}};
    for(let i=0;i<3;i++){
       const a=R.quillAttempt(race),d=a.d;
       a.race=race;
       const hold=i===2&&finish==='heavy'?'heavy':'cut';
       const press=k=>{
          const n=d.input.until;
          R.orderDuel(d,k);
          if(d.input.until!==n)R.quillEdge(a,k);
       };
       press(hold);
       let gust=false;
       for(let tick=0;tick<1000&&!d.outcome;tick++){
          if(tick%4===0){
             if(i===2&&finish==='gale'&&!gust&&tick>0&&d.p.ink>=100&&!d.p.action){
                press('gale');gust=true;
             }
             d.input.held=hold;
             d.input.y=R.betweenDuelists(d)>d.card.radius+1?1:0;
          }
          step(a);
       }
       assert.equal(d.outcome,'won');
       assert.deepEqual(develop(encode(a)).d,d);
       if(i!==2)race=R.cupNext(race,d);
       else assert.equal(R.cupSplit(race.cup.rounds,R.quillScore(race,d)).lead,expected);
    }
 }
});

function cupTurn(list){
 return list.map(w=>{
    const race=R.quillRace(w),a=R.quillAttempt(race);
    a.race=race;train(a);
    assert.equal(a.d.outcome,'won');
    return a;
 });
}
const cupTools=new Function('R',`
 const {cupRead,readPaperPng,readPressTape}=R,cardPngLimit=16777216;
 const CREW_AFTER_BYTES=1584108,CREW_LAST_BYTES=260418,moviePrefix=66560;
 ${read('86_film_input').match(/async function openDeckleMedia\([\s\S]+?\n\}/)[0]}
 const quillCheck=async(item,valid)=>{
    const work=R.quillWorker(item);
    while(valid()){
       const next=R.quillAdvance(work,227);
       if(next!==0)return next===1?work:null;
    }
    return null;
 };
 ${read('86_quill_cup').match(/async function cupVerify\([\s\S]+?\n\}/)[0]}
 return {openDeckleMedia,cupVerify};
`)(R);
function cupImage(bytes){
 const chunk=(kind,n)=>R.isoJoin([R.isoWords(n),R.isoText(kind),new Uint8Array(n+4)]);
 const cover=R.isoJoin([Uint8Array.of(137,80,78,71,13,10,26,10),
    chunk('IHDR',13),chunk('IDAT',7),chunk('IEND',0)]);
 return new Blob([R.stampPng(cover,bytes)],{type:'image/png'});
}
test('a playable Cup passes all three finishing strips on, including a reply to a reply',async()=>{
 for(const full of [false,true]){
    const house=cupMatches(full);
    let matches=house;
    for(let k=0;k<2;k++){
       const turns=cupTurn(matches);
       const bytes=R.cupPack(turns.map(R.cupPacket),full);
       const {cup}=await cupTools.openDeckleMedia(cupImage(bytes));
       assert.equal(cup.full,full);
       assert.deepEqual(Object.keys(cup).sort(),['full','items']);
       assert.equal(R.quillRead(bytes),null);
       matches=await cupTools.cupVerify(cup,()=>true);
       for(const [i,match] of matches.entries()){
          assert.deepEqual(match.d,turns[i].d);
          assert.deepEqual(match.tape,turns[i].tape);
          assert.deepEqual(match.before,house[i].before);
          assert.equal(match.item.at,turns[i].tape.length-1-[7,11,7][i]);
       }
    }
 }
});
test('mixed starting lines, reordered courts and damaged or incomplete packets never open a Cup',async()=>{
 const parts=cupTurn(cupMatches(false)).map(R.cupPacket);
 const full=cupTurn(cupMatches(true)).map(R.cupPacket);
 const [a,b,c]=parts;
 const ok=R.cupPack(parts,false);
 const gate=R.cupEntry(0,false),reply=R.quillRead(a);
 assert.equal(R.cupSameStart(reply,gate),true);
 const i=reply.pen.runs.findIndex(v=>v.until>gate.start);
 reply.pen.runs[i].taps.shift();
 assert.equal(R.cupSameStart(reply,gate),false);
 reply.pen.runs[i].taps.unshift('clear');
 reply.pen.runs[0].x=reply.pen.runs[0].x?0:1;
 assert.equal(R.cupSameStart(reply,gate),false);
 const tag=x=>{new DataView(x.buffer).setUint32(x.length-4,R.cardCrc(x,0,x.length-4));return x;};
 const tweak=(b,i)=>{const f=b.slice();f[i]^=1;return tag(f);};
 for(const q of [null,{},R.cupPack([a,b],false),R.cupPack([null,b,c],false),R.cupPack(parts,true),
       R.cupPack([a,full[1],c],false),R.cupPack([b,a,c],false),R.cupPack([a,a,c],false),
       R.cupPack([a,tweak(b,57),c],false),R.cupPack([a,tweak(b,60),c],false),
       R.cupPack([a,tweak(b,4),c],false),ok.slice(1),ok.subarray(0,-1),
       tweak(ok,0),tweak(ok,2),tweak(ok,3),tweak(ok,4),tweak(ok,10),tweak(ok,15),tweak(ok,ok.length-5),
       tag(new Uint8Array([...ok,0])),new Uint8Array(R.cupFileLimit()+1)])assert.equal(R.cupRead(q),null);
 const padded=new Uint8Array(ok.length+22);padded.set(ok,8);
 assert.deepEqual(R.cupRead(padded.subarray(8,-14)),R.cupRead(ok));
 const wrong=R.cupRead(R.cupPack([a,b,tweak(c,13)],false));
 assert.ok(wrong);
 assert.equal(await cupTools.cupVerify(wrong,()=>true),null);
 let count=0;
 assert.equal(await cupTools.cupVerify(R.cupRead(ok),()=>++count<25),null);
 assert.ok(count>=25);
 const {quill}=await cupTools.openDeckleMedia(cupImage(a));
 assert.deepEqual(quill,R.quillRead(a));
});
test('a Cup address contains exactly the PNG tape, never a partial or rounded set of inputs',()=>{
 for(const full of [true,false]){
    const bytes=R.cupPack(cupTurn(cupMatches(full)).map(R.cupPacket),full);
    const code=R.cupCode(bytes);
    assert.ok(code.length>50&&code.length<=6144);
    assert.deepEqual(R.cupDecode(code),R.cupRead(bytes));
    assert.equal(R.quillDecode(code),null);
    assert.equal(R.cupDecode(R.quillFeather),null);
    for(const bad of [null,undefined,{},'',code+'=',code+'\n',code.slice(0,-2),code.slice(0,-1)+'!',code+'0','a'.repeat(6145)]){
       assert.equal(R.cupDecode(bad),null);
    }
 }
 assert.equal(R.cupCode(new Uint8Array(R.cardTapeLimit+1)),'');
});
test('a clean reply can beat the 8.717 s Cup and set a new mark with the same three starts',async()=>{
 const home=cupMatches(false);
 const play=(w,reply)=>{
    const i=w.item.index,race=R.quillRace(w),a=R.quillAttempt(race),d=a.d;
    a.race=race;
    const strike=key=>{R.quillEdge(a,key);R.orderDuel(d,key);};
    strike('cut');
    for(let t=0;t<640&&!d.outcome;t++){
       d.input.held=i===0&&reply&&t>=252?'heavy':'cut';
       if(i===0&&reply&&t===252)strike('heavy');
       if(i===2&&t===(reply?176:244))strike('gale');
       if(!reply&&t%4===0)d.input.y=Number(R.betweenDuelists(d)>d.card.radius+1);
       step(a);
    }
    const score=R.quillScore(race,d);
    assert.equal(score.won,true);
    assert.equal(score.hurt,i===2&&!reply?20:0);
    return a;
 };
 const invite=async(list,reply)=>{
    const parts=list.map(w=>R.cupPacket(play(w,reply)));
    return cupTools.cupVerify(R.cupDecode(R.cupCode(R.cupPack(parts,false))),()=>true);
 };
 const challenge=await invite(home,false),answer=await invite(challenge,true);
 const clips=matches=>matches.map(w=>R.quillRace(w).length);
 assert.deepEqual(clips(challenge),[359,401,286]);
 assert.deepEqual(clips(answer),[335,401,211]);
 assert.equal(R.cupTime(clips(answer).reduce((a,b)=>a+b)),'7.892 s');
 for(let i=0;i<3;i++)assert.deepEqual(answer[i].before,home[i].before);
});
