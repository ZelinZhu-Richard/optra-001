/* Exercise independent seeds, films that end in a loss, a mid-flight
   takeover, arbitrary cuts and re-encoded sequences of physical inputs. */
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {chaseFlight} from './storm-route.mjs';

const w=boot('2026-12-25'),runs=Number(process.argv[2]||12);
assert(Number.isInteger(runs)&&runs>0&&runs<=4000);
let sizes=[],ticks=0,won=0,lost=0,branches=0,clips=0,samples=0,shots=0;
let r=45451;
const pick=n=>Math.floor(((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296)*n);
const asCode=(book,edit,key)=>{
 const tape=w.packFilm(book,edit,key);
 assert(tape&&tape.length<=w.filmTapeLimit);
 const str=w.filmCode(tape);
 const a=w.unrollFilm(str);
 assert(a);
 assert.equal(a.shutter,key);
 assert.deepEqual(a.edit,edit);
 assert.deepEqual(w.rawFilm(a.book),w.rawFilm(book));
 assert.deepEqual(w.seekChase(a.book,a.book.end),w.seekChase(book,book.end));
 assert.deepEqual(w.packFilm(a.book,a.edit,a.shutter),tape);
 sizes.push(tape.length);ticks+=book.end;shots+=edit.cuts.length;
 return a;
};
const altered=(edit,end)=>{
 const cuts=edit.cuts.map((c,i)=>w.shotAt(c.tick,pick(9),{
    move:i>0&&pick(2)>0,pan:pick(361)-180,tilt:pick(137)-68,zoom:pick(161)+50,roll:pick(85)-42
 }));
 const start=pick(end),stop=start+1+pick(end-start);
 return {cuts,start,stop};
};
for(let i=0;i<runs;i++){
 const q=w.beginSquall(i%3,pick(65536));
 const flight=chaseFlight(w,q,{roll:i%2===0});
 assert.equal(q.outcome,'won');won++;
 const {beats}=w.readClips(flight);
 const at=pick(flight.end),edit=altered(w.flightEdit(beats,flight.end),flight.end);
 const a=asCode(flight,edit,at);
 for(let j=0;j<17;j++){
    const t=j===0?flight.end:j===1?at:pick(flight.end);
    const seek=w.seekChase(a.book,t);
    assert.deepEqual(seek,w.seekChase(flight,t));
    const cam=w.filmLens(seek,a.edit.cuts,.43+pick(215)/100);
    assert([...cam.eye,...cam.at,cam.fov,cam.roll].every(Number.isFinite));
    const path=w.filmPath(a.book,seek);
    if(path.length){
       const turn=path.at(-1),next=w.seekChase(flight,turn.tick);
       assert.equal(turn.x,next.p.x);assert.equal(turn.y,next.p.y);
    }
    samples++;
 }
 const b=w.clipFlight(a.book,at);
 assert.deepEqual(b.q,w.seekChase(flight,at));
 const n=pick(1400)+1;
 for(let j=0;j<n&&!b.q.outcome;j++){
    w.writeChase(b.book,b.q,{x:Math.sin(j*.057),y:Math.sin(j*.032),fire:j%9<3,star:j%450===0,roll:j%195===0});
 }
 const after=w.readClips(b.book);
 assert.deepEqual(b.q,after.q);
 const splice=w.joinEdit(a.edit,at,after.beats,b.book.end);
 assert(w.validShots(splice,b.book.end));
 const child=asCode(b.book,splice,at);
 assert.deepEqual(w.rawFilm(child.book).slice(0,at),w.rawFilm(flight).slice(0,at));
 assert.deepEqual(w.seekChase(a.book,flight.end),q);
 branches++;
 const d=w.beginSquall(i%3,pick(65536)),loss=w.ringArchive(d);
 while(!d.outcome&&d.tick<w.rushLimit)w.writeChase(loss,d,{});
 assert.equal(d.outcome,'lost','Unpiloted flight '+i);lost++;
 const ending=w.flightEdit(w.readClips(loss).beats,loss.end);
 assert(w.validShots(ending,loss.end));asCode(loss,ending,loss.end);
 const short=w.clipFlight(loss,Math.min(loss.end,pick(239)+1));
 asCode(short.book,w.flightEdit([],short.q.tick),short.q.tick);clips++;
 if((i+1)%50===0)console.log(JSON.stringify({won,lost,branches,clips,samples}));
}
const bytes=sizes.reduce((a,b)=>a+b,0);
console.log(JSON.stringify({won,lost,branches,clips,samples,films:sizes.length,ticks,shots,bytes,
 min:Math.min(...sizes),max:Math.max(...sizes),bytesPerSecond:+(bytes*120/ticks).toFixed(2)}));
