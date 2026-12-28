// The same output color space must select the same Three program on
// both sides of the opening cover. Exercise the non-HDR routes as well.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {three} from './sources.mjs';

const THREE=three(),read=f=>fs.readFileSync(new URL('../../src/'+f+'.js',import.meta.url),'utf8');
const light=read('63_daybreak'),mail=read('88_first_mail');
const level=light.slice(light.indexOf('function daybreakLevel'),light.indexOf('function daybreakPlate'));
const targets=light.slice(light.indexOf('let dawnPlate='));
const warm=mail.slice(mail.indexOf('function openingMaterials'),mail.indexOf('function openFrontPage'));
function stage(q={},options={}){
 const log=[],screen=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
 const Q={preferred:'detail',far:1,ratio:1.75,small:false,...q};
 let bound=options.initial||null;
 const renderer={
   extensions:{has:name=>name==='EXT_color_buffer_float'&&!options.direct},
   getRenderTarget:()=>bound,
   setRenderTarget:t=>{bound=t;},
   info:{programs:[],render:{triangles:12,calls:5}},
   compile:()=>{
     log.push(['compile',bound]);
     if(options.fail)throw Error('compile');
   },
   render:()=>log.push(['draw',bound])
 };
 const plate={main:{},fit:()=>log.push(['fit']),finish:()=>{bound=null;},dispose:()=>log.push(['dispose'])};
 const make=new Function('THREE','renderer','scene','camera','Q','plate',`"use strict";
    const DEV=false,HOLD={on:false},noPicture=false,mode='title',canvas={width:1204,height:1050};
    const empty=()=>{},coverCamera=empty,draw=empty,placeTrees=empty,placeIsles=empty;
    const daybreakPlate=()=>plate;
    ${level}
    ${targets}
    ${warm}
    return {warm:()=>warmIsland({otherShore:()=>false}),draw:throughDaybreak};`);
 return {...make(THREE,renderer,screen,camera,Q,plate),log,plate,renderer};
}
test('opening compile and first draw use the same target and restore the default framebuffer',async()=>{
 const w=stage();
 await w.warm();
 assert.equal(w.renderer.getRenderTarget(),null);
 assert.equal(w.draw(),true);
 assert.deepEqual(w.log.map(r=>r[0]),['fit','compile','fit','draw']);
 assert.equal(w.log[1][1],w.plate.main);
 assert.equal(w.log[3][1],w.plate.main);
 assert.equal(w.renderer.getRenderTarget(),null);
});
test('no extra target in speed, small auto, unsupported or nested rendering',async()=>{
 for(const [q,options] of [[{preferred:'speed'},{}],[{preferred:'auto',small:true},{}],[{},{direct:true}],[{},{initial:{}}]]){
    const w=stage(q,options);
    await w.warm();
    assert.equal(w.draw(),false);
    assert.deepEqual(w.log,[['compile',options.initial||null]]);
    assert.equal(w.renderer.getRenderTarget(),options.initial||null);
 }
});
test('failed compilation cannot leave the opening target bound',async()=>{
 const w=stage({},{fail:true});
 await assert.rejects(w.warm(),/compile/);
 assert.equal(w.renderer.getRenderTarget(),null);
});
