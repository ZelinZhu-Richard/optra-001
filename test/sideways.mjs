import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../src/89_sideways.js',import.meta.url),'utf8');
function phone({upright=true,lock,audio='running'}={}){
 const log=[],nodes={};
 const $=id=>nodes[id]??={open:false,hidden:false,on:{},addEventListener(k,f){this.on[k]=f;},
   showModal(){this.open=true;log.push('ask');},close(){this.open=false;this.on.close?.();}};
 const media={matches:upright,addEventListener(_,f){this.turn=v=>{this.matches=v;f();};}};
 const document={hidden:false,fullscreenEnabled:!!lock,fullscreenElement:null,
   documentElement:{async requestFullscreen(){document.fullscreenElement=this;}},
   async exitFullscreen(){document.fullscreenElement=null;}};
 const AC={state:audio,suspend(){this.state='suspended';},resume(){this.state='running';}};
 const world={$,document,AC,screen:{orientation:lock?{lock}:{}},matchMedia:q=>{media.query=q;return media;},
   dispatchEvent:e=>log.push(e.type),clearHands:()=>log.push('hands'),show:(id,on)=>{$(id).hidden=!on;},
   pace:{mode:'play'},Q:{samples:[1],skip:0}};
 const api=new Function(...Object.keys(world),source+'\nreturn {sideways,watchSideways};')(...Object.values(world));
 return {...api,...world,media,log};
}
test('an upright phone pauses, and turning it returns the game',()=>{
 const p=phone();p.watchSideways();
 assert.ok(p.sideways.wait&&p.$('turnPhone').open);
 assert.deepEqual(p.log,['blur','hands','ask']);
 assert.equal(p.AC.state,'suspended');
 p.media.turn(false);
 assert.ok(!p.sideways.wait&&!p.$('turnPhone').open);
 assert.equal(p.AC.state,'running');assert.equal(p.pace.mode,'');
});
test('a landscape phone never sees the request until it is turned upright',()=>{
 const p=phone({upright:false});p.watchSideways();
 assert.deepEqual(p.log,[]);
 p.media.turn(true);assert.ok(p.$('turnPhone').open);
});
test('sound that was already quiet stays quiet',()=>{
 const p=phone({audio:'suspended'});p.watchSideways();p.media.turn(false);
 assert.equal(p.AC.state,'suspended');
});
test('Back cannot dismiss the request while the phone is upright',()=>{
 const p=phone();p.watchSideways();p.$('turnPhone').close();
 assert.ok(p.$('turnPhone').open);
});
test('the turn button appears only where the browser can turn the screen',async()=>{
 const iphone=phone();iphone.watchSideways();assert.ok(iphone.$('turnPhoneNow').hidden);
 const asked=[],android=phone({lock:async way=>asked.push(way)});android.watchSideways();
 assert.ok(!android.$('turnPhoneNow').hidden);
 await android.$('turnPhoneNow').onclick();assert.deepEqual(asked,['landscape']);
 const refused=phone({lock:async()=>{throw Error('no');}});refused.watchSideways();
 await refused.$('turnPhoneNow').onclick();
 assert.ok(refused.$('turnPhoneNow').hidden);assert.equal(refused.document.fullscreenElement,null);
});
test('only touch phones are asked, not tablets or desktop windows',()=>{
 const p=phone();p.watchSideways();
 for(const part of ['pointer: coarse','orientation: portrait','max-width: 599px'])assert.ok(p.media.query.includes(part));
});
