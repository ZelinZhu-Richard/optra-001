import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {Bot} from './bot.mjs';
const w=boot(),P=w.P;
function init(){
 w.resetRun();w.freshJournal();w.openVillages();
}
function visit(i){
 const p=w.village.all[i];
 Object.assign(P,{x:p.x,y:p.y,z:p.z+.08,state:'ground',speed:0});
 return p;
}
test('Thirty voices, three different addresses and no destructive wrong answers',()=>{
 init();
 assert.equal(new Set(w.byStreet).size,30);
 assert.equal(w.village.all.length,w.byStreet.length);
 assert.equal(new Set(w.townsfolk.map(w=>w.ink[3])).size,w.townsfolk.length);
 for(const ware of ['fish','bell','stars'])assert.equal(w.townsfolk.filter(q=>q.ware===ware).length,1);
 for(const member of w.townsfolk){
    const p=visit(member.id);
    assert.equal(w.streetTalker(),p,member.name+' at first stop');
 }
 assert.equal(w.mapGoal('rainKit').title,'Kit  ·  Flyleaf Beach');
 let kit=visit(0);
 assert.equal(w.streetTalker(),kit);
 assert.equal(w.giveRainPost(kit),null);
 assert(w.takeRainPost(kit));
 assert.equal(w.mapGoal('rainKit'),null);
 for(const n of w.rainNotes){
    assert.equal(w.townsfolk[n.to].r,n.place);
    const aim=w.mapGoal(n.id);assert.equal(aim.title,w.wards[n.place].name);
    const d=visit(n.to===3?4:n.place*3);
    assert(!w.giveRainPost(d).given);
    assert.equal(w.rainCount(),0);
    assert.equal(w.mapGoal(n.id).x,w.village.all[n.to].x);
    assert(w.rainKnows(n.place));
    const who=visit(n.to);
    assert.equal(w.giveRainPost(who,true).known,true);
    assert.equal(w.rainCount(),0);
 }
 assert(!w.hasRainGrip());
 assert.equal(w.speakTo(kit),false);
 assert.equal(w.takeRainPost(kit),false);
});
test('Any resident can start the story. Only three people can end it, in all six orders, across a save at each step',()=>{
 for(const order of [[0,1,2],[0,2,1],[1,2,0],[1,0,2],[2,0,1],[2,1,0]]){
   init();
   const from=visit(29);
   assert(w.takeRainPost(from));
   assert.equal(w.localEnvelope(from),null);
   let j=0,mask=0;
   for(const r of order){
      const n=w.rainNotes[r];w.trip.focus=n.id;
      const p=visit(n.to);
      assert.equal(w.streetTalker(),p);
      const result=w.giveRainPost(p);
      assert(result.given);
      assert.equal(result.last,++j===3);
      assert.equal(w.rainCount(),j);
      assert.equal(w.giveRainPost(p),null);
      assert(!w.mapGoal(n.id));
      assert.equal(w.trip.focus,'lamp');
      mask|=1<<r;
      const s=w.unpackJourney(w.packJourney(w.snapshot()));
      assert(w.loadRecord(s));assert.equal(w.hemMask(),mask);
      assert.equal(w.hasRainGrip(),j===3);
      assert(w.journal.rain.met&(1<<29));
      assert.equal(w.STAT.done,0);
      assert.deepEqual(w.STAT.found,[]);
      assert.deepEqual(w.STAT.delivered,[]);
   }
   w.journal.rain.worn=false;
   assert.equal(w.hemMask(),0);assert.equal(w.hasRainGrip(),false);
   w.journal.rain.worn=true;
   w.trip.kind='daily';assert(!w.hasRainGrip());assert(!w.streetTalker());
   w.trip.kind='adventure';w.trip.trial=1;assert(!w.hasRainGrip());assert(!w.streetTalker());
 }
});
test('Burning coats, live matches, running, free flight and full hands take priority',()=>{
 init();
 const p=visit(1);
 for(const [k,v] of [['burning',1],['match',2],['speed',8],['carry',{}],['on',{}],['state','air'],['fade',1],['stun',.31]]){
    const prev=P[k];P[k]=v;
    assert.equal(w.streetTalker(),null,k);
    assert(!w.takeRainPost(p));P[k]=prev;
    assert.equal(w.streetTalker(),p);
 }
 p.mood=2;assert.equal(w.streetTalker(),null);p.mood=1;
 assert.equal(w.streetTalker(),p);
});
test('Untrusted save fields cannot create endorsements or a false ending',()=>{
 init();
 const bad={taken:1,seals:7,help:7,worn:true,saw:true,met:2**30};
 assert.deepEqual(w.readRainPost(bad),w.newRainPost());
 bad.taken=true;
 for(const n of [Infinity,-2,'7',[7],8,7.01,null,NaN]){
    const s=w.readRainPost({...bad,seals:n,help:n});
    assert.equal(s.seals,0);assert.equal(s.worn,false);assert.equal(s.saw,false);assert.equal(s.help,0);
 }
 const old=structuredClone(w.snapshot());delete old.book.rain;delete old.walkers;
 assert(w.loadRecord(old));assert.deepEqual(w.journal.rain,w.newRainPost());
});
test('A finished scarf holds on all three rain-soaked Spindle walls. A red one slips under identical input',()=>{
 for(const i of [0,1,2])for(const sewn of [false,true]){
   const b=new Bot(),{P,W,IN}=b;
   const {foot,sx,sz}=W.spools[i];
   const x=foot.x+sx*1.74,z=foot.z+sz*1.74;
   Object.assign(P,{x,z,y:W.groundAt(x,z)+.04});b.idle(.5);
   W.setWX({key:'storm',wind:[{t:0,a:2,u:5}],rain:[{t0:0,t1:44,k:.95}],salt:3,tune:[]});
   b.idle(13);b.face(W.SPINDLE.x,W.SPINDLE.z);
   Object.assign(W.journal.rain,{taken:true,seals:7,worn:sewn});
   IN.y=1;let h=P.y,n=0;
   for(let k=0;k<120*12;k++){
      b.tick();if(P.rainGrip)n++;
      if(W.restingOnTab())break;
   }
   assert.equal(!!W.restingOnTab(),sewn);
   if(sewn){assert(n>1000);assert(P.y-h>10.7);}else{assert.equal(n,0);assert(P.y-h<.21);}
 }
});
