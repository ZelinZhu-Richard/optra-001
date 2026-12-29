import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {toyRig,margins} from './theatre-rig.mjs';
const Q=toyRig();
const read=name=>fs.readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
function poses(v){
 const points=[];
 v.board.traverse(m=>{if(m.geometry&&m.material!==v.shine.material)points.push([+m.visible,...m.matrixWorld.elements]);});
 return points.flat();
}
test('the six ink plates, courier poses and mechanisms wind either way without history or island assets',()=>{
 const covers=new Set();
 for(let i=0;i<6;i++){
    const v=Q.toyStage(i,[false,true,true,true,false,true]);
    const plate=Q.toyPrint(i);covers.add(plate);
    assert.ok(!/NaN|undefined|Infinity/.test(plate));
    assert.notEqual(plate,Q.toyPrint(i,true));
    Q.toyWindow(v,{left:94,top:218,width:538,height:421},1102,654);
    const snapshots=[];
    for(let j=0;j<=69;j++){
       Q.toyDress(v,j*9/69,1,-.162,.14);
       const a=poses(v);
       assert.ok(a.every(Number.isFinite));
       snapshots.push(a);
    }
    assert.notDeepEqual(snapshots[5],snapshots[43]);
    for(let j=69;j>=0;j--){
       Q.toyDress(v,j*9/69,1,-.162,.14);
       assert.deepEqual(poses(v),snapshots[j],i+' reverse at '+j);
    }
    const resources=new Set();
    v.sc.traverse(o=>{
       for(const r of [o.material,o.geometry])if(r)resources.add(r);
    });
    for(const m of resources)m.addEventListener('dispose',()=>{resources.delete(m)});
    Q.toyOffstage(v);
    assert.equal(resources.size,0);
 }
 assert.equal(covers.size,6);
});
test('the keeper’s book stays inside the window on portrait, square, standard and wide paper',()=>{
 let count=0;
 for(let i=0;i<6;i++){
    const v=Q.toyStage(i,Array(6).fill(false));
    for(const ratio of [.739,1,1.34,2.333]){
       Q.toyWindow(v,{width:604*ratio,height:604,top:0,left:0},604*ratio,604);
       for(const turn of [-.561,-.167,0,.224,.561])for(const nod of [-.161,0,.219])
          for(const t of [0,1.45,3.4,5.27,7.738,7.97,8.827]){
             Q.toyDress(v,t,1,turn,nod);
             const r=margins(Q.THREE,v);
             assert.ok(r.every(a=>Math.abs(a)<.982),[i,turn,nod,t,ratio,r].join(' '));count++;
          }
    }
    Q.toyOffstage(v);
 }
 assert.equal(count,2520);
});

function winding(i=0,quiet=false,device='keys'){
 const words=read('88_controller');
 const source=read('86_theatre');
 const parts=new Map(),tones=[];
 function $(id){
    if(!parts.has(id))parts.set(id,{id,events:{},clientWidth:540,style:{setProperty(){}},
       addEventListener(type,f){this.events[type]=f},setAttribute(k,v){this[k]=v;},
       getBoundingClientRect(){return {width:540,height:450}}});
    return parts.get(id);
 }
 const code=[
   read('00_util'),words.slice(words.indexOf('const PAD_WORDS'),words.indexOf('const PAD_LIST')),
   read('83_theatre_notes'),source,
   `const padUI=device==='pad',touchHints=()=>device==='touch';
    const key=(k,t)=>padUI?padPrompt(k):touchHints()?t:k;
    const MAIL=Array.from({length:6},(_,id)=>({id,clue:'Clue '+id}));
    const inBag=()=>false,completed=()=>false,setText=(id,t)=>$(id).textContent=t;
    const innerWidth=900,innerHeight=700,PAD={lb:1,rb:2,view:4};
    const hillVoices=f=>f(),paperVoice=(...a)=>tones.push(a);
    let renders=0;
    const toyWindow=()=>{},toyDress=()=>{renders++};
    const d=toyDesk={i,t:0,age:0,started:false,playing:false,dirty:true,turn:0,want:0,lean:0,nod:0};
    return {d,tones,$,renders:()=>renders,toyKey,toyPad,toyFrame,toyRest,toyPlay,toyLines,beat:()=>toyBeat(i,d.t)};`
 ].join('\n');
 return new Function('$','i','CALM','device','tones',code)($,i,quiet,device,tones);
}
test('a quiet first reveal starts at the first instruction, steps through all six and waits without advancing',()=>{
 for(let i=0;i<6;i++){
    const {d,toyPlay,toyFrame,beat,$,toyLines,renders,tones}=winding(i,true,'touch');
    toyFrame(0);
    assert.equal($('toyText').textContent,'Clue '+i);
    for(let k=0;k<6;k++){
       toyPlay();toyFrame(.01);
       assert.equal(beat(),k);
       assert.equal($('toyText').textContent,toyLines(i)[k]);
       const t=d.t,now=renders();
       for(let j=0;j<50;j++)toyFrame(.085);
       assert.equal(d.t,t);
       assert.equal(renders(),now);
       assert.ok(!d.playing);
    }
    assert.equal(tones.length,6);
    toyPlay();toyFrame(.05);
    assert.equal(d.t,9);
    assert.match($('toyPlay').textContent,/Replay/);
    toyPlay();toyFrame(.05);
    assert.equal(d.t,0);assert.equal(beat(),0);
 }
});
test('play takes nine seconds after the page rises and a blur leaves it still',()=>{
 for(const hz of [15,30,60,120,144]){
    const {d,toyFrame,toyKey,toyPlay,toyRest,tones,$}=winding(2);
    let prevented=0;
    const key=(code,more={})=>toyKey({code,preventDefault:()=>prevented++,...more});
    key('Space',{target:{matches:()=>true}});
    assert.equal(prevented,0);assert.ok(!d.playing);
    key('Space');key('Space',{repeat:true});assert.ok(d.playing);
    for(let t=0;t<Math.ceil(.772*hz)-1;t++)toyFrame(1/hz);
    assert.equal(d.t,0);
    for(let t=0;t<9*hz+1;t++)toyFrame(1/hz);
    assert.equal(d.t,9);assert.ok(!d.playing);
    assert.equal(tones.length,6);
    assert.equal($('toyWind').value,900);
    key('ArrowLeft');const end=d.t;
    key('ArrowLeft');assert.ok(d.t<end);key('ArrowRight');assert.equal(d.t,end);
    toyPlay();d.drag={id:3};toyRest();toyFrame(.08);
    assert.ok(!d.playing);assert.equal(d.t,end);assert.equal(d.drag,null);
 }
});
test('the active controller names the actual buttons and pointer capture never follows a second finger',()=>{
 const {d,toyPad,toyLines,$,toyFrame}=winding(1,false,'pad');
 assert.match(toyLines(1)[2],/press X/);
 assert.match(toyLines(3)[4],/with Y/);
 assert.match(toyLines(5)[3],/Press A to jump, then A/);
 assert.equal(toyPad({nav:'right'},.02,$('toyPlay')),false);
 assert.equal(toyPad({nav:'right'},.02,$('toyWind')),true);
 assert.ok(d.t>1);
 assert.ok(toyPad({rx:1,ry:-1},2,null));
 assert.equal(d.want,.561);assert.equal(d.lean,-.161);
 const el=$('toyWindow'),range=$('toyWind');
 const drag=(pointerId,y)=>({pointerId,button:0,clientX:155,clientY:y,currentTarget:el,preventDefault(){}});
 el.onpointerdown(drag(12,100));el.onpointermove(drag(13,0));assert.equal(d.lean,-.161);
 el.onpointermove(drag(12,-160));assert.equal(d.lean,.219);
 el.events.pointercancel({pointerId:13});assert.equal(d.drag.id,12);
 el.events.lostpointercapture({pointerId:12});assert.equal(d.drag,null);
 d.playing=true;range.value=398;range.oninput();toyFrame(.016);
 assert.ok(!d.playing);assert.equal(d.t,3.98);
 assert.match(range['aria-valuetext'],/Step 4 of 6/);
});

test('the book faces the new address before the previous compass is redrawn and never turns an airborne or quiet courier',()=>{
 const source=read('81_guidance'),body=read('86_theatre');
 const code=read('00_util')+'\n'+source.slice(source.indexOf('function lookToward('),source.indexOf("$('faceMarker').onclick"))+'\n'+
 body.slice(body.indexOf('function toyClose('),body.indexOf('function toyRest('))+`
 let toyDesk={i:0},mode='theatre';
 const MAIL=[{id:'loft'}],trip={focus:'lamp',trial:-1},caravan={rider:false},passage=false;
 const P={state,x:0,y:0,z:100},CAM={yaw:-.42,pitch:.2,bearing:null};
 const mapGoal=id=>id==='loft'?{x:-84,y:62,z:-84}:{x:15,y:0,z:0};
 const switchTo=m=>mode=m,draw=()=>{},toyOffstage=()=>{},resume=()=>mode='play';
 const track=id=>trip.focus=id,wantsAim=()=>false,insidePost=()=>false,completed=()=>false;
 toyClose(true);
 return {P,CAM,mode,focus:trip.focus};
 `;
 const leave=new Function('state','CALM',code);
 for(const state of ['ground','air','glide','climb','swim'])for(const calm of [true,false]){
    const {P,CAM,mode,focus}=leave(state,calm);
    assert.equal(mode,'play');assert.equal(focus,'loft');
    assert.deepEqual(P,{state,x:0,y:0,z:100});
    if(state==='ground'&&!calm){
       const b=CAM.bearing;
       assert.ok(Math.abs(b.yaw+b.dYaw-Math.atan2(84,184))<1e-8);
    }else assert.equal(CAM.bearing,null);
 }
});
