import fs from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),W=boot('2026-12-26',C);
const src=n=>fs.readFileSync(new URL('../src/'+n+'.js',import.meta.url),'utf8');
function bench(muted=false){
 // Run real page-turn and stereo cue logic against a clock that refuses
 // invalid envelopes. These tests need neither speakers nor a DOM.
 const starts=[],side=[],gates=[];
 const arg=(...xs)=>xs.forEach(n=>assert(Number.isFinite(n)&&n>=0,String(n)));
 const param=()=>({value:0,setValueAtTime:arg,linearRampToValueAtTime:arg,
    exponentialRampToValueAtTime:arg,setTargetAtTime:(...xs)=>{arg(...xs);gates.push(xs);}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),pan:param(),connect(){},
    start:(...a)=>{arg(...a);starts.push(a);},stop:arg});
 const stereo=()=>{const n=node();side.push(n);return n;};
 const AC={currentTime:7,state:'running',createGain:node,createOscillator:node,createBiquadFilter:node,
    createStereoPanner:stereo,createBufferSource:node};
 const book=C.crewReadRecord(),q=C.crewCarbonBegin(W.quirePaper(),book,W.readCarbonLedger({visited:true,won:16383}),
    {x:3,z:187,yaw:0},{quiet:true});
 const d={book,q,reading:0,suspended:true,view:{cam:{clearViewOffset(){}},eye:{yaw:0}}};
 const source=src('86_company_carbon');
 const deps={AC,muted,touchUI:false,padUI:false,STAT:W.STAT,OUT:node(),WET:node(),noiseBuf:{},
    soundScatter:()=>.5,tine:arg,noise:()=>{},tone:arg,
    $:()=>({querySelector:()=>null}),crewChange:(d,p,focus)=>{d.part=p;d.lastFocus=focus;},crewUnpause:d=>{d.part='play';d.suspended=false;},crewCarbonCloseFilm:()=>{},...C};
 const script=src('00_util')+'\n'+src('71_company_skylark')+'\n'+src('71_company_sound')+'\n'+src('71_company_thread')+'\n'+src('71_company_archive')+'\n'+src('71_company_carbon')+'\n'+
    src('83_company_carbon')+'\n'+source.slice(source.indexOf('function crewCarbonRead('),source.indexOf("$('carbonGate').onclick"));
 const api=new Function(...Object.keys(deps),'"use strict";\n'+script+
    '\nreturn {cmd:crewCarbonCommand,read:crewCarbonRead,next:crewCarbonNext,lines:crewCarbonLines,warn:crewPrintWarning,cue:crewCue,listen:crewArchiveHear,gate:crewSoundGate,rescue:crewThreadFoley,silence:crewSilence,motor:crewPropeller,ninth:crewNinthSound,mix:CREW_NINTH_MIX};')(...Object.values(deps));
 return {d,q,AC,api,starts,side,gates};
}
test('The final shutter can open with sound on, muted or skipped, with no city loaded',()=>{
 for(const muted of [false,true])for(const skip of [false,true]){
    const {d,q,api,AC,starts,side,gates}=bench(muted);
    assert.equal(q.field.stops,undefined);
    for(const [kind,id] of [['call',0],['first',0],['seal',3],['dusk',13],['address',14],['dawn',14]]){
       q.carbon.dialog={kind,id};
       api.read(d);const lines=api.lines(q,q.carbon.dialog);
       if(kind==='dawn')assert.equal(lines.length,4);
       for(let i=0;i<(skip?1:lines.length);i++){
          assert.equal(d.reading,i);
          assert.equal(d.part,'mail');AC.currentTime+=.2;api.next(d,skip);
       }
       assert.equal(q.carbon.dialog,null);assert.equal(d.part,'play');
       assert.equal(!!d.audio,false);
    }
    if(muted){assert.equal(starts.length,0);assert.equal(gates.length,0);}
    else{
       assert(gates.length>=5);assert(starts.length>30);
       assert(side.some(n=>n.pan.value>0)&&side.some(n=>n.pan.value<0));
    }
 }
});
test('The last 99 ticks of a stolen print cue once per step regardless of display rate',()=>{
 const {q,d,api,starts,AC}=bench();
 q.carbon.dialog={kind:'first',id:1};api.read(d);
 const e=q.carbon.trace.enemy={strikes:[{at:180}],played:0,good:false};
 const begin=starts.length;
 for(q.t=0;q.t<180;q.t++){
    AC.currentTime+=1/120;
    for(let i=0;i<2;i++)api.warn(d.audio,q,AC.currentTime);
 }
 assert.equal(starts.length-begin,9);
 e.good=true;e.strikes[0].at=221;
 api.warn(d.audio,q,9);
 assert.equal(starts.length-begin,9);
 for(const type of ['shell','carbon','battery','steal','turn','play','tear']){
    const at=starts.length;d.audio.count=0;AC.currentTime++;
    api.cue(d.audio,d.view,q,{...C.crewLead(q),type:['shell','battery','carbon'].includes(type)?type:'fleet',
       kind:type,returned:true,value:1});
    assert(starts.length>at,type);
 }
});

test('Reopening a note never advances the fight, consumes a pending scene or grants a missing colour',()=>{
 const {api,q,d}=bench();
 d.part='atlas';d.backAtlas='play';d.travelTab=1;
 const p=q.carbon.ledger;
 p.won=3;p.dawn=false;
 const opens=[15,1,0],locked=[2,3,4,5,6,7,8,10,11,12,13,14,16,-1,NaN];
 const waiting={kind:'seal',id:1};
 q.carbon.notices.push(waiting);
 const stable=()=>JSON.stringify({p,h:q.heroes,t:q.t,clock:q.clock,events:q.events,notices:q.carbon.notices});
 for(const i of locked){
    const before=stable();
    assert(api.cmd(d,'reread',i));assert.equal(d.part,'atlas');assert.equal(q.carbon.dialog,null);
    assert.equal(stable(),before);
 }
 const read=(i,skip)=>{
    const snap=stable();
    api.cmd(d,'reread',i);assert.equal(d.part,'mail');
    assert(q.carbon.dialog.memory);
    let max=8;
    while(d.part==='mail'&&max-->0)api.next(d,skip);
    assert.equal(d.part,'atlas');assert.equal(d.lastFocus,'reread-'+i);
    assert.equal(d.backAtlas,'play');assert.equal(d.travelTab,1);
    assert.equal(snap,stable());assert.equal(q.carbon.dialog,null);
    assert.equal(q.carbon.notices[0],waiting);
 };
 for(const i of opens)read(i,true);
 p.won=16383;p.dawn=true;
 for(const i of [15,0,1,2,3,4,5,6,13,14])read(i,false);
});

test('each hand has a distinct weapon sound, including during a switch and after a long shot',()=>{
 const {q,d,api,starts,AC}=bench();
 q.carbon.dialog={kind:'first',id:1};api.read(d);
 const cue=(role,type,props={})=>{
    const count=starts.length;
    d.audio.count=0;AC.currentTime++;
    api.cue(d.audio,d.view,q,{...C.crewLead(q),type,role,slot:role%4,id:613,...props});
    assert.ok(starts.length-count>0,role+' '+type+' '+props.key);
    assert.ok(d.audio.count<23);
    return starts.slice(count).map(args=>args.length+':'+(args[0]-AC.currentTime).toFixed(3)).join('/');
 };
 const signatures=new Set();
 for(let role=4;role<8;role++){
    signatures.add(cue(role,'swing',{key:'one'}));
    for(const key of ['three','air','heavy','tag'])cue(role,'swing',{key});
    cue(role,'burst',{focus:70});cue(role,'skill');cue(role,'duet');
    cue(role,'strike',{value:171});
 }
 assert.equal(signatures.size,4);
 cue(4,'steam',{count:6});cue(5,'vault');
 cue(6,'shot',{kind:'nova'});cue(6,'twinkle',{n:2});cue(6,'ray');
 cue(7,'peal',{n:2});cue(7,'brace',{perfect:true});
});
test('the archive pans each stamp and sounds only one cue per golden window through hit stop',()=>{
 const {d,api,AC,starts,side}=bench(),q=C.crewPortBegin(C.crewReadRecord()),w=q.archive;
 const m=api.gate(d),h=C.crewLead(q);
 Object.assign(h,C.crewArchiveWorld(w.pose,0,0,0),{ground:true,deck:w.roof.id});
 const listen=()=>{m.count=0;api.listen(m,d.view,q,AC.currentTime+=.004);};
 listen();assert.equal(starts.length,0);
 const strikes=[41,159].map((frame,i)=>({x:i?4:-4,z:2,frame,hit:false}));
 w.echo={at:q.t,strikes,mine:false};
 for(let i=0;i<202;i++){
    if(i>41)strikes[0].hit=true;
    if(i>159)strikes[1].hit=true;
    for(let j=0;j<5;j++)listen();
    assert.equal(starts.length,i<4?0:i<122?3:6);
    q.t++;
 }
 w.echo=null;
 const start=starts.length;
 for(let i=0;i<192;i++){
    q.clock++;C.crewArchiveSail(q);Object.assign(h,w.pose);listen();listen();
 }
 assert.equal(starts.length-start,16);
 for(const type of ['raceOn','catch','clasp','midnight','reprise','reclaimed','learned','answer','borrow','borrowed','stroke']){
    const n=starts.length;
    m.count=0;
    api.cue(m,d.view,q,{...C.crewArchiveWorld(w.pose,3,0,5),type,seals:4,slot:3,count:5});
    assert(starts.length>n,type);
 }
 assert(side.length>1&&side.length<=10);
});

test('red thread effects use opposite speakers and the flight follows scene time, even when a frame is repeated',()=>{
 const {api,d,AC,starts,side,gates}=bench();
 const q=d.q=C.crewSeries(d.book,C.crewThreadInfo(),{person:true});
 const m=api.gate(d);
 const cue=(type,extra={})=>{
    const n=starts.length;m.count=0;AC.currentTime+=.32;
    api.cue(m,d.view,q,{type,slot:0,x:-2.433,y:0,z:-4.762,role:1,...extra});
    assert.ok(starts.length>n,type);
 };
 cue('lit',{side:0});cue('lit',{side:1});
 assert.ok(side.some(x=>x.pan.value<0));assert.ok(side.some(x=>x.pan.value>0));
 for(const type of ['doused','inStep','crossStitch','threadCut','kites','tailor','soar','frayThread','mended',
                    'revive','catchShears','needleRain','wakeRing','tow','kitefall'])cue(type);
 d.part='intro';
 for(d.reading=0;d.reading<3;d.reading++){
    d.introTime=.107;
    api.rescue(d);assert.equal(d.audio.take,d.reading);
 }
 d.part='outro';const n=starts.length;
 for(let j=0;j<207;j++){
    d.finished=j/22;AC.currentTime+=1/22;api.rescue(d);
    const count=starts.length;api.rescue(d);
    assert.equal(starts.length,count);
 }
 assert.ok(starts.length>n+20);assert.equal(d.audio.take,3);
 api.silence(d);assert.equal(d.audio,null);assert.ok(gates.length>=4);
 const quiet=bench(true);quiet.d.part='outro';quiet.d.finished=1.72;
 quiet.api.rescue(quiet.d);assert.equal(quiet.starts.length,0);
});

test('airmail gates the two screws and wind together and pans its live return cues',()=>{
 const {api,d,AC,starts,side,gates}=bench(),m=api.gate(d);
 const q=C.crewAirArrival(d.book),f=q.plane,k=C.CREW_KEY;
 C.crewNightBegin(q,1);
 for(let i=0;i<648;i++){
    AC.currentTime+=1/120;
    C.crewSeriesStep(q,{tap:i===347?k.evade:i===531?k.skill:0,held:k.cut});
    if(i%4===0){
       m.count=0;api.motor(m,q,AC.currentTime+.006);
       for(const e of q.events)if(e.t>q.t-4)api.cue(m,d.view,q,e);
    }
 }
 assert.equal(m.engine.sources.length,3);
 assert.equal(m.engine.wind.loop,true);
 assert.ok(starts.length>35&&side.length>0);
 assert.ok(gates.length>300);
 const u=C.crewLead(q);
 for(const id of ['airArt','airFinale','skyMix','wingHit','skyCatch','skyMiss','skyDefeat','reading','pageSent','finishLine']){
    AC.currentTime+=1;m.count=0;
    const n=starts.length;
    api.cue(m,d.view,q,{...u,type:id,x:u.x+4,z:u.z-3,perfect:true});
    assert.ok(starts.length>n,id);
 }
 const first=m.engine;
 C.crewFlightOut(q);api.motor(m,q,AC.currentTime);
 assert.equal(m.engine,null);
 api.motor(m,C.crewAirArrival(d.book),AC.currentTime);
 assert.notEqual(m.engine,first);
 api.silence(d);
 assert.equal(m.engine,null);
 assert.equal(d.audio,null);
});

test('all living folds and their counters share the spatial battle mix and the voice ceiling',()=>{
 const {q,d,api,starts,AC,side}=bench();
 q.carbon.dialog={kind:'first',id:1};api.read(d);
 for(let role=0;role<8;role++)for(const type of ['foldCall','parade','foldStrike','foldEcho','catchStar','ninthOpen','ninthDive','ninthMend','ninthSeal']){
    const h=C.crewLead(q);
    const n=starts.length;
    d.audio.count=0;AC.currentTime++;
    api.cue(d.audio,d.view,q,{...h,x:h.x+(role%2?-3:3),type,role,slot:role%4,count:4});
    assert.ok(starts.length>n);
    assert.ok(d.audio.count<=6);
 }
 assert.ok(side.length>=2);
});

test('Letterwing scores the full flight or one cue per still. Pausing never replays a bell',()=>{
 for(const quiet of [true,false]){
    const {d,AC,api,starts,side,gates}=bench(),m={time:0,heard:-1,quiet,done:false};
    for(let j=0;j<25.303*30;j++){
       AC.currentTime+=1/30;m.time=j/30;
       const clock={index:Math.min(4,Math.floor(m.time/5))};
       api.ninth(d,m,clock);
       const calls=starts.length;
       api.ninth(d,m,clock);
       assert.equal(starts.length,calls);
       if(j===461){
          api.silence(d);
          assert.ok(gates.length);
          m.paused=true;api.ninth(d,m,clock);m.paused=false;
          assert.equal(starts.length,calls);
       }
    }
    assert.equal(m.heard,quiet?4:api.mix.length-1);
    assert.ok(quiet?starts.length===30:starts.length>89&&side.length>2);
    api.silence(d);assert.equal(d.audio,null);
 }
});
