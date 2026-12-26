/* Give each player only the two signs of the keyboard axes, with the
   same optional tiptoe speed as Shift or RT. Slow control samples up to
   a quarter second must still leave a walk that can be shared by PNG. */
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {yesterdayWalkthrough as play} from './yesterday-walk.mjs';
const W=boot();
for(const duo of [false,true]){
 for(const [kind,digital,precision,pulses] of [['stick',false,false,21],['keys',true,false,15],['tiptoe',true,true,30]]){
    const count={kind,duo,pulses,solutions:0,stamps:0,falls:0,latest:0,most:0,bytes:0};
    for(let pulse=1;pulse<=pulses;pulse++){
       const book=W.yesterdayBook();
       for(const page of W.yesterdayPages){
          const {r}=play(W,page.id,{pulse,digital,precision,duo});
          const q=r.q;
          if(duo){
             assert.ok(q.guest.some(v=>v));
             assert.ok(q.copies.length<=1);
          }
          if(digital){
             for(const words of [q.live,q.guest,...q.copies.map(a=>a.words)]){
                if(!words)continue;
                for(const w of words){
                   for(const x of [(w<<26)>>26,(w<<20)>>26]){
                      const t=Math.abs(x);
                      assert.ok(t===0||t===31||(precision&&t===13));
                   }
                }
             }
          }
          assert.ok(W.yesterdayCommit(book,r));
          count.latest=Math.max(count.latest,q.tick);
          count.most=Math.max(count.most,q.copies.length);
          count.stamps+=+(q.stamp>0);count.falls+=q.falls;count.solutions+=+(q.done>0);
          const tape=W.yesterdayPack(r),copy=W.readPressTape(tape).yesterday;
          assert.deepEqual(W.yesterdayMark(copy.q),W.yesterdayMark(q));
          count.bytes=Math.max(count.bytes,tape.length);
       }
       assert.equal(book.star,1);
       assert.deepEqual(W.yesterdayBook(book),book);
    }
    console.log(JSON.stringify(count));
 }
}
