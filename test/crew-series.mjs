import assert from 'node:assert/strict';
import test from 'node:test';
import {crewBoot} from './crew-core.mjs';
const c=crewBoot(),k=c.CREW_KEY;
const key='2026-12-26';
const play=(book,type,id,skill=true,day=key)=>{
 const q=c.crewSeries(book,c.crewBoutInfo(type,id,day));
 while(q.real<40000&&!q.outcome){
    const a=c.crewLead(q);
    const o=q.foes.filter(b=>b.hp>0).sort((b,d)=>c.crewGap(a,b)-c.crewGap(a,d))[0];
    const yaw=o?c.crewYaw(a,o):0;
    let tap=0;
    if(skill&&o){
       const range=c.crewGap(a,o);
       if(!a.skill&&range<(a.slot===1?19:4)&&q.t%28===0)tap|=k.skill;
       if(a.energy>=100&&q.t%24===17&&range<(a.slot===1?16:7))tap|=k.burst;
       if(q.team>=100&&q.signs===15&&q.t%17===1)tap|=k.chorus;
       if(q.assist&&!q.tagCool&&a.skill&&q.t%12===0||q.t%367===0)tap|=k.next;
    }
    c.crewSeriesStep(q,{tap,held:o?k.cut:0,yaw,y:o&&c.crewGap(a,o)>o.r+1.21?1:0});
 }
 return q;
};
test('three difficulties can deliver all eight pages using only live controls',()=>{
 for(const level of [0,1,2]){
    let book=c.crewReadRecord({level});
    assert.equal(c.crewArmCount(book),4);
    for(let i=0;i<8;i++){
       assert.equal(c.crewReachPage(book),i);
       const q=play(book,'page',i);
       assert.equal(q.outcome,'won',i+' in level '+level);
       assert(q.stats.switches&&q.stats.hits);
       const reward=c.crewScoreBook(book,q);
       assert(reward.added&1);assert.deepEqual(reward.prize,c.CREW_PAGE[i].prize);
       assert.equal(c.crewScoreBook(book,q),null);
       assert.equal(c.crewArmCount(book),5+i);
       const [hero,arm]=reward.prize;
       const clone=c.crewReadRecord({...book,arms:book.arms.map((x,j)=>j===hero?arm:x)});
       assert.equal(clone.arms[hero],arm);
       book=c.crewReadRecord(JSON.parse(JSON.stringify(book)));
    }
    assert.equal(c.crewReachPage(book),8);
    assert.equal(c.crewArmCount(book),12);
    assert.equal(book.pages.filter(x=>x[level].clears===1).length,8);
    const redo=c.crewScoreBook(book,play(book,'page',0));
    assert(!redo.fast);assert.equal(redo.prize,null);
 }
});
test('the last bell is approachable in Lantern and sustained basic attacks lose to Tempest',()=>{
 const easy=c.crewReadRecord({level:0}),hard=c.crewReadRecord({level:2});
 assert.equal(play(easy,'page',7,false).outcome,'won');
 const lost=play(hard,'page',7,false);
 assert.equal(lost.outcome,'lost');assert.equal(lost.stats.falls,4);
 assert.equal(c.crewScoreBook(hard,lost).prize,null);
 assert.equal(c.crewArmCount(hard),4);
});
test('a daily formation is seeded by the date, independent of local settings and earlier rounds',()=>{
 const a=c.crewReadRecord(),b=c.crewReadRecord();
 const first=play(a,'daily',0),copy=play(b,'daily',0);
 assert.equal(first.outcome,'won');assert.equal(first.wave,4);
 assert.deepEqual(first.stats,copy.stats);assert.deepEqual(first.events,copy.events);
 assert.notDeepEqual(c.crewBoutInfo('daily',0,'2026-12-27').waves,first.playlist.waves);
 c.crewScoreBook(a,first);
 assert.equal(c.crewReadRecord(a).daily[0].rows[1].best,first.real);
 assert.equal(c.crewArmCount(a),4);
});
test('an endless watch is bounded in memory and preserves only cleared waves',()=>{
 const b=c.crewReadRecord(),q=c.crewSeries(b,c.crewBoutInfo('endless',0,key));
 for(let n=0;n<139;n++){
    assert.equal(q.wave,n);assert.equal(q.foes.some(o=>o.boss&&o.hp>0),n%5===4);
    for(const o of q.foes)if(o.hp>0){o.hp=0;c.crewDefeat(q,o,c.crewLead(q));}
    let limit=312;
    while(q.wave===n&&--limit)c.crewSeriesStep(q,{});
    assert(limit>0);assert(q.foes.length<12);assert(q.events.length<=400);
 }
 q.outcome='lost';c.crewScoreBook(b,q);assert.equal(b.endless[1],139);
});
test('the practice room can lend every arm and cannot give it to the player',()=>{
 const b=c.crewReadRecord({});
 const before=JSON.stringify(b);
 for(let i=0;i<c.CREW_LABS.length;i++){
    const q=c.crewSeries(b,c.crewBoutInfo('lab',i),{arms:[1,2,1,2],otherArms:[3,2,3,2]});
    assert.deepEqual(q.roster.map(a=>a.arm),i===c.CREW_FOLD_LESSON?Array(8).fill(4):[1,2,1,2,3,2,3,2]);
    if(i>=6)assert.equal(c.crewLead(q).role,c.CREW_LABS[i].player);
    for(let j=0;j<3152;j++)c.crewSeriesStep(q,{});
    assert(!q.outcome);assert(c.crewLead(q).hp>0);
    assert.equal(c.crewScoreBook(b,q),null);
 }
 assert.equal(JSON.stringify(b),before);
});
test('bad or partial local records cannot unlock weapons by selecting their indices',()=>{
 const b=c.crewReadRecord({level:9,front:-7,arms:[2,1,1,2],daily:[1,{key:'Tue'}],pages:[0,null],totals:{bursts:[-12,null,'x',Infinity]}});
 assert.deepEqual(b.arms,[0,0,0,0]);assert.deepEqual(b.daily,[]);
 assert.equal(b.level,1);assert.equal(b.front,0);
 assert.deepEqual(b.totals.bursts,[0,0,0,0]);
 assert.deepEqual(c.crewReadRecord(b),b);
});
