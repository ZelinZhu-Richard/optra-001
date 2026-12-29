import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const model=fs.readFileSync(new URL('../src/88_controller.js',import.meta.url),'utf8');
const {PAD,freshPad,padVector,padAim,padFrame,padTarget,padPrompt}=new Function(model+'\nreturn {PAD,freshPad,padVector,padAim,padFrame,padTarget,padPrompt}')();
const device=(bits=0,axes=[0,0,0,0])=>({connected:true,mapping:'standard',axes,buttons:Array.from({length:17},(_,i)=>({pressed:!!(bits&(1<<i)),value:0}))});
test('Only connected standard gamepads are admitted, including sparse arrays',()=>{
 const old=freshPad();
 for(const missing of [null,undefined,{},false,{...device(),connected:false},{...device(),mapping:''}]){
    assert.equal(padFrame(old,missing,0),null);
 }
 assert.deepEqual(padFrame(old,{...device(),axes:[],buttons:[]},0),old);
});
test('Axes have a circular dead zone and continuous, capped steering',()=>{
 for(const [x,y] of [[NaN,1],[1,undefined],[0,0],[.11,.11],[-.18,0]]){
    assert.deepEqual(padVector(x,y,.18),{x:0,y:0});
 }
 for(let degrees=-180;degrees<180;degrees+=3){
    const x=Math.cos(degrees*Math.PI/180),y=Math.sin(degrees*Math.PI/180);
    let r=0;
    for(let i=0;i<=150;i++){
       const p=padVector(x*i*.01,y*i*.01,.18),rr=Math.hypot(p.x,p.y);
       assert.ok(rr>=r-1e-8&&rr<=1+1e-8);
       assert.ok(Math.abs(p.x*y-p.y*x)<1e-9);
       r=rr;
    }
    assert.ok(Math.abs(r-1)<1e-8);
 }
 assert.ok(padAim(.4)<.4);assert.equal(padAim(1),1);assert.equal(padAim(-1),-1);
});
test('One press produces one action regardless of refresh, including during diagonal motion',()=>{
 let last=freshPad();
 for(let i=0;i<16;i++){
    const pad=device(1<<i,[.6,-.8,0,0]),k=1<<i;
    let first=padFrame(last,pad,42);
    assert.equal(first.tap,k);
    assert.ok(first.used);
    for(let n=0;n<270;n++){
       first=padFrame(first,pad,43+n*4);
       assert.equal(first.tap|first.lift,0);assert.equal(first.held,k);
    }
    last=padFrame(first,device(),1180);
    assert.equal(last.lift,k);assert.equal(last.held,0);
 }
 assert.deepEqual(Object.values(PAD),Array.from({length:16},(_,i)=>1<<i));
 const held=device(0,[0,-1,.9,.9]);held.buttons[7].value=.77;
 const f=padFrame(last,held,1190);
 assert.ok(f.run&&f.y===1&&f.ry>0&&f.rx>0);
});
test('Stick and D-pad page navigation repeat on a clock and reset on reversal',()=>{
 let f=freshPad();
 for(const [t,k,nav] of [[0,'down','down'],[112,'down',''],[387,'down',''],[388,'down','down'],[532,'down','down'],[548,'up','up'],[567,'',''],[577,'down','down']]){
    f=padFrame(f,device(PAD[k]),t);
    assert.equal(f.nav,nav);
 }
 const slight=padFrame(f,device(0,[.22,.19,-.22,.21]),898);
 assert.ok(!slight.used&&!slight.nav);
 const mixed=padFrame(slight,device(PAD.left,[1,1,0,0]),900);
 assert.equal(mixed.nav,'left');assert.equal(mixed.y,0);
});
test('Navigation follows a vertical title and the same actions arranged horizontally on phones',()=>{
 const box=(x,y,width,height=40)=>({x,y,width,height});
 const landscape=[box(10,2,250),box(10,46,140),box(10,89,147),box(750,140,46)];
 assert.equal(padTarget(landscape,0,'down'),1);
 assert.equal(padTarget(landscape,1,'down'),2);
 assert.equal(padTarget(landscape,2,'up'),1);
 assert.equal(padTarget(landscape,2,'right'),2);
 const portrait=[box(14,2,337),box(14,46,169),box(184,46,168),box(230,111,44)];
 assert.equal(padTarget(portrait,1,'right'),2);
 assert.equal(padTarget(portrait,2,'up'),0);
 assert.equal(padTarget(portrait,2,'left'),1);
 assert.equal(padTarget(portrait,2,'down'),3);
});
test('Controller hints distinguish movement from the four face buttons',()=>{
 assert.equal(padPrompt('Shift + Space'),'RT + A');
 assert.equal(padPrompt('E'),'Y');
 assert.equal(padPrompt('W A S D'),'Left stick');
 assert.equal(padPrompt('W + Space'),'Up + A');
 assert.equal(padPrompt('Five matches. F strikes one.'),'Five matches. X strikes one.');
 assert.equal(padPrompt('A paper lantern. F lights it.'),'A paper lantern. X lights it.');
 assert.equal(padPrompt('A and D turn. Space leaps.'),'Left and right turn. A leaps.');
 assert.equal(padPrompt('Click a mirror or walk to it and press E.'),'Walk to a mirror and press Y.');
});

test('Journal targets stay under a finger until click and pad actions keep their focus',()=>{
 const src=fs.readFileSync(new URL('../src/89_controller_ui.js',import.meta.url),'utf8');
 const run=new Function(`
 let padUI=false,touchUI=true,keyboardHints=true,mode='pause',callKey='step',changes=0;
 const stopController=()=>{padUI=false;};
 const showKeys=()=>changes++;
 ${src.slice(src.indexOf('function followInput('),src.indexOf("for(const type of ['pointerdown','click'"))}
 return (e,pad=false)=>{if(pad)padUI=true;followInput(e);return [padUI,keyboardHints,changes];};`)();
 const sheet={closest:s=>s.includes('#pause')},play={closest:()=>false};
 for(const pointerType of ['touch','mouse']){
    const e={target:sheet,pointerType};
    assert.deepEqual(run({...e,type:'pointerdown'},true),[true,true,0]);
    assert.deepEqual(run({target:sheet,type:'click',detail:0}),[true,true,0]);
 }
 assert.deepEqual(run({target:sheet,type:'click',pointerType:'touch'}),[false,false,1]);
 assert.deepEqual(run({target:play,type:'keydown',code:'KeyX'}),[false,true,2]);
 assert.deepEqual(run({target:play,type:'pointerdown',pointerType:'touch'}),[false,false,3]);
 assert.deepEqual(run({target:play,type:'keydown',code:'KeyZ'}),[false,true,4]);
 assert.deepEqual(run({target:play,type:'click',pointerType:'touch'}),[false,true,4]);
});

test('Switching controls during takeoff still clears the grate action on the first airborne frame',()=>{
 const src=fs.readFileSync(new URL('../src/89_controller_ui.js',import.meta.url),'utf8');
 const lift=new Function('keyboardHints','e',`
 const mode='play',touchUI=true,padUI=false,showKeys=()=>{};
 let callKey='Match',label=callKey;
 ${src.slice(src.indexOf('function followInput('),src.indexOf("for(const type of ['pointerdown','click'"))}
 followInput(e);
 const call='';
 if(callKey!==call)label=call;
 return [keyboardHints,label];`);
 assert.deepEqual(lift(false,{type:'keydown',code:'Space'}),[true,'']);
 assert.deepEqual(lift(true,{type:'pointerdown',pointerType:'touch',target:{}}),[false,'']);
});
