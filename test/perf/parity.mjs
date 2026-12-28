// Standalone replay comparison. Never writes to a checkout under test.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {boot} from '../core.mjs';
import {rngOf} from '../rng.mjs';

import {sources,baseline,root} from './sources.mjs';
const {sha,core,files,code}=sources(process.argv[2]||baseline);
const dir=path.join(root,'test/out/perf',sha);
fs.mkdirSync(path.join(dir,'src'),{recursive:true});
fs.mkdirSync(path.join(dir,'test'),{recursive:true});
fs.writeFileSync(path.join(dir,'test/core.mjs'),core);
for(const f of files)fs.writeFileSync(path.join(dir,'src',f),code[f]);
const {boot:before}=await import(pathToFileURL(path.join(dir,'test/core.mjs')));
const raw=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
const fields='cH cMat cConf cCover cWet cChar cRest cFire cFuel cHot cHeat cReach flag LEE SMOOTH'.split(' ');
// Separate engine instances have distinct callback identities.
function comparable(item,seen=new Map()){
 if(typeof item==='function')return String(item);
 if(!item||typeof item!=='object'||ArrayBuffer.isView(item))return item;
 if(seen.has(item))return seen.get(item);
 const copy=Array.isArray(item)?[]:{};
 seen.set(item,copy);
 for(const key of Object.keys(item))copy[key]=comparable(item[key],seen);
 return copy;
}
const daily=['2026-12-25','2026-12-28','2027-03-11'];
const n=Number(process.argv[3]||7200);
assert(Number.isInteger(n)&&n>0);
for(const day of daily){
 const a=before(day),b=boot(day),rng=rngOf(99);
 const trace=createHash('sha256');
 const states=new Set();
 const input={x:0,y:1,sprint:true,pitch:-.1,cam:0};
 for(let i=0;i<n;i++){
    if(i>900&&i%113===0)Object.assign(input,{x:rng()*2-1,y:rng()*2-1,cam:rng()*6.28-3.14,pitch:rng()-.5,sprint:rng()<.6});
    Object.assign(input,{jump:+(i%221===0||i%221===52),drop:+(i%371===232),use:+(i%479===4),grab:+(i%597===410)});
    for(const w of [a,b]){
       Object.assign(w.IN,input);
       w.step();
    }
    // Strict object checks catch +0 vs -0. Also compare raw double
    // encodings, including any differences hidden by decimal formatting.
    const state=w=>comparable([w.clock,w.P,w.STAT,w.SKY]);
    assert.deepStrictEqual(state(a),state(b),'Player/weather at '+day+' tick '+i);
    const numeric=w=>raw(Float64Array.from([w.clock,...Object.values(w.P),...Object.values(w.STAT),...Object.values(w.SKY)].filter(v=>typeof v==='number')));
    const bytes=numeric(a);
    assert(bytes.equals(numeric(b)),'Numeric state at '+day+' tick '+i);
    trace.update(bytes);states.add(a.P.state);
    if(i%12===0||i===n-1){
       for(const key of fields){
          const bytes=raw(a[key]);
          assert(bytes.equals(raw(b[key])),key+' at '+day+' tick '+i);
          if(i%120===0||i===n-1)trace.update(bytes);
       }
       for(const key of ['groupOn','FIRES','THINGS','ROPES','trip','journal']){
          const view=w=>comparable(w[key]);
          assert.deepStrictEqual(view(a),view(b),key+' at '+day+' tick '+i);
       }
    }
 }
 console.log(day,n,'identical ticks',Array.from(states).join(','),trace.digest('hex'));
}

// Hand the new engine data actually written by the reference revision.
// The existing tests also cover corruption, truncation and recovery.
const source=before('2026-12-28'),target=boot('2026-12-28');
const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
function press(bytes,kind){
 const movie=Buffer.concat([source.movieLabel(bytes),source.isoBox('moov')]);
 const photo=source.stampPng(pixel,bytes);
 const viaFilm=target.readMovieNegative(movie,target.readPressTape);
 const viaPhoto=target.readPaperPng(photo,target.cardTapeLimit,target.readPressTape);
 assert(viaFilm?.[kind]&&viaPhoto?.[kind],kind);
 assert.deepStrictEqual(viaFilm,viaPhoto);
 return viaFilm[kind];
}
function checkTick(label){
 for(const field of ['clock','P','SKY','STAT']){
    assert.deepStrictEqual(comparable(source[field]),comparable(target[field]),label+' '+field);
 }
}
const original=source.firstTicket(3900),ticket=press(source.ticketPack(original),'ticket');
assert.deepStrictEqual(original,ticket);
const older=source.ticketStart(original),newer=target.ticketStart(ticket);
while(older.tick<older.end){
 assert(source.ticketTick(older)&&target.ticketTick(newer));
 checkTick('Ticket '+older.tick);
 for(const k of ['rider','duty'])assert.deepStrictEqual(comparable(source.caravan[k]),comparable(target.caravan[k]));
}
assert.deepStrictEqual(older.events,newer.events);
assert.deepStrictEqual(source.ticketPack(source.ticketRecord(older)),target.ticketPack(target.ticketRecord(newer)));
console.log('Ticket',older.tick,'identical ticks');
let flown=0;
for(const [i,act] of source.postcardActs.entries()){
 const film=source.makePostcard(i),bytes=source.packCard(i,film.words,1104);
 const card=press(bytes,'card');
 assert.equal(card.index,i);
 assert.deepStrictEqual(card.words,film.words);
 const replay=target.makePostcard(i,card.words);
 while(film.tick<act.length){
    film.advance();replay.advance();flown++;
    checkTick('Postcard '+act.id+' '+film.tick);
    assert.deepStrictEqual(film.score,replay.score);
    if(film.tick%120===0)for(const k of fields)assert(raw(source[k]).equals(raw(target[k])),act.id+' '+k);
 }
 assert.deepStrictEqual(bytes,target.packCard(i,replay.words,1104));
}
console.log(source.postcardActs.length,'postcards',flown,'identical ticks');
const {book,edit}=source.unrollFilm(source.firstMatinee);
const negative=source.packFilm(book,edit,2840),copy=press(negative,'film');
assert.deepStrictEqual(copy,{book,edit,shutter:2840});
assert.deepStrictEqual(target.packFilm(copy.book,copy.edit,copy.shutter),negative);
for(let t=0;t<=book.end;t+=17)assert.deepStrictEqual(source.seekChase(book,t),target.seekChase(copy.book,t));
assert.deepStrictEqual(source.seekChase(book,book.end),target.seekChase(copy.book,book.end));
console.log('Movie',book.end,'ticks, identical seeks every 17 ticks and at the end');
fs.copyFileSync(path.join(root,'test/noon-route.mjs'),path.join(dir,'test/noon-route.mjs'));
const {lionRoute:oldRoute}=await import(pathToFileURL(path.join(dir,'test/noon-route.mjs')));
const {lionRoute}=await import('../noon-route.mjs');
const fight=fn=>fn('2026-12-28',1,497,5);
const prior=fight(oldRoute),current=fight(lionRoute);
assert.deepStrictEqual(current.trail,prior.trail);
const duel=source.hourFinish(prior.n),packet=source.noonPrintPack(duel);
assert.deepStrictEqual(press(packet,'noon'),duel);
assert.deepStrictEqual(target.noonPrintPack(target.hourFinish(current.n)),packet);
console.log('Duel',duel.ticks,'ticks, matching route and photo payload');
