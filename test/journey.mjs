import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
const copy=v=>JSON.parse(JSON.stringify(v));
const record=w=>copy(w.snapshot());
function place(b,x,z,height=b.W.groundAt(x,z)){
 Object.assign(b.P,{x,z,y:height+.05,state:'ground',vx:0,vy:0,vz:0,wet:0,burning:0,fade:0,carry:null,on:null});
 b.idle(.1);
}
function launch(day='2026-12-25',rain=false){
 const b=new Bot(day),{W,P}=b;
 if(rain)W.setWX({key:'shower',wind:[{t:0,a:1.2,u:13},{t:9999,a:1.2,u:13}],rain:[{t0:0,t1:200,k:1}],salt:3,tune:[]});
 b.idle(rain?7:.2);b.use();assert.equal(P.matches,2);assert.ok(W.currents[0].heat>35);
 b.jump();b.idle(.2);b.jump();b.IN.y=1;b.tick(192);
 assert.equal(P.state,'glide');assert.ok(P.y>12);assert.ok(b.S.up.hot>8);
 return b;
}
test('First flight lifts off in seconds, including rain and crosswinds',()=>{
 for(const day of ['2026-12-25','2026-12-28','2027-01-01'])launch(day);
 const b=launch('2026-12-25',true);
 assert.ok(b.W.SKY.rain>.1);
});
test('A failed strike with zero matches can be recovered at the beach',()=>{
 const b=new Bot();b.P.matches=0;b.use();
 assert.equal(b.W.currents[0].heat,0);assert.ok(b.W.LOG.includes('nomatch'));
 assert.ok(b.go(7,172));assert.equal(b.P.matches,5);assert.ok(b.go(0,183));b.use();
 assert.ok(b.W.currents[0].heat>35);
});
test('Continuing a safe glide preserves lift, velocity and the new day’s weather',()=>{
 const b=launch(),s=record(b.W);
 const next=new Bot('2026-12-26'),{W,P}=next;
 assert.ok(W.loadRecord(s));assert.equal(P.state,'glide');
 for(const k of ['x','y','z','vx','vy','vz','dive','stam','matches'])assert.equal(P[k],b.P[k],k);
 assert.equal(W.trip.thermal,b.W.trip.thermal);assert.equal(W.currents[0].heat,b.W.currents[0].heat);
 assert.equal(W.DAY.key,'2026-12-26');assert.equal(W.WX.key,'2026-12-26');
 next.tick(12);assert.ok(P.y>b.P.y);
});
test('Unsafe positions return to land with a gap in the drawn track',()=>{
 const b=new Bot();b.idle(2);
 const v=record(b.W);
 Object.assign(v.P,{state:'swim',x:244,z:-28,y:-1,free:false});
 assert.ok(b.W.loadRecord(v));assert.ok(Math.abs(b.P.x)<.15);assert.ok(b.P.z>184);
 b.idle(.5);assert.equal(b.P.state,'ground');assert.ok(b.S.track.at(-1)[4]);
});
test('Legacy unfinished adventures can migrate without granting deliveries',()=>{
 const b=new Bot();b.idle(8);const s=record(b.W);s.v=1;s.S.found=['loft','loft','bad'];
 delete s.S.delivered;delete s.book;delete s.focus;delete s.P.state;delete s.P.free;
 const c=new Bot('2027-06-30');assert.ok(c.W.loadRecord(s));
 assert.deepEqual(c.S.found,['loft']);assert.equal(c.P.max,112.5);assert.deepEqual(c.S.delivered,[]);
 assert.equal(c.W.journal.seen,false);assert.equal(c.W.trip.focus,'lamp');
});
test('Damaged save data is rejected before resetting a running game',()=>{
 const b=launch(),s=record(b.W);
 for(const bad of [null,{}, {...s,clock:'x'},{...s,P:{x:3}},{...s,book:{stamps:{}}}, {...s,S:{...s.S,done:4}},
   {...s,S:{...s.S,track:[[0,0,0,'?']]}},{...s,S:{...s.S,up:{}}}]){
   assert.equal(b.W.loadRecord(bad),false);assert.equal(b.P.state,'glide');
 }
});
function visit(b,id){
 const m=b.W.MAIL.find(m=>m.id===id);
 if(!b.S.found.includes(id)){b.S.found.push(id);b.P.max+=12.5;}
 place(b,m.x,m.z+1.5);assert.equal(b.W.activeDelivery()?.id,id);
 b.grab();assert.ok(b.W.completed(id));assert.ok(!b.W.deliver(m));return m;
}
test('All six deliveries open a working path, canopy or air current',()=>{
 const b=new Bot(),{W}=b;
 assert.equal(W.deliver(W.MAIL[0]),false);
 for(const {id} of W.MAIL) {
   const m=visit(b,id);b.idle(3.2);assert.equal(m.openness,1);
   for(const part of W.pathParts.filter(p=>p.id===id)){
      assert.equal(W.groupOn[part.group],1);
      if(part.cross){
        for(const [a,c] of part.cross){
          const x=(a[0]+c[0])/2,z=(a[2]+c[2])/2;
          assert.ok(b.go(x,z,{tol:.5,time:12}),id+' crossing');
          assert.ok(Math.abs(b.P.y-a[1])<1.3);
        }
      }else assert.ok(W.under(part.x,part.y-1,part.z));
   }
   for(const v of W.currents.filter(v=>v.unlock===id)){
     const a={};W.airAt(v.site.x,v.site.y+3,v.site.z,a);assert.ok(a.lift>=10,id+' updraft');
   }
 }
 assert.equal(b.S.delivered.length,6);assert.equal(b.P.max,175);assert.ok(!W.festivalReady());
});
test('The crane wing is saved before the camera moves and supports Tuck on return',()=>{
 const b=new Bot();let midway;
 b.W.onPost(()=>{midway=record(b.W);});const m=visit(b,'tarn');
 assert.ok(m.openness<1);const n=new Bot('2027-01-01');assert.ok(n.W.loadRecord(midway));
 const part=n.W.pathParts.find(p=>p.id==='tarn');assert.equal(n.W.groupOn[part.group],1);
 assert.equal(n.W.MAIL.find(q=>q.id==='tarn').openness,1);
 assert.ok(n.go(83,-132.4,{tol:.5,time:14}));n.idle(.7);
 const bridgeSave=record(n.W);assert.ok(n.W.loadRecord(bridgeSave));n.idle(.5);
 assert.equal(n.P.state,'ground');assert.ok(n.P.y>13&&n.P.y<14);
 assert.ok(n.go(65,-134,{tol:.6,time:12}));assert.equal(n.S.falls,0);
});
function lamp(b){
 const {W}=b;W.onLamp(W.freezePostcard);place(b,W.LAMP.x+3.1,W.LAMP.z,W.LAMP.y-1.84);
 b.P.yaw=-Math.PI/2;b.P.matches=3;b.use();b.idle(1.3);
 assert.ok(b.S.done>0);assert.equal(W.journal.summit.time,b.S.done);
}
for(const first of [true,false])test(first?'Ascent then deliveries preserve the original postcard':'Six letters then ascent unlocks the same final scene',()=>{
 const b=new Bot(),{W}=b;b.idle(3);W.scorched[32]=1;
 const mail=()=>{for(const m of W.MAIL.slice().reverse())visit(b,m.id);};
 if(!first)mail();lamp(b);
 const track=copy(b.S.track),card=copy(W.journal.summit);assert.equal(W.festivalReady(),!first);
 if(first)mail();
 W.scorched[33]=1;assert.ok(W.festivalReady());assert.equal(W.journal.seen,false);
 assert.deepEqual(W.journal.summit,card);assert.deepEqual(copy(b.S.track),track);
 const c=new Bot('2027-01-01');assert.ok(c.W.loadRecord(record(W)));c.idle(1);
 assert.ok(c.W.festivalReady());assert.ok(c.W.LAMPWICK.burning);assert.equal(c.W.journal.seen,false);
 c.W.journal.seen=true;assert.ok(c.W.loadRecord(record(c.W)));assert.ok(c.W.journal.seen);
 assert.deepEqual(c.W.journal.summit,card);assert.deepEqual(copy(c.S.track),track);
});
test('Trial courses have playable solutions, including after a miss',()=>{
 const b=new Bot(),{W,P,IN}=b,{trip}=W;
 for(let i=0;i<3;i++){
   W.resetRun();W.prepareTrial(i);trip.armed=true;W.setT(56);b.tick();assert.equal(trip.result,false);
   W.resetRun();W.prepareTrial(i);trip.armed=true;
   for(let n=0;n<2150&&trip.result===null;n++){
    const gate=W.TRIALS[i].gates[trip.gate];
    if(i===0){IN.y=1;IN.x=Math.max(-.8,Math.min(.8,.37*(gate[2]-P.z)-P.vz*.16));}
    if(i===1){IN.y=1;if(P.state==='ground'&&n>10&&Math.abs(P.x-W.trialFloors[trip.gate][0])>.52)IN.jump=1;}
    if(i===2&&(n===30||n===65))IN.jump=1;
    b.tick();
   }
   assert.equal(trip.result,true,W.TRIALS[i].name+' gate '+trip.gate);
   assert.equal(trip.gate,W.TRIALS[i].gates.length);assert.deepEqual(b.S.found,[]);
 }
});
test('A daily attempt cannot deliver mail or replace a faster time',()=>{
 const b=new Bot(),{W}=b;W.trip.kind='daily';
 const m=W.MAIL[0];place(b,m.x,m.z+1);b.S.found.push(m.id);assert.equal(W.deliver(m),false);
 const d=W.DAY.key,t='2026-12-26';
 let times=W.recordBest({},d,87);times=W.recordBest(times,d,99);times=W.recordBest(times,t,42);
 assert.deepEqual(times,{[d]:87,[t]:42});assert.equal(W.recordBest(times,d,72)[d],72);
});
test('Long-distance track simplification preserves the beginning, end and breaks',()=>{
 const b=new Bot();b.idle(.2);const {S}=b;
 S.track=Array.from({length:12000},(_,i)=>[i/100,5,9,'g',+(i===67)]);
 b.tick();assert.ok(S.track.length<8000);assert.equal(S.track[0][0],0);assert.ok(S.track.some(p=>p[4]===1));assert.equal(S.track.at(-1)[0],119.99);
});

test('Replay follows the actual 3D stroke and never counts a rescue as flight',()=>{
 const {W}=new Bot();
 const record=[[0,0,0,'r'],[0,0,0,'r'],[3,4,0,'c'],[3,4,4,'g'],[8,4,4,'r',1],[10,4,4,'h'],[120,5,9,'g'],[129,5,9,'l']];
 const original=JSON.stringify(record),path=W.readTrace(record);
 assert.equal(W.readTrace([]),null);assert.equal(W.readTrace(record.slice(0,2)),null);
 assert.equal(path.total,20);assert.equal(path.legs.length,4);
 assert.deepEqual(W.onTrace(path,2.5),{x:1.5,y:2,z:0,kind:'c',part:0});
 assert.equal(W.onTrace(path,8.99).x,3);assert.equal(W.onTrace(path,9).x,8);
 assert.equal(W.onTrace(path,-1).x,0);assert.equal(W.onTrace(path,1000).x,129);
 for(let i=0;i<301;i++){
   const d=path.total*i/300,q=W.onTrace(path,d),vec=W.traceFacing(path,d,q),c=W.traceCenter(path,d,60);
   assert.ok([vec.pitch,vec.yaw,c.x,c.y,c.z].every(Number.isFinite));
   assert.ok(c.x>=0&&c.x<=129.001);
 }
 assert.equal(JSON.stringify(record),original);
});

test('Three guardian seals persist across days without overwriting races or the original summit',()=>{
 const b=new Bot(),{W}=b;
 b.idle(2);b.S.done=2;W.freezePostcard();
 const before=copy(W.journal.summit);
 const win=(n,level=1,time=34.3)=>{
   const d=W.newDuel(n,level);d.real=time;d.outcome='won';d.b.hp=0;
   d.record.perfect=3;
   return [W.recordDuel(d),W.recordDuel(d)];
 };
 assert.equal(W.canChallenge(2),false);
 assert.deepEqual(win(2),[null,null]);
 assert.ok(win(1)[0].first);assert.equal(W.journal.duels.seal.wins,1);
 assert.ok(win(0)[0].first);assert.ok(W.canChallenge(2));
 assert.ok(win(2,0,39.7)[0].first);
 assert.ok(win(2,2,100.2)[0].faster);
 assert.ok(!win(2,2,101.8)[0].faster);
 assert.ok(win(2,2,91)[0].faster);
 assert.deepEqual(W.journal.duels.wyrm.best,[39.7,null,91]);
 assert.equal(W.journal.duels.wyrm.wins,4);
 assert.equal(W.journal.duels.wyrm.perfect,3);
 const next=new Bot('2027-01-03').W;
 assert.ok(next.loadRecord(record(W)));
 assert.deepEqual(next.journal.duels,W.journal.duels);
 assert.deepEqual(next.journal.summit,before);
 assert.equal(next.clock,W.clock);
 W.trip.kind='daily';assert.equal(W.canChallenge(1),false);
 assert.deepEqual(win(0),[null,null]);
 W.trip.kind='trial';assert.equal(W.canChallenge(2),false);
 assert.deepEqual(win(2),[null,null]);
});
test('Pre-duel saves load. Invalid times and missing seals cannot unlock a dragon',()=>{
 const {W}=new Bot();const s=record(W);
 delete s.book.duels;
 assert.ok(W.loadRecord(s));assert.deepEqual(W.journal.duels,{});
 s.book.duels={kite:{wins:2,best:[-18,'a',null]},seal:null,wyrm:{wins:1,best:[12,45,32]}};
 assert.ok(W.loadRecord(s));assert.deepEqual(W.journal.duels,{});assert.ok(!W.canChallenge(2));
});

test('A host extinguishes a burning courier and gives them safe footing on arrival',()=>{
 const b=new Bot('2027-03-19'),{W,P,S}=b;
 for(const m of W.MAIL){
    for(let i=0;i<72;i++){
      const a=i*Math.PI/36;
      const cell=W.cellOf(m.x+3.35*Math.cos(a),m.z+3.35*Math.sin(a));
      assert.equal(W.cFuel[cell],0,m.place+' porch');
    }
    place(b,m.x,m.z+1);
    S.found.push(m.id);
    Object.assign(P,{stun:0,burning:1.6,scorch:4.99,heat:.89});
    b.grab();
    assert.ok(W.completed(m.id));
    assert.equal(P.burning,0);assert.equal(P.scorch,0);assert.equal(P.fade,0);
    assert.ok(Math.hypot(P.safe[0][0]-m.x,P.safe[0][2]-m.z)<3.5);
    b.idle(3.5);assert.equal(S.falls,0);
 }
});

test('Lighting Flyleaf works at every simulation step in the first quarter second of a new or resumed journey',()=>{
 const b=new Bot(),{P,IN,W}=b,beach=record(W);
 for(const resume of [false,true])for(let start=0;start<=30;start++){
   if(resume)assert.equal(W.loadRecord(copy(beach)),true);
   else W.resetRun();
   for(let j=0;j<start;j++)W.step();
   IN.use=1;W.step();
   assert.ok(W.currents[0].heat>35,'vent cold on step '+start+' · resumed '+resume);
   assert.equal(P.match,0);assert.equal(P.matches,2);
   IN.jump=1;W.step();b.tick(16);IN.jump=1;W.step();b.tick(118);
   assert.equal(P.state,'glide');assert.ok(P.y>11);
 }
});
