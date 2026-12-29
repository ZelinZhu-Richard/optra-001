import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const files=['00_util','42_bestiary','44_duel','45_review','45_foresight','45_silver','45_rally','45_star_dive','45_parry'];
const read=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const T=new Function(files.map(read).join('\n')+
 '\nreturn {newDuel,duelPicture,duelStep,duelContact,orderDuel,parryCall,parryOffer,parryFree,parryInk,parrySilver,silverRead,starDiveOffer,rallyGate,duelEvent,incoming,chooseMove,strikeDown,INK_MOVES,SWORD_MOVES,DUEL_DT,ARENA}')();
const moves=[['feathers',0],['gust',0],['press',1],['double',1],['stars',2],['double',2]];
function setup(move='feathers',index=0,level=1,z=7.9){
 const d=T.newDuel(index,level);
 d.p.z=z;d.b.z=0;
 Object.assign(d.b,{move,angle:Math.PI,yaw:Math.PI,state:'wind',duration:T.INK_MOVES[move].wind*d.rules.wind,
    cycle:1,mark:{x:0,z},fromX:0,fromZ:0});
 return d;
}
function step(d,condition,ticks=790){
 for(let i=0;i<ticks;i++){
    if(condition(d))return i;
    T.duelStep(d);
 }
 throw Error([d.real,d.index,d.level,d.b.move,d.p.hp,JSON.stringify(T.duelContact(d)),condition].join(' '));
}
function windowAt(d,lead=.163){
 step(d,q=>T.duelContact(q)?.left<=lead);
 return d;
}

test('a planted quill sends one real fan or ripple back to each guardian, with independent timing and damage',()=>{
 for(const [m,i] of moves)for(const k of [0,1,2])for(const side of [-1,1]){
    for(const z of [3.25,7.91,14.29])for(const lead of [.515,.417,.247,.203,.121,.029]){
       const d=windowAt(setup(m,i,k,z),lead),before=structuredClone(d);
       const silver=lead<=.203;
       const mark=T.parryOffer(d,side);
       assert.equal(mark,silver?2:1,[m,i,k,side,z,lead].join());
       assert.deepEqual(d,before);
       assert.equal(T.parryCall(d,side),true);
       const poll=structuredClone(d);
       assert.equal(T.parryCall(d,-side),false);
       assert.deepEqual(d,poll);
       step(d,q=>q.rebound);
       const shot=d.rebound;
       assert.equal(shot.k,mark);assert.equal(shot.side,side);assert.equal(shot.text,m);
       assert.equal(d.p.z,z);assert.equal(d.p.x,0);
       assert.equal(d.p.hp,100);assert.equal(d.p.ink,36+(silver?24:13));
       assert.equal(d.record.hits,0);assert.equal(d.record.perfect,0);
       assert.equal(T.starDiveOffer(d,side),false);
       assert.equal(T.rallyGate(d),null);
       step(d,q=>q.returns);
       assert.equal(d.b.hp,d.card.hp-Math.round((silver?32:17)*d.rules.force));
       assert.equal(d.b.guard,silver?27:12);
       assert.equal(d.record.hits,1);assert.equal(d.returns.silver,silver?1:0);
       assert.equal(d.events.filter(e=>e.back===shot.id).length,1);
       assert.equal(T.rallyGate(d),null);
       assert.ok(d.time>=shot.t+shot.span);
    }
 }
});
test('the guard has to be free and the ink has to be able to reach the planted boots',()=>{
 const clean=d=>{const before=structuredClone(d);assert.equal(T.parryCall(d,1),false);assert.deepEqual(d,before);};
 const d=setup();clean(d);windowAt(d);
 for(const key of ['first','heavy','roll','dive','gale','mend','finish','parry']){
    const q=T.duelPicture(d);q.p.action=key;clean(q);
 }
 for(const key of ['stun','hurt','reward','iframes']){
    const q=T.duelPicture(d);q.p[key]=.75;clean(q);
 }
 for(const item of [{outcome:'won'},{stop:.1},{dive:{}},{rally:{}},{rebound:{}}])clean({...d,...item});
 for(const item of [{held:'cut'},{press:'roll',until:5}])clean({...d,input:{...d.input,...item}});
 for(const side of [0,2,'1',NaN])assert.equal(T.parryCall(d,side),false);
 const wide=T.duelPicture(d);wide.p.x=2;clean(wide);
 for(const [move,m] of Object.entries(T.INK_MOVES)){
    if(m.shape==='wave'||m.shape==='fan')continue;
    const q=setup(move,0,1,3);q.b.age=q.b.duration-.1;clean(q);
 }
 T.orderDuel(d,'parry');T.duelStep(d);
 assert.equal(d.p.action,'');
});
test('a double impression needs two distinct replies, even with a full ink pot',()=>{
 for(const i of [1,2])for(const k of [0,1,2]){
    const d=windowAt(setup('double',i,k));d.p.ink=100;
    assert.ok(T.parryCall(d,-1));step(d,q=>q.returns);
    const late=T.duelPicture(d);
    windowAt(d);assert.ok(T.parryCall(d,1));
    step(d,q=>q.returns.count===2);assert.equal(d.returns.silver,2);
    assert.equal(d.p.hp,100);assert.equal(d.p.ink,100);
    step(late,q=>q.p.hp<100);assert.equal(late.returns.count,1);
    assert.equal(late.seals.filter(s=>s.hit).length,2);
 }
});

test('every frame through the catch and flight can play on its own without changing the past',()=>{
 for(const [m,i] of moves){
    const d=windowAt(setup(m,i),.471);
    d.input.x=1;
    assert.ok(T.parryCall(d,-1));
    const frames=[];
    step(d,q=>{
       frames.push(T.duelPicture(q));
       return !!q.returns;
    });
    const fixed=structuredClone(frames);
    for(const [i,f] of frames.entries()){
       if(i+1===frames.length)continue;
       const live=T.duelPicture(f);T.duelStep(live);
       assert.deepEqual(live,frames[i+1]);
    }
    assert.deepEqual(frames,fixed);
 }
});
test('a silver return can open a seal or win, and never wounds a guardian through a change of phase',()=>{
 for(const [m,i] of moves){
    const src=windowAt(setup(m,i));
    assert.ok(T.parryCall(src,1));step(src,q=>q.rebound);
    const a=T.duelPicture(src),b=T.duelPicture(src),c=T.duelPicture(src);
    a.b.hp=1;a.b.phase=1;
    b.b.guard=b.card.poise-1;b.b.guardHold=2;
    c.b.state='change';c.b.age=0;c.b.duration=2;
    step(a,q=>q.outcome);assert.equal(a.outcome,'won');assert.equal(a.b.hp,0);
    assert.equal(a.events.at(-1).type,'free');
    step(b,q=>q.returns);assert.equal(b.b.state,'stagger');assert.equal(b.record.stagger,1);
    step(c,q=>!q.rebound);
    assert.equal(c.record.hits,0);assert.equal(c.b.hp,c.card.hp);
 }
});
test('one button press cannot cancel the guard or sneak in a second hit',()=>{
 const d=windowAt(setup('feathers',0,1,4),.51);
 assert.ok(T.parryCall(d,1));
 for(const press of ['roll','cut','heavy','mend','gale']){
    const a=T.duelPicture(d);
    T.orderDuel(a,press);a.input.y=1;T.duelStep(a);assert.equal(a.p.action,'parry');
    step(a,x=>x.rebound);assert.equal(a.p.z,d.p.z);
    T.incoming(a,'feathers',1,-1);
    step(a,x=>x.returns);
    assert.equal(a.record.hits,1);assert.equal(a.p.swings,1);
    assert.equal(a.record.damage,0);
 }
 const hurt=T.duelPicture(d);T.incoming(hurt,'stoop',0,0);
 assert.ok(hurt.record.damage>0);assert.equal(hurt.p.action,'');assert.equal(hurt.parry,undefined);
});
