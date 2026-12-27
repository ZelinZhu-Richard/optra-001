import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {boot} from './core.mjs';
const C=crewBoot(),W=boot(undefined,C),K=C.CREW_KEY,paper=W.quirePaper();
function begin(i,island,won=true){
 const front=i%4,book=C.crewReadRecord({level:1,hand:i>3?15:0,front,port:{archive:{clears:+won}}});
 const q=island?C.crewCarbonBegin(paper,book,W.readCarbonLedger({lead:front}),{x:0,z:187,yaw:0},{quiet:true}):
    C.crewPortBegin(book);
 (q.port||q.carbon).dialog=null;
 const a=C.crewLead(q);
 const o=C.crewFoe(q,'dummy',a.x,a.z-5.97,{aware:true});
 assert.equal(C.crewRole(a),i);
 C.crewDeal(q,a,o,{kind:'edge',key:'one',power:366,guard:44,element:1});
 C.crewBegin(q,a,'dodge');
 C.crewEvade(q,a,o,'fan');
 return {q,a,o};
}
function play(q,n,tap=0){
 for(let i=0;i<n;i++)C.crewSeriesStep(q,{tap:i?0:tap});
}
test('Mara’s spare second returns a hit once for each of eight couriers on both shores',()=>{
 for(const island of [true,false])for(let i=0;i<8;i++){
    const {q,a,o}=begin(i,island);
    const hit=q.spare.offer.hit;
    assert.equal(hit.role,i);assert.equal(hit.power,245);
    play(q,151,K.handoff);
    assert.equal(C.crewRole(C.crewLead(q)),i^4);
    const strikes=q.events.filter(e=>e.type==='strike'&&e.kind==='echo');
    assert.equal(strikes.length,1);
    assert.equal(strikes[0].role,i);
    assert.equal(strikes[0].foe,o.id);
    // Calder's tag cracks this target before Tuck's echo arrives.
    assert.equal(strikes[0].weak,i===0);
    assert.equal(strikes[0].value,i===0?Math.round(245*1.28):245);
    assert.equal(q.spare.count,1);
    assert(!q.spare.offer&&!q.spare.live);
    assert(!JSON.stringify(q.book).includes('"offer"'));
    assert.equal(q.stats.perfect,1);assert.notEqual(C.crewLead(q),a);
 }
});
test('no unearned copy, late handoff, jump to a different target or ordinary switch',()=>{
 for(const kind of ['early','late','foe','switch']){
    const {q,o}=begin(0,false,kind!=='early');
    if(kind==='late')play(q,178);
    if(kind==='foe')o.gone=true;
    play(q,197,kind==='switch'?K.next:K.handoff);
    assert(!q.spare?.count);
    assert(!q.events.some(e=>e.type==='borrowed'));
 }
});
