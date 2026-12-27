import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot();
const src=name=>fs.readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
// Use the game's own commands to equip each weapon. No HTML parser,
// browser profile or test-specific equipment code runs in a match.
function menu(book,device=0){
 const d={part:'hub',origin:'title',book,card:0,chosen:0,trialHand:book.hand,trialFront:book.front,
    q:null,view:{field:C.crewCourt(23.7)},trialArms:[...book.arms,...book.otherArms],manual:0};
 const deps={...C,crewResetHUD(){},crewReadyPortrait(){},muted:true,padUI:device===1,touchUI:device===2,companyDesk:d,mode:'company',
    crewChime:(key,i)=>assert.ok(Number.isInteger(i)&&i>=0&&i<4),
    crewUnpause:d=>{d.part='play';d.suspended=false;},
    crewStore:d=>{d.saved=C.crewReadRecord(JSON.parse(JSON.stringify(d.book)));},
    crewChange:(d,part)=>{d.part=part;}};
 const city=src('86_company_city'),buttons=src('86_company_buttons');
 const keys=src('83_company_hud');
 const code=['83_company_art','83_company_gliders','86_company_gliders','83_company_airmail','83_company_airpost','86_company_air','83_company_skylark','83_company_aster','83_company_archive','83_company_saddle','83_company_thread','86_company_thread','83_company_menu','83_company_alba','83_company_guide','83_company_mail'].map(src)
    .concat(keys.slice(0,keys.indexOf('function crewInstallHUD(')),city.slice(city.indexOf('function crewPortCommand('),city.indexOf('addEventListener(')),
       city.slice(city.indexOf('function crewRefit('),city.indexOf('function crewPortLaundry(')),
       buttons.slice(0,buttons.indexOf("$('crPage').addEventListener("))).join('\n');
 const api=new Function(...Object.keys(deps),'"use strict";\n'+code+
    '\nreturn {air:crewAirSheet,airClose:crewAirClose,do:crewCommand,pair:crewThreadCard,start:crewThreadCast,read:crewThreadKeys,finish:crewThreadResult,ride:crewSaddleCard,arts:crewSaddleArsenal,hub:crewHubCard,circle:crewAlbaCard,rain:crewAlbaHelpCard,intro:crewIntroCard,rest:crewRestCard,gliders:crewGliderCard,ward:crewRosterCard,guide:crewGuideCard,book:crewPagesCard,result:crewResultCard,mail:crewMailCard,practice:crewPracticeCard};')(...Object.values(deps));
 return {d,api};
}
test('the wardrobe, move guide and partner page name all eight couriers on each control scheme',()=>{
 for(const device of [0,1,2]){
    const {d,api}=menu(C.crewReadRecord(),device);
    api.do('party');
    for(const [i,h] of C.CREW_ROSTER.entries()){
       api.do('hero-'+i);api.do('weapons');
       const card=api.ward(d);
       assert.ok(card.includes(C.CREW_ROSTER[i^4].name));
       for(const [name] of h.arms)assert.ok(card.includes(name),name);
       api.do('moves');
       const moves=api.ward(d);assert.ok(moves.includes(h.skill)&&moves.includes(h.finish));
       api.do('lead');
       assert.equal(C.crewActorRole(d.saved.hand,d.saved.front),i);
       assert.equal(C.crewActorRole(d.trialHand,d.trialFront),i);
    }
    api.do('guide-3');const guide=api.guide(d);
    assert.ok(guide.includes(['Press Z','D-pad','portrait'][device]));
    for(const s of C.CREW_DUETS)assert.ok(guide.includes(s));
    const page=api.practice(d);
    for(const l of C.CREW_LABS)assert.ok(page.includes(l.title));
    assert.ok(page.includes('33 stitches'));
 }
});
test('the campaign preview, unlock, paired equip buttons and reload agree on all twelve court prizes',()=>{
 const book=C.crewReadRecord(),{d,api}=menu(book);
 for(let id=0;id<8;id++){
    d.page=id;
    const preview=api.book(d),q=d.q=C.crewSeries(book,C.crewBoutInfo('page',id));
    q.outcome='won';q.real=415;C.crewScoreBook(book,q);
    d.part='result';
    const first=api.result(d),gifts=C.crewArmGifts(...q.recorded.prize);
    assert.equal(gifts.length,id<4?2:1);
    for(const [j,[i,k]] of gifts.entries()){
       const title=C.CREW_ROSTER[i].arms[k][0];
       assert.ok(preview.includes(title)&&first.includes(title),title);
       assert.ok(first.includes('data-cr="claim-'+j+'"'));
       api.do('claim-'+j);
       assert.equal(C.crewRoleArm(d.saved,i),k);
       assert.ok(api.result(d).includes('Equipped'));
    }
    const state=JSON.stringify(book);api.do('claim-90');assert.equal(JSON.stringify(book),state);
 }
 assert.equal(C.crewArmCount(d.saved,true),24);
});
test('a returned letter equips either heirloom immediately and keeps both across the next landing',()=>{
 for(let id=0;id<4;id++){
    const book=C.crewReadRecord({hand:id%2?15:0,port:{sent:1<<id}});
    const {d,api}=menu(book);
    const q=d.q=C.crewPortBegin(book);
    d.part='mail';d.reading=2;q.port.dialog={kind:'return',id};
    for(const j of [1,0]){
       const role=id+4*j,h=C.CREW_ROSTER[role],card=api.mail(d);
       assert.ok(card.includes(h.arms[3][0]));
       assert.ok(card.includes('data-cr="prize-'+j+'"'));
       api.do('prize-'+j);
       assert.equal(q.roster[role].arm,3);
       assert.equal(d.trialArms[role],3);
       assert.equal(C.crewRoleArm(d.saved,role),3);
    }
    const resumed=C.crewPortBegin(d.saved);
    assert.equal(resumed.heroes[id].arm,3);
    assert.equal(resumed.reserve[id].arm,3);
 }
});

test('the rescue badge, epilogue and instructions agree across keyboard, controller and touch',()=>{
 for(let device=0;device<3;device++){
    const b=C.crewReadRecord();
    const {d,api}=menu(b,device);
    assert.match(api.hub(d),/data-cr="hart-0"/);
    const q=d.q=C.crewSeries(b,C.crewBoutInfo('hart',0));
    d.reading=2;d.part='intro';
    assert.match(api.intro(d),/Rescue Aster/);
    assert.match(api.rest(d),[/press Z/,/D-pad/,/your active portrait/][device]);
    q.outcome='won';
    assert.match(api.intro(d),/follow me/);
    b.hart.rows[0][1].flags=1;b.hart.rows[0][1].clears=1;
    d.part='hub';
    assert.match(api.hub(d),/data-cr="hart-1"/);
 }
});

test('The saddle and its eight riding arts use each player’s controls and keep the follow setting',()=>{
 for(const device of [0,1,2]){
    const b=C.crewReadRecord(),{d,api}=menu(b,device);
    d.q=C.crewPortBegin(b);d.q.port.dialog=null;d.part='antlers';
    assert.match(api.ride(d),/Answer the bell/);
    assert.match(api.rest(d),/Rescue Aster/);
    b.hart.rows[0][1].flags=1;b.hart.rows[0][1].clears=1;
    C.crewSaddle(d.q);
    assert.match(api.rest(d),/Ride with Aster/);
    assert.match(api.ride(d),[/<b>B<\/b>/,/<b>LT\+RS<\/b>/,/<b>Stag<\/b>/][device]);
    assert.match(api.ride(d),/Four-duet rematch/);
    api.do('companyStay');
    assert.ok(d.saved.hart.stay);
    assert.match(api.ride(d),/Let Aster follow/);
    api.do('ridingarts');assert.equal(d.part,'ridingarts');
    const guide=api.arts(d);
    for(const hand of C.CREW_MOUNTED)assert.ok(guide.includes(hand.name)&&guide.includes(hand.note));
    assert.match(guide,[/press Z/,/D-pad/,/active portrait/][device]);
 }
});

test('the post office keeps separate records for each level, and Aster can stow the wings on any device',()=>{
 for(const device of [0,1,2]){
    const b=C.crewReadRecord({hart:{rows:[[{flags:1,clears:1}]]},port:{visited:true,archive:{
       clears:1,duels:[0,3475,0],sprints:[0,14400,0],flags:34
    }}});
    const {d,api}=menu(b,device);
    d.q=C.crewPortBegin(b);d.q.port.dialog={kind:'archive',id:0};d.reading=0;d.part='mail';
    const ledger=api.mail(d);
    for(const needle of ['0:28.95','2:00.00','Midnight Run','Board Octavo','Archive medals','Echo'.toLowerCase()])assert(ledger.includes(needle));
    assert(ledger.includes(['tap Z','D-pad','portrait'][device]));
    d.part='antlers';
    assert(!b.hart.foldWings&&!api.ride(d).includes('companyWings'));
    api.do('companyWings');assert(!b.hart.foldWings);
    b.port.archive.sprints[1]--;
    assert(api.ride(d).includes('Stow dawn wings'));
    api.do('companyWings');
    assert(d.saved.hart.foldWings&&api.ride(d).includes('Wear dawn wings'));
    api.do('companyWings');assert(!d.saved.hart.foldWings);
 }
});

test('Needle Point choices dispatch the right couriers, control guide, difficulty, and best score for each seat',()=>{
 for(const device of [0,1,2]){
    const book=C.crewReadRecord(),{d,api}=menu(book,device);
    const before=[book.level,book.front,book.hand];
    assert.match(api.hub(d),/The Red Thread/);
    d.part='thread';d.duet={first:0,second:1,person:false,level:1,hand:0,origin:'Mount Quire'};
    api.start(d);api.do('threadlevel');api.do('duo-1');
    assert.equal(d.q.level,2);assert.ok(d.q.thread.person);
    const seen=new Set();
    for(let i=0;i<6;i++){
       api.do('seat-1');
       for(let k=0;k<6;k++){
          api.do('seat-3');
          const a=C.crewThreadPlayer(d.q,0),b=C.crewThreadPlayer(d.q,1);
          seen.add(C.crewRole(b));assert.notEqual(a.slot,b.slot);
          const text=api.pair(d);
          assert.ok(text.includes(C.crewBio(a).name));assert.ok(text.includes(C.crewBio(b).name));
          assert.match(text,/Begin rescue/);assert.match(text,/Tempest/);
       }
    }
    assert.equal(seen.size,8);
    api.do('threadkeys');assert.equal(d.part,'threadkeys');
    assert.match(api.read(d),/Enter/);assert.match(api.read(d),/On Tempest/);
    d.part='thread';api.do('duo-0');assert.ok(!d.q.thread.person);
    assert.doesNotMatch(api.read(d),/<th>P2/);
    Object.assign(book.thread.rows[1][2],{best:4800,flags:5,clears:1});
    assert.doesNotMatch(api.pair(d),/Play again/);
    api.do('duo-1');assert.match(api.pair(d),/Play again/);
    assert.match(api.pair(d),/0:40/);
    assert.deepEqual([book.level,book.front,book.hand],before);
 }
});

test('the same air desk explains takeoff and flight for each control scheme on the city pause screen',()=>{
 for(const [i,guide] of ['Space / K','A / Y','Climb / Dive'].entries()){
    const {d,api}=menu(C.crewReadRecord({port:{visited:true}}),i);
    assert.match(api.hub(d),/Fly the Skylark/);
    d.q=C.crewPortBegin(d.book);d.part='rest';
    assert.ok(api.rest(d).includes('Fly the Skylark'));
    d.part='airmail';
    assert.ok(api.air(d).includes(guide)&&api.air(d).includes('Take off'));
    assert.ok(C.crewFlightBegin(d.q));
    assert.ok(api.air(d).includes('Resume flight'));
    assert.match(api.rest(d),/Flight plan/);
    api.do('night');assert.match(api.air(d),/Start patrol/);
    api.do('night-1');assert.match(api.air(d),/Fly escort/);
    api.do('flightguide');
    const role=C.crewRole(C.crewLead(d.q));
    for(const [i,gun] of C.CREW_AIR_GUNS.entries()){
       api.do('pilotread-'+i);
       const guide=api.air(d);
       for(const key of ['name','action','finale'])assert.ok(guide.includes(gun[key]));
       assert.equal(C.crewRole(C.crewLead(d.q)),role);
       assert.ok(guide.includes('Return to flight plan'));
    }
 }
});

test('hangar previews respect lock conditions and preserve a held flight and pilot',()=>{
 for(const mode of [0,1,2]){
    const book=C.crewReadRecord({port:{visited:true}});
    const {d,api}=menu(book,mode);
    d.part='airmail';d.q=C.crewPortBegin(book);
    C.crewFlightBegin(d.q);C.crewNightBegin(d.q,2);
    const f=d.q.plane;
    api.do('night-2');assert.match(api.air(d),/Challenge the Index|Resume fight/);
    const text=api.air(d),lead=C.crewLead(d.q);
    assert.ok(text.includes('Hangar'));
    const before=JSON.stringify(d.q.book),age=f.age;
    api.do('hangar');
    for(let i=1;i<5;i++){
       api.do('dye-'+i);api.do('wearair');
       assert.equal(d.view.samplePaint,i);
       assert.equal(d.airDye,i);
       assert.match(api.air(d),new RegExp(C.CREW_LIVERIES[i].title));
       assert.ok(api.air(d).includes(C.CREW_LIVERIES[i].goal));
       assert.equal(d.saved,undefined);
    }
    api.airClose(d);
    assert.equal(d.view.samplePaint,null);
    assert.equal(api.air(d),text);
    assert.equal(JSON.stringify(d.q.book),before);
    const record={clears:1,flags:1,best:2902};
    Object.assign(book.air.night[2][1],record);
    api.do('hangar');api.do('dye-3');
    assert.ok(api.air(d).includes('Fit Midnight'));
    api.do('wearair');
    assert.equal(d.saved.air.paint,3);
    assert.equal(d.q.book.air.paint,3);
    assert.equal(d.q.plane,f);assert.equal(f.age,age);
    assert.equal(C.crewLead(d.q),lead);
    assert.equal(d.airDye,null);assert.equal(d.view.samplePaint,null);
    assert.equal(d.airPlan,C.CREW_NIGHT_INDEX+2);
 }
});
test('a preview at the pier can be rotated and discarded without painting the stored plane',()=>{
 const book=C.crewReadRecord({});
 const {d,api}=menu(book);
 d.part='airmail';d.airShow=C.crewAirArrival(C.crewReadRecord(book));
 api.do('hangar');api.do('dye-4');api.do('lookair-2');
 assert.equal(d.airLens,2);
 assert.equal(d.view.samplePaint,4);
 api.airClose(d);
 assert.equal(d.view.samplePaint,null);
 assert.equal(d.airShow.book.air.paint,0);
 assert.equal(d.book.air.paint,0);
});

test('a party can refit an owned canopy on either control surface, but a distant workshop keeps its stock',()=>{
 for(const device of [0,1,2]){
    const {d,api}=menu(C.crewReadRecord({port:{visited:true},pleat:{lit:15,gliders:9,wing:4}}),device);
    d.age=0;d.q=C.crewPortBegin(d.book);d.part='rest';d.suspended=true;
    assert.match(api.rest(d),/data-cr="gliders"/);
    api.do('gliders');
    assert.equal(d.part,'gliders');assert.equal(d.workbench.key,4);
    assert.ok(api.gliders(d).includes(['Space','>A<','Jump'][device]));
    api.do('pattern-2');
    assert.match(api.gliders(d),/striped awning/);
    api.do('wingfit');assert.equal(d.part,'gliders');
    assert.equal(d.book.pleat.wing,4);
    api.do('pattern-1');
    assert.match(api.gliders(d),/Equip glider/);
    api.do('wingflip');assert.ok(d.workbench.tilt<0);
    api.do('wingfit');
    assert.equal(d.part,'play');
    assert.equal(d.saved.pleat.wing,1);
    assert.equal(d.saved.pleat.gliders,9);
 }
});

test('the controls follow the equipped wing, current street and unlocked midair prompt',()=>{
 for(const device of [0,1,2]){
    const book=C.crewReadRecord({pleat:{lit:15,gliders:15,wing:3,rounds:[{best:4701,flags:7,clears:1}]}});
    const {d,api}=menu(book,device);
    d.q={pleat:{}};
    const visit=api.guide(d);
    for(const part of ['Rain garden','Fold the street','Open the harbour chart'])assert.ok(visit.includes(part));
    assert.ok(!visit.includes('Air LS')&&!visit.includes('Call Aster after the rescue'));
    if(device===1)assert.ok(visit.includes('LT + LS')&&!visit.includes('LT + A'));
    d.q={port:{}};
    const port=api.guide(d);
    if(device===1)assert.ok(port.includes('Air LS')&&port.includes('LT + A'));
    assert.ok(port.includes('Rain garden')&&!port.includes('Fold the street'));
    d.q={lab:true};
    assert.ok(!api.guide(d).includes('Rain garden'));
 }
});

test('the sky duel opens with eight distinct leads and a device-specific explanation of the reward',()=>{
 for(const device of [0,1,2]){
    const {d,api}=menu(C.crewReadRecord(),device);
    assert.match(api.hub(d),/data-cr="crane"/);
    d.crane={parked:{from:'hub'},hand:0,lead:0,level:1,mail:{}};
    const guide=api.rain(d);
    assert.ok(guide.includes(['WASD','D-pad','Portrait'][device]));
    assert.ok(guide.includes('Storm relay'));
    for(let i=0;i<8;i++){
       d.crane.hand=i>=4?15:0;d.crane.lead=i%4;
       const screen=api.circle(d);
       assert.ok(screen.includes('<b>'+C.CREW_ROSTER[i].name+'</b>'));
       assert.equal(screen.match(/data-cr="rainlead-/g).length,8);
       assert.ok(!screen.includes('undefined'));
    }
 }
});
