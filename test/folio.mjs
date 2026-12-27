import fs from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const read=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const fn=(file,name)=>{
 const src=read(file),a=src.indexOf(name+'(');
 assert.ok(a>0,name);
 return src.slice(src.lastIndexOf('\n',a)+1,src.indexOf('\n}',a)+2);
};
const table=(file,key)=>{
 const data=read(file),start=data.indexOf('const '+key+'=['),end=data.indexOf('];',start);
 assert.ok(start>=0&&end>start,key);
 return data.slice(start,end+2);
};
const foundation=[table('86_folio_input','FOLIO_LINKS'),table('86_folio_print','FOLIO_LINES'),read('00_util'),read('58_tape'),read('58_folio_motion'),read('58_folio_card'),
 fn('58_turn_code','function readPressTape'),read('74_folio_paper'),
 fn('86_film_input','async function openDeckleMedia'),read('83_folio')].join('\n');
const compile=(src,names)=>new Function('"use strict";\n{\n'+src+'\nreturn {'+names.join(',')+'};\n}')();
const F=compile(foundation+'\nconst moviePrefix=66304+256,filmTapeLimit=66304,CREW_LAST_BYTES=260418,CREW_AFTER_BYTES=950444;',[
 'FOLIO_WIDTH','FOLIO_DEPTH','FOLIO_X','FOLIO_Z','FOLIO_LEAVES','FOLIO_TABS','FOLIO_INKS','FOLIO_LINKS','FOLIO_LINES',
 'folioBend','folioAsk','folioStep','folioState','folioModulo','folioInspect','folioLook','folioRestore',
 'folioPacket','folioDecode','folioReadLink','folioStory','cardLinkCode','cardCrc','readPaperPng',
 'readPressTape','stampPng','openDeckleMedia','cardPngLimit']);
const eq=(a,b,eps=1e-8)=>assert.ok(Math.abs(a-b)<eps,a+' ≠ '+b);
const paint={lit:true,birthday:true,bells:219};
test('Bending preserves the length of every row and mirrors the return turn',()=>{
 const {FOLIO_WIDTH:w,FOLIO_DEPTH:d,FOLIO_X:n,FOLIO_Z:m}=F;
 const front=new Float64Array((n+1)*(m+1)*3),back=front.slice();
 for(let f=0;f<=100;f++){
   F.folioBend(front,1,f/100);F.folioBend(back,-1,f/100);
   for(let j=0;j<=m;j++){
     for(let i=0;i<=n;i++){
       const p=(j*(n+1)+i)*3;
       eq(front[p],-back[p]);eq(front[p+1],back[p+1]);
       eq(front[p+2],(j/m-.5)*d);
       if(i)eq(Math.hypot(front[p]-front[p-3],front[p+1]-front[p-2]),w/n,1e-12);
       else {eq(front[p],0);eq(front[p+1],-.08);}
     }
   }
 }
});
test('A leaf completes before a second turn. Its destination determines the next direction',()=>{
 const s=F.folioState(0),hits=[];
 assert.equal(F.FOLIO_TABS.length,F.FOLIO_LEAVES);
 assert.equal(F.FOLIO_INKS.length,F.FOLIO_LEAVES);
 for(const set of [F.FOLIO_LINKS,F.FOLIO_LINES]){
    assert.equal(set.length,F.FOLIO_LEAVES);
    assert.equal(new Set(set).size,set.length);
    assert.ok(set.every(s=>typeof s==='string'&&s.length));
 }
 for(const p of [-1,F.FOLIO_LEAVES,2.1,NaN,null,'2',0])assert.equal(F.folioAsk(s,p),false);
 assert.ok(F.folioAsk(s,5,-1));assert.equal(F.folioStep(s,5).turn.sign,-1);
 assert.ok(s.time<=.12);
 for(const p of [2,3,4,5,1])F.folioAsk(s,p);
 for(let j=0;j<300;j++){
   const f=F.folioStep(s,1/60);
   if(f.land){hits.push(s.page);eq(f.high,0);assert.equal(f.turn.sign,-1);}
 }
 assert.deepEqual(hits,[5,1]);assert.equal(s.anim,null);assert.equal(s.target,s.page);
 for(let i=-32;i<32;i++){
   const j=F.folioModulo(i);assert.ok(j>=0&&j<F.FOLIO_LEAVES);
   F.folioAsk(s,j);F.folioStep(s,0,true);
   assert.equal(s.page,j);assert.equal(s.anim,null);eq(s.open,1);
 }
});
test('The clock, angles and zoom stay bounded during a frozen inspection',()=>{
 const s=F.folioState(3);s.frozen=true;
 F.folioInspect(s,true);
 F.folioLook(s,261*Math.PI,.981,1.47);
 assert.ok(Math.abs(s.lean)<3.15);eq(s.pitch,.741);eq(s.zoom,1);
 for(let i=0;i<50;i++)F.folioStep(s,.08);
 assert.equal(s.time,0);assert.equal(s.magnify,s.zoom);assert.equal(s.lean,s.yaw);
 F.folioLook(s,1,-8,-3);F.folioStep(s,.01,true);
 eq(s.tilt,-.329);eq(s.magnify,0);
 F.folioInspect(s,false);F.folioStep(s,0,true);
 eq(s.tilt,0);eq(s.yaw,0);eq(s.magnify,0);
});

// A one-pixel PNG. The media reader deliberately does not inflate IDAT.
const pixel=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
test('A card transfers the actual camera across both motion settings, without progress',async()=>{
 for(let page=0;page<F.FOLIO_LEAVES;page++)for(const fromCalm of [false,true]){
   const s=F.folioState(page);
   Object.assign(s,{time:599.65+page/49,yaw:Math.PI*10-.0212*page,
     tilt:page%2?-.329:.741,magnify:page/(F.FOLIO_LEAVES-1)});
   const tape=F.folioPacket(s,{...paint,clears:12,save:'ignored'},fromCalm);
   const code=F.cardLinkCode(tape),p=F.folioReadLink(code);
   assert.equal(tape.length,20);assert.equal(code.length,27);
   assert.equal(page,p.page);assert.deepEqual(p.paint,paint);
   eq(p.time,s.time,1/479);eq(p.tilt,s.tilt,.00006);eq(p.zoom,s.magnify,.000009);
   const data=F.stampPng(pixel,tape);
   assert.deepEqual(await F.openDeckleMedia(new Blob([data],{type:'image/png'})),{folio:p});
   for(const calm of [false,true]){
     const u=F.folioState(p.page);
     F.folioRestore(u,p,calm);F.folioStep(u,.11,calm);
     const angle=(st,rest)=>st.yaw+(rest?0:.043*Math.sin(.326*st.time));
     const a=angle(s,fromCalm),b=angle(u,calm);
     eq(Math.sin(a),Math.sin(b),.00006);eq(Math.cos(a),Math.cos(b),.00006);
     assert.ok(u.frozen);eq(u.time,p.time);eq(u.open,1);
     assert.equal(F.cardLinkCode(F.folioPacket(u,p.paint,calm)),code);
   }
 }
});
test('Damaged, repeated, truncated and out-of-range print data cannot open a scene',async()=>{
 const packet=F.folioPacket(F.folioState(0),paint),code=F.cardLinkCode(packet);
 for(const x of ['',null,2,code+'=',code.substring(1),code+'X',code.slice(0,13)+' '+code.slice(14)])
   assert.equal(F.folioReadLink(x),null);
 for(let n=0;n<packet.length;n++){
    const bad=packet.slice();bad[n]^=1;
    assert.equal(F.folioDecode(bad),null);assert.equal(F.folioDecode(packet.slice(0,n)),null);
 }
 for(const [i,x] of [[0,0],[1,0],[2,2],[3,F.FOLIO_LEAVES],[8,127],[10,100],[10,236],[15,4]]){
    const bad=packet.slice();bad[i]=x;
    new DataView(bad.buffer).setUint32(16,F.cardCrc(bad,0,16));
    assert.equal(F.folioDecode(bad),null);
 }
 const data=F.stampPng(pixel,packet),damaged=data.slice();damaged[damaged.length-21]^=1;
 for(const bytes of [pixel,damaged,data.slice(1),data.slice(0,-2),F.stampPng(data,packet),data.slice(0,50)]){
    const result=await F.openDeckleMedia(new Blob([bytes]));
    assert.ok(!result.folio);
 }
});

function routeDesk({lit=false,ready=false,night=false,sky=false,rider=false,tide=false,wings=false}={}){
 const scene=[
    foundation,read('86_folio_journal').split("$('folioJournal')")[0],
    fn('86_folio','function folioLaunch'),fn('81_guidance','function saveRun'),
    'const lit='+lit+',ready='+ready+',night='+night+',sky='+sky+',rider='+rider+',tide='+tide+',wings='+wings+';',
    `let mode='title',folioReader=null,saveT=99,lastSaved=null;
     const companyDesk={q:{carbon:{}},part:'play'};
     const calls=[],trip={},paperBird={borrowed:false},airborneShoal=false,caravan={rider},
       note=(...args)=>calls.push(args),canUseGifts=()=>true,tideOpen=()=>lit,canGoBelow=()=>tide,
       lineAllowed=()=>sky,mayCallLine=()=>sky&&!rider,
       saved=()=>ready?{S:{done:lit}}:null,
       $=id=>({click:()=>note('click',id)}),begin=v=>note('begin',v),
       openCompany=(unused,boarding)=>{note('company',boarding);return {};},
       quireStopReason=()=>rider?'riding':'',callIslandCompany=()=>note('island crew'),
       crewRest=()=>note('rest'),crewCommand=key=>note(key),crewAirDesk=(d,hot,crossing)=>note('air',hot,crossing),
       crewEnterPort=(c,index,mara)=>note('city',index,mara),
       crewPleatOpen=d=>note('harbour',d.part),crewEnterFight=(d,part,k)=>note('fight',part,k),CREW_FOLD_LESSON=10,
       crewOpenThread=d=>note('rescue',!!d.threadJournal),crewThreadCommand=(d,key,n)=>note(key,n),
       firstTicket=n=>n,openTicket=(n=0,how='ride')=>note('ticket',how,n),
       postcardActs=[{id:'land'},{id:'sea'}],loadCard=i=>note('card',i),
       startSound=()=>{},openRibbon=()=>note('fly'),openMinute=()=>note('minute'),crewLastOpen=()=>note('last post'),
       inviteDive=()=>note('under'),useRailTicket=id=>note(id),resume=()=>note('resume'),
       mapGoal=id=>({title:id}),resetGuidance=()=>{},say=()=>{},
       ticketDesk=null,isAdventure=()=>true,yesterdayLoose=()=>false,squallRun=null,
       volatileSave=new Set(['present']),saveDesk={write:s=>{note('save',s);return true;}},
       snapshot=()=>trip.focus??'original',crew={port:{bells:night?255:1,archive:{clears:wings?1:0}}};
     function folioClose(d){mode=d.routes?'pause':'title';folioReader=null;}
     function run(page,alt,island=false){
        mode=island?'pause':'title';calls.length=0;
        const routes=island?folioJourneys():null,record=saved();
        const label=(routes?routes[page]:folioStory(page,record,crew))[alt?3:2];
        folioReader={routes,record,s:{page}};mode='folio';saveRun();
        if(calls.length)throw Error('A hidden tab saved a preview');
        folioLaunch(alt);return [label,...calls];
     }`
 ].join('\n');
 return compile(scene,['run']).run;
}
test('Eighteen title destinations match the labels, including the reversed ocean choices',()=>{
 const fresh=routeDesk(),lit=routeDesk({ready:true,lit:true,night:true,wings:true});
 assert.deepEqual(fresh(0,false),['Start adventure',['begin',false]]);
 assert.deepEqual(lit(0,false),['Continue adventure',['begin',true]]);
 assert.deepEqual(fresh(0,true),['Daily ascent',['click','daily']]);
 assert.deepEqual(fresh(1,false),['Visit Bellwater',['company','island'],['city',-1,false]]);
 assert.deepEqual(lit(1,false),['Return to Bellwater',['company','island'],['city',-1,false]]);
 assert.deepEqual(fresh(1,true),['The Drowned Press',['company',undefined]]);
 assert.deepEqual(fresh(2,false),['Meet Mara',['company','island'],['city',0,true]]);
 assert.deepEqual(lit(2,false),['Meet Mara again',['company','island'],['city',0,true]]);
 assert.deepEqual(lit(2,true),fresh(1,false));
 assert.deepEqual(fresh(3,false),['Board the train',['ticket','ride',0]]);
 assert.deepEqual(fresh(3,true),['Practice the rescue',['ticket','practice',1120]]);
 assert.deepEqual(fresh(4,false),['Play a postcard',['card',1]]);
 assert.deepEqual(fresh(4,true),fresh(0,false));
 assert.deepEqual(lit(4,false),lit(0,false));
 assert.deepEqual(lit(4,true),['Postcards',['card',1]]);
 assert.deepEqual(fresh(5,false),['Fly the ribbon',['fly']]);
 assert.deepEqual(fresh(5,true),['Play trailer',['last post']]);
 assert.deepEqual(fresh(7,false),['Fly the Sound',['company','island'],['air',false,true]]);
 assert.deepEqual(fresh(8,false),['Fly to Pleat',['company','island'],['harbour','hub']]);
 assert.deepEqual(fresh(8,true),['The Foldsmith',['company',undefined],['fight','lab',10]]);
 assert.deepEqual(fresh(7,true),['Visit the Hangar',['company','island'],['air',false,true],['hangar']]);
 assert.deepEqual(fresh(6,false),['Play with an ally',['company','island'],['rescue',false]]);
 assert.deepEqual(fresh(6,true),['Local co-op',['company','island'],['rescue',false],['duo',1]]);
});
test('A parked island can only change its compass or use an in-world route',()=>{
 const early=routeDesk(),sea=routeDesk({ready:true,lit:true,sky:true,tide:true});
 const aboard=routeDesk({ready:true,lit:true,sky:true,rider:true});
 const pin=(go,i,alt,id)=>assert.deepEqual(go(i,alt,true).slice(1),[['save',id],['resume']]);
 pin(early,0,false,'road');pin(early,0,true,'lamp');pin(sea,0,true,'carbon');
 pin(early,1,true,'bellwater');pin(early,2,true,'bellwater');pin(early,3,false,'train');
 pin(early,4,false,'lamp');pin(sea,4,false,'tide-bell');pin(sea,4,true,'ravel');
 assert.deepEqual(early(2,false,true).slice(1),[['company','island'],['city',0,true]]);
 assert.deepEqual(sea(1,false,true).slice(1),[['company','island'],['city',-1,false]]);
 assert.deepEqual(aboard(3,false,true).slice(1),[['resume']]);
 assert.deepEqual(sea(3,false,true).slice(1),[['board']]);
 assert.deepEqual(sea(5,true,true).slice(1),[['under']]);
 assert.deepEqual(sea(5,false,true).slice(1),[['fly']]);
 assert.deepEqual(early(5,false,true).slice(1),[['resume']]);
 assert.deepEqual(early(8,false,true),[['Fly to Pleat','pleat'],['company','island'],['harbour','hub']]);
 assert.deepEqual(early(8,true,true),[['The Foldsmith','bench'],['company',undefined],['fight','lab',10]]);
 assert.deepEqual(early(7,false,true),[['Fly from Quire','takeoff'],['island crew'],['rest'],['air',false,true]]);
 assert.deepEqual(early(7,true,true),[['Fly from Bellwater','sound'],['company','island'],['air',false,true]]);
 assert.deepEqual(early(6,false,true).slice(1),[['company','island'],['rescue',true]]);
 assert.deepEqual(sea(6,true,true).slice(1),[['company','island'],['rescue',true],['duo',1]]);
});

test('A still print sleeps until a camera, clock, page, size or context change',()=>{
 const d=compile([read('00_util'),read('58_folio_motion'),
  `const CALM=false;let innerWidth=950,innerHeight=700,calls=0,nav=0;
   const s=folioState(),folioReader={s,view:{},paint:{},bounds:true};
   const folioDraw=()=>calls++,folioClockUI=()=>{},folioPageText=()=>nav++,sfx=()=>{},
   folioMeasure=d=>{d.w=innerWidth;d.h=innerHeight;d.bounds=false;};
   const count=()=>calls,resize=()=>innerWidth++,dirty=()=>folioReader.bounds=true,
   landed=()=>nav;`,
  fn('86_folio','function folioFrame')
 ].join('\n'),['s','folioFrame','count','resize','dirty','landed']);
 const frame=(n=1)=>{for(let j=0;j<n;j++)d.folioFrame(1/30);};
 d.s.open=1;d.s.frozen=true;
 frame(181);assert.equal(d.count(),1);
 d.s.time=4.5;frame(13);assert.equal(d.count(),2);
 d.resize();frame(9);assert.equal(d.count(),3);
 d.dirty();frame();assert.equal(d.count(),4);
 F.folioLook(d.s,.61,.04,.3);frame(105);
 const stopped=d.count();assert.ok(stopped>14&&stopped<70);
 frame(50);assert.equal(d.count(),stopped);
 F.folioAsk(d.s,3);frame(48);
 assert.equal(d.landed(),1);assert.equal(d.s.page,3);
 assert.ok(d.count()>stopped+35);
 const before=d.count();frame(6);assert.equal(d.count(),before+6);
});
test('Repeated taps during a reversal use the destination of the leaf in flight',()=>{
 const s=F.folioState(1);
 F.folioAsk(s,4);assert.equal(F.folioStep(s,.07).turn.sign,1);
 F.folioAsk(s,2);const path=[];
 for(let i=0;i<89;i++){
   const f=F.folioStep(s,.045);
   if(f.land)path.push([s.page,f.turn.sign]);
 }
 assert.deepEqual(path,[[4,1],[2,-1]]);
});

test('the red kite postcard carries its paper decoration only on the new page, and never a winning save',()=>{
 const s=F.folioState(6);s.magnify=1.2;
 const full=F.folioDecode(F.folioPacket(s,{...paint,thread:true,record:{clears:1}}));
 assert.equal(full.page,6);assert.equal(full.zoom,1);
 assert.deepEqual(full.paint,{...paint,thread:true});
 for(let i=0;i<6;i++){
    const p=F.folioState(i);
    assert.deepEqual(F.folioPacket(p,paint),F.folioPacket(p,{...paint,thread:true}));
 }
});
test('A flight card carries its miniature alone. Other pages keep the same bytes.',()=>{
 for(const wing of [0,1,2]){
    const model=F.folioState(7);
    const tape=F.folioPacket(model,{...paint,wing,thread:true,notes:511,save:{pilot:'Miri'}});
    const scene=F.folioDecode(tape);
    assert.equal(scene.page,7);
    assert.deepEqual(scene.paint,{...paint,...wing?{wing}:{}});
    for(let i=0;i<7;i++)assert.deepEqual(F.folioPacket(F.folioState(i),paint),F.folioPacket(F.folioState(i),{...paint,wing}));
    tape[15]=12;
    new DataView(tape.buffer).setUint32(16,F.cardCrc(tape,0,16));
    assert.equal(F.folioDecode(tape),null);
 }
});

test('The harbour print carries enamel and pearls only on the ninth page',()=>{
 const sheet=F.folioState(8);
 for(let n=0;n<64;n++){
    const b=F.folioPacket(sheet,paint);
    b[15]=3|(n<<2);
    new DataView(b.buffer).setUint32(16,F.cardCrc(b,0,16));
    const card=F.folioDecode(b);
    if(n>15&&n!==31&&n!==63){
       assert.equal(card,null);continue;
    }
    const extra=n?{lamps:n&15}:{};
    if(n>=31)extra.mother=true;
    if(n===63)extra.reply=true;
    assert.deepEqual(card.paint,{...paint,...extra});
    assert.deepEqual(b,F.folioPacket(sheet,{...card.paint,best:[4],wing:2,thread:true}));
    assert.deepEqual(F.folioDecode(F.folioPacket(F.folioState(2),card.paint)).paint,paint);
 }
});
