/* Special Delivery works entirely on the duel clock. These tests step
   real fights, including the frozen edge of a hit and the review copy. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const files=['00_util','42_bestiary','44_duel','45_review','45_foresight','45_silver','45_rally',
 '45_star_dive','45_parry','45_partner'];
const src=files.map(k=>fs.readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8')).join('\n');
const T=new Function(src+'\nreturn {newDuel,orderDuel,duelStep,duelPicture,duelEvent,incoming,partnerCall,partnerReady,partnerGrade,partnerSign,partnerTerms,partnerWind,partnerGold,partnerLast,rallyGate,rallyCall,duelContact,parryFree,DUEL_DT}')();
const all=[0,1,2],crew=[1,2,3];
function scene(i=0,k=1,z=4.9){
 const d=T.newDuel(i,k);
 Object.assign(d.p,{z,hp:38,ink:100});
 Object.assign(d.b,{z:0,duration:6,phase:1});
 return d;
}
function step(d,until,n=700){
 for(let j=0;j<n;j++){
    if(until(d))return j;
    T.duelStep(d);
 }
 throw Error('timeout '+[d.p.age,d.b.move,d.outcome,until]);
}
function send(d,role,age=.267){
 assert.ok(T.partnerCall(d,role));
 if(age){
    step(d,e=>e.p.age>=age);
    assert.ok(T.partnerSign(d));
 }
 step(d,e=>e.p.spent);
}
test('an idle full Gust is the only price and a courier cannot be queued as a sword move',()=>{
 const d=scene();
 for(const role of [0,4,-1,NaN,1.51,'2',undefined,null]){
    const before=structuredClone(d);
    assert.equal(T.partnerCall(d,role),false);
    assert.deepEqual(d,before);
 }
 for(const change of [s=>s.outcome='lost',s=>s.p.ink=99.99,s=>s.p.stun=.003,s=>s.stop=.01,s=>s.b.state='stagger',
     s=>s.b.state='change',s=>s.p.hurt=.03,s=>s.p.action='roll',s=>s.input.held='cut',s=>T.orderDuel(s,'heavy'),
     s=>{s.b.phase=0;s.b.hp=s.card.hp*s.card.shift;},s=>s.rally={},s=>s.parry={},s=>s.dive={},s=>s.rebound={}]){
    const v=T.duelPicture(d);
    change(v);
    const before=structuredClone(v);
    assert.equal(T.partnerReady(v),false);
    assert.equal(T.partnerCall(v,1),false);
    assert.deepEqual(v,before);
 }
 T.orderDuel(d,'partner');T.duelStep(d);
 assert.equal(d.p.action,'');
 assert.equal(d.p.ink,100);
 step(d,v=>T.partnerReady(v));
 d.stop=-.003;
 assert.ok(T.partnerCall(d,1));
 assert.equal(d.p.ink,0);assert.equal(d.record.cuts,1);
 assert.equal(d.record.gales,0);
 assert.equal(T.partnerCall(d,3),false);
 assert.equal(T.partnerSign(d),false);
 T.orderDuel(d,'cut');T.duelStep(d);
 assert.equal(d.p.action,'partner');
 assert.equal(T.parryFree(d),false);
 assert.equal(T.rallyGate(d),null);
});
test('the same gold window and sound cues survive slow time and hit-stop, including both boundaries',()=>{
 for(const [t,g] of [[0,1],[.205999,1],[.206,2],[.361,2],[.361001,1],[.486,1]])assert.equal(T.partnerGrade(t),g);
 for(const [age,grade] of [[0,0],[.13,1],[.224,2],[.344,2],[.415,1]]){
    const d=scene();
    assert.ok(T.partnerCall(d,2));
    let open=0,signed=false;
    for(let frame=0;frame<360&&d.partner;frame++){
       if(T.partnerGrade(d.p.age)===2)open++;
       if(age&&!signed&&d.p.age>=age){
          signed=T.partnerSign(d);
          assert.ok(signed);assert.equal(d.partner.sign.k,grade);
          assert.equal(T.partnerSign(d),false);
       }
       T.duelStep(d);
       if(d.stop>0){
          const clock=d.p.age;
          assert.equal(T.partnerSign(d),false);
          step(d,v=>v.stop<=0);
          assert.equal(d.p.age,clock);
       }
    }
    assert.equal(d.partner,undefined);
    assert.equal(T.partnerSign(d),false);
    assert.ok(open>=53&&open<=56);
    assert.deepEqual(d.events.filter(e=>['partner','sign','signedReady','dispatch','hit'].includes(e.type)).map(e=>e.type),
      ['partner',...(age===.13?[]:['signedReady']),...(age&&age<.383?['sign']:[]),'dispatch',...(age>.383?['sign']:[]),'hit']);
    assert.equal(d.deliveries.gold,+(grade===2));
    assert.equal(d.record.hits,1);
 }
});
test('the three signatures pay out exactly once at all difficulties and ranges without spending a patch',()=>{
 let n=0;
 for(const index of all)for(const level of all)for(const role of crew)for(const dist of [3.1,9.73,16.4]){
    for(const [t,q] of [[0,0],[.127,.356],[.244,1],[.412,.356]]){
       const d=scene(index,level,dist),{p,b}=d,heals=p.heals;
       send(d,role,t);
       const amount=Math.round(([0,59,28,33][role]+[0,23,11,11][role]*q)*d.rules.force);
       assert.equal(b.hp,d.card.hp-amount);
       assert.equal(b.guard,[0,16,14,61][role]+[0,6,6,29][role]*q);
       assert.equal(p.hp,role===2?56+Math.round(13*q):38);
       assert.equal(p.heals,heals);
       assert.equal(p.ink,0);
       const hit=d.events.find(e=>e.courier);
       assert.equal(hit.courier,role);
       assert.equal(hit.gold,q===1);
       assert.equal(hit.text,''+amount);
       assert.deepEqual(d.deliveries,{hits:1,gold:+(q===1),last:role});
       assert.equal(T.rallyGate(d),null);
       step(d,e=>!e.partner);
       assert.equal(d.record.hits,1);
       assert.equal(d.events.filter(e=>e.type==='mend').length,+(role===2));
       assert.equal(!!T.rallyGate(d),q===1);
       n++;
    }
 }
 assert.equal(n,324);
 const full=scene();
 full.p.hp=99;full.p.heals=0;send(full,2);
 assert.equal(full.p.hp,100);assert.equal(full.p.heals,0);
 assert.equal(full.events.find(e=>e.type==='mend').text,'1');
});
test('a gold signature can pass on to the aerial partner and an ordinary one never borrows a previous cut',()=>{
 for(const side of [-1,1])for(const t of [0,.111,.226,.408]){
    const d=scene();
    T.duelEvent(d,'swing',d.p,1.46,'heavy');T.duelEvent(d,'hit',d.b,1.35,'40');
    send(d,1,t);
    step(d,v=>!v.partner&&v.p.age>.924);
    const gate=T.rallyGate(d);
    if(t!==.226){assert.equal(gate,null);continue;}
    assert.equal(gate.source.courier,1);assert.equal(gate.grade,2);
    assert.ok(T.rallyCall(d,side));
    step(d,v=>!v.rally);
    assert.equal(d.pair.gold,1);
    assert.equal(d.deliveries.gold,1);
    assert.equal(d.record.hits,2);
 }
});

test('the original review can freeze before or after a signature and resume on an independent branch',()=>{
 for(const index of all)for(const level of all)for(const role of crew){
    const d=scene(index,level,8.33);
    d.b.duration=.001;
    T.duelStep(d);
    assert.equal(d.b.state,'wind');
    assert.ok(T.partnerCall(d,role));
    step(d,v=>v.p.age>.235);
    const held=T.duelPicture(d),paper=structuredClone(held);
    assert.ok(T.partnerSign(d));
    const copy=T.duelPicture(d),before=structuredClone(copy);
    step(d,v=>!v.partner);
    assert.deepEqual(held,paper);assert.deepEqual(copy,before);
    step(copy,v=>!v.partner);
    assert.deepEqual(copy,d);
    step(held,v=>!v.partner);
    assert.ok(held.b.hp>d.b.hp);assert.equal(held.deliveries.gold,0);
    assert.equal(d.deliveries.gold,1);
    assert.equal(d.record.damage,0);
 }
});
test('guard, second fold, final blow and repeated calls use the existing victory and damage ledger',()=>{
 for(const index of all)for(const role of crew){
    const d=scene(index);
    d.b.guard=d.card.poise-1;d.b.guardHold=1;
    send(d,role);
    assert.equal(d.b.state,'stagger');
    assert.equal(d.record.stagger,1);
    step(d,v=>v.b.state==='rest');
    d.p.ink=100;
    const ledger=d.deliveries;
    send(d,role,0);
    assert.deepEqual(ledger,{last:role,hits:1,gold:1});
    assert.deepEqual(d.deliveries,{last:role,hits:2,gold:1});
    const phase=scene(index);
    phase.b.phase=0;phase.b.hp=Math.ceil(phase.card.hp*phase.card.shift)+1;
    send(phase,role);
    assert.equal(phase.b.phase,1);
    assert.equal(phase.b.state,'change');
    assert.equal(phase.events.filter(e=>e.type==='turn').length,1);
    const finish=scene(index);
    finish.b.hp=1;
    send(finish,role);
    const frozen=structuredClone(finish);
    for(let j=0;j<410;j++)T.duelStep(finish);
    assert.deepEqual(finish,frozen);
    assert.equal(finish.b.hp,0);assert.equal(finish.outcome,'won');
    assert.equal(finish.events.filter(e=>e.type==='free').length,1);
    assert.equal(finish.events.filter(e=>e.type==='stagger').length,0);
    assert.equal(T.partnerSign(finish),false);
 }
});
test('the attack protects Tuck through a live hazard, then releases the feet, the guard and the input queue',()=>{
 for(const role of crew)for(const i of all){
    const d=scene(i);
    assert.ok(T.partnerCall(d,role));
    T.incoming(d,'plume',0,0);
    assert.equal(d.p.hp,38);
    step(d,v=>v.p.age>.658);
    T.orderDuel(d,'cut');
    step(d,v=>v.p.action==='first');
    assert.ok(!d.partner);
    step(d,v=>!v.p.iframes);
    const hp=d.p.hp;
    T.incoming(d,'plume',0,0);
    assert.ok(d.p.hp<hp);
 }
});
test('a new player can earn and spend Gust in each real encounter without assigning health, meter or enemy moves',t=>{
 const counts=[0,0,0];let frames=0;
 for(const index of all)for(const level of all)for(const role of crew){
    const d=T.newDuel(index,level);
    let signed=false,chosen=false;
    for(let n=0;n<4200&&!d.outcome;n++){
       const {p,b,input}=d;
       const gap=Math.hypot(p.x-b.x,p.z-b.z)-d.card.radius;
       input.y=gap>1.221?1:0;
       const threat=T.duelContact(d)?.left;
       if(!chosen&&T.partnerReady(d)){
          chosen=T.partnerCall(d,role);
       }else if(d.partner&&!signed&&p.age>.233){
          signed=T.partnerSign(d);
       }else if(!chosen&&!p.action&&!p.stun&&d.stop<=0){
          if(threat<=.141)T.orderDuel(d,'roll');
          else if(gap<1.63&&!(threat<.51))T.orderDuel(d,'cut');
       }
       T.duelStep(d);frames++;
       if(d.deliveries&&!d.partner)break;
    }
    assert.ok(chosen&&signed,'missed delivery in '+[index,level,role,d.record.damage,d.p.ink]);
    assert.ok(d.deliveries?.gold===1);assert.equal(d.deliveries.last,role);
    counts[index]++;
 }
 t.diagnostic(JSON.stringify({counts,frames}));
});
