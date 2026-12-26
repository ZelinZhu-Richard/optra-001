import {boot} from './core.mjs';
import {runWild} from './wild-runs.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';

const W=boot(),{P,IN,STAT,trip}=W;
const steps=n=>{for(let i=0;i<n;i++)W.step();};
const close=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,a+' ≠ '+b);
function reset(n=0,x=-44,z=174){
 W.resetRun();W.freshJournal();
 W.onWild(()=>{});
 for(let i=0;i<n;i++)W.journal.wild.marks[i]={wins:1,best:30,perfect:1,dry:true};
 Object.assign(P,{x,z,y:W.groundAt(x,z),state:'ground',yaw:0});IN.cam=IN.pitch=0;
 W.step();
}
function meet(){
 reset();assert.ok(W.nearWild());assert.ok(W.inviteWild(true));
 steps(24);return trip.wild;
}
test('The Wild Post is opt-in and never edits a daily ascent or a trial',()=>{
 reset();steps(883);
 assert.equal(trip.wild.phase,'roam');assert.equal(trip.wild.number,0);
 assert.equal(W.waxCast(),false);
 for(const kind of ['daily','trial']){
   reset(3);trip.kind=kind;
   IN.wing=1;steps(6);
   assert.equal(trip.wild,null);assert.equal(trip.wing,null);
   assert.equal(IN.wing,0);assert.equal(W.inviteWild(),false);
   assert.equal(W.waxCast(),false);
 }
});
test('only the return cuts, and the guard closes after a cut',()=>{
 const w=meet();
 const p=W.waxKnot(w);
 const b={combat:true,hot:true,back:false,cut:true,charged:false};
 const a={...p,x:p.x-3},c={...p,x:p.x+3};
 W.waxTouch(b,a,c);assert.equal(w.left,5);
 b.back=true;W.waxTouch(b,a,c);assert.equal(w.left,4);
 assert.ok(w.bound);assert.ok(!W.wildOpen(w));
 steps(90);
 const k=W.waxKnot(w);
 W.waxTouch({...b,scored:false},{...k,x:k.x-3},{...k,x:k.x+3});
 assert.equal(w.left,4);assert.equal(w.cue,'Shield up');
});
test('an early recall misses, then a gold return cuts and catches',()=>{
 const w=meet();
 IN.wing=1;steps(23);IN.wing=1;steps(67);
 assert.equal(w.left,5);assert.equal(w.miss,1);
 assert.equal(trip.wing,null);
 IN.wing=1;W.step();assert.ok(trip.wing);
 for(let j=0;j<275&&trip.wing;j++){
    if(W.waxCanRecall(trip.wing)||W.waxCanCatch(trip.wing))IN.wing=1;
    W.step();
 }
 assert.equal(w.left,4);assert.equal(w.perfect,1);
 assert.equal(trip.waxCharge,1);
});
test('leaving the glade or losing does not roll back the island',()=>{
 const w=meet();P.matches=1;const before=STAT.falls;
 for(let i=0;i<4;i++){w.grace=0;W.wildHurt(w,'shadow',P.x,P.z);}
 assert.equal(w.phase,'shy');assert.equal(P.matches,1);assert.equal(STAT.falls,before);
 assert.equal(w.lastHit,'shadow');assert.equal(W.wildFreed(),0);
 steps(69);assert.ok(W.inviteWild(true));assert.equal(trip.wild.coat,4);
 Object.assign(P,{x:-14,z:174,y:W.groundAt(-14,174)});
 steps(330);assert.ok(!W.wildEngaged());assert.equal(P.matches,1);assert.equal(STAT.falls,before);
});
test('all three dens play through using movement and a single blade key',()=>{
 for(let i=0;i<3;i++){
    const a=runWild(W,i,{every:12,keep:i>0,audit:true});
    assert.equal(a.ok,true,JSON.stringify(a.seen));
    assert.equal(a.heel,0);assert.ok(a.longest<1.46);assert.ok(a.planted>480);
    assert.ok(a.seen.filter(e=>e[0]==='tell').length>=3);
    assert.ok(a.time>10&&a.time<62&&a.perfect>=2);
    assert.equal(W.wildFreed(),i+1);
 }
 assert.equal(W.flightStops().filter(q=>q.den!==undefined).length,3);
 const book=structuredClone(W.journal.wild),s=structuredClone(W.snapshot());
 assert.ok(W.loadRecord(s));assert.deepEqual(W.journal.wild,book);
 assert.equal(trip.wing,null);assert.equal(trip.wild,null);
});
test('different control cadences can lose, recover or rescue with automatic recall',()=>{
 const sit=runWild(W,0,{still:true,idle:true});
 assert.ok(!sit.ok&&sit.why==='shy'&&sit.hits===4);
 const guide=runWild(W,0,{help:true,noCatch:true,every:18});
 assert.ok(guide.ok);
 reset();W.journal.wild.calm=true;W.inviteWild(true);steps(26);
 IN.wing=1;steps(227);assert.equal(trip.wild.left,4);
});
test('a clipped shadow path passes through its announced target',()=>{
 reset();const w=trip.wild;
 for(let i=0;i<47;i++){
    const a=i*1.618,b=i*.76,r=w.den.radius-.82;
    const p={x:w.den.x+r*Math.cos(b),z:w.den.z+r*Math.sin(b)};
    const [s,t]=W.wildChord(w,p,Math.cos(a),Math.sin(a));
    close(W.wildNear(s,t),W.wildNear(p,s)+W.wildNear(p,t));
    for(const q of [s,t])assert.ok(W.wildNear(q,w.den)<=w.den.radius+1e-8);
 }
});

test('loose letters add one stamina pleat on return with the standard delivery event',()=>{
 reset(1,70,-23);const L=W.LETTERS.find(q=>q.id==='tarn');
 IN.pitch=Math.atan2(L.y-P.y-1.18,22);
 assert.equal(W.waxSeek(W.waxHand())?.id,'tarn');
 IN.wing=1;steps(141);
 assert.ok(!STAT.found.includes(L.id));assert.equal(P.max,100);
 steps(280);
 assert.deepEqual(STAT.found,['tarn']);assert.equal(P.max,112.5);
 assert.equal(W.journal.wild.fetched,1);
 IN.wing=1;steps(421);
 assert.deepEqual(STAT.found,['tarn']);assert.equal(P.max,112.5);
 const tied=W.LETTERS.find(l=>l.id==='parcel');
 assert.equal(tied.held,1);
 const b={combat:false,pick:''};
 W.waxTouch(b,{...tied,z:tied.z-4},{...tied,z:tied.z+4});
 assert.notEqual(b.pick,'parcel');assert.ok(!W.ROPES[0].cut);
});
test('a blade can bring matches back through a page without crediting a walk or jump',()=>{
 reset(1);P.matches=1;const f=W.journal.pages,events=[];
 f.home=W.facingFrame(-44,W.groundAt(-44,170),170,0);
 f.far=W.facingFrame(7,W.groundAt(7,184),184,Math.PI);
 W.onWild((e,w,p)=>{if(p)events.push([e,p.x,p.y,p.z,p.pick]);});
 IN.wing=1;
 let contract=false;
 for(let i=0;i<460;i++){
    W.step();
    const b=trip.wing;
    if(b?.pick){
       contract=true;assert.equal(P.matches,1);
       for(let k=1;k<b.trail.length;k++)assert.ok(W.wildNear(b.trail[k-1],b.trail[k])<3);
    }
 }
 assert.ok(contract);assert.equal(P.matches,5);
 assert.equal(f.sparks+f.walk+f.fly,0);
 assert.equal(W.journal.wild.fetched,1);
 const take=events.find(q=>q[0]==='take');
 assert.ok(take&&Math.abs(take[1]-7)<1&&take[4]==='+');
 assert.ok(events.some(e=>e[0]==='page'));
 assert.equal(events.at(-1)[0],'fetched');
 const feet=[P.x,P.y,P.z];
 reset(1);P.matches=1;steps(460);
 // A slope shifts a resting boot by a fraction of a millimetre.
 // Compare to an identical island run without the throw.
 assert.deepEqual(feet,[P.x,P.y,P.z]);
});
test('a perfect airborne catch grants lift once and survives a glide save',()=>{
 reset(2);Object.assign(P,{y:95,state:'glide',vz:-8,vy:-1.7,airT:.3});
 let springs=0,caught=0;
 W.onWild(e=>{if(e==='vault')springs++;if(e==='catch')caught++;});
 const toss=()=>{
    IN.wing=1;W.step();
    for(let j=0;j<460&&trip.wing;j++){
       if(W.waxCanRecall(trip.wing)||W.waxCanCatch(trip.wing))IN.wing=1;
       W.step();
    }
 };
 toss();assert.equal(springs,1);assert.equal(trip.waxVault,1);assert.ok(P.vy>7);
 const card=structuredClone(W.snapshot());
 assert.ok(W.loadRecord(card));assert.equal(trip.waxVault,1);
 steps(32);toss();assert.equal(caught,2);assert.equal(springs,1);
 reset(2);assert.equal(trip.waxVault,0);
});
test('the Nightjar only serves a rescued den and lands on the right trail',()=>{
 reset(0,0,187);STAT.delivered.push('thicket');STAT.found.push('thicket');
 for(const stop of W.denStops){
    assert.ok(!W.planFlight(stop));assert.ok(W.skyIsClear(stop));
    W.journal.wild.marks[stop.den]={wins:1,best:28,perfect:1,dry:false};
    const route=W.planFlight(stop);assert.ok(route);
    assert.ok(W.endFlight(route));assert.equal(trip.wing,null);
    steps(29);assert.equal(trip.wild.den.index,stop.den);assert.ok(W.nearWild());
 }
 assert.equal(W.journal.rides,3);
});
test('damaged and pre-rescue journals do not award a blade or an invalid record',()=>{
 reset();
 const bad=W.readWildBook({marks:[{wins:1,best:-.01},{wins:'1',best:18},{wins:13,best:Infinity}],
     calm:'yes',fetched:-12,seen:Infinity});
 assert.deepEqual(bad,W.readWildBook());
 const s=structuredClone(W.snapshot());delete s.book.wild;delete s.flight.vault;
 assert.ok(W.loadRecord(s));assert.equal(W.wildFreed(),0);
 assert.equal(W.waxCast(),false);
});

test('P.S. lends two folds once before a full rest and remembers the debt in flight',()=>{
 reset(3,0,187);
 Object.assign(P,{state:'glide',airT:1,y:103,stam:.003,vz:-8,vy:-1.32});
 W.step();assert.equal(P.state,'glide');close(P.stam,25);assert.equal(P.tired,false);
 assert.equal(W.journal.wild.rescues,1);assert.equal(trip.kitSpent,1);
 steps(80);assert.ok(trip.kit.wings>.9);
 const s=structuredClone(W.snapshot());
 assert.ok(W.loadRecord(s));assert.equal(trip.kitSpent,1);assert.equal(P.state,'glide');
 P.stam=.003;W.step();assert.equal(P.state,'air');assert.equal(W.journal.wild.rescues,1);
 Object.assign(P,{state:'ground',x:0,z:187,y:W.groundAt(0,187),vy:0,vz:0});
 steps(76);assert.equal(trip.kitSpent,1);
 steps(681);assert.equal(trip.kitSpent,0);assert.ok(trip.kit.wings<.03);
 W.journal.wild.pet=false;W.step();assert.equal(trip.kit,null);
 Object.assign(P,{state:'glide',airT:1,y:103,stam:.003,vz:-8,vy:-1.32});
 W.step();assert.equal(P.state,'air');assert.equal(W.journal.wild.rescues,1);
});
test('P.S. follows a page exit immediately and does not trace a line across the island',()=>{
 reset(3);steps(26);assert.ok(trip.kit.tail.length>1);
 const f=W.journal.pages;
 f.home=W.facingFrame(-44,W.groundAt(-44,170),170,0);
 f.far=W.facingFrame(7,W.groundAt(7,184),184,Math.PI);
 IN.y=1;for(let i=0;i<185&&!f.walk;i++)W.step();
 assert.equal(f.walk,1);assert.ok(trip.kit.tail.length<2);
 assert.ok(W.wildNear(P,trip.kit)<2.2);assert.ok(trip.kit.warp>.3);
});

test('each stalking circle stays clear of roofs, lantern rigs, loose cargo and the tide',()=>{
 W.resetRun();W.freshJournal();
 for(const den of W.wildDens){
    for(const o of [...W.HOMES,...W.PLANTS,...W.THINGS]){
       assert.ok(W.wildNear(o,den)>den.radius+(o.r||1),den.name+' overlaps '+(o.kind||'house'));
    }
    for(const [x,z] of W.RACKS){
       assert.ok(W.wildNear({x,z},den)>den.radius+4,den.name+' too close to a rack');
    }
    for(let i=0;i<120;i++){
       const a=i*Math.PI/60;
       const h=W.groundAt(den.x+Math.sin(a)*(den.radius+3),den.z+Math.cos(a)*(den.radius+3));
       assert.ok(h>.36,den.name+' wades into the tide');
       // Test the solid triangles as well as the actor lists. An island
       // boulder can catch a sprint and turn it into a climb mid-dodge.
       for(let r=.5;r<=den.radius+3;r+=.5){
          const x=den.x+Math.sin(a)*r,z=den.z+Math.cos(a)*r;
          assert.ok(!W.nearSurface(x,W.groundAt(x,z)+1,z,.793),den.name+' would catch a climbing surface');
       }
    }
 }
});
test('den light fades toward the original weather after retreat without changing the clock',()=>{
 meet();
 const w=trip.wild,start=W.clock;
 steps(164);assert.equal(w.light,1);
 W.wildRetire(w,'left');steps(21);assert.ok(w.light>.87&&w.light<1);
 steps(300);assert.equal(w.light,0);
 close(W.clock-start,485/120,1e-7);
});

test('a late catch extends a chain once and a missed return ends it',()=>{
 const w=meet();
 function send(catchAt){
    IN.wing=1;W.step();assert.ok(trip.wing);
    // Return too early for a cut. The hand can still catch the blade.
    steps(19);IN.wing=1;W.step();
    for(let i=0;i<108&&trip.wing;i++)W.step();
    assert.ok(!trip.wing&&trip.waxFlash>0);
    steps(catchAt);
    IN.wing=1;W.step();steps(31-catchAt);
 }
 send(10);assert.equal(w.perfect,1);assert.equal(w.streak,1);
 send(14);assert.equal(w.perfect,2);assert.equal(w.streak,2);
 send(18);assert.equal(w.perfect,2);assert.equal(w.streak,0);
 assert.equal(w.left,5);
});
