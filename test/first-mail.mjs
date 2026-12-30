import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=file=>fs.readFileSync(new URL('../'+file,import.meta.url),'utf8');
const template=read('src/index.src.html');
const boot=read('src/88_first_mail.js'),quality=read('src/88_quality.js');
const create=new Function('host',`"use strict";
 const {document,addEventListener,$,startSound,location}=host;
 ${boot}
 ${quality}
 return {openingOrders,openingAddress,openingMaterials,prepareFirstInk,openFrontPage,fitSurface}`);
const {openingOrders,openingAddress,openingMaterials,prepareFirstInk,fitSurface}=create({});
test('a selection can be changed and withdrawn before the courier leaves',()=>{
 const choices=openingOrders();
 assert.equal(choices.take(),null);
 assert.equal(choices.offer('begin'),false);
 const q=openingOrders();
 for(const id of ['begin','folioDoor','companyDoor','minuteDoor','turnDoor','wingsDoor','noonDoor','matinee','openCards','titleFiles','goInfo','importOld']){
    assert.ok(template.includes('id="'+id+'"'));
    assert.ok(q.offer(id));assert.equal(q.chosen.id,id);
 }
 assert.equal(q.offer('guide'),false);
 q.cancel();assert.equal(q.chosen,null);
 assert.equal(openingAddress('goInfo',true),'Daily ascent');
 assert.equal(openingAddress('goInfo',false),'Mount Quire');
 q.offer('begin');q.offer('companyDoor');
 assert.equal(q.take().id,'companyDoor');assert.equal(q.take(),null);
});
function makeMailbox(hash=''){
 const els={},listeners=new Map();
 const get=id=>{
   const classes=new Set();
   return els[id]??={id,classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
     closest:sel=>sel==='button'||id==='begin'?els[id]:null,
     hidden:false,open:false,style:{},focus(){this.focused=true;},close(){this.open=false;}};
 };
 const hooks=(type,fn,o)=>{
    assert.ok(o.capture);listeners.set(type,fn);
    o.signal.addEventListener('abort',()=>listeners.delete(type),{once:true});
 };
 const code=create({document:{body:get('body')},location:{hash},$:get,addEventListener:hooks,startSound(){}});
 const box=code.openFrontPage();
 function send(id,type='click'){
    const e={target:get(id),code:id,preventDefault(){this.consumed=true;},stopImmediatePropagation(){this.halt=true;}};
    listeners.get(type)?.(e);
    return !!e.consumed;
 }
 return {get,send,box,listeners};
}
test('the guide is live before graphics, activating a door only once after startup',()=>{
 const {get,send,box,listeners}=makeMailbox();
 assert.equal(send('guide'),false);assert.equal(send('fullscreen'),false);
 assert.equal(send('titleSound'),false);assert.equal(send('companyDoor'),true);
 assert.equal(box.otherShore(),true);
 assert.equal(get('firstNote').textContent,'The Drowned Press');
 assert.equal(send('begin'),true);
 assert.equal(box.otherShore(),false);
 assert.equal(get('companyDoor').classList.contains('onOrder'),false);
 assert.equal(send('unqueue'),true);assert.equal(get('begin').focused,true);
 assert.equal(get('unqueue').hidden,true);
 send('minuteDoor');assert.equal(send('Escape','keydown'),true);
 assert.equal(get('unqueue').hidden,true);
 send('openCards');assert.equal(send('daily'),false);
 assert.equal(get('unqueue').hidden,true);
 get('info').open=true;
 assert.equal(send('goInfo'),true);assert.equal(get('info').open,false);
 assert.deepEqual(box.finish(),{id:'goInfo',title:'Daily ascent',race:true});
 assert.equal(box.finish(),null);
 assert.equal(listeners.size,0);assert.equal(send('goInfo'),false);
 assert.equal(get('firstMail').hidden,true);assert.equal(get('body').classList.contains('takingMail'),false);
});
test('a late choice can avoid island work and direct visits leave the save untouched',()=>{
 for(const link of ['#press','#bellwater']){
    const {box,send}=makeMailbox(link);
    assert.ok(box.otherShore());send('begin');assert.ok(!box.otherShore());
    send('Escape','keydown');assert.ok(box.otherShore());assert.equal(box.finish(),null);
 }
 const {box,send}=makeMailbox();
 send('companyDoor');send('switch','hashchange');assert.equal(box.finish(),null);
});
test('prelinking uses visible layers, rejects occluded groups and never reparents a mesh',()=>{
 const parent={},nodes=[];
 function part(id,visible,mesh=true){
    const node={id,material:{visible},parent,frustumCulled:true,layers:{test:v=>v===0},inside:true};
    if(!mesh)node.isSprite=true;
    nodes.push(node);return node;
 }
 part('visible',true);
 const back=part('off camera',true);back.inside=false;
 const sky=part('sky',true);sky.inside=false;sky.frustumCulled=false;
 const slot=part('hidden layer',true);slot.layers.test=()=>false;
 const group=part('container',true);delete group.material;
 const two=part('sides',true);two.material=[{visible:true},{visible:false}];
 part('day',false);part('light',true,false);
 const a=openingMaterials({traverseVisible:f=>nodes.forEach(f)},{layers:0},
    {intersectsObject:o=>!o.isSprite&&o.inside,intersectsSprite:o=>o.isSprite});
 for(const key of ['traverse','traverseVisible']){
    const ids=[];a[key](o=>ids.push(o.id));
    assert.deepEqual(ids,['visible','sky','sides','light']);
 }
 for(const o of nodes)assert.equal(o.parent,parent);
});
test('slow graphics yield to input while fast programs batch together',async()=>{
 const run=async(cost,leave)=>{
    let work=0,time=0,breaks=0;
    const shown=[];
    const entries=Array.from({length:29},()=>({getUniforms(){work++;time+=cost;}}));
    await prepareFirstInk(entries,{now:()=>time,stop:()=>breaks===leave,
      progress:f=>shown.push(f),pass:async()=>{breaks++;time+=40;}});
    assert.equal(shown.length,breaks);
    for(const f of shown)assert.ok(f>0&&f<1);
    return {work,breaks};
 };
 assert.deepEqual(await run(.1),{work:29,breaks:0});
 assert.deepEqual(await run(3),{work:29,breaks:7});
 assert.deepEqual(await run(100,2),{work:2,breaks:2});
 assert.deepEqual(await run(100,0),{work:0,breaks:0});
});
test('only one canvas allocation per resize, with physical pixels checked on restoration',()=>{
 const target={x:300,y:150,r:1,n:0,domElement:{width:300,height:150},
   getSize(s){s.x=this.x;s.y=this.y;},getPixelRatio(){return this.r;},
   setDrawingBufferSize(x,y,r){
     this.x=x;this.y=y;this.r=r;this.n++;
     this.domElement.width=Math.floor(x*r);this.domElement.height=Math.floor(y*r);
   }};
 const size={};
 for(const [x,y,r] of [[956,834,1.5],[390,844,1.25],[844,390,1.25],[844,390,.72],[3840,2160,1]]){
    const n=target.n;
    assert.ok(fitSurface(target,size,x,y,r));
    for(let j=0;j<50;j++)assert.equal(fitSurface(target,size,x,y,r),false);
    assert.equal(target.n,n+1);
 }
 target.domElement.width=0;
 assert.equal(fitSurface(target,size,3840,2160,1),true);
 assert.equal(target.domElement.width,3840);
});
test('a dropped replay is retained for one handoff and can be replaced by a trip',()=>{
 const item={name:'letter.png'};
 const q=openingOrders();
 q.offer('titleFiles');q.drop(item);
 assert.equal(q.take().file,item);
 assert.equal(q.drop(item),false);
 const next=openingOrders();next.drop(item);next.offer('begin');
 assert.equal(next.take().id,'begin');
});

function bindMenu(){
 const doc={activeElement:null},map={};
 const $=id=>map[id]??={id,hidden:false,focus(){doc.activeElement=this;},click(){this.onclick();},classList:{add(){},remove(){}}};
 $('extraChoices').hidden=$('firstMail').hidden=true;
 const menu=new Function('$','document','AC','muted',read('src/88_opening.js')+
    '\nreturn {frontRows,frontNext,frontStep,frontKey,frontBack};')($,doc,null,true);
 return {...menu,$,doc};
}
test('the title has no dead ends on either page while the artwork loads or after',()=>{
 const {frontRows,frontNext}=bindMenu();
 for(const more of [false,true])for(const warm of [true,false]){
   const all=frontRows(more,warm).flat();
   assert.equal(all.includes('unqueue'),warm);
   for(const start of all){
      assert.equal(template.split('id="'+start+'"').length,2);
      const seen=new Set([start]);
      for(const from of seen)for(const dir of ['left','down','right','up'])seen.add(frontNext(more,warm,from,dir));
      assert.deepEqual([...seen].sort(),[...all].sort());
   }
   assert.equal(frontNext(more,warm,'','down'),'begin');
 }
});
test('the switch to More transfers focus and Escape gives it back',()=>{
 const {doc,$,frontKey,frontBack}=bindMenu();
 const key=code=>{let caught=false;frontKey({code,preventDefault(){caught=true;}});return caught;};
 $('begin').focus();
 for(const d of ['Down','Down','Down','Right'])assert.ok(key('Arrow'+d));
 assert.equal(doc.activeElement,$('morePaths'));
 doc.activeElement.click();
 assert.equal(doc.activeElement,$('turnDoor'));
 assert.ok($('frontList').hidden&&!$('extraChoices').hidden);
 assert.equal(key('KeyW'),false);
 assert.ok(key('Escape'));assert.equal(doc.activeElement,$('morePaths'));
 assert.equal(key('Escape'),false);
 let n=0;$('unqueue').onclick=()=>n++;
 $('firstMail').hidden=false;
 frontBack();assert.equal(n,1);
 $('firstMail').hidden=true;
 frontBack();assert.equal(n,1);
 assert.ok($('extraChoices').hidden&&!$('frontList').hidden);
});
test('a menu change cancels an earlier destination selected while warming',()=>{
 for(const change of ['morePaths','frontBack']){
    const {box,send}=makeMailbox();
    send(change==='morePaths'?'begin':'matinee');
    assert.equal(send(change),false);assert.equal(box.finish(),null);
 }
});

test('the field guide starts where Start adventure will place Tuck, and updates with the device',()=>{
 const src=read('src/85_flow.js'),ui=read('src/80_ui.js');
 const wire=src.slice(src.indexOf('function turnGuide('),src.indexOf("$('daily').onclick="));
 const draw=ui.slice(ui.indexOf('const keyHTML'),ui.indexOf('const extra=ringing'));
 const els={},$=id=>els[id]??={classList:{add(){}},showModal(){},setAttribute(){}};
 const vm=new Function('$',`let resume=false,tap=false,padUI=false,CALM=false;
   const saved=()=>resume,legacyAdventure=()=>null,touchHints=()=>tap,
     show=(id,b)=>$(id).hidden=!b,setText=(id,t)=>$(id).textContent=t,
     PAD_LIST=[],TOUCHLIST=[],KEYLIST=[];
   ${draw}};
   ${wire}
   return (r,c,p,t)=>{resume=r;CALM=c;padUI=p;tap=t;$('guide').onclick();}`)($);
 for(const [pad,tap,open,beat,match] of [[false,false,'Space','E','F'],[true,false,'A','Y','X'],[false,true,'Unfold','Beat','Match']]){
    vm(false,false,pad,tap);
    assert.equal(els.guideSky.hidden,false);
    assert.ok(els.freefall.innerHTML.startsWith('<dt>'+open+'</dt>'));
    assert.ok(els.freefall.innerHTML.includes('<dt>'+beat+'</dt>'));
    assert.ok(els.takeoff.innerHTML.startsWith('<dt>'+match+'</dt>'));
    $('turnGuide').onclick();assert.equal(els.fieldControls.hidden,false);
    for(const [save,calm] of [[1,0],[0,1],[1,1]]){
       vm(save,calm,pad,tap);
       assert.ok(els.guideSky.hidden);assert.ok(els.fieldControls.hidden);
       assert.equal(els.goInfo.textContent,save?'Continue adventure':'Start adventure');
    }
 }
 assert.ok(template.indexOf('id="freefall"')<template.indexOf('id="takeoff"'));
});

test('Rescue Vesper shares the trailer row and a single cancellable opening order',()=>{
 const {frontNext}=bindMenu();
 for(const warm of [false,true]){
    for(const more of [false,true]){
       assert.equal(frontNext(more,warm,more?'openCards':'guide','down'),'silverDoor');
       assert.equal(frontNext(more,warm,'silverDoor','right'),'minuteDoor');
       assert.equal(frontNext(more,warm,'minuteDoor','left'),'silverDoor');
       assert.equal(frontNext(more,warm,'silverDoor','up'),more?'openCards':'guide');
       assert.equal(frontNext(more,warm,'begin','right'),'minuteDoor');
    }
 }
 const {get,box,send}=makeMailbox();
 send('begin');
 assert.equal(send('silverDoor'),true);
 assert.equal(get('firstNote').textContent,'Rescue Vesper');
 assert.ok(!get('begin').classList.contains('onOrder'));
 assert.ok(get('silverDoor').classList.contains('onOrder'));
 assert.equal(send('Escape','keydown'),true);
 assert.ok(!get('silverDoor').classList.contains('onOrder'));
 send('minuteDoor');send('silverDoor');
 assert.deepEqual(box.finish(),{id:'silverDoor',race:false,title:'Rescue Vesper'});
 assert.equal(box.finish(),null);
});
