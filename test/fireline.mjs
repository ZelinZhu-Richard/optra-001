import test from 'node:test';
import assert from 'node:assert/strict';
import {Bot} from './bot.mjs';
import {followSwallow} from './guide.mjs';

function stage(x,z,X,Z,pitch=.1,day='2026-12-26'){
  const b=new Bot(day);
  const {P,W,IN}=b;
  Object.assign(P,{x,y:W.groundAt(x,z)+.07,z});
  b.face(X,Z);P.yaw=IN.cam;IN.pitch=pitch;
  b.idle(.34);
  assert.equal(P.state,'ground');
  return b;
}
test('Taking time over a high lob never ignites the ground. Lowering a match can light it.',()=>{
  const b=stage(123.7,90.6,128,86,.95);
  b.use();b.idle(5.2);
  assert.ok(b.P.match>0);
  assert.equal(b.P.burning,0);assert.ok(!b.W.cFire.some(Boolean));
  const a=stage(123.7,90.6,128,86,-.73);
  a.use();a.idle(2.48);
  assert.ok(a.W.cFire.some(Boolean));
});
test('The match preview leaves player, fire, wind, cargo, score and save unchanged',()=>{
  const b=stage(123.7,90.6,128,86);
  const {W,P}=b;b.use();b.idle(.26);
  const state=()=>JSON.stringify([P,W.SKY,W.snapshot(),W.ROPES,W.THINGS.filter(t=>!t.rope),W.active()],(key,v)=>key==='rope'?undefined:v);
  const before=state();
  for(const x of [-1.2,-.5,0,.5,.8,1.1]){
    const flight=W.matchFlight(b.IN.cam,x);
    assert.ok(flight.points.length<=41);
    assert.ok(flight.points.every(pt=>pt.every(Number.isFinite)));
  }
  assert.equal(state(),before);
});
test('A gold marker on the cord corresponds to a physical hit in crosswinds',()=>{
  for(const date of ['2026-12-25','2026-12-26','2026-12-27','2027-03-21','2027-06-30','2027-02-21']){
    const b=stage(124.82,89.36,128,86,.95,date);
    const {W,IN}=b;
    b.use();b.idle(1.17);
    const box=W.ROPES[0].t;
    b.face(box.x,box.z);
    const aim=IN.cam;
    let mark;
    choose: for(const turn of [0,.06,-.06,.12,-.12,.18,-.18,.24,-.24,.3,-.3]){
      IN.cam=aim+turn;
      for(const pitch of [.95,.9,1,1.05,.85,1.1,.8,1.15]){
        IN.pitch=pitch;mark=W.matchFlight();
        if(mark.contact==='string')break choose;
      }
    }
    assert.equal(mark.contact,'string',date);
    const n=W.THINGS.length;
    b.use();b.tick(18);
    const m=W.THINGS[n];assert.equal(m.kind,'match');
    const [x,y,z]=mark.points[3];
    assert.ok(Math.hypot(m.x-x,m.y-y,m.z-z)<.37);
    b.idle(3.8);
    assert.ok(W.ROPES[0].cut,date);assert.equal(W.postBoxFor('parcel').held,0);
    assert.ok(Math.abs(W.postBoxFor('parcel').y-W.groundAt(128,86))<1.3);
  }
});
test('The striped awning shelters a match and its uphill throw during a downpour',()=>{
 const b=stage(82.56,-86.36,85.94,-81.83,.26);
 const {W,P}=b;
 const wx={key:'storm',wind:[{t:0,a:1.5,u:7}],rain:[{t0:0,t1:90,k:.98}],salt:3,tune:[]};
 W.setWX(wx);b.idle(11);
 assert.ok(W.SKY.rain>.8&&W.under(P.x,P.y+1,P.z));
 b.use();b.idle(1.4);
 assert.ok(P.match>0);
 assert.equal(W.matchFlight().contact,'thorn');b.use();b.idle(11);
 const bushes=W.PLANTS.filter(h=>h.kind==='thicket'&&Math.hypot(h.x-W.GATE.x,h.z-W.GATE.z)<4);
 assert.equal(bushes.length,3);assert.ok(bushes.every(h=>h.gone));
});
test('A shower arriving as the swallow reaches the gate leaves the route open',()=>{
 const b=followSwallow('2027-02-21');
 assert.ok(b.S.done<220);assert.equal(b.S.falls,0);
});

test('Pass a live flame from coat or hand to either grate, even with an empty matchbook',()=>{
 for(const i of [0,4])for(const source of ['hand','coat']){
   const b=new Bot(),{P,W}=b,v=W.currents[i];
   Object.assign(P,v.site,{z:v.site.z+.64,y:v.site.y+.18});
   b.idle(.4);
   assert.equal(P.state,'ground');
   Object.assign(P,{matches:0,heat:.06,scorch:1.2,burning:source==='coat'?.34:0,match:source==='hand'?4.7:0});
   const before=W.THINGS.length,n=b.S.struck;
   b.use();
   assert.ok(v.heat>35);
   assert.equal(P.match+P.matches+P.scorch+P.burning,0);
   assert.equal(b.S.struck,n);
   assert.equal(W.THINGS.length,before,'no throw');
   assert.equal(b.S.falls,0);
   // No more fire is needed at a hot grate. The next match can be cast.
   P.match=4.7;
   b.use();assert.equal(P.match,0);
   assert.ok(W.THINGS.some(t=>t.kind==='match'&&!t.gone));
 }
});
test('An empty book at the Sorting House cannot light the cold grate',()=>{
 const b=new Bot(),{W,P}=b,v=W.currents[4];
 Object.assign(P,v.site,{z:v.site.z+.62,y:v.site.y+.21});
 b.idle(.4);P.matches=0;b.use();
 assert.equal(v.heat,0);assert.ok(W.LOG.includes('nomatch'));
});

test('An emergency roll puts out a smouldering coat, including at zero stamina',()=>{
 const b=stage(0,168,0,120),{P,IN,S}=b;
 const pos=[P.x,P.z],n=P.matches;
 Object.assign(P,{scorch:4.99,heat:1,burning:1.6,stam:0,tired:true});
 IN.drop=1;b.tick();
 assert.equal(P.heat+P.scorch+P.burning+P.fade,0);
 assert.ok(P.tumble>.5);
 assert.equal(P.matches,n);assert.equal(S.falls,0);
 b.idle(.85);
 assert.equal(P.tumble,0);assert.ok(b.dist(...pos)<.03,'no forced walk off a ledge');
 IN.drop=1;b.tick();assert.equal(P.tumble,0,'cannot spam');
});
test('Rolling across hot grass buys one short reprieve and never extinguishes the whole field',()=>{
 const b=stage(42,115,0,120),{W,P,IN}=b;
 const k=W.cellOf(P.x,P.z);
 P.burning=1;IN.drop=1;
 for(let i=0;i<58;i++){W.cFire[k]=1.44;b.tick();}
 assert.ok(W.cFire[k]>.5);
 assert.equal(P.burning,0);assert.equal(P.heat,0);
 for(let i=0;i<148;i++){W.cFire[k]=1.44;b.tick();}
 assert.ok(P.burning>0);
});
