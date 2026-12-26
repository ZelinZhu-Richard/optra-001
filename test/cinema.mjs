import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {chaseFlight} from './storm-route.mjs';

const w=boot('2027-03-21');
const {book,edit}=w.unrollFilm(w.firstMatinee);
const final=w.seekChase(book,book.end);
const aspect=16/9;
const sig=[137,80,78,71,13,10,26,10];
const approx=(a,b,t=1e-7)=>assert(Math.abs(a-b)<t,`${a} differs from ${b}`);
test('A 707-byte recording of one Tempest battle reproduces every control and anchor',()=>{
 const q=w.beginSquall(2,1225),source=chaseFlight(w,q,{roll:true});
 assert.equal(q.outcome,'won');assert.equal(q.tick,5681);
 assert.equal(q.score.perfect,5);assert.equal(q.score.harm,0);
 assert.equal(q.score.specials,14);assert.equal(q.score.arrows,191);
 assert.deepEqual(final,q);assert.deepEqual(book,source);
 const tape=w.packFilm(source,w.storyCut(source.end),0);
 assert.equal(tape.length,707);assert.equal(w.filmCode(tape),w.firstMatinee);
 const line=w.readClips(book);
 assert.deepEqual(line.q,q);
 assert.equal(line.beats.filter(b=>b.what==='part').length,3);
 assert.equal(line.beats.filter(b=>b.what==='perfect').length,5);
 assert.deepEqual(edit,w.storyCut(book.end));
});
test('Stealing the controls never mutates the original fight or awards a prize',()=>{
 const journal=JSON.stringify(w.journal),bytes=w.rawFilm(book);
 for(const t of [0,1,119,120,121,2218,2452,5071,book.end-1]){
    const copy=w.clipFlight(book,t),q=copy.q;
    assert.deepEqual(q,w.seekChase(book,t));
    assert.equal(copy.book.cuts,1);
    for(let i=0;i<144&&!q.outcome;i++)w.writeChase(copy.book,q,{x:1,y:-.82,fire:true});
    const {beats,q:result}=w.readClips(copy.book);
    assert.deepEqual(q,result);
    assert.deepEqual(w.rawFilm(copy.book).slice(0,t),bytes.slice(0,t));
    const moved=w.joinEdit(edit,t,beats,q.tick);
    assert(w.validShots(moved,q.tick));
    assert.deepEqual(moved.cuts.filter(c=>c.tick<=t),edit.cuts.filter(c=>c.tick<=t));
    const spool=w.unpackFilm(w.packFilm(copy.book,moved,t));
    assert.deepEqual(w.seekChase(spool.book,spool.book.end),q);
    assert.deepEqual(spool.edit,moved);
    assert.equal(spool.shutter,t);
    copy.book.entries[0].anchor.p.x=100;
    assert.equal(book.entries[0].anchor.p.x,0);
 }
 assert.equal(JSON.stringify(w.journal),journal);
 assert.equal(w.filmCode(w.packFilm(book,edit,0)),w.firstMatinee);
});
test('Automatic edits give the three clasps visible screen time and keep cuts in order',()=>{
 const a=w.readClips(book),v=w.flightEdit(a.beats,book.end);
 assert(w.validShots(v,book.end));
 for(const c of a.beats.filter(b=>b.what==='part'))assert.equal(v.cuts[w.shotIndex(v.cuts,c.tick)].lens,4);
 for(const end of [1,32,152,234,390,1031,8612,21600]){
    const z=w.flightEdit([],end);
    assert(w.validShots(z,end));
    assert(z.cuts.length<=w.cutLimit);
    for(let i=1;i<z.cuts.length;i++)assert(z.cuts[i].tick-z.cuts[i-1].tick>120);
 }
});
test('Camera moves pass through the chosen endpoints and use the shorter arc',()=>{
 const a=w.shotAt(0,5,{pan:178}),b=w.shotAt(500,5,{pan:-178,move:true});
 const q=w.seekChase(book,250),r=w.currentRay(q);
 const from=w.frameRig(q,r,a,aspect,false),to=w.frameRig(q,r,b,aspect,false);
 const sweep=w.sweepRig(from,to,.5);
 approx(Math.abs(sweep.yaw-from.yaw),Math.PI/90);
 for(const [i,n] of [a,b].entries()){
    const at=w.seekChase(book,i*500);
    const still=w.filmLens(at,[{...n,tick:0,move:false}],aspect);
    const move=w.filmLens(at,[a,b],aspect);
    for(const key of ['eye','at'])still[key].forEach((v,j)=>approx(v,move[key][j]));
 }
});
test('Undo preserves a whole drag as one operation. A new edit discards redo.',()=>{
 const rack=w.filmRack(edit,book.end);
 assert(!rack.back());
 for(let i=0;i<25;i++)assert(rack.set(w.changeCut(rack.current,250,{pan:i}),i!==0));
 const dragged=rack.current;
 assert.equal(dragged.cuts[1].pan,24);assert.equal(edit.cuts[1].pan,0);
 assert(rack.back());assert.equal(rack.current,edit);
 assert(rack.back(true));assert.equal(rack.current,dragged);
 assert(rack.back());
 assert(rack.set(w.changeCut(rack.current,211,{lens:6,move:true},true)));
 assert.equal(rack.current.cuts.length,edit.cuts.length+1);
 assert(!rack.back(true));
 assert(rack.set(w.trimCut(rack.current,238)));assert.deepEqual(rack.current,edit);
 assert(!rack.set(w.trimCut(rack.current,0)));
 assert(!rack.set(w.changeCut(rack.current,0,{move:true})));
 assert(!rack.set({...edit,start:book.end}));
 for(let i=0;i<120;i++)rack.set(w.changeCut(rack.current,i+1,{pan:i},true));
 assert.equal(rack.current.cuts.length,w.cutLimit);
 const copy=w.unpackFilm(w.packFilm(book,rack.current,book.end));
 assert.deepEqual(copy.edit,rack.current);
});
test('Camera presets and custom moves remain finite, above the landscape and centered',()=>{
 const q=w.beginSquall(2,1225),words=w.rawFilm(book);
 for(let tick=0;tick<words.length;tick++){
    w.squallStep(q,w.chaseHand(words[tick]));
    if(tick%13!==0)continue;
    const a=[.49,.84,1.78,2.3][tick%4],o=w.stormOrbit(q.t);
    for(let i=0;i<w.lensNames.length;i++){
       const own=w.shotAt(0,i,{pan:(tick%361)-180,tilt:(tick%137)-68,roll:tick%85-42,zoom:tick%161+50});
       const next=w.shotAt(book.end,(i+1)%9,{move:true});
       for(const list of [[w.shotAt(0,i)],[own,next]]){
          const f=w.filmLens(q,list,a),ray=w.squallBasis(f,a);
          assert(f.fov>=11&&f.fov<=117);
          const point=ray.project({x:f.at[0],y:f.at[1],z:f.at[2]});
          approx(point.x,0);approx(point.y,0);assert(point.depth>2);
          const k=w.carrierPoint(o,...f.eye);
          assert(k.y>w.skyHeight(k.x,k.z)+1);
       }
    }
 }
});
test('Every byte, shot and axis passes validation before a shared flight runs',()=>{
 const orig=w.packFilm(book,edit,134),last=orig.length-4;
 for(let i=0;i<orig.length;i++){
    const bytes=orig.slice();bytes[i]^=1;
    assert.equal(w.unpackFilm(bytes),null);
    assert.equal(w.unpackFilm(orig.subarray(0,i)),null);
 }
 const bad=(i,v)=>{
    const b=orig.slice();b[i]=v;
    new DataView(b.buffer).setUint32(last,w.cardCrc(b,0,last));
    assert.equal(w.unpackFilm(b),null,'offset '+i);
 };
 for(const [i,v] of [[2,2],[3,3],[7,255],[9,252],[11,255],[13,251],[14,0],[14,97],[15,1],
    [17,128],[17,13],[19,6],[20,148],[21,4],[22,85],[23,0],[159,128],[160,255],[162,8]])bad(i,v);
 assert(!w.legalFrame(0));assert(!w.legalFrame(255));assert(!w.legalFrame(1<<19));
 assert(!w.unrollFilm(''));assert(!w.unrollFilm('data:,'));
 assert(!w.unrollFilm('A'.repeat(99999)));
 assert(!w.packFilm(book,edit,-1));assert(!w.packFilm({...book,start:120},edit,0));
});
test('A film and an adventure postcard can never be confused',()=>{
 const u=new Uint8Array(57);u.set(sig);u.set([0,0,0,13,73,72,68,82],8);
 u.set([0,0,0,0,73,68,65,84],33);u.set([0,0,0,0,73,69,78,68],45);
 const png=w.stampPng(u,w.packFilm(book,edit,336));
 assert(!w.readCardPng(png));
 assert.equal(w.readFilmPng(png).shutter,336);
 assert(!w.readFilmPng(w.stampPng(png,w.packFilm(book,edit,526))));
 const offset=new Uint8Array(png.length+512);offset.set(png,121);
 assert.deepEqual(w.readFilmPng(offset.subarray(121,-391)).edit,edit);
 png[49]^=1;assert(!w.readFilmPng(png));
});
