import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';

const read=name=>fs.readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const ui=read('81_guidance');
function inputDesk(w,hand='key'){
 return new Function('w','hand',`
 const {IN,P,trip,STAT,GRATE,horiz,thought,readyGrate,lineRide,onSilkLine,waterAt,groundAt,currents}=w;
 const isAdventure=()=>trip.kind==='adventure',setText=()=>{},key=(a,b)=>a;
 const $=()=>({style:{setProperty(){}}});
 let mode='play',journal=w.journal,padUI=hand==='pad';
 ${read('88_controller')}
 const controller={frame:freshPad()};
 controller.frame.held=PAD.x;
 ${ui.slice(ui.indexOf('function firstUpdraft'),ui.indexOf('function updraftCall'))}
 ${read('88_match_flight')}
 return {grip:()=>{IN.use=1;matchGrip(hand);},lift:(h=hand)=>matchLetGo(h),
    get press(){return matchHand;},read:matchInput,word:matchPrompt,
    room:matchAtFlyleaf,leap:matchLeap,spread:matchSpread,
    disconnect:()=>padUI=false,release:()=>controller.frame.held=0,
    go:m=>mode=m,other:()=>journal={}};
 `)(w,hand);
}
const w=boot(),ref=boot();
function beach(w,date='2026-12-25'){
 w.resetRun();w.freshJournal();w.setWX(w.makeWeather(date));
 Object.assign(w.IN,{x:0,y:0,cam:0,sprint:false,jump:0,use:0,grab:0,drop:0,cast:0,wing:0,slash:0,roll:0,gust:0});
 w.trip.kind='adventure';w.onFirstClass(()=>{});
}

test('Holding the match writes exactly the flight and save of two ordinary jumps',t=>{
 let ticks=0,launches=0;
 for(const hz of [18,24,30,50,60,90,120,144])for(const hand of ['key','pad',13]){
    const day=new Date(Date.UTC(2026,11,25+launches*18)).toISOString().slice(0,10);
    beach(w,day);beach(ref,day);
    const desk=inputDesk(w,hand),jumps=[];
    desk.grip();ref.IN.use=1;
    const pilot=(s,n)=>{s.IN.y=n>=211?1:0;s.IN.x=n>=808&&n<932?-.28:0;};
    let n=0,k=0,peak=0;
    for(let frame=0;frame<hz*9;frame++){
       w.advance(1/hz,()=>{
          pilot(w,n);
          if(n===98)desk.lift();
          desk.read();
          if(w.IN.jump)jumps.push(n);
          n++;
       });
       ref.advance(1/hz,()=>{
          pilot(ref,k);
          if(k===90||k===124)ref.IN.jump=1;
          k++;
       });
       peak=Math.max(peak,w.P.y);
       assert.equal(n,k);
       assert.deepEqual(w.P,ref.P);
    }
    assert.equal(w.STAT.struck,1);
    assert.equal(w.P.matches,2);
    assert.deepEqual(jumps,[90,124]);assert.equal(desk.press,null);
    assert(peak>44&&w.STAT.glide>15);
    assert.deepEqual(w.STAT,ref.STAT);
    assert.equal(w.packJourney(w.snapshot()),ref.packJourney(ref.snapshot()));
    assert.deepEqual(w.trip.classRun,ref.trip.classRun);
    launches++;ticks+=n;
 }
 t.diagnostic(JSON.stringify({launches,ticks}));
});

test('A tap lights a real grate. Releasing, changing gear or losing focus leaves no pending jump',()=>{
 for(const cut of [0,1,26,88,90,91,113,124])for(const hand of ['key','pad',1])for(const what of ['up','map','quit','busy','missing']){
    if(what==='missing'&&hand!=='pad')continue;
    beach(w);
    const d=inputDesk(w,hand);d.grip();
    for(let j=0;j<196;j++){
       if(j===cut){
          if(what==='up')hand==='pad'?d.release():d.lift();
          if(what==='map')d.go('pause');
          if(what==='quit')d.other();
          if(what==='busy')w.P.stun=.23;
          if(what==='missing')d.disconnect();
       }
       if(j===cut+1)d.go('play');
       d.read();w.step();
    }
    const flies=what==='up'&&cut>90;
    assert.equal(w.P.state==='glide',flies,[hand,cut,what].join('/'));
    if(!flies)assert.equal(w.STAT.glide,0);
    if(what==='up'){
       assert.equal(w.STAT.struck,1);
       assert(w.currents[0].heat>0);
    }
    assert.equal(d.press,null);
 }
});

test('Two fingers can land on different controls. A manual Jump is never doubled',()=>{
 beach(w);const a=inputDesk(w,37);a.grip();
 for(let i=0;i<150;i++){
    if(i===36)a.lift(42);
    if(i===40)assert.match(a.word(),/Hold/);
    if(i===90)assert(a.press);
    if(i===112)assert.match(a.word(),/Unfolding/);
    a.read();w.step();
 }
 assert.equal(w.P.state,'glide');
 for(const manual of [0,1,32,82,90,94,98,119,124]){
    beach(w);beach(ref);
    const b=inputDesk(w);b.grip();ref.IN.use=1;
    for(let j=0;j<240;j++){
       if(j===90&&manual>90)ref.IN.jump=1;
       if(j===manual)ref.IN.jump=w.IN.jump=1;
       b.read();w.step();ref.step();
       assert.deepEqual(w.P,ref.P);
    }
    assert.equal(b.press,null);
 }
});

test('The shortcut belongs to the first cold grate. Other matches, flights, trials and trips keep their controls',()=>{
 for(const [target,k,v] of [
    ['trip','kind','postcard'],['trip','kind','daily'],['trip','trial',0],['trip','focus','road'],
    ['STAT','glide',.1],['STAT','done',true],['P','z',202],['P','burning',.5],['P','carry',{}],
    ['P','match',1],['P','matches',0],['P','stam',2],['P','tired',true],['P','fade',1],['P','state','air']
 ]){
    beach(w);const d=inputDesk(w);w[target][k]=v;d.grip();
    assert(!d.press,target+' '+k);
    if(k==='carry')w.P.carry=null;
 }
 beach(w);
 const d=inputDesk(w);
 d.grip();d.read();w.IN.use=0;w.step();d.read();assert(!d.press);
 d.grip();d.read();w.step();w.P.x=7;d.read();assert(!d.press);
 assert(w.currents[0].heat>0);
 w.P.x=0;d.grip();assert(!d.press);
});

test('Each gathering rustle sounds once. A muted, interrupted or released grip never catches up',()=>{
 const audio=new Function(`
 const matchLeap=90,a={tick:0},heard=[];
 let muted=false;
 const AC={state:'running'},noise=(...args)=>heard.push(args);
 ${read('71_match_flight')}
 return {heard,step(tick,quiet=false,state='running'){
    AC.state=state;muted=quiet;a.tick=tick;matchRustle(a);
 }};
 `)();
 for(let j=0;j<=124;j++){
    audio.step(j,j>=47&&j<53,j>=72&&j<80?'interrupted':'running');
    audio.step(j,false);
 }
 assert.equal(audio.heard.length,4);
 assert.equal(audio.heard[0][2],'bandpass');
 assert.equal(audio.heard[2][2],'lowpass');
 for(const [,gain,,start,end] of audio.heard)assert(gain<.16&&gain>0&&start>0&&end>0);
});

test('The last orbit explains both grips. Practice and quiet landings never advertise an absent thread',()=>{
 const script=read('86_first_light');
 const copy=new Function(`
 const sparkLand=34.6,eddaLast=18,pocketOpen=()=>false,diveAhead=()=>false;
 let sparkFlight,padUI,touchUI,CALM,text;
 const touchHints=()=>touchUI&&!padUI,setText=(id,t)=>{if(id==='sparkGuide')text=t;};
 ${script.slice(script.indexOf('function sparkKeys'),script.indexOf('function sparkPause'))}
 return (t,pad,touch,calm=false,rehearsal=false)=>{
   sparkFlight={q:{t},rehearsal};padUI=pad;touchUI=touch;CALM=calm;
   sparkKeys();return text;
 };
 `)();
 assert.match(copy(35,false,false),/Hold F.*tap F.*Space twice.*Press E/);
 assert.match(copy(37,true,true),/Hold X.*tap X.*A twice.*Press Y/);
 assert.match(copy(37,false,true),/Hold.*Jump and Open.*Tap Help Vesper/);
 assert.doesNotMatch(copy(37,true,false,true),/Vesper|thread|Press Y/);
 assert.doesNotMatch(copy(37,false,false,false,true),/grate|thread/);
 assert.match(copy(24,false,false),/beat your wings/);
});
