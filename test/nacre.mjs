import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {advance,use} from './high-mail-route.mjs';
import {home} from './supper-route.mjs';
import {launch,recall} from './mora-roam-route.mjs';
import {answerBell,saveNacre,resumeNacre} from './nacre-route.mjs';

const w=boot('2027-03-26'),{P,IN,trip,nacreSite}=w;
const record=()=>w.unpackJourney(w.packJourney(w.snapshot()));
const vector=()=>[P.x,P.y,P.z,P.vx,P.vy,P.vz,P.yaw];
const fly=()=>w.freeMora(),fight=()=>w.nacreFight();
let base,arrival;
function clear(){
 Object.assign(IN,{x:0,y:0,sprint:false,mora:0,grab:0,drop:0,jump:0,sunbow:0,sunTap:0});
 w.onHigh(()=>{});
}
function restore(s){
 clear();
 assert.ok(w.loadRecord(structuredClone(s)));
}
function setOut(){
 if(!base){home(w);base=record();}
 restore(base);advance(w,48);
}
function flight(){
 if(!arrival){
    setOut();answerBell(w);
    arrival=record();
 }
 restore(arrival);
 assert.equal(fight().state,'rise');
}
const stopAt=(state,part=0,guard)=>saveNacre(w,{guard,until:g=>g.state===state&&g.part===part});
test('this bell has its own address and only rings after all four replies',()=>{
 setOut();assert.equal(w.mapGoal(nacreSite.id),nacreSite);
 const old=structuredClone(base);
 old.book.road.high.supper.post=11;
 old.book.road.high.nacre={wins:7,cuts:2,best:3100,clear:true,pearls:true};
 restore(old);advance(w,48);
 assert.ok(!w.moraEarned()&&!w.nacreLog()&&!w.mapGoal(nacreSite.id));
 setOut();trip.focus=nacreSite.id;
 assert.equal(w.moraPort(),nacreSite);
 launch(w);advance(w,187);
 assert.ok(!fly().leg&&!fight());
 use(w);advance(w,168);
 assert.equal(w.moraSight(fly()),nacreSite);
 recall(w);advance(w,1240);
 assert.equal(fight().state,'rise');
 assert.ok(w.moraOnCourse(fly()));
});
test('a pencil cross at those exact coordinates remains a survey',()=>{
 setOut();
 const {x,z}=nacreSite;
 assert.ok(w.editMark({x,z}));
 launch(w);use(w);advance(w,5350);
 assert.equal(fly().leg,4);assert.ok(!fight()&&!w.nacreLog());
 assert.equal(w.moraSight(fly()).id,'mark');
 assert.ok(Math.abs(P.y-w.moraViewHeight({x,z}))<.1);
});
test('use skips the introduction, but does not guard the first hook',()=>{
 flight();use(w);
 assert.equal(fight().state,'fight');assert.ok(!fight().guard);
 const v=w.nacreAttack(fight());
 assert.equal(v.move,'hook');
 advance(w,v.left-135);use(w);advance(w,134);
 assert.equal(fight().life,4);assert.ok(fight().stun);
 assert.equal(fight().parries,0);
});
test('the white band is inclusive. Late guards earn a three-point shot',()=>{
 for(const [guard,state,bright] of [[57,'fight',false],[56,'back',false],[21,'back',false],[19,'back',true],[1,'back',true]]){
    flight();const g=fight();
    advance(w,454);
    advance(w,w.nacreAttack(g).left-guard);
    IN.grab=1;advance(w,guard);
    assert.equal(g.state,state,'guard '+guard);
    assert.equal(g.bright,bright);assert.equal(g.life,state==='back'?5:4);
    resumeNacre(w);
 }
});
test('a dodge clears a hook, but does not open a clasp. The next attack still arrives',()=>{
 flight();use(w);const g=fight();
 IN.x=1;advance(w,327);IN.x=0;
 assert.equal(g.life,5);assert.equal(g.parries,0);
 assert.ok(w.nacreSafe(g,'hook'));assert.equal(g.state,'fight');
 advance(w,86);assert.equal(w.nacreAttack(g).move,'low');
 advance(w,256);assert.equal(g.life,4);
});
test('drawing is cancelled cleanly and a released arrow finds the moving socket on restore',()=>{
 flight();stopAt('open');
 const g=fight();IN.sunbow=1;advance(w,82);
 assert.ok(g.held&&g.white&&g.aim);
 const a=g.aim,tip=w.solarArc(a,a.span);
 const p=w.nacreLock(g,g.tick+a.span*120);
 assert.ok(Math.hypot(p.x-tip.x,p.y-tip.y,p.z-tip.z)<.001);
 const held=record();
 w.solarCancel();assert.ok(!g.held&&!g.shot&&!g.aim);
 restore(held);assert.equal(fight().state,'open');assert.ok(!fight().held&&!fight().aim);
 IN.sunbow=1;advance(w,82);
 IN.sunbow=0;advance(w,3);
 assert.ok(fight().shot.perfect);
 const bolt=record();
 advance(w,85);const result=structuredClone(fight());assert.equal(result.state,'sever');
 restore(bolt);advance(w,85);assert.deepEqual(fight(),result);
 assert.equal(w.nacreLog().cuts,1);
});
test('the opening expires when no bolt is loosed, including a late press on a closed clasp',()=>{
 flight();stopAt('open');
 advance(w,w.nacreOpening);
 IN.sunbow=1;w.step();IN.sunbow=0;
 assert.equal(fight().state,'fight');
 assert.equal(fight().turn,1);assert.ok(!fight().shot);
 assert.equal(fight().lock,2);
});
test('loss, restart and leaving never award a rescue. The next visit keeps the cut cable',()=>{
 flight();stopAt('sever');
 const log=w.nacreLog();
 assert.equal(log.cuts,1);
 advance(w,3950);
 assert.equal(fight().state,'fall');assert.ok(!log.wins&&!fight().life);
 resumeNacre(w);use(w);
 assert.equal(fight().state,'rise');assert.equal(fight().part,1);
 assert.equal(fight().life,5);
 advance(w,162);
 const coords=vector();
 IN.drop=1;w.step();
 assert.ok(!fight()&&!w.moraMounted());
 assert.equal(P.state,'glide');
 assert.deepEqual([P.x,P.y,P.z,P.vx,P.vz],[...coords.slice(0,4),coords[5]]);
 assert.equal(w.nacreLog().cuts,1);
 answerBell(w);assert.equal(fight().from,1);
 saveNacre(w,{reload:179});
 assert.equal(w.nacreLog().wins,1);
 assert.equal(w.nacreLog().cuts,0);
 assert.ok(!w.nacreLog().best&&!w.nacreLog().clear&&!w.nacreLog().pearls);
});
test('retargeting in the map returns control to the same flight, even with an arrow on the string',()=>{
 flight();stopAt('open',1);const r=fly();
 IN.sunbow=1;advance(w,35);assert.ok(fight().held);
 w.solarCancel();trip.focus=w.highPost.id;w.step();
 assert.ok(!fight());assert.equal(w.nacreLog().cuts,1);
 assert.equal(fly(),r);assert.equal(r.port,0);assert.equal(r.leg,1);
 assert.ok(!r.watch&&!r.nacre);
 recall(w);
});
test('full fights replay identically through all five moves, both return arcs and the farewell',()=>{
 flight();
 const story=structuredClone(w.supperBook());
 const run=saveNacre(w,{trace:true});
 assert.equal(run.g.parries,3);
 assert.equal(run.g.arrows,4);assert.equal(run.g.whiteShots,4);
 assert.equal(run.events.filter(e=>e[0]==='evade').length,4);
 assert.equal(run.g.life,5);assert.ok(!run.g.hurt);
 assert.deepEqual(w.nacreLog(),{wins:1,cuts:0,best:run.g.elapsed,clear:true,pearls:true});
 flight();
 const resumed=saveNacre(w,{trace:true,reload:31});
 assert.ok(resumed.reloads>90);
 assert.deepEqual(resumed.positions,run.positions);
 advance(w,w.nacreFarewell-1);resumeNacre(w);w.step();
 assert.ok(!fight()&&!fly().leg);assert.equal(trip.focus,w.highPost.id);
 assert.equal(w.nacreLog().wins,1);assert.deepEqual(w.supperBook(),story);
 const repeat=saveNacre(w,{draw:13});
 assert.ok(repeat.g.arrows>4);
 assert.deepEqual(w.nacreLog(),{wins:2,cuts:0,best:run.g.elapsed,clear:true,pearls:true});
});
test('broken combat records do not supply coordinates, rewards or an active hook',()=>{
 flight();stopAt('back');const g=fight(),log=w.nacreLog();
 for(const patch of [{age:73},{life:0},{state:'free',lock:0},{tick:-1},{age:3.5},{guard:17},
    {part:2},{from:1},{lock:4},{angle:Infinity},{turn:1e12},{state:'home'},{shot:{}},{arrows:0,whiteShots:7}]){
    assert.equal(w.nacreCopy({...g,...patch},P,log),null,JSON.stringify(patch));
 }
 for(const p of [{...P,x:P.x+17},{...P,y:P.y+17},{...P,z:P.z+17}])assert.equal(w.nacreCopy(g,p,log),null);
 assert.deepEqual(w.nacreBook({wins:100000,cuts:3,clear:true,best:72,pearls:true}),w.nacreBook());
 const f=record();f.flight.high.roam.watch.x-=1;
 assert.ok(!w.highCopy(f.flight.high,f.P,f.book.road).high);
});
test('the pearl wake needs a win and an actual descent. Its momentum survives a save and expires',()=>{
 flight();saveNacre(w);use(w);
 const after=record();
 const earlier=structuredClone(after);
 delete earlier.book.road.high.nacre;
 function dive(start){
    restore(start);
    IN.y=-1;advance(w,81);
    const allowed=w.moraPlunge(fly());
    IN.jump=1;w.step();IN.y=1;
    advance(w,82);
    return {p:vector(),speed:P.speed,allowed};
 }
 const before=dive(earlier);assert.ok(!before.allowed&&!fly().pearl);
 const now=dive(after);assert.ok(now.allowed&&fly().pearl);
 assert.ok(now.speed>before.speed+9&&P.vy>before.p[4]+6);assert.equal(w.moraPearl(fly()),1);
 recall(w);assert.ok(fly().pearl);
 advance(w,156);assert.ok(!fly().pearl&&!w.moraPearl(fly()));
 dive(after);trip.focus=w.supper.id;IN.y=0;use(w);assert.ok(!fly().pearl&&fly().leg);
 restore(after);IN.jump=1;w.step();assert.ok(!fly().pearl);
});

test('moving to a pencil mark on the same orbit releases the combat camera and line',()=>{
 flight();stopAt('open',1);
 IN.sunbow=1;advance(w,16);
 assert.ok(fight().held&&w.editMark({x:nacreSite.x,z:nacreSite.z}));
 assert.ok(!w.moraOnCourse(fly()));
 w.step();
 assert.equal(trip.focus,'mark');
 assert.ok(!fight()&&!IN.sunbow&&fly().leg);
 advance(w,2630);assert.equal(fly().leg,4);
 assert.ok(!fight()&&w.moraOnCourse(fly())&&w.nacreLog().cuts===1);
 recall(w);
});
test('leaving the saddle on a held draw cancels the rescue shot and opens a plain glide',()=>{
 for(const key of ['drop','mora']){
    flight();stopAt('open');
    IN.sunbow=1;advance(w,33);assert.ok(fight().held);
    IN[key]=1;advance(w,3);
    assert.ok(!IN.sunbow&&!IN.sunTap&&!w.moraMounted()&&!trip.road?.arrows.length);
    assert.equal(P.state,'glide');assert.equal(trip.focus,nacreSite.id);
    assert.ok(!trip.pin);
 }
});

test('a guard outside the path of the hook cannot make contact',()=>{
 flight();use(w);
 IN.x=-1;advance(w,w.nacreAttack(fight()).left-18);
 assert.ok(w.nacreSafe(fight(),'hook'));
 IN.grab=1;advance(w,18);IN.x=0;
 assert.equal(fight().life,5);
 assert.equal(fight().state,'fight');
 assert.equal(fight().parries,0);
 assert.equal(fight().guard,0);
});
