/* Exercise the actual handlers and 120 Hz accumulator, including short
   between-frame taps. Drawing and the island are replaced at the boundary. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=k=>readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8');
const main=read('90_main');
function desk(kind,level,locked=false){
 const events={},document={activeElement:null,querySelector:()=>null,addEventListener:(k,f)=>events[k]=f};
 const flat={style:{},textContent:''};
 const nodes={};
 const $=id=>nodes[id]??=(function(){
    const listeners={};
    return {id,hidden:false,children:[],dataset:{},style:{},firstElementChild:{...flat},lastElementChild:{...flat},
       set innerHTML(s){this.children=Array.from({length:s.split('<i>').length-1},()=>({classList:this.classList}));},
       focus(){document.activeElement=this;},matches:s=>s==='button'&&id!=='canvas',getClientRects:()=>[1],
       querySelectorAll:()=>[$('wakeStart')],querySelector(){return this;},contains:()=>true,
       setAttribute(){},scrollIntoView(){},classList:{toggle(){}},click(){this.onclick();},
       addEventListener:(k,fn)=>listeners[k]=fn,fire(type,id,x=20){
          (listeners[type]||this['on'+type])({pointerType:'touch',pointerId:id,clientX:x,clientY:360,preventDefault(){}});
       }};
 })();
 $('cutCoins').children=[0,1,2].map(i=>$('stamp'+i));
 $('wakeLevels').children=[0,1,2].map(i=>$('choice'+i));
 const create=new Function('document','$','events','level','locked','padUI','touchUI',[
    read('00_util'),read('88_controller').split('function padVector')[0],
    'const STEP=1/120,DUEL_RULES=[{name:"Story"},{name:"Duellist"},{name:"Tempest"}],innerWidth=400;',
    read('53_blackwater'),read('53_wake_cuts'),read('53_wake_echo'),read('53_wake_reel'),read('83_wake_words'),
    'const canvas=$("canvas"),addEventListener=document.addEventListener;',
    'let duel=null,mode="pause",muted=false,CALM=false,removed=0,saves=[];',
    'const journal={duels:locked?{}:{kite:{wins:1}}},DUEL_KEY="duels",store={get:()=>level};',
    'const show=(id,b)=>$(id).hidden=!b,setText=(id,s)=>$(id).textContent=s;',
    'const idle=()=>{},wakeStage=()=>({}),wakeRemove=()=>removed++,wakePicture=idle,canChallenge=()=>true;',
    'const startSound=idle,hillQuiet=idle,silenceWeather=idle,clearHands=idle,drawBag=idle,drawStrip=idle;',
    'const switchTo=m=>mode=m,saveRun=()=>saves.push(structuredClone(journal)),touchHints=()=>touchUI,fmtRace=String;',
    'const camera={updateProjectionMatrix:idle},moveCamera=idle,draw=idle,guidance=idle,AC=null,grabMouse=idle;',
    'const pause=()=>mode="pause",noonHolds=new Set(),wakeScore=idle,wakeAccent=idle;',
    'let rescue=null;const morrowSilverWing=d=>d.silver,morrowChaseBack=(a,m)=>{rescue=a;mode=m?"title":"duelResult"};',
    'const location={hash:""},goHome=()=>mode="title";',
    read('86_wake'),read('86_wake_cuts'),read('86_wake_reel'),
    main.slice(0,main.indexOf("addEventListener('blur'")),
    main.split('\n').find(s=>s.startsWith("addEventListener('blur'")),
    'return {wakeReelAt,wakeReelEnd,wakeReelStep,wakeReelSplits,wakeReelNext,wakeCross,wakeEchoAge,get rescue(){return rescue},wakeInvite,wakePass,wakeFrame,wakePad,wakeHit,wakeNeed,wakeCutWindow,wakeCommand,PAD,down,journal,saves,',
    'get f(){return wakeTrip},get removed(){return removed},get mode(){return mode}};'
 ].join('\n'));
 const w=create(document,$,events,level,locked,kind==='pad',kind==='touch');
 const key=(code,pressed=true)=>events[pressed?'keydown':'keyup']({code,preventDefault(){},target:$('canvas')});
 const pad=(tap=0,x=0,held=tap)=>w.wakePad({tap,x,held});
 return {w,$,events,document,key,pad,change:(c)=>{key(c);key(c,false);}};
}
function route(kind,level,hz=30,held=false){
 const {w,$,key,pad,change}=desk(kind,level);
 const {PAD}=w;
 w.wakeInvite();const f=w.f;
 const start=()=>kind==='pad'?pad(PAD.a):$('wakeStart').click();
 start();
 const q=f.q;assert.equal(q.level,level);
 assert.equal(f.part,'play');
 const touch=(id,p)=>{$(id).fire('pointerdown',p);$(id).fire('pointerup',p);};
 const dt=1/hz;
 for(let j=0;j<120*hz&&f.part==='play';j++){
    const h=w.wakeHit(q);
    const x=h&&!h.beat&&!held?Math.max(-1,Math.min(1,5*(h.a.which*.703-q.x))):0;
    const dive=q.charge>=w.wakeNeed(q)&&q.state==='ride';
    const beat=!held&&(w.wakeCutWindow(q)===2||!!(h?.beat&&h.ready&&h.d<=Math.ceil(120/hz)+1));
    if(kind==='pad')pad(dive?PAD.a:beat?PAD.y:0,x,held?PAD.y:0);
    if(kind==='keyboard'){
       key('KeyA',x<-.18);key('KeyD',x>.18);
       if(held&&!f.presses.size)key('KeyE');
       if(beat)change('KeyE');
       if(dive)change('Space');
    }
    if(kind==='touch'){
       if(!f.hand)$('wakeHands').fire('pointerdown',1,40);
       $('wakeHands').fire('pointermove',1,40+x*43);
       if(beat)touch('wakeFlap',2);
       if(dive)touch('wakeDive',3);
       if(held&&!f.presses.size)$('wakeFlap').fire('pointerdown',2);
    }
    if(j===Math.floor(hz*4.2)){
       if(kind==='pad')pad(PAD.menu);
       else if(kind==='touch')$('wakeHold').click();
       else change('Escape');
       assert.equal(f.part,'pause');
       assert.equal(f.hand,null);assert.equal(w.down.size+f.presses.size+Math.abs(f.stick)+Math.abs(f.drag),0);
       const was=structuredClone(q);w.wakeFrame(.1);assert.deepEqual(was,q);
       start();assert.equal(f.part,'play');
    }
    w.wakeFrame(dt);
    assert.equal(w.saves.length,q.knots<3?1:2);
 }
 assert.equal(f.part,'won');assert.equal(q.hp,[6,5,3][level]);
 assert.equal(q.damage,0);assert.equal(q.marks,held?0:3);
 assert.equal(w.saves[1].wick.wake.best[level],q.finish);
 assert.match(w.wakePass(),/One rescue/);
 start();assert.equal(w.removed,1);assert.equal(w.mode,'play');assert.equal(w.f,null);
 assert.equal(w.down.size,0);
}
test('a closed Vesper post never exposes the flight or a free save',()=>{
 const {w}=desk('keyboard',1,true);assert.equal(w.wakePass(),'');
 w.wakeInvite();assert.equal(w.f,null);assert.equal(w.saves.length,0);
});
for(const kind of ['keyboard','touch','pad']){
 test(kind+' can pause, resume, cut and fly back to the island',()=>{
    route(kind,0,20,true);route(kind,1,30);route(kind,2,60);
 });
}
test('losing focus cancels pointers and pending beats, then a loss gives a clean retry',()=>{
 const {w,$,events,document}=desk('touch',2);
 w.wakeInvite();$('wakeStart').click();const f=w.f;
 $('wakeHands').fire('pointerdown',1);
 $('wakeHands').fire('pointermove',1,94);
 $('wakeFlap').fire('pointerdown',5);
 assert.ok(f.beat&&f.drag===1);
 $('wakeHands').fire('pointercancel',1);
 assert.equal(f.drag,0);assert.equal(f.presses.size,1);
 events.blur();
 assert.equal(f.part,'pause');assert.equal(f.beat,false);assert.equal(f.presses.size,0);
 $('wakeStart').click();document.hidden=true;events.visibilitychange();
 assert.equal(f.part,'pause');document.hidden=false;events.visibilitychange();assert.equal(f.part,'pause');
 $('wakeStart').click();for(let i=0;i<500;i++)w.wakeFrame(.1);
 assert.equal(f.part,'lost');assert.equal(w.saves.length,1);
 $('wakeStart').click();assert.equal(f.q.state,'ride');assert.equal(f.q.hp,3);
 $('wakeHold').click();$('wakeExit').click();assert.equal(w.mode,'play');assert.equal(w.removed,1);
});

for(const kind of ['keyboard','touch','pad']){
 test(kind+' returns from a full chase with the same rescued hawk and no adventure save',()=>{
    const {w,$,pad,change}=desk(kind,0);
    const original={d:{silver:true}};
    const before=structuredClone(w.journal);
    w.wakeCross(0,-1,original);
    const f=w.f,q=f.q;
    assert.equal(q.echo.silver,true);assert.equal(f.part,'play');
    for(let i=0;i<2400&&f.part==='play';i++){
       const h=w.wakeHit(q),dive=q.state==='ride'&&q.charge===w.wakeNeed(q);
       const beat=w.wakeEchoAge(q)>=42||w.wakeCutWindow(q)===2||h?.beat&&h.ready&&h.d<12;
       if(dive||beat){
          if(kind==='pad')pad(dive?w.PAD.a:w.PAD.y);
          else if(kind==='touch'){
             const el=$(dive?'wakeDive':'wakeFlap');
             el.fire('pointerdown',4);el.fire('pointerup',4);
          }else change(dive?'Space':'KeyE');
       }
       w.wakeFrame(1/20);
    }
    assert.equal(f.part,'won');
    assert.equal(q.echo.perfect,3);
    assert.equal($('wakeName').textContent,'Twin Lights');
    assert.equal(q.counted,false);assert.equal(f.verdict,null);
    assert.equal($('wakeWatch').hidden,true);
    $('wakeWatch').click();
    if(kind==='pad')pad(w.PAD.b);else $('wakeStart').click();
    assert.equal(w.f,null);assert.equal(w.removed,1);
    assert.equal(w.rescue,original);assert.equal(w.mode,'duelResult');
    assert.deepEqual(w.journal,before);assert.equal(w.saves.length,0);
 });
}
test('a failed chase, difficulty change, pause or early exit cannot persist a practice visit',()=>{
 const {w,$,change}=desk('keyboard',0,true);
 const rescue={d:{silver:false}};
 w.wakeCross(2,1,rescue);
 const f=w.f;
 for(let i=0;i<510;i++)w.wakeFrame(1/15);
 assert.equal(f.part,'lost');
 $('wakeLevels').onclick({target:{closest:()=>({dataset:{wakeLevel:'1'}})}});
 $('wakeStart').click();
 assert.equal(f.q.level,1);assert.equal(f.q.echo.silver,false);
 assert.equal(f.q.echo.used,-1);assert.equal(f.q.echo.perfect,0);
 change('Escape');
 assert.equal(f.part,'pause');
 $('wakeExit').click();
 assert.equal(w.rescue,rescue);assert.equal(w.mode,'duelResult');
 w.wakeCross(2,1,rescue);
 for(let i=0;i<510;i++)w.wakeFrame(1/15);
 $('wakeList').click();
 assert.equal(w.mode,'title');assert.equal(w.f,null);
 assert.equal(w.removed,2);assert.equal(w.saves.length,0);
 assert.deepEqual(w.journal,{duels:{}});
});

test('every split in Twin Lights comes from twelve presses in one ordinary Story flight',()=>{
 const {w}=desk('keyboard',0);
 const q=w.wakeReelAt(0);
 const cuts=[],marks=[0],keys=[];
 const watch=new Set([53,360,361,758,759,760,770,774,780,793,837,879,984,1059,1060,1081,1082,
    1085,1099,1339,1761,2101,2154,2222,2371,2884,3159,3210,3369,3412,3670,3690,3692,4500,4980]);
 while(q.tick<w.wakeReelEnd){
    w.wakeReelStep(q,(e,n)=>{
       if(e==='dive'||e==='flap'||e==='echo'||e==='cut')keys.push(e);
       if(e==='ride'||e==='free')marks.push(q.tick);
       if(e==='break'){assert.equal(n,2);cuts.push(q.tick-q.start);}
    });
    if(watch.has(q.tick))assert.deepEqual(w.wakeReelAt(q.tick),q);
 }
 assert.deepEqual(cuts,w.wakeReelSplits);assert.equal(q.finish,3330);assert.equal(q.damage,0);
 assert.equal(keys.length,12);assert.equal(q.echo.knots,7);assert.equal(q.marks,3);
 marks.push(w.wakeReelEnd);
 for(let i=0;i<marks.length-1;i++){
    assert.equal(w.wakeReelNext(marks[i],1),marks[i+1]);
    assert.equal(w.wakeReelNext(marks[i+1],-1),marks[i]);
 }
 assert.deepEqual(w.wakeReelAt(-20),w.wakeReelAt(NaN));
 assert.deepEqual(w.wakeReelAt(99999999),q);
 w.wakeReelStep(q);assert.equal(q.tick,4980);
});
for(const kind of ['keyboard','pad','touch']){
 test(kind+' can study a knot, keep a held pose, resume without beating and return to the menu',()=>{
    const {w,$,pad,events,change}=desk(kind,0,true);
    w.wakeCross(0,-1,null,{studio:false});
    const f=w.f;
    assert.equal(f.part,'cover');
    if(kind==='pad')pad(w.PAD.y);else $('wakeSee').click();
    assert.equal(f.part,'film');
    for(let i=0;i<3;i++)w.wakeFrame(1/12);
    assert.ok(f.q.tick>0);
    events.blur();assert.ok(f.race.paused);
    for(const tick of [4325,1753,3550,180,759,1087]){
       $('wakeSeek').oninput({target:{value:tick}});
       w.wakeFrame(.1);assert.deepEqual(f.q,w.wakeReelAt(tick));
    }
    const kept=structuredClone(f.q);
    if(kind==='pad')pad(w.PAD.y);
    if(kind==='keyboard')change('KeyT');
    if(kind==='touch')$('wakeTake').click();
    assert.equal(f.part,'play');assert.ok(f.race.waiting);
    for(let i=0;i<48;i++){
       if(kind==='pad')pad(0,0,w.PAD.y);
       w.wakeFrame(.1);
    }
    assert.deepEqual(f.q,kept);
    if(kind==='pad')pad(w.PAD.rb);
    if(kind==='keyboard')change('KeyT');
    if(kind==='touch')$('wakeYours').click();
    assert.equal(f.race.waiting,false);
    w.wakeFrame(1/120);w.wakeReelStep(kept);
    assert.deepEqual(f.q,kept);
    change('Escape');$('wakeExit').click();assert.equal(f.part,'cover');
    $('wakeSee').click();$('wakeSeek').oninput({target:{value:w.wakeReelEnd}});
    $('wakeTake').click();
    assert.equal(f.part,'play');assert.equal(f.race.entry,0);assert.equal(f.q.state,'rise');
    assert.equal(f.q.knots,0);assert.ok(!f.race.waiting);
    change('Escape');$('wakeExit').click();$('wakeClose').click();
    assert.equal(w.f,null);assert.equal(w.mode,'title');assert.equal(w.saves.length,0);
    assert.equal(w.removed,1);assert.deepEqual(w.journal,{duels:{}});
 });
}
test('a held movie pose accepts a parry on the exact next step and keeps the race unbanked',()=>{
 const {w,$,change}=desk('keyboard',0);
 const before=structuredClone(w.journal);
 w.wakeCross(0,-1,null,{studio:false});
 $('wakeSee').click();$('wakeSeek').oninput({target:{value:759}});
 change('KeyT');change('KeyE');
 const f=w.f;
 w.wakeFrame(1/120);
 assert.deepEqual(f.q,w.wakeReelAt(760));
 for(let i=0;i<1200&&f.part==='play';i++){
    const q=f.q,h=w.wakeHit(q);
    if(q.state==='ride'&&q.charge===w.wakeNeed(q))change('Space');
    else if(h?.beat&&h.ready&&h.d<=10||w.wakeCutWindow(q)===2||w.wakeEchoAge(q)>=42)change('KeyE');
    w.wakeFrame(.05);
 }
 assert.equal(f.part,'won');assert.equal(f.q.marks,3);assert.equal(f.q.echo.perfect,3);
 assert.equal(f.race.split.delta,f.q.finish-3330);assert.ok(f.race.split.delta<0);
 assert.equal(f.verdict,null);assert.equal(f.q.counted,false);assert.equal(w.saves.length,0);
 assert.deepEqual(w.journal,before);assert.ok($('wakeLevels').hidden);
 $('wakeRetry').click();assert.equal(f.race.entry,0);assert.equal(f.race.split,null);
});

for(const kind of ['keyboard','touch','pad']){
 test(kind+' can recut a miss, stop on silver without timeout and go home with an unchanged journal',()=>{
    const {w,$,pad,change,events}=desk(kind,0,true);
    const before=structuredClone(w.journal);
    w.wakeCross(0,-1,null,{studio:false});
    const f=w.f;
    $('wakeCutPick').click();
    assert.equal(f.part,'cuts');
    const until=n=>{
       for(let i=0;i<600&&f.cuts.run.head<n;i++)w.wakeFrame(Math.min(12,n-f.cuts.run.head)/120+1e-11);
       assert.equal(f.cuts.run.head,n);
    };
    const cut=()=>{
       if(kind==='pad')pad(w.PAD.y);
       else if(kind==='touch')$('cutRide').onpointerdown({target:{closest:()=>null},button:0,isPrimary:true,preventDefault(){}});
       else change('KeyE');
    };
    until(974);cut();until(2390);cut();until(4980);
    assert.deepEqual(f.cuts.run.marks,[1,2,0]);assert.equal(f.cuts.sheet,'result');
    assert.equal($('cutGo').textContent,'Retry Star');
    $('cutHold').click();$('cutGo').click();assert.equal(f.cuts.run.head,783);
    for(const n of [1049,2390,3658]){
       until(n);w.wakeFrame(.1);assert.ok(f.cuts.freeze);
       const q=structuredClone(f.q);
       for(let j=0;j<144;j++)w.wakeFrame(.1);
       assert.deepEqual(f.q,q);
       events.blur();assert.equal(f.cuts.sheet,'pause');
       w.wakeFrame(.1);assert.deepEqual(f.q,q);
       $('cutGo').click();w.wakeFrame(.05);assert.ok(f.cuts.freeze);
       cut();w.wakeFrame(.01);assert.equal(f.q.skill,2);
    }
    until(4980);
    assert.equal(f.q.marks,3);assert.deepEqual(f.cuts.run.marks,[2,2,2]);
    assert.equal(f.cuts.sheet,'result');assert.equal($('cutTitle').textContent,'Twin Lights');
    $('cutLeave').click();assert.equal(f.part,'cover');assert.ok(!f.cuts&&$('wakeCutter').hidden);
    $('wakeClose').click();assert.equal(w.mode,'title');
    assert.deepEqual(w.journal,before);assert.equal(w.saves.length,0);
 });
}
test('a one-button cut and a full takeover share the same contact on the next simulation tick',()=>{
 const {w,$,change}=desk('keyboard',0,true);
 w.wakeCross(0,-1,null,{studio:false});
 const f=w.f;
 $('wakeCutPick').click();
 for(let i=0;i<1052;i++)w.wakeFrame(1/120);
 assert.equal(f.cuts.run.head,1052);
 const expect=w.wakeReelAt(1052);
 assert.deepEqual(f.q,expect);
 change('KeyT');assert.ok(f.race.waiting);
 assert.equal(f.part,'play');
 assert.equal(f.race.entry,1052);
 for(let j=0;j<30;j++)w.wakeFrame(.05);
 assert.deepEqual(f.q,expect);
 change('KeyE');w.wakeFrame(1/120);assert.equal(f.q.skill,2);
 assert.ok(!f.cuts);
 change('Escape');$('wakeExit').click();$('wakeRace').click();
 assert.equal(f.part,'play');assert.equal(f.q.tick,0);assert.equal(f.race.entry,0);
 assert.ok(!f.race.waiting&&$('wakeCutter').hidden);
});
