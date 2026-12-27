import {crewBoot} from './crew-core.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const C=crewBoot(),K=C.CREW_KEY,h=C.crewLead;
const fresh=(i,z=1.58,kind='dummy')=>C.crewNew({front:i%4,hand:i>=4?15:0,pos:{z},book:{arms:[4,4,4,4],otherArms:[4,4,4,4]},foes:[[kind,0,0]]});
function play(q,n,key=0,hold=0){for(let i=0;i<n&&!q.outcome;i++)C.crewStep(q,{tap:i?0:key,held:i<hold?key:0})}
const ev=(q,kind)=>q.events.filter(e=>e.type===kind);

test('forty weapons fit the original save. Only an earned fold unlocks its fifth pattern',()=>{
 const arms=[4,4,4,4];
 for(let mask=0;mask<=255;mask++){
    const b=C.crewReadRecord({folds:mask,arms,otherArms:arms});
    assert.equal(C.crewArmCount(b,true),12+C.crewCount(mask));
    for(let i=0;i<8;i++){
       assert.equal(C.CREW_ROSTER[i].arms.length,5);
       assert.equal(C.crewRoleArm(b,i),mask>>i&1?4:0);
       assert.equal(C.crewArmOwned(b,i,5),false);
    }
    const u=C.crewJoinBooks(b,C.crewReadRecord({folds:255-mask,arms,otherArms:arms}));
    assert.equal(u.folds,255);
    for(let i=0;i<8;i++)assert.ok(C.crewArmOwned(u,i,4));
 }
 for(const folds of [-23,null,NaN,'3',{},256,1.1])assert.equal(C.crewReadRecord({folds,arms}).folds,0);
 const complete=C.crewReadRecord({folds:255,port:{sent:15},pages:C.CREW_PAGE.map(()=>[{flags:1}])});
 assert.equal(C.crewArmCount(complete,true),40);
});
test('an uncommitted skill creates no companion, a held skill only one. Hit stop holds the fold',()=>{
 for(let k=0;k<8;k++){
    const q=fresh(k);
    play(q,2,K.skill,2);
    assert.equal(q.beasts,undefined);
    play(q,61,0);
    assert.equal(q.beasts.length,1);
    const b=q.beasts[0],age=b.age;
    q.halt=16;play(q,16);
    assert.equal(b.age,age);
    play(q,800);
    assert.equal(q.beasts.length,0);
    assert.equal(ev(q,'foldCall').length,1);
 }
});
test('all eight signature skills meet their own real heavy attacks, once per living pattern',()=>{
 for(let i=0;i<8;i++){
    const q=fresh(i);
    play(q,150,K.skill);
    play(q,265,K.heavy,32);
    assert.equal(ev(q,'parade').length,1);
    assert.equal(ev(q,'parade')[0].mask,1<<i);
    assert.equal(ev(q,'foldCall')[0].role,i);
    assert.equal(q.beasts.length,0);
    if(i===1)assert.equal(ev(q,'shot').filter(e=>e.kind==='feather').length,4);
    else assert.ok(ev(q,'foldStrike').some(e=>e.n>0));
    assert.ok(ev(q,'strike').some(e=>e.role===i&&e.passive&&['feather','paper'].includes(e.kind)));
 }
});
test('each reserve can follow the other hand and send both companions. Their costume data stays separate',()=>{
 for(let i=0;i<8;i++){
    const q=fresh(i);
    play(q,123,K.skill);play(q,78,K.handoff);play(q,116,K.skill);
    assert.equal(h(q).role,i^4);
    assert.deepEqual(q.beasts.map(b=>b.role),[i,i^4]);
    play(q,290,K.heavy,32);
    assert.deepEqual(ev(q,'parade').map(e=>e.count),[2]);
    assert.equal(q.bestParade,2);
    assert.equal(q.beasts.length,0);
 }
});
test('a four-colour relay records its sequence from real inputs and settles the same way twice',()=>{
 function run(){
    const q=fresh(0);
    play(q,78,K.skill);
    for(const key of [K.sen,K.miri,K.orris]){play(q,64,key);play(q,78,K.skill);}
    play(q,301,K.heavy,45);
    assert.equal(q.bestParade,4);
    assert.deepEqual(ev(q,'foldCall').map(e=>e.role),[0,1,2,3]);
    assert.equal(ev(q,'parade')[0].mask,15);
    assert.ok(q.stats.react.reduce((a,b)=>a+b)>0);
    assert.deepEqual(ev(q,'foldStrike').map(e=>e.role),[0,0,2,3,2]);
    return [q.stats,q.t,q.serial,q.events];
 }
 assert.deepEqual(run(),run());
});
test('a miss, field pulse and attack against a protected body leave the flock intact',()=>{
 const q=fresh(0,17);
 play(q,143,K.skill);play(q,156,K.heavy,12);
 assert.equal(ev(q,'parade').length,0);
 const o=q.foes[0],hit={key:'heavy',power:7};
 C.crewDeal(q,h(q),o,{...hit,passive:true});
 C.crewDeal(q,h(q),o,{...hit,reaction:true});
 o.safety=30;
 C.crewDeal(q,h(q),o,hit);
 assert.equal(q.beasts[0].dive,null);
});
test('Foxfire echoes two cuts. Brass Horn cracks the first guard. Skimmer keeps an air cut alive',()=>{
 for(const i of [0,3,5]){
    const q=fresh(i);
    play(q,113,K.skill);
    for(let n=0;n<3;n++)play(q,62,K.cut);
    if(!i)assert.equal(ev(q,'foldEcho').length,2);
    if(i===3){
       assert.equal(ev(q,'foldEcho').length,1);
       assert.ok(q.foes[0].cracked>0);
    }
    if(i===5)assert.ok(ev(q,'foldEcho').length>0);
 }
});
test('both carp mend the whole team without reviving a fallen courier',()=>{
 const q=fresh(2);
 for(const a of q.heroes)a.hp-=500;
 q.heroes[1].hp=0;
 play(q,500,K.skill);
 assert.equal(q.heroes[0].max-q.heroes[0].hp,446);
 play(q,179,K.heavy,32);
 assert.equal(q.heroes[0].max-q.heroes[0].hp,356);
 assert.equal(q.heroes[1].hp,0);
});
test('the firebird copies heat only at vent, then leaves fire at full heat',()=>{
 for(const n of [0,1,6]){
    const q=fresh(4);h(q).pips=n;
    play(q,21,K.skill);
    assert.equal(q.beasts[0].heat,0);
    play(q,105);
    assert.equal(q.beasts[0].heat,n);
    play(q,172,K.heavy,22);
    assert.equal(ev(q,'field').some(e=>e.kind==='coal'),n===6);
    assert.equal(ev(q,'foldStrike')[0].r,2.82+n*.36);
 }
});
test('the manta catches exactly one live missile. A charged star has double power',()=>{
 const q=fresh(6);play(q,130,K.skill);
 const a=h(q),o=q.foes[0],shoot=()=>C.crewShot(q,o,a,{kind:'arrow',power:97},{speed:26,r:.29});
 shoot();play(q,24);
 assert.equal(ev(q,'catchStar').length,1);
 assert.equal(a.hp,a.max);
 shoot();play(q,24);
 assert.ok(a.hp<a.max);
 assert.equal(ev(q,'catchStar').length,1);
 play(q,234,K.heavy,12);
 assert.ok(ev(q,'strike').some(e=>e.kind==='paper'&&e.value>=276));
});
test('Bellback stores absorbed force. A heavy returns it once',()=>{
 const q=fresh(7);play(q,143,K.skill);
 const b=q.beasts[0],a=h(q);
 C.crewHurt(q,a,q.foes[0],{power:114,kind:'edge'});
 assert.equal(b.caught,114);
 assert.equal(a.hp,a.max);
 play(q,210,K.heavy,33);
 assert.ok(ev(q,'strike').some(e=>e.kind==='paper'&&e.value>=181));
});

function flock(n=3,mask=255,hand=0){
 const q=fresh(hand>=4?4:0);q.book.folds=mask;q.book.foldBest=[411,400,416,432,418,444,421,392];
 play(q,78,K.skill);
 for(const k of [K.sen,K.miri,K.orris].slice(0,n-1)){play(q,64,k);play(q,78,K.skill);}
 play(q,1,K.heavy,1);
 play(q,44,0);return q;
}
function fly(q,limit=520){
 while(!C.crewNinthOpen(q.ninth)&&limit-->0)play(q,1);
 return q.ninth;
}
test('the ninth fold needs the full road and at least three patterns. Gold is only a costume',()=>{
 for(const n of [2,3,4])for(const mask of [0,127,254,255]){
    const q=flock(n,mask),b=fly(q);
    assert.equal(q.bestParade,n);
    assert.equal(!!b,n>=3&&mask===255);
    if(b){
       assert.equal(b.age,b.ready);
       assert.equal(b.gold,true);
       q.book.foldBest[5]=860;
       assert.equal(C.crewNinthGold(q.book),false);
    }
 }
});
test('a second heavy sends the crane once, under the name of the new lead. The attack cannot also mend',()=>{
 for(const pair of [0,4])for(const n of [3,4]){
    const q=flock(n,255,pair);fly(q);
    play(q,82,K.handoff);
    assert.equal(h(q).role,(pair+n-1)^4);
    play(q,218,K.heavy,38);
    assert.equal(ev(q,'ninthDive').length,1);
    assert.equal(ev(q,'ninthSeal').length,1);
    const blast=ev(q,'ninthSeal')[0];
    assert.equal(blast.role,h(q).role);
    assert.equal(blast.hits,1);
    assert.equal(ev(q,'strike').filter(s=>s.kind==='letterwing').length,1);
    assert.equal(ev(q,'ninthMend').length,0);
    assert.equal(q.ninth,null);
 }
});
test('the choice clock pauses with enemy time. A missed swing, a reaction and a free hit all keep the rescue',()=>{
 const q=flock(),n=fly(q);
 const a=h(q),o=q.foes[0];
 q.halt=100;play(q,100);
 assert.equal(n.age,n.ready);
 const hit={key:'heavy',power:7};
 for(const flag of ['passive','cast','reaction'])C.crewDeal(q,a,o,{...hit,[flag]:true});
 assert.equal(n.path,null);
 q.heroes[0].hp=q.heroes[1].hp=0;
 a.z+=24;
 play(q,158,K.heavy,24);
 assert.equal(n.path,null);
 assert.equal(q.stats.rescues,0);
 play(q,376);
 assert.equal(q.stats.rescues,1);
 assert.equal(q.heroes[0].hp,Math.ceil(q.heroes[0].max*.32));
 assert.equal(q.heroes[1].hp,0);
 assert.equal(ev(q,'ninthDive').length,0);
 assert.equal(ev(q,'ninthMend').length,1);
 assert.ok(ev(q,'ninthMend')[0].rescue);
 assert.equal(q.ninth,null);
});
test('a waiting crane prioritises a downed second player even when an earlier reserve needs help',()=>{
 const q=flock();fly(q);
 const t=C.crewThreadJoin(q,3,true);
 const b=C.crewThreadPlayer(q,1);
 q.heroes[0].hp=b.hp=q.heroes[1].hp=0;
 C.crewThreadSide(q,1,C.crewFall,b);
 assert.ok(t.down[1]);
 play(q,569);
 assert.ok(b.hp>0&&b.fade);
 assert.equal(t.down[1],0);
 assert.equal(q.heroes[0].hp,0);
 assert.equal(q.stats.rescues,1);
 assert.equal(t.side,0);
});

test('the Foldsmith lends all eight without changing the campaign or revealing the eighth seal early',()=>{
 for(const folds of [0,127,254,255]){
    const b=C.crewReadRecord({hand:15,front:3,arms:[0,1,0,1],otherArms:[1,0,1,0],folds,foldBest:Array(8).fill(359)});
    const before=JSON.stringify(b);
    const q=C.crewSeries(b,C.crewBoutInfo('lab',C.CREW_FOLD_LESSON),
       {arms:b.arms,otherArms:b.otherArms,hand:15,front:3});
    assert.equal(h(q).role,0);
    assert.ok(q.roster.every(a=>a.arm===4));
    assert.equal(q.book.folds,folds);
    assert.ok(q.book.foldBest!==b.foldBest);
    const keys={0:K.skill,78:K.sen,142:K.skill,220:K.miri,284:K.skill,362:K.heavy};
    for(let i=0;i<688;i++)C.crewSeriesStep(q,{tap:keys[i]||0,held:i>=362&&i<395?K.heavy:0});
    assert.equal(q.lesson.flags,7);
    assert.equal(q.bestParade,3);
    assert.equal(!!q.ninth,folds===255);
    const story=C.crewSeries(b,C.crewBoutInfo('page',0));
    assert.equal(story.book.folds,folds);
    assert.deepEqual(story.book.foldBest,b.foldBest);
    assert.ok(story.book.foldBest!==b.foldBest);
    assert.equal(JSON.stringify(b),before);
    assert.ok(C.crewLessonSave(b,q));
    assert.equal(C.crewStitches(b),3);
    b.practice[C.CREW_FOLD_LESSON]=0;
    assert.equal(JSON.stringify(b),before);
 }
});
function carry(k=0){
 const q=fresh(k,1.719);q.book.folds=255;
 const t=C.crewThreadJoin(q,1,true);
 const keys={0:K.skill,121:K.handoff,199:K.skill,371:K.heavy,814:K.heavy},other={0:K.skill,121:K.handoff,199:K.skill};
 for(let i=0;i<1164;i++){
    C.crewStep(q,{tap:keys[i]||0,held:i>=371&&i<425||i>=814&&i<851?K.heavy:0,partner:{tap:other[i]||0}});
 }
 return q;
}
test('two simultaneous pilots can each bring both partners to one Letterwing strike',()=>{
 for(const k of [0,4]){
    const q=carry(k),parades=ev(q,'parade'),hit=ev(q,'strike').filter(e=>e.kind==='letterwing');
    assert.deepEqual(parades.map(x=>[x.count,x.mask]),[[4,51]]);
    assert.equal(hit.length,1);
    assert.equal(hit[0].role,k^4);
    assert.equal(q.thread.side,0);
 }
});
