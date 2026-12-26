import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {boot} from './core.mjs';

const W=boot('2026-12-25');
W.advance(.22);
const base=JSON.parse(JSON.stringify(W.snapshot()));
const raw=(v=base)=>structuredClone(v);
const envelope=v=>JSON.stringify({format:'deckle.adventure',edition:1,world:v});
function testStorage(allow=true){
 const content=new Map();
 return {get:k=>JSON.parse(content.get(k)??'null'),set:(k,v)=>{content.set(k,JSON.stringify(v));return allow;}};
}
function saveWith(t){
 const s=raw();
 s.S.t=s.clock=t;s.P.x=t%100;
 s.S.track.push([s.P.x,5,177,'g']);return s;
}
test('A journey file carries a frozen summit, trail, atlas and all six replies to another day',()=>{
 const s=saveWith(283.24);
 s.S.found=W.MAIL.map(m=>m.id);s.S.delivered=s.S.found.slice(0,2);
 s.book.duels.kite={wins:1,best:[null,51.12,null],perfect:8,clean:true};s.book.stamps=[0,1,2];
 s.S.track.push([22,45,112,'a'],[20,60,116,'s',1]);
 assert.ok(W.loadRecord(s));W.editMark({x:-120,z:33});W.STAT.done=s.clock;W.freezePostcard();
 const card=raw(W.journal.summit);
 W.STAT.delivered=W.STAT.found.slice();W.journal.seen=true;W.journal.rides=2;
 const packed=W.packJourney(W.snapshot()),more=boot('2026-12-26');
 const file=more.unpackJourney(packed);
 assert.ok(file);assert.ok(more.loadRecord(file));
 assert.deepEqual(more.journal.summit,card);
 assert.deepEqual(more.journal.stamps,[0,1,2]);assert.equal(more.journal.rides,2);
 assert.deepEqual(more.journal.duels.kite,s.book.duels.kite);
 assert.ok(more.journal.seen);assert.ok(more.festivalReady());
 assert.equal(more.trip.focus,'mark');assert.equal(more.trip.pin.x,-120);
 assert.deepEqual(more.STAT.track,W.STAT.track);
 assert.equal(more.fileSummary(file).tally,'6 of 6 letters · 6 delivered · 1 of 3 guardians');
 assert.equal(more.DAY.key,'2026-12-26');
});
test('Reject damaged route, day, letter and duplicate data before resetting the active world',()=>{
 const old=W.packJourney(W.snapshot());
 for(const edit of [
   s=>s.S.up={foot:1},s=>s.S.done=15,s=>s.clock=-1,s=>s.day='2026-02-31',
   s=>s.S.track.push([7,3,-48,'?']),s=>s.S.track.push([0,0,575,'r']),
   s=>s.P.yaw='0',s=>s.P.matches=108,s=>s.P.matches=1.5,s=>s.S.found.push('???'),
   s=>s.S.found=['falls','falls'],s=>s.S.delivered.push('tarn'),
   s=>s.book.stamps=[0,0],s=>s.book.stamps=['?'],s=>s.book.stamps=['0'],s=>s.book.stamps=[3],
   s=>s.burnt='not encoded!',s=>s.S.regions.push('<html>'),s=>s.v=3,s=>s.S.track=null
 ]){
   const s=raw();edit(s);assert.equal(W.loadRecord(s),false,String(edit));
   assert.equal(W.unpackJourney(envelope(s)),null,String(edit));assert.equal(W.packJourney(W.snapshot()),old);
 }
 const card=W.unpackJourney(old);
 for(const edit of [
   s=>s.book.summit.positions[0].id=s.book.summit.positions[1].id,
   s=>s.book.summit.delivered.push('bad'),s=>s.book.summit.positions.pop(),
   s=>s.book.summit.summary='x'.repeat(524289),s=>s.book.summit.day.key='not a date',
   s=>s.book.summit.forecast=null,s=>s.book.summit.time+=1
 ]){
   const s=raw(card);edit(s);assert.equal(W.unpackJourney(envelope(s)),null,String(edit));
 }
});
test('File preview is bounded, drops unknown fields and cannot change the live simulation',()=>{
 const old=W.packJourney(W.snapshot());
 const s=raw();s.S.unsafe={nested:true};s.unsafe=true;
 s.said=JSON.parse('{"__proto__":{"pollute":1},"constructor":9,"stars":1,"gifts":"123"}');
 s.S=JSON.parse('{"__proto__":{"pollute":1},'+JSON.stringify(s.S).slice(1));
 const file=W.unpackJourney(envelope(s));
 assert.deepEqual(file.said,{stars:1});assert.equal(file.unsafe,undefined);
 assert.ok(!Object.hasOwn(file.S,'__proto__'));assert.equal(file.S.unsafe,undefined);
 assert.equal({}.pollute,undefined);
 for(const input of [null,undefined,3,'', '{}','{',envelope(null),envelope({...s,v:1}),JSON.stringify(s),
   envelope({...s,extra:'a'.repeat(W.MAX_ARCHIVE_BYTES)}),envelope({...s,extra:'風'.repeat(1200000)}),
   JSON.stringify({format:'deckle.adventure',edition:8,world:s})])assert.equal(W.unpackJourney(input),null);
 assert.equal(W.packJourney(W.snapshot()),old);
});
test('Missing or damaged primary falls back to the previous good checkpoint',()=>{
 let now=1700000000000;
 const storage=testStorage(),desk=W.makeSaveDesk(storage,()=>now);
 desk.enter({replace:true});assert.ok(desk.write(saveWith(1)));
 now+=19000;desk.write(saveWith(20));assert.equal(desk.auto().clock,1);
 now+=33000;desk.write(saveWith(53));assert.equal(desk.auto().clock,20);
 assert.equal(desk.current().clock,53);assert.equal(desk.write({v:2}),false);
 assert.equal(desk.current().clock,53);
 storage.set(W.BOOK_KEY,{v:2,P:{}});
 const recovered=W.makeSaveDesk(storage);recovered.enter();
 assert.equal(recovered.current().clock,20);assert.ok(recovered.recovered);
 assert.ok(recovered.write(recovered.current()));assert.equal(recovered.shared().clock,20);
});
test('A previous adventure can be restored and swapped back after starting over',()=>{
 const storage=testStorage(),desk=W.makeSaveDesk(storage);
 desk.enter({replace:true});desk.write(saveWith(124));
 desk.enter({replace:true});desk.write(saveWith(3));
 assert.equal(desk.previous().clock,124);assert.equal(desk.auto().clock,3);
 const s=desk.previous();desk.enter({replace:true,adopt:'previous'});desk.write(s);
 assert.equal(desk.previous().clock,3);assert.equal(desk.current().clock,124);
 s.P.x=4;assert.notEqual(desk.current().P.x,4);
});
test('A stale tab keeps its own copy and can switch without corrupting the newer run',()=>{
 const storage=testStorage(),a=W.makeSaveDesk(storage),b=W.makeSaveDesk(storage);
 a.enter({replace:true});a.write(saveWith(12));b.enter();
 b.write(saveWith(91));assert.equal(a.current().clock,12);assert.equal(a.conflict,true);
 assert.equal(a.write(saveWith(16)),false);assert.equal(a.current().clock,16);
 assert.equal(a.shared().clock,91);assert.equal(b.current().clock,91);
 a.leave();assert.ok(a.conflict);a.enter();
 a.enter({replace:true});a.write(saveWith(2));assert.equal(a.previous().clock,16);assert.equal(a.current().clock,2);
 assert.equal(b.current().clock,91);
 const other=a.shared();a.enter({replace:true,adopt:'switch'});a.write(other);
 assert.equal(a.current().clock,91);assert.equal(a.previous().clock,2);assert.ok(!a.conflict);
 assert.equal(b.write(saveWith(250)),false);assert.equal(b.current().clock,250);
 assert.equal(a.current().clock,91);
});
test('An explicit choice to keep the local version backs up the other one',()=>{
 const storage=testStorage(),a=W.makeSaveDesk(storage),b=W.makeSaveDesk(storage);
 a.enter();a.write(saveWith(35));b.enter();b.write(saveWith(55));
 assert.equal(a.write(saveWith(500)),false);
 const mine=a.current();a.enter({replace:true,adopt:'keep'});assert.ok(a.write(mine));
 assert.equal(a.previous().clock,55);assert.equal(a.shared().clock,500);
 assert.equal(a.conflict,false);assert.ok(b.check());
});
test('A browser that only supports tab memory can still export and restore',()=>{
 const storage=testStorage(false),a=W.makeSaveDesk(storage);
 a.enter();assert.equal(a.write(saveWith(90)),false);
 assert.equal(a.conflict,false);
 const packed=W.packJourney(a.current()),b=W.makeSaveDesk(testStorage());
 b.enter({replace:true,adopt:'import'});assert.ok(b.write(W.unpackJourney(packed)));
 assert.equal(b.current().clock,90);
});

function hideInPress(storage,origin){
 const saveDesk=W.makeSaveDesk(storage);
 if(origin==='pause'||origin==='play')saveDesk.enter();
 const source=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
 const guidance=source('81_guidance.js'),flow=source('85_flow.js');
 const hide=flow.split('\n').find(line=>line.startsWith("addEventListener('pagehide'"));
 assert.ok(hide);
 const save=guidance.slice(guidance.indexOf('function saveRun()'),guidance.indexOf('function loadRun('));
 assert.match(save,/saveDesk\.write/);
 const start=new Function('saveDesk','origin','snapshot',`
   const mode='company',companyDesk=origin?{origin}:null;
   const isAdventure=()=>true,yesterdayLoose=()=>false,ticketDesk=null,squallRun=null;
   const volatileSave=new Set(),$=()=>({}),addEventListener=(_,fn)=>fn();
   let saveT=1,lastSaved=false;
   ${save}
   ${hide}
 `);
 start(saveDesk,origin,()=>saveWith(1));
}
test('Closing The Drowned Press from the title leaves an empty island slot empty',()=>{
 const storage=testStorage(),desk=W.makeSaveDesk(storage);
 hideInPress(storage,'title');
 assert.equal(desk.current(),null);
 assert.equal(desk.auto(),null);
});
test('Closing The Drowned Press from the title preserves the exact island save and its recovery point',()=>{
 const storage=testStorage(),desk=W.makeSaveDesk(storage);
 desk.enter({replace:true});assert.ok(desk.write(saveWith(368)));
 const before=desk.current(),backup=desk.auto();
 for(const origin of ['title',null]){
    hideInPress(storage,origin);
    assert.deepEqual(desk.current(),before);
    assert.deepEqual(desk.auto(),backup);
 }
});
test('An active island adventure can still save while visiting The Drowned Press',()=>{
 for(const origin of ['pause','play']){
    const storage=testStorage(),desk=W.makeSaveDesk(storage);
    desk.enter({replace:true});assert.ok(desk.write(saveWith(368)));desk.leave();
    hideInPress(storage,origin);
    assert.equal(desk.current().clock,1);
    assert.equal(desk.auto().clock,368);
 }
});
