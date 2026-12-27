import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),W=boot('2026-12-25',C),paper=W.quirePaper(),tick=C.crewSeriesStep;
const H=C.crewLead,K=C.CREW_KEY;
function coast(city,book=C.crewReadRecord({port:{visited:true}})){
 if(city)return C.crewPortBegin(book);
 return C.crewCarbonBegin(paper,book,W.readCarbonLedger({visited:true,lead:book.front}),
    {x:0,y:paper.bed(0,187),z:187,yaw:0},{quiet:true});
}
function leave(q){
 tick(q,{tap:K.fly});
 assert.ok(C.crewSoundChart(q));
 for(let n=0;!q.transfer&&n<5850;n++)tick(q,{y:1});
 assert.ok(q.transfer?.ocean);
 const {t,real}=q;
 assert.equal(tick(q,{tap:K.fly}),false);
 assert.equal(q.t,t);assert.equal(q.real,real);
}
function passage(city,raw){
 const q=coast(city,C.crewReadRecord({port:{visited:true},...raw}));
 leave(q);
 const s=C.crewSoundStart(q);
 assert.equal(s.book,q.book);assert.equal(s.pod.departed,city);assert.equal(s.pod.city,!city);
 return {s,q};
}
function fly(s,style=1,fast=0,free=false,turn=-1){
 let lowest=999;
 s.plane.lock=+!free;
 for(let i=0;!s.transfer&&i<22400;i++){
    const p=s.pod,a=H(s),f=s.plane;
    let held=style===1?K.use:0,tap=i===turn?K.aim:0,x=0;
    if(style===2&&p.range<7.68&&!p.rest)tap|=K.use;
    if(free){
       const [steer,,rise]=C.crewTrimCourse(s,a,f,p.aim,{x:0,y:0},0);
       x=Math.abs(steer)>.14?Math.sign(steer):0;
       if(Math.abs(rise)>.32)held|=rise>0?K.jump:K.heavy;
    }
    tick(s,{x,y:fast,held,tap,yaw:f.yaw});
    if(!(i%7))lowest=Math.min(lowest,a.y-C.crewWingTop(s,a.x,a.z));
 }
 assert.ok(s.transfer&&!s.transfer.ocean);
 assert.ok(lowest>3.6);
}
test('The two coast lights clear all nine calls from either direction at both throttle limits',()=>{
 for(const city of [false,true])for(const speed of [-1,0,1])for(const control of [false,true]){
    const {q,s}=passage(city);
    const mode=control?2:1;
    fly(s,mode,speed,control);
    assert.equal(s.transfer.city,!city);
    assert.equal(s.pod.notes,511);
    assert.equal(s.pod.gold,mode===2?511:0);
    const to=coast(!city,q.book);
    assert.equal(C.crewSoundLand(to,s),true);
    const a=H(to),f=to.plane;
    assert.equal(a.ground,false);assert.equal(a.swim,false);
    assert.equal(f.speed,s.plane.speed);assert.equal(f.traveled,s.plane.traveled);
    assert.equal(f.airflow,s.plane.airflow);assert.equal(f.roll,s.plane.roll);
    assert.ok(a.vx*(city?-1:1)>0);
    assert.equal(C.crewSoundLand(to,s),false);
    const leg=q.book.air.sound.legs[+!city];
    assert.deepEqual(leg,{trips:1,best:s.t,most:9});
    assert.equal(q.book.air.sound.legs[+city].trips,0);
    assert.deepEqual(C.crewReadRecord(q.book).air.sound,q.book.air.sound);
    tick(to,{tap:K.fly});
    assert.equal(to.plane,null);assert.equal(H(to).glide,true);
 }
});
test('Holding Reply sings each phrase once, then a fresh press can improve it',()=>{
 for(const city of [false,true]){
    const {s}=passage(city);
    const notes=[];
    for(let n=0;!s.transfer&&n<18000;n++){
       const p=s.pod;
       const tap=p.range<6&&p.reply?.i===(city?8:0)&&p.gold===0?K.use:0;
       tick(s,{held:K.use,tap});
       if(p.reply?.at===s.t)notes.push([p.reply.i,p.reply.gold]);
    }
    assert.ok(s.transfer);
    const first=city?8:0;
    assert.equal(notes.length,10);
    assert.deepEqual(notes[0],[first,false]);
    assert.deepEqual(notes[1],[first,true]);
    assert.equal(new Set(notes.map(([i])=>i)).size,9);
    assert.equal(s.pod.gold,1<<first);
    assert.equal(s.pod.friends,7);
 }
});
test('Camera changes keep the plane in flight and manual steering can always leave Flight Film',()=>{
 const {s}=passage(false);
 for(const [tap,lens,guide] of [[K.lock,0,0],[K.fly,1,1],[K.lock,0,0],[K.fly,1,1],[K.fly,2,1],[K.lock,2,0],[K.fly,0,0]]){
    tick(s,{tap});
    assert.equal(s.pod.view,lens);assert.equal(s.plane.lock,guide);
    assert.equal(H(s).glide,false);
 }
});

test('Unanswered calls leave the airspace open and award no notes',()=>{
 const {s}=passage(false);
 fly(s,0,1);
 assert.equal(s.pod.notes,0);assert.equal(s.pod.gold,0);
 assert.equal(s.pod.city,true);assert.equal(s.transfer.city,true);
 assert.equal(s.book.air.sound.legs[1].trips,0);
 assert.equal(C.crewSoundLand(coast(false),s),false);
});
test('The return light puts you in the same frozen simulation, with the same clock and your new pilot',()=>{
 for(const city of [true,false]){
    const {s,q}=passage(city);
    const before=q.clock;
    tick(s,{tap:K.handoff});assert.equal(C.crewRole(H(s)),4);
    for(let i=0;i<65;i++)tick(s,{tap:i===40?K.sen:0});
    assert.equal(C.crewRole(H(s)),1);
    fly(s,1,1,false,2012);
    assert.equal(s.transfer.city,city);
    assert.ok(s.pod.notes&&s.pod.notes!==511);
    assert.equal(C.crewSoundLand(q,s),true);
    assert.equal(q.clock,before);assert.equal(q.transfer,null);
    assert.equal(C.crewRole(H(q)),1);
    assert.equal(q.hand,1);assert.equal(q.book.hand,1);
    for(const l of q.book.air.sound.legs)assert.equal(l.trips,0);
    assert.equal(q.book.air.sound.notes,s.pod.notes);
    tick(q,{});assert.equal(q.clock,before+1);
 }
});
test('No mission, hoop race or unpowered landing can strand a courier in the Sound',()=>{
 const {s}=passage(true);
 for(let i=0;i<120;i++)tick(s,{tap:i===27?K.fly:0});
 assert.ok(s.plane);assert.equal(H(s).glide,false);
 assert.equal(C.crewRoadSelect(s,3),false);
 assert.equal(C.crewNightBegin(s,2),false);
 assert.equal(C.crewSoundChart(s),false);
 assert.equal(s.plane.race,null);
 assert.ok(!s.plane.sky.mission);
});
test('Planning a race, patrol or free flight cancels a still unflown crossing',()=>{
 const q=coast(false);tick(q,{tap:K.fly});
 for(const route of [2,-1,0]){
    assert.equal(C.crewSoundChart(q),true);
    assert.ok(q.plane.runway);
    assert.ok(route===0?C.crewNightBegin(q,0):C.crewRoadSelect(q,route));
    assert.equal(q.plane.runway,null);
 }
});
test('The flock unlocks a permanent mount even when friends are met on different flights',()=>{
 const one=C.crewAirBook({sound:{notes:0b001011101},paint:C.CREW_PIPER});
 const two=C.crewAirBook({sound:{notes:0b100000000}});
 assert.equal(one.paint,0);
 assert.equal(C.crewLiveryApply({air:one},5),false);
 C.crewAirJoin(one,two);
 assert.equal(C.crewSoundChorus(one.sound.notes),7);
 assert.equal(C.crewLiveryApply({air:one},5),true);
 assert.equal(one.paint,C.CREW_PIPER);
 assert.equal(C.crewReadRecord(JSON.parse(JSON.stringify({air:one}))).air.paint,C.CREW_PIPER);
 assert.equal(C.crewAirBook({sound:{notes:0b111001111},paint:5}).paint,0);
 assert.equal(C.crewAirBook({sound:{notes:0,gold:511},paint:5}).paint,0);
});
test('Returning pilots can upgrade every call. The saddle and golden pattern are announced once per book',()=>{
 const {q,s}=passage(true);
 fly(s,1);
 assert.equal(s.pod.reward.gilt,false);
 const book=C.crewReadRecord(JSON.parse(JSON.stringify(s.book)));
 assert.ok(C.crewLiveryApply(book,C.CREW_PIPER));
 const second=passage(false,book);
 fly(second.s,2);
 assert.equal(second.s.pod.reward.gilt,true);
 assert.equal(second.s.book.air.paint,C.CREW_PIPER);
 assert.equal(second.s.book.air.sound.gold,511);
 const third=passage(true,second.s.book);
 fly(third.s,2);
 assert.equal(third.s.pod.reward,undefined);
 assert.equal(third.s.book.air.paint,C.CREW_PIPER);
 assert.equal(q.book.air.sound.gold,0);
});

test('Flawed records cannot forge a reply or score an unflown crossing',()=>{
 const clean=C.crewSoundBook({notes:2211,gold:511,legs:[{best:16,most:8},{trips:1.7,best:7}]});
 assert.deepEqual(clean,C.crewSoundBook());
 const a=C.crewReadRecord({air:{sound:{notes:73,gold:511,legs:[{trips:3,best:7200,most:3}]}}});
 const b=C.crewReadRecord({air:{sound:{notes:146,gold:2,legs:[{trips:2,best:5900,most:4}]}}});
 const merged=C.crewJoinBooks(a,b),l=merged.air.sound;
 assert.equal(l.notes,219);assert.equal(l.gold,75);
 assert.equal(C.crewSoundChorus(l.notes),7);
 assert.deepEqual(l.legs[0],{trips:3,best:5900,most:4});
 assert.deepEqual(C.crewJoinBooks(a,merged).air.sound,l);
});

/* Exercise the browser's actual ownership handoff. Replace the display
   and speaker only. Island snapshots, city actors and ledgers are live. */
const flow=readFileSync(new URL('../src/86_company_sound.js',import.meta.url),'utf8');
const shelf=readFileSync(new URL('../src/86_company.js',import.meta.url),'utf8');
const storeFunction=shelf.slice(shelf.indexOf('function crewStore('),shelf.indexOf('function openCompany('));
function transferDesk(slot,origin='title',launch=null){
 const game=boot('2026-12-25',C);
 const store=new Map(),events=[];
 const d={origin,part:'play',book:C.crewReadRecord({port:{visited:true,bells:17,sent:1}})};
 const sheet=()=>typeof slot==='function'?slot():slot;
 const keep=()=>{const s=structuredClone(game.snapshot());events.push(['island',s]);};
 const group=new Function('C','W','store','saved','saveRun','events',`"use strict";
    const {crewSoundStart,crewSoundDock,crewSoundLand,crewLead,crewCarbonBegin,crewPortBegin,crewCarbonSave,crewPortSave,crewKeepRecord}=C;
    const {quireLeave,quireStopReason,quireLanding,quireLink,quirePaper,P,STAT,trip,resetRun}=W;
    let clock=W.clock,journal=W.journal;
    const camera={near:.08,far:777,clearViewOffset(){}},said={},STEP=1/120;
    function freshJournal(){W.freshJournal();journal=W.journal;}
    function loadRun(s){const ok=W.loadRecord(s);clock=W.clock;journal=W.journal;return ok;}
    const saveDesk={enter:p=>events.push(['enter',p])};
    const begin=(...t)=>events.push(['begin',...t]);
    const crewChange=(d,part)=>{d.part=part;};
    const $=()=>({setAttribute(){}});
    const resume=()=>events.push(['resume']);
    const leaveCompany=()=>events.push(['exit']);
    const noop=()=>{},crewSilence=noop,crewResetHUD=noop,crewTakeStage=noop,crewReadyPortrait=noop,turnPage=noop,prepScene=noop;
    ${storeFunction}
    ${flow}
    return {advance:crewSoundTransfer,save:crewStore,back:crewSoundHome,occupied:crewSoundOccupied};
 `)(C,game,store,sheet,keep,events);
 if(launch)launch(d,group);
 else{d.q=C.crewPortBegin(d.book);leave(d.q);}
 group.advance(d);
 assert.ok(d.haven.port);assert.ok(d.q.pod);
 return {d,game,events,store,...group};
}
test('The title pier can turn around in midflight without opening or writing the island',()=>{
 const t=transferDesk(null);
 fly(t.d.q,1,1,true,2673);t.advance(t.d);
 assert.equal(t.d.origin,'title');assert.ok(t.d.q.port);
 assert.ok(t.d.q.plane.landfall.home);
 assert.ok(t.store.get(C.CREW_BOOK_KEY).air.sound.notes);
 assert.deepEqual(t.events,[]);
});
test('A live crossing opens a fresh adventure only on arrival, then defers the call until the first landing',()=>{
 const t=transferDesk(null);
 const {d,game,events}=t;
 assert.deepEqual(events,[]);
 fly(d.q,2,1);t.advance(d);
 assert.equal(d.origin,'play');assert.ok(d.q.plane);
 assert.equal(d.q.carbon.afterFlight.kind,'call');
 assert.equal(d.q.carbon.dialog,null);
 assert.deepEqual(events[0],['enter',{replace:true}]);
 const s=events.at(-1)[1];
 assert.equal(s.P.state,'ground');assert.equal(s.P.z,187);
 assert.ok(s.book.carbon.active);assert.ok(game.validRecord(s));
 tick(d.q,{tap:K.fly});
 let n=0;
 while(!d.q.carbon.dialog&&n++<3700)tick(d.q,{held:0});
 assert.equal(d.q.carbon.dialog?.kind,'call');
});
test('Landfall reads the latest island and the return records a flight without inventing a ferry trip',()=>{
 const a=boot('2026-12-25',C);
 let slot=structuredClone(a.snapshot());
 const t=transferDesk(()=>slot),{d,game,events}=t;
 a.P.matches=4;
 a.journal.carbon.visited=true;
 a.journal.carbon.won=7;a.journal.carbon.seen=7;
 a.journal.carbon.charge=72;
 slot=structuredClone(a.snapshot());
 fly(d.q,2,1);t.advance(d);
 assert.ok(d.q.carbon);
 assert.equal(d.q.carbon.ledger.won,7);
 assert.equal(game.P.matches,4);
 assert.equal(d.q.carbon.ink,72);
 assert.equal(d.q.carbon.afterFlight,undefined);
 const before=game.clock;
 C.crewSoundChart(d.q,true);
 for(let n=0;n<6000&&!d.q.transfer;n++)tick(d.q,{});
 assert.ok(d.q.transfer);
 t.advance(d);
 assert.ok(d.q.pod);assert.ok(d.haven.carbon);
 const waiting=game.clock;
 assert.ok(waiting>before);
 fly(d.q,1,1);t.advance(d);
 assert.ok(d.q.port);assert.ok(d.q.plane);
 assert.equal(game.clock,waiting);
 assert.equal(d.book.port.sent,1);assert.equal(d.book.port.bells,17);
 const last=events.filter(e=>e[0]==='island').at(-1)[1];
 assert.deepEqual(last.book.ferry,{trips:0,flights:1,away:true});
 assert.equal(last.book.carbon.active,false);assert.equal(last.P.state,'ground');assert.equal(last.P.matches,4);
 assert.ok(game.loadRecord(last));
 assert.deepEqual(game.journal.ferry,last.book.ferry);
 assert.equal(game.journal.carbon.won,7);
 assert.deepEqual(d.book.air.sound.legs.map(r=>r.most),[9,9]);
});
test('A dive, glider or riding save goes through its own resume without acquiring a party checkpoint',()=>{
 const skiff={P:{state:'sail',free:true},book:{}};
 const t=transferDesk(skiff),{d,events}=t;
 for(const slot of [skiff,{P:{state:'glide',free:true}},{P:{state:'ground',free:true},book:{deep:{active:true}}},
    {P:{state:'ground',free:true},heron:{fly:true}}])assert.ok(t.occupied(slot));
 fly(d.q,0,1);t.advance(d);
 assert.deepEqual(events,[['exit'],['begin',true,'adventure',false,true]]);
 assert.equal(d.q,null);
 assert.equal(t.store.get(C.CREW_BOOK_KEY).air.sound.legs[0].trips,1);
});
test('Pause and recall keeps the notes and the exact departure field',()=>{
 const t=transferDesk(null),{d}=t,old=d.haven;
 for(let i=0;i<1834;i++)tick(d.q,{held:K.use});
 assert.ok(d.q.pod.notes);
 d.part='rest';t.back(d);
 assert.equal(d.q,old);assert.equal(d.part,'play');assert.equal(d.haven,null);
 assert.equal(d.book.air.sound.legs[0].trips,0);
 assert.equal(d.q.transfer,null);assert.equal(d.q.plane.runway,null);
 assert.deepEqual(t.events,[]);
});

/* Follow the Crossing menu through the flight plan, guide, a pilot
   change, and a real takeoff. Only button artwork and audio are stubs. */
const readMenu=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const cityMenu=readMenu('86_company_city');
const boarding=cityMenu.slice(cityMenu.indexOf('function crewEnterPort('),cityMenu.indexOf('\n}',cityMenu.indexOf('function crewEnterPort('))+2);
const flightMenu=['83_company_airmail','83_company_airpost','83_company_sound','86_company_air','86_company_buttons'].map(readMenu).join('\n').split("\n$('crPage').addEventListener")[0];
function choosePilot(role){
 return (d,group)=>{
    Object.assign(d,{q:null,part:'hub',age:0,view:{eye:{}},book:C.crewReadRecord({port:{visited:!!(role%2)}})});
    const pages=[];
    const ui=new Function('C','companyDesk','crewStore','pages','padUI','touchUI',`"use strict";
       const {crewSoundChorus,crewCount,crewRole,crewLead,crewBio,crewFlightBegin,crewAirArrival,crewSoundChart,
          crewSoundBook,crewPortBegin,crewReadRecord,crewFlipHand,crewRemember,
          CREW_AIR_GUNS,CREW_LINERS,CREW_NIGHT_INDEX,CREW_NIGHT_JOBS,CREW_SOUND_VOICES,CREW_SOUND_SHORES,
          CREW_SOUND_PLAN,CREW_SOUND_FULL}=C;
       const mode='company',AC=null,CALM=false;
       const blank=()=>'',empty=()=>false;
       const startSound=blank,crewChime=blank,crewSilence=blank,crewResetHUD=blank,crewTakeStage=blank,crewReadyPortrait=blank;
       const crewThreadCommand=empty,crewPortCommand=empty,saved=empty,crewSoundOccupied=empty;
       const crewFaceArt=blank,crewIcon=blank,crewStyle=blank,crewLetters={},crewPrompts={},CREW_FLIGHT_NAMES={};
       const crewButton=(key,label)=>'['+key+']'+label,crewPrime=crewButton;
       const crewChange=(d,part)=>{d.part=part;if(part==='airmail')pages.push(crewAirSheet(d))};
       ${boarding}
       ${flightMenu}
       return {open:()=>crewAirDesk(companyDesk,false,true),action:crewCommand};
    `)(C,d,group.save,pages,role%3===1,role%3===2);
    ui.open();
    assert.match(pages.at(-1),/\[flightguide\]/);
    ui.action('flightguide');
    assert.ok(pages.at(-1).includes('[pilotread-'+role+']'));
    ui.action('pilotread-'+role);
    const menu=pages.at(-1);
    assert.doesNotMatch(menu,/undefined|NaN|Reply · Reply/);
    assert.ok(menu.includes('[flywith]Choose '+C.CREW_ROSTER[role].name));
    assert.equal(C.crewRole(H(d.airShow)),role);
    ui.action('flywith');ui.action('depart');
    assert.equal(d.part,'play');
    assert.ok(d.q.port&&d.q.plane.runway);
    assert.equal(C.crewRole(H(d.q)),role);
    for(let i=0;i<7400&&!d.q.transfer;i++)tick(d.q,{y:1});
    assert.ok(d.q.transfer?.ocean);
 };
}
test('All eight pilots can sign the Crossing log, fly out of the city and take the same seat over Quire',()=>{
 for(let role=0;role<8;role++){
    const t=transferDesk(null,'title',choosePilot(role));
    assert.equal(C.crewRole(H(t.d.q)),role);
    fly(t.d.q,1,1);t.advance(t.d);
    assert.ok(t.d.q.carbon&&t.d.q.plane);
    assert.equal(C.crewRole(H(t.d.q)),role);
 }
});

test('Piper on landing and the start of Midnight Run reach both the prompt and live text on every control scheme',()=>{
 const hud=readMenu('83_company_hud'),sound=readMenu('83_company_sound_hud');
 for(const [pad,touch,hint] of [[false,false,'C'],[false,true,'Flight plan'],[true,true,'LT+LS']]){
    const boxes={crLive:{},crPrompt:{}},d={age:12,overlay:{}};
    const tell=new Function('C','padUI','touchUI','$',`"use strict";
       const {crewLead,crewCharacter,crewCount,CREW_SOUND_SHORES}=C;
       const crewThreadTell=()=>false,crewTime=()=>'',crewFlightTell=(...args)=>crewSoundTell(...args);
       ${hud.slice(hud.indexOf('function crewSay('),hud.indexOf('function crewHUD('))}
       ${sound.slice(0,sound.indexOf('function crewSoundRibbon('))}
       return crewTell;
    `)(C,pad,touch,id=>boxes[id]);
    const q=coast(false);
    for(const gilt of [false,true]){
       q.plane={landfall:{notes:511,reward:{gilt}}};
       tell(d,q,{type:'landfall',city:true});
       assert.ok(boxes.crPrompt.textContent.includes(gilt?'golden wings':'Piper unlocked'));
       assert.equal(boxes.crPrompt.textContent.split('·')[1].trim(),hint);
       assert.match(boxes.crLive.textContent,/Welcome to/);
    }
    d.age+=10;q.plane=null;
    tell(d,q,{type:'raceOn'});
    assert.match(boxes.crPrompt.textContent,/Beat 2:00/);
    assert.match(boxes.crLive.textContent,/Wings of Dawn/);
 }
});
