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
 $('wakeLevels').children=[0,1,2].map(i=>$('choice'+i));
 const create=new Function('document','$','events','level','locked','padUI','touchUI',[
    read('00_util'),read('88_controller').split('function padVector')[0],
    'const STEP=1/120,DUEL_RULES=[{name:"Story"},{name:"Duellist"},{name:"Tempest"}],innerWidth=400;',
    read('53_blackwater'),read('53_wake_echo'),read('83_wake_words'),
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
    read('86_wake'),
    main.slice(0,main.indexOf("addEventListener('blur'")),
    main.split('\n').find(s=>s.startsWith("addEventListener('blur'")),
    'return {wakeCross,wakeEchoAge,get rescue(){return rescue},wakeInvite,wakePass,wakeFrame,wakePad,wakeHit,wakeNeed,wakeCutWindow,wakeCommand,PAD,down,journal,saves,',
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
