import test from 'node:test';
import assert from 'node:assert/strict';
import * as zlib from 'node:zlib';
import {boot} from './core.mjs';

const w=boot('2027-06-30'),{P,STAT,postcardActs:acts}=w;
// Node 20 predates zlib.crc32. A fixed check vector covers that runtime.
const crc32=zlib.crc32||w.cardCrc;
const play=(a,n=a.act.length)=>{while(a.tick<n)a.advance();};
const scalars=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>v===null||['string','boolean','number'].includes(typeof v)));
const hash=v=>w.cardCrc(new Uint8Array(v.buffer,v.byteOffset,v.byteLength));
function frame(a){
 const f=w.paperBird.flight;
 const picture={
    tick:a.tick,score:a.score,weather:w.SKY,clock:w.clock,
    Tuck:[scalars(P),P.air,P.safe,P.good,P.good2],journal:w.journal,stats:STAT,
    heron:f&&[scalars(f),f.meet,f.leads.map(q=>[q.page?.name,scalars(q)]),w.returnPost],
    plants:w.PLANTS.map(scalars),things:w.THINGS.map(v=>[scalars(v),v.b&&scalars(v)]),
    ropes:w.ROPES.map(scalars),letters:w.LETTERS,plumes:w.PL,cells:w.active(),
    skiff:w.skiff,wick:w.LAMPWICK,
    ...Object.fromEntries(['cHeat','cWet','cFire','cChar','cRest','cHot','cFuel','cReach','flag','LEE','scorched','groupOn'].map(k=>[k,hash(w[k])]))
 };
 return Object.fromEntries(Object.entries(picture).map(([k,v])=>[k,JSON.stringify(v)]));
}
function compare(a,expected){
 const actual=frame(a);
 for(const [key,value] of Object.entries(expected)){
    if(actual[key]===value)continue;
    const k=[...actual[key]].findIndex((c,i)=>value[i]!==c),s=Math.max(0,k-45);
    assert.fail(a.act.id+' frame '+a.tick+' '+key+' '+actual[key].slice(s,s+120)+' expected '+value.slice(s,s+120));
 }
}
test('The three pilots fly with real inputs on a fixed forecast and each earns three stamps',()=>{
 const [a,b,c]=acts.map((act,i)=>{
    const v=w.makePostcard(i);assert.equal(w.trip.kind,'postcard');
    assert.equal(w.canChallenge(0),false);play(v);
    assert.equal(v.score.stamps,3);return v.score;
 });
 assert.equal(a.side,1);assert(a.contact>32&&a.contact<w.wingCall);
 assert(b.lift>12&&b.high>82&&b.high<84&&b.spark>142);
 assert(c.air>120&&c.air<125);assert(w.isSailing());
});
for(const [i,act] of acts.entries()){
 test(act.id+' seeks match linear simulation, including grid, parcels, log, bird and hull',()=>{
    const a=w.makePostcard(i);
    const moments=[0,1,60,142,259,360,541,722,747,961,1019,1020,1021,1112,1166,1298,1351,1439,1440,1559,act.length-1,act.length];
    const snaps=moments.map(t=>{play(a,t);return frame(a);});
    for(let j=0;j<moments.length;j++){
       const k=(j*7+19)%moments.length;
       a.seek(moments[k]);compare(a,snaps[k]);
    }
    a.seek(-1);assert.equal(a.tick,0);a.seek(Infinity);assert.equal(a.tick,act.length);
 });
 test(act.id+' takeovers cut the future and recover the exact alternate route from controls alone',()=>{
    const a=w.makePostcard(i);play(a);
    const t=[664,90,120][i];
    a.seek(t);a.branch();
    assert.equal(a.ghost.start,t);assert.equal(a.ghost.end,act.length);assert.equal(a.farthest,t);
    assert(a.words.subarray(t).every(v=>v===0));
    while(a.tick<act.length)a.drive(w.cardWord(i===0&&a.tick<905?.85:0,0,i===1&&(a.tick===720||a.tick===746)));
    assert.equal(a.score.stamps,0);
    assert.notDeepEqual(a.ghost.path,a.path);
    if(i===1){assert(a.score.high<2);assert.equal(a.score.spark,0);}
    const end=frame(a);
    const tape=w.packCard(i,a.words,1104),transfer=w.readCardCode(w.cardLinkCode(tape));
    assert.equal(transfer.shutter,1104);
    const copy=w.makePostcard(transfer.index,transfer.words);play(copy);
    compare(copy,end);
    copy.seek(t);copy.advance();copy.drive(a.words[t+1]);assert.equal(copy.ghost.start,t+1);
    copy.seek(t-1);copy.drive(0);assert.equal(copy.farthest,t);
 });
}
test('Signed analogue sticks and button edges survive single samples, 128 holds and dense tapes',()=>{
 for(let x=-15;x<=15;x++)for(let y=-15;y<=15;y++){
    const word=w.cardWord(x/15,y/15,true,true,true);
    assert.equal(w.cardAxis(word),x/15);assert.equal(w.cardAxis(word>>>5),y/15);assert.equal(word>>>10,7);
 }
 for(let i=0;i<3;i++){
    const a=w.makePostcard(i),n=a.act.length;
    const dense=Uint16Array.from({length:n},(_,k)=>w.cardWord(Math.sin(k*.6),Math.cos(k*1.53),k%2,k%3,k%5));
    const holds=Uint16Array.from({length:n},(_,k)=>k<256?12:k<384?1:k<395?34:k===395?18:k%2);
    assert(w.packCard(i,a.words,0).length<100);
    for(const tape of [a.words,dense,holds,new Uint16Array(n)]){
       const bytes=w.packCard(i,tape,n);
       assert(bytes.length<=w.cardTapeLimit);
       const data=w.unpackCard(bytes);
       assert.deepEqual(data,{index:i,shutter:n,words:tape});
       assert.deepEqual(w.readCardCode(w.cardLinkCode(bytes)),data);
    }
 }
});
test('PNG retains every image chunk, has a valid ancillary CRC, and can be played without decoding pixels',()=>{
 assert.equal(w.cardCrc(Buffer.from('123456789')),0xcbf43926);
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
 const a=w.makePostcard(2),tape=w.packCard(2,a.words,401);
 const image=w.stampPng(png,tape);
 assert.deepEqual(w.readCardPng(image),{index:2,shutter:401,words:a.words});
 assert.deepEqual(Buffer.from(image.slice(0,png.length-12)),png.subarray(0,-12));
 assert.deepEqual(Buffer.from(image.slice(-12)),png.subarray(-12));
 const begin=png.length-12,end=begin+8+tape.length,view=new DataView(image.buffer);
 assert.equal(view.getUint32(end),crc32(image.slice(begin+4,end)));
 assert.equal(w.readCardPng(w.stampPng(image,tape)),null);
 assert.equal(w.readCardPng(png),null);
 const off=new Uint8Array(image.length+7);off.set(image,4);
 assert(w.readCardPng(off.subarray(4,4+image.length)));
 for(let i=0;i<image.length;i++)assert.equal(w.readCardPng(image.slice(0,i)),null);
 for(let i=begin;i<end+4;i++){
    const bad=image.slice();bad[i]^=1;assert.equal(w.readCardPng(bad),null);
 }
});
test('Bad lengths, unknown editions, bad checksums and forbidden controls fail closed',()=>{
 const a=w.makePostcard(1),t=w.packCard(1,a.words,1234);
 for(let i=0;i<t.length;i++){
    const bad=t.slice();bad[i]^=8;assert.equal(w.unpackCard(bad),null);
    assert.equal(w.unpackCard(t.slice(0,i)),null);
 }
 const validCrc=bad=>{new DataView(bad.buffer).setUint32(bad.length-4,crc32(bad.slice(0,-4)));return bad;};
 for(const [i,v] of [[0,0],[2,33],[3,3],[4,1],[6,250],[7,255],[8,0],[8,255],[9,16],[10,2],[10,128]]){
    const bad=t.slice();bad[i]=v;
    if(i===6)bad[7]=9;
    assert.equal(w.unpackCard(validCrc(bad)),null);
 }
 for(const s of [null,'',';','a+','aa/','<script>','%2f','AAAA','a'.repeat(7000)])assert.equal(w.readCardCode(s),null);
});
