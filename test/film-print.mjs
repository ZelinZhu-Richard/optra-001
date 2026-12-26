import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {chasePlan} from './storm-route.mjs';

const w=boot('2026-12-25');
const {book,edit}=w.unrollFilm(w.firstMatinee);
const tape=w.packFilm(book,edit,2840);
test('The amber trail follows recorded controls across one-second boundaries',()=>{
 const words=w.rawFilm(book);
 for(const t of [0,7,118,119,120,121,2502,3927,5280,5501,5680,5681]){
    const q=w.seekChase(book,t),base=structuredClone(q);
    const path=w.filmPath(book,q);
    assert.equal(path.length,Math.ceil(Math.min(216,book.end-t)/12));
    for(const v of path){
       const at=w.seekChase(book,v.tick);
       assert.deepEqual(v,{tick:at.tick,x:at.p.x,y:at.p.y,hit:at.score.harm>q.score.harm,turn:at.p.guard>0});
    }
    assert.deepEqual(q,base);
 }
 assert.deepEqual(words,w.rawFilm(book));
});
test('A three-minute fight can retain 96 camera moves and continuous stick changes',()=>{
 const q=w.beginSquall(0,65535),flight=w.ringArchive(q);
 let dir={};
 for(let t=0;t<w.rushLimit;t++){
    if(t%24===0)dir=chasePlan(w,q);
    // Oscillate one control near the chosen heading, without firing.
    const n=t%2?.026:-.026;
    w.writeChase(flight,q,{x:dir.x*.96+n,y:dir.y*.96-n,star:false});
    if(q.outcome)assert.fail('Stopped after '+q.tick);
 }
 const all={start:3,stop:w.rushLimit-1,cuts:Array.from({length:w.cutLimit},(_,i)=>w.shotAt(i*225,i%9,
    {move:!!i,pan:i%2?-180:180,tilt:-68,zoom:210,roll:42}))};
 const encoded=w.packFilm(flight,all,w.rushLimit);
 assert.equal(encoded.length,15+8*96+21600*3+Math.ceil(21600/128)+4);
 assert(encoded.length<=w.filmTapeLimit);
 const fresh=w.unrollFilm(w.filmCode(encoded));
 assert.deepEqual(fresh.book,flight);assert.deepEqual(fresh.edit,all);
 assert.deepEqual(w.seekChase(fresh.book,w.rushLimit),q);
 const head=Buffer.concat([w.movieLabel(encoded),w.isoBox('moov')]);
 assert(head.length<w.moviePrefix);assert.deepEqual(w.readMovieNegative(head),fresh);
 w.writeChase(flight,q,{});assert.equal(flight.start,120);
 assert.equal(w.packFilm(flight,all,9),null);
});
test('The AAC lead-in detector finds inserted samples and abstains on silence',()=>{
 let seed=137990;
 const noise=()=>((seed=Math.imul(seed,16807)>>>0)/2147483648-1);
 const mix=Float32Array.from({length:9312},(_,i)=>.028*Math.sin(i*.08)+noise()*.06);
 for(const delay of [0,31,1024,2112,4096]){
    const out=new Float32Array(mix.length+delay+560);
    for(let i=0;i<mix.length;i++)out[i+delay]=.73*mix[i]+noise()*.007;
    assert.equal(w.primingDelay(mix,out,delay+425),delay);
 }
 assert.equal(w.primingDelay(mix,new Float32Array(32000),4096),null);
 assert.equal(w.primingDelay(mix,new Float32Array(639),0),null);
 assert.equal(w.primingDelay(mix,Float32Array.from(mix,noise),2016),null);
});
function tracks(){
 // Distinguishable synthetic packets test layout, not codec validity.
 const frames=(count,step,first)=>Array.from({length:count},(_,i)=>({
    bytes:Uint8Array.from({length:13+i%8},(_,k)=>first+k+i),
    stamp:Math.round(i*step),key:i%12===0
 }));
 const video={desc:Uint8Array.of(1,66,0,31,255,225,0,0),frames:frames(30,1e6/30,19)};
 const audio={delay:2112,frames:frames(49,1024e6/48000,121)};
 return {video,audio};
}
const plan={width:1280,height:720,rate:30,tape};
function parts(bytes){
 const list=[];
 for(let i=0;i<bytes.length;){
    const size=bytes.readUInt32BE(i);
    assert(size>=8&&size<=bytes.length-i,'Invalid atom');
    const type=bytes.toString('ascii',i+4,i+8);
    list.push({type,body:bytes.subarray(i+8,i+size)});i+=size;
 }
 return list;
}
const pick=(box,...keys)=>keys.reduce((b,k)=>parts(b).find(a=>a.type===k).body,box);
test('Silent and stereo films have a readable header, correct sample offsets and an edit list',async()=>{
 for(const sound of [true,false]){
    const {video,audio}=tracks();
    const f=w.movieBlob(video,sound?audio:null,plan);
    assert.equal(f.type,'video/mp4');
    const bytes=Buffer.from(await f.arrayBuffer());
    const atom=parts(bytes);
    assert.deepEqual(atom.map(a=>a.type),['ftyp','uuid','moov','mdat']);
    assert.deepEqual(w.readMovieNegative(bytes.subarray(0,w.moviePrefix)),{book,edit,shutter:2840});
    const index=atom[2].body;
    const movie=pick(index,'mvhd');
    assert.equal(movie.readUInt32BE(12),60000);
    assert.equal(movie.readUInt32BE(16),60000);
    const tr=parts(index).filter(a=>a.type==='trak');
    assert.equal(tr.length,sound?2:1);
    const used=[];
    for(const [i,t] of tr.entries()){
       const track=i?audio:video;
       const table=pick(t.body,'mdia','minf','stbl');
       const offsets=pick(table,'stco'),size=pick(table,'stsz');
       assert.equal(offsets.readUInt32BE(4),track.frames.length);
       assert.equal(size.readUInt32BE(8),track.frames.length);
       for(const [j,f] of track.frames.entries()){
          const at=offsets.readUInt32BE(8+j*4),n=size.readUInt32BE(12+j*4);
          assert.deepEqual(bytes.subarray(at,at+n),Buffer.from(f.bytes));
          used.push({at,n});
       }
       if(i){
          const edits=pick(t.body,'edts','elst');
          assert.equal(edits.readUInt32BE(12),2112);
       }else{
          const keys=pick(table,'stss');
          assert.deepEqual([8,12,16].map(n=>keys.readUInt32BE(n)),[1,13,25]);
       }
    }
    let pos=bytes.length-atom[3].body.length;
    for(const f of used.sort((a,b)=>a.at-b.at)){
       assert.equal(f.at,pos);pos+=f.n;
    }
    assert.equal(pos,bytes.length);
 }
});
test('Invalid movie packets and damaged game headers fail before playback',async()=>{
 const {video,audio}=tracks();
 const bad=o=>assert.throws(()=>w.movieBlob({...video,...o},audio,plan));
 bad({desc:null});bad({frames:[]});
 assert.throws(()=>w.movieBlob(video,{frames:[]},plan));
 assert.throws(()=>w.movieBlob(video,{frames:audio.frames.slice(0,10)},plan));
 const head=Buffer.concat([w.movieLabel(tape),w.isoBox('moov')]);
 assert.deepEqual(w.readMovieNegative(head),{book,edit,shutter:2840});
 for(let i=0;i<head.length;i++)assert.equal(w.readMovieNegative(head.subarray(0,i)),null);
 for(const i of [0,3,4,7,32,35,36,39,40,43,55,56,113,head.length-1]){
    const corrupt=head.slice().map((b,j)=>i===j?b^1:b);
    assert.equal(w.readMovieNegative(corrupt),null);
 }
 video.frames[4].stamp=1;bad({});
 video.frames[0].key=false;bad({});
});
test('The print master matches a reference tone, follows loud events on both channels and leaves silence alone',()=>{
 const n=48000*2,a=new Float32Array(n),b=a.slice();
 assert.equal(w.masterFilm(a,b),-Infinity);
 assert.equal(a.some(Boolean)||b.some(Boolean),false);
 for(let i=0;i<n;i++)a[i]=b[i]=.1*Math.sin(2*Math.PI*i/48);
 assert(Math.abs(w.filmEnergy(a,b)+20)<.03);
 const apply=w.masterFilm(a,b);
 assert(Math.abs(apply+20)<.03);
 assert(Math.abs(w.filmEnergy(a,b)+17.8)<.01);
 assert.deepEqual(a,b);
 for(let i=0;i<a.length;i++)a[i]*=.15;
 for(const n of [0,12793,24880,54321,a.length-1])a[n]=-1;
 for(let i=0;i<a.length;i++)b[i]=-.375*a[i];
 w.masterFilm(a,b);
 for(let i=0;i<a.length;i++){
    assert(Math.abs(a[i])<.786);
    assert(Math.abs(b[i]+.375*a[i])<1e-6);
 }
 const short=Float32Array.of(1,-2,.77);
 w.masterFilm(short,new Float32Array(3));
 assert(short.every(v=>Math.abs(v)<.786));
});
