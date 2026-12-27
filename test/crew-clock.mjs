import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY;
const code=['86_company_clock','86_company_input','86_company_pads'].map(f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8')).join('\n');

function stage(pad=null,duet=false,flight=false){
 let now=0,previous=0;
 const tape=[],handlers={};
 const node={classList:{add(){},remove(){}},style:{},querySelectorAll(){return [];},
    firstElementChild:{firstElementChild:{style:{removeProperty(){}}}},
    setPointerCapture(){},addEventListener:(id,f)=>{handlers[id]=f;}};
 const q=flight?C.crewPortBegin(C.crewReadRecord({port:{visited:true}})):C.crewNew({hand:15,pos:{z:2.35},foes:[['dummy',0,0]]});
 if(duet)C.crewThreadJoin(q,1,true);
 const d={q,part:'play',carry:0,view:{eye:{yaw:0,pitch:0}}};
 const deps={mode:'company',companyDesk:d,CREW_KEY:K,CREW_TAGS:C.CREW_TAGS,
    crewSeriesStep:(state,control)=>{tape.push({...control});C.crewSeriesStep(state,control);},
    crewRainStreet:C.crewRainStreet,crewClear:C.crewClear,crewLead:C.crewLead,$:()=>node,document:{addEventListener(){}},performance:{now:()=>now},
    muted:true,AC:null,padUI:!!pad,touchUI:true,lookSpeed:1,controller:{frame:pad},PAD:{x:1,a:2,up:4,right:8},
    padAim:x=>x,crewPan(){},innerWidth:960,innerHeight:540,clamp:(x,a,b)=>Math.max(a,Math.min(x,b))};
 const padSource=fs.readFileSync(new URL('../src/88_controller.js',import.meta.url),'utf8');
 const base=new Function(padSource+'\nreturn {freshPad,padFrame,PAD}')();
 if(flight)Object.assign(deps,base,{crewEntrance:()=>false});
 if(duet)Object.assign(deps,base,{crewRest:d=>{d.part='rest';a.crewDropHands(d);},crewSay:()=>{}});
 const a=new Function(...Object.keys(deps),code+'\nreturn {crewHandle,crewKeyDown,crewKeyUp,crewPadFrame,crewDriveClock,crewDropHands,crewDuoPads}')(...Object.values(deps));
 d.controls=a.crewHandle();
 function key(t,key,pressed=true,repeat=false){
    now=t;
    const fn=pressed?a.crewKeyDown:a.crewKeyUp;
    fn({code:key,timeStamp:t,preventDefault(){},repeat});
 }
 function pointer(t,type,id,move=null,kind='touch',x=550,y=318,button=0,peer='0'){
    now=t;
    const hit=move?{...node,dataset:{move,peer}}:null;
    handlers[type]({target:{closest:selector=>selector==='[data-move]'?hit:null},clientX:x,clientY:y,
       button,pointerId:id,pointerType:kind,timeStamp:t,preventDefault(){}});
 }
 function frame(end){
    now=end;a.crewDriveClock(d,q,Math.min(.1,(now-previous)*.001));previous=now;
 }
 return {q,d,tape,key,pointer,frame,PAD:base.PAD,reset:()=>a.crewDropHands(d),
    pad:f=>a.crewPadFrame(f,.01,false),pads:(t,devices)=>{now=t;a.crewDuoPads(d,devices,t);}};
}
test('a punch and a handoff 75 ms apart earn the same duet at 10, 20, 30, 60 and 120 fps',()=>{
 const shots=[];
 for(const count of [12,6,4,2,1]){
    const {q,tape,key,frame}=stage();
    const events=[[1,'KeyJ'],[38,'KeyJ',false],[76,'KeyZ'],[96,'KeyZ',false]];
    for(let tick=count;tick<=120;tick+=count){
       const now=tick*(1000/120);
       while(events.length&&events[0][0]<=now)key(...events.shift());
       frame(now);
    }
    assert.equal(q.stats.duets,1,'missing the punch on '+count+' steps');
    assert.equal(q.stats.switches,1);
    assert.equal(tape.findIndex(s=>s.tap&K.cut),0);
    assert.equal(tape.findIndex(s=>s.tap&K.handoff),9);
    shots.push(q.stats.damage);
 }
 assert.equal(new Set(shots).size,1);
});
test('the other order cannot score a duet and releasing a key cannot repeat it',()=>{
 const {q,key,frame,tape}=stage();
 key(1,'KeyZ');key(12,'KeyZ',true,true);key(30,'KeyZ',false);
 key(76,'KeyJ');key(96,'KeyJ',false);
 frame(100);for(let i=2;i<=10;i++)frame(100*i);
 assert.equal(q.stats.duets,0);
 assert.equal(tape.filter(s=>s.tap&K.handoff).length,1);
 assert.equal(tape.filter(s=>s.tap&K.cut).length,1);
});
test('short movement, a mouse click and a tap across two fingers stay independent',()=>{
 const {tape,key,pointer,frame}=stage();
 key(2,'KeyW');
 pointer(5,'pointerdown',9,null,'mouse');
 pointer(16,'pointerdown',5,'heavy');pointer(27,'pointerdown',7,'skill');
 pointer(37,'pointerup',9,null,'mouse');key(49,'KeyW',false);
 pointer(75,'pointercancel',7,'skill');pointer(78,'lostpointercapture',7,'skill');
 pointer(96,'pointerup',5,'heavy');
 frame(100);
 assert.equal(tape.length,12);
 assert.equal(tape[0].y,1);assert.equal(tape.at(-1).y,0);
 assert.equal(tape[3].held,K.cut|K.heavy|K.skill);
 assert.equal(tape[5].held,K.heavy|K.skill);
 assert.equal(tape[10].held,K.heavy);
 assert.equal(tape[11].held,0);
 assert.equal(tape.filter(s=>s.tap&K.skill).length,1);
});
test('a display frame with no battle step keeps its tap, while a pause clears it',()=>{
 const {tape,key,frame,reset}=stage();
 key(1,'KeyZ');key(2,'KeyZ',false);frame(4);
 assert.equal(tape.length,0);
 frame(11);assert.equal(tape[0].tap,K.handoff);
 key(12,'KeyE');reset();frame(100);
 assert.ok(tape.slice(1).every(s=>!s.tap&&!s.held));
});
test('an analog stick, a gamepad pulse and a keyboard strike coexist without double taps',()=>{
 const {tape,key,pointer,frame,pad}=stage({held:1,sx:.25,sy:.5});
 pointer(2,'pointerdown',2,null,'touch',115,240);
 pointer(14,'pointermove',2,null,'touch',193,240);
 pad({tap:4,held:1});key(50,'KeyE');key(72,'KeyE',false);
 pointer(81,'pointerup',2,null,'touch',193,240);
 frame(100);
 assert.ok(tape.every(s=>s.held&K.cut));
 assert.equal(tape[3].x,1);assert.equal(tape.at(-1).x,.25);
 assert.equal(tape.filter(s=>s.tap&K.handoff).length,1);
 assert.equal(tape.filter(s=>s.tap&K.skill).length,1);
});
test('an input storm stays bounded and cannot erase a button edge',()=>{
 const {d,tape,pointer,frame}=stage();
 pointer(0,'pointerdown',1,'jump');pointer(9,'pointerup',1,'jump');
 pointer(10,'pointerdown',2,null,'touch',90,220);
 for(let i=1;i<520;i++)pointer(10+i*3,'pointermove',2,null,'touch',90+i%40,215);
 assert.ok(d.controls.strokes.length<=64);
 frame(1600);assert.equal(tape.length,12);
 assert.equal(tape.filter(s=>s.tap&K.jump).length,1);
});

test('Flashpoint and Piston cross can follow every recovery point in a full pressure string',()=>{
 for(const key of [K.skill,K.heavy])for(let wait=0;wait<=160;wait++){
    const q=C.crewSeries(C.crewReadRecord({level:1}),C.crewBoutInfo('lab',6));
    let ready=null;
    for(let i=0;i<740&&!(q.lesson.flags&2);i++){
       const a=C.crewLead(q),o=q.foes[0];
       if(ready==null&&a.pips===6)ready=i;
       C.crewSeriesStep(q,{yaw:C.crewYaw(a,o),y:C.crewGap(a,o)>o.r+1.31?1:0,
          held:K.cut,tap:ready!=null&&i===ready+wait?key:0});
    }
    assert.equal(q.lesson.flags&3,3,(key===K.skill?'Flashpoint':'Piston cross')+' after '+wait+' steps');
    assert.equal(q.stats.casts[0],key===K.skill?1:0);
 }
});
test('a buffered strike belongs to one recovery and does not survive a dodge, tag or handoff',()=>{
 for(const cancel of [0,K.evade,K.sen,K.handoff]){
    const {q}=stage();
    C.crewSeriesStep(q,{tap:K.cut,held:K.cut});
    C.crewSeriesStep(q,{tap:K.skill});
    assert.ok(q.queue.find(v=>v.after===C.crewLead(q).action.num));
    for(let i=0;i<170;i++)C.crewSeriesStep(q,{tap:i===9?cancel:0});
    assert.equal(q.stats.casts.reduce((a,b)=>a+b,0),cancel?0:1);
    assert.equal(q.queue.length,0);
 }
});
test('every member can buffer a skill through a final basic swing, including the slow anchor',()=>{
 for(let role=0;role<8;role++){
    const q=C.crewNew({hand:role<4?0:15,front:role%4,pos:{z:2.35},foes:[['dummy',0,0]]});
    const a=C.crewLead(q),key=C.CREW_NAMES[C.CREW_CHAIN[role]-1];
    C.crewBegin(q,a,key);
    C.crewSeriesStep(q,{tap:K.skill});
    const move=C.crewFormOf(a);
    while(q.real<340&&q.stats.casts[a.slot]===0)C.crewSeriesStep(q,{held:K.cut});
    assert.equal(q.stats.casts[a.slot],1,C.crewBio(a).name);
    assert.equal(a.action.key,'skill');
    assert.ok(q.t>=move.open);
 }
});
test('two keyboard timelines keep distinct tap, release and direction at low display rates',()=>{
 const s=stage(null,true);
 s.key(9,'ArrowRight');s.key(16,'KeyA');s.key(22,'KeyN');
 s.key(31,'KeyJ');s.key(45,'KeyJ',false);
 s.key(53,'ShiftRight');s.key(65,'KeyN',false);
 s.key(69,'KeyM');s.key(78,'ArrowRight',false);
 s.frame(83.334);
 assert.equal(s.tape.length,10);
 assert.deepEqual(s.tape.map(v=>v.x),[0,-1,-1,-1,-1,-1,-1,-1,-1,-1]);
 assert.deepEqual(s.tape.map(v=>v.partner.x),[0,1,1,1,1,1,1,1,1,0]);
 assert.deepEqual(s.tape.map(v=>v.partner.tap).filter(Boolean),[K.cut,K.jump,K.heavy]);
 assert.deepEqual(s.tape.map(v=>v.tap).filter(Boolean),[K.cut]);
 assert.equal(s.tape[6].partner.held,K.jump|K.cut);
 assert.equal(s.tape[6].held,0);
 s.key(84,'Enter');s.key(85,'KeyF');s.frame(87);
 s.frame(100);
 assert.equal(s.tape.filter(e=>e.tap&K.use).length,1);
 assert.equal(s.tape.filter(e=>e.partner.tap&K.use).length,1);
 s.reset();s.frame(123);
 assert.equal(s.tape.at(-1).partner.held|s.tape.at(-1).held,0);
});
const twoPad=(x=0,...buttons)=>({mapping:'standard',connected:true,axes:[x,0,0,0],
 buttons:Array.from({length:16},(_,k)=>({pressed:buttons.includes(k)}))});
test('a single controller takes the second end and a late second pad leaves it there',()=>{
 const s=stage(null,true);
 s.pads(1,[null,twoPad()]);s.frame(10);
 s.pads(13,[null,twoPad(.74,2)]);
 s.key(17,'KeyK');s.frame(30);
 assert.ok(s.tape.some(e=>e.partner.tap&K.cut));
 assert.equal(s.tape.at(-1).held,K.heavy);
 assert.equal(s.tape.at(-1).partner.held,K.cut);
 s.pads(36,[twoPad(-.81,15),twoPad(.94,12)]);s.frame(41);
 assert.deepEqual(s.d.dual.indices,[0,1]);
 s.frame(61);
 assert.ok(s.tape.at(-1).partner.x>.8&&s.tape.at(-1).x<-.68);
 assert.ok(s.tape.some(e=>e.tap===K.next&&e.partner.tap===K.handoff));
 s.pads(70,[twoPad(-.39),null]);
 assert.equal(s.d.part,'rest');assert.equal(s.d.dual,null);
 assert.equal(s.q.thread.other.controls.held,0);
});
test('entering play with two controllers waits for neutral before accepting the next press',()=>{
 const s=stage(null,true);
 s.pads(1,[twoPad(0,0),twoPad()]);s.frame(19);
 assert.ok(s.tape.every(x=>!x.held&&!x.partner.held));
 s.pads(21,[twoPad(),twoPad(0,3)]);s.frame(33);
 s.pads(37,[twoPad(0,0),twoPad(0,3)]);s.frame(73);
 assert.equal(s.tape.filter(x=>x.tap&K.jump).length,1);
 assert.equal(s.tape.filter(x=>x.partner.tap&K.heavy).length,1);
 assert.equal(s.tape.at(-1).partner.held,K.heavy);
});

test('touching both portrait columns trades partners independently, with no stale touch on a cancel',()=>{
 const s=stage(null,true),q=s.d.q;
 for(const i of [0,1])s.pointer(15+i,'pointerdown',11+i,'handoff','touch',351,90,0,''+i);
 for(const i of [0,1])s.pointer(44+i,'pointercancel',11+i);
 s.frame(83);
 assert.equal(s.tape.filter(f=>f.tap&K.handoff).length,1);
 assert.equal(s.tape.filter(f=>f.partner.tap&K.handoff).length,1);
 assert.equal(s.d.controls.partner.fingers.size,0);
 assert.equal(s.d.controls.fingers.size,0);
 assert.equal(C.crewRole(C.crewThreadPlayer(q,0)),0);
 assert.equal(C.crewRole(C.crewThreadPlayer(q,1)),1);
});

test('Skylark has equivalent keyboard, touch and controller entries and preserves the other chords',()=>{
 for(const scheme of ['keyboard','touch','pad']){
    const {q,tape,frame,key,pointer,pad,PAD}=stage(scheme==='pad'?{sx:0,sy:0,held:0}:null,false,true);
    function move(t,name,code,button){
       if(scheme==='keyboard'){key(t,code);key(t+4,code,false);}
       else if(scheme==='touch'){pointer(t,'pointerdown',3,name);pointer(t+4,'pointerup',3,name);}
       else pad({tap:button,held:PAD.lt|button});
    }
    move(1,'fly','KeyG',PAD.rb);
    frame(30);
    assert.ok(q.plane,scheme);
    assert.equal(tape.reduce((a,b)=>a|b.tap,0),K.fly);
    frame(130);frame(230);frame(330);
    move(335,'ride','KeyC',PAD.ls);
    frame(354);
    assert.ok(q.airOrders);
    assert.ok(tape.some(r=>r.tap===K.ride));
    move(360,'fly','KeyG',PAD.rb);
    frame(389);
    assert.ok(!q.plane&&C.crewLead(q).glide);
 }
});

test('Iro has a shared seat on keyboard, touch and controller without spending the team seal',()=>{
 for(const source of ['keyboard','touch','pad']){
    const {q,tape,frame,key,pointer,pad,PAD}=stage(source==='pad'?{sx:0,sy:0,held:0}:null,false,true);
    const who=q.heroes[0];
    q.book.crane=C.crewAlbaBook({rows:[{wins:1}]});
    q.port.dialog=null;q.team=100;q.signs=15;
    if(source==='keyboard'){key(1,'Digit5');key(3,'Digit5',false);}
    else if(source==='touch'){pointer(1,'pointerdown',1,'keeper');pointer(4,'pointerup',1,'keeper');}
    else pad({tap:PAD.lb,held:PAD.lt|PAD.lb});
    frame(34);
    assert.equal(tape.reduce((v,b)=>v|b.tap,0),K.keeper,source);
    assert.equal(C.crewLead(q).role,8);
    assert.equal(q.ember,who);
    assert.equal(q.stats.chorus,0);
    assert.equal(q.signs,15);
 }
});
