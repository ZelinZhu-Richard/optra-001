import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const kit=duelKit([
 ...['45_review','45_foresight','45_silver','45_rally','45_star_dive','45_parry','74_edge',
    '74_duel_edge','74_storm_ink','74_duel_parry','83_rally'].map(read),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 read('74_duel_cross').match(/function crossBird\([\s\S]*?\n\}/)[0],
 read('74_red_gulls').match(/function redLetter\([\s\S]*?\n\}/)[0],
 read('74_duel_camera').split('const escapeArrow=')[0],
 `const mode='duel',duel={},northSide=()=>journal.wick.fall.side;
 const rig=()=>courtMessenger;
 const button={dataset:{},setAttribute(k,v){this[k]=v;}},$=()=>button;
 const show=(id,value)=>button.hidden=!value;
 let padUI=false,touchUI=false;
 function restart(side,pad=false,touch=false){
    journal.wick={fall:{side}};padUI=pad;touchUI=touch;
    duel.cut=true;
    duel.shot={eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54};
 }`
].join('\n'),['rig','pointCourtCamera','restart','rallySignal','duelPicture','duelContact','parryCall',
 'parryCurve','silverRead','courtParry','duel','button','INK_MOVES']);
const {THREE}=kit;
const point=(node,x=0,y=0,z=0)=>node.localToWorld(new THREE.Vector3(x,y,z));
const quiet=kit.courtTest(true);
function scene(k,i,dist,angle,lead=.153){
 const d=k.newDuel(i);
 const move=['feathers','press','stars'][i];
 d.p.x=Math.sin(angle)*dist;d.p.z=Math.cos(angle)*dist;
 Object.assign(d.b,{x:0,z:0,yaw:angle+Math.PI,angle:angle+Math.PI,move,cycle:1,mark:{x:d.p.x,z:d.p.z},state:'wind',duration:.732});
 for(let frame=0;frame<420;frame++){
    k.duelStep(d);
    if(k.duelContact(d)?.left<lead)return d;
 }
 throw Error(move+' failed to meet Tuck');
}
test('the red swallow and cue follow one hand, and the spine of the quill really touches the returning letter',t=>{
 let samples=0,contacts=0,error=0,slip=0,lines=0;
 for(const k of [kit,quiet])for(const old of [true,false])for(const side of [-1,1]){
    for(const i of [0,1,2])for(const lead of [.421,.174,.021]){
       const d=scene(k,i,4.1+i*3,i*2.47+side,lead);
       k.testCoat(old);k.restart(side,i===1,i===2);
       k.court.root.position.set(...d.card.sky);
       k.camera.aspect=side<0?.463:1.778;
       const read=k.silverRead(d),hint=k.rallySignal(d,read,'','');
       assert.equal(k.button.hidden,false);
       assert.equal(k.button.textContent,'Return');
       assert.equal(k.duel.guard,lead>.3?1:2);
       assert.match(hint,i===2?/^Return/:i===1?/D-pad/:/^X/);
       assert.ok(hint.endsWith(lead>.3?'Return':'Return now!'));
       k.pointCourtCamera(d,1/30);
       k.courtParry(d,d.time,read,true);
       assert.ok(k.rig().lines.used()>0);
       assert.ok(k.parryCall(d,side));
       assert.equal(k.rallySignal(d,k.silverRead(d),'',''),'');
       assert.equal(k.button.hidden,true);
       assert.equal(k.button.textContent,'Wing');
       for(let j=0;j<224;j++){
          k.duelStep(d);
          const e=d.rebound,at=e&&e.t===d.time;
          if(j%6&&!at)continue;
          const before=structuredClone(d);
          k.pointCourtCamera(d,1/30);
          const actor=k.ready(d);
          k.courtParry(d,d.time,k.silverRead(d),true);
          const v=k.rig();
          assert.deepEqual(d,before);
          samples++;
          lines=Math.max(lines,v.lines.used());
          if(at){
             const blade=actor.blade.root;
             const ink=new THREE.Vector3(e.x,1.22,e.z).add(k.court.root.position);
             const local=blade.worldToLocal(ink.clone());
             assert.ok(local.z<-.273&&local.z>-1.71);
             error=Math.max(error,Math.hypot(local.x,local.y),point(v.letter).distanceTo(ink));
             const hand=old?point(actor.j.eR,0,-.258):point(actor.coat.j.hand1);
             const other=old?point(actor.j.eL,0,-.258):point(actor.coat.j['hand-1']);
             slip=Math.max(slip,hand.distanceTo(point(blade)),other.distanceTo(point(blade,0,0,.137)));
             contacts++;
          }
          if(k===quiet)assert.equal(v.bird.visible,false);
       }
       const hit=d.events.find(e=>e.back);
       assert.ok(hit);
       const shot=d.events.find(e=>e.id===hit.back);
       const end=k.parryCurve(d,shot,hit,1);
       assert.ok(Math.hypot(end.x-hit.x,end.z-hit.z)<1e-6);
       k.courtParry(d,d.time,null,false);
       assert.equal(k.rig().root.visible,false);
    }
 }
 t.diagnostic(JSON.stringify({contacts,samples,error,slip,lines}));
 assert.ok(samples>2100&&contacts>=72&&error<1e-6&&slip<.032&&lines<415);
});

test('the lens fits Tuck and the guardian through the turn and settles back on the shoulder',t=>{
 let samples=0,peak=0,maxX=0,maxY=0,calm=0,jump=0,top='';
 const p=new THREE.Vector3();
 for(const k of [kit,quiet])for(const i of [0,1,2])for(const side of [-1,1]){
    for(const dist of [i===1?2.71:2.52,4.23,7.33,10.9,15.73]){
       const d=scene(k,i,dist,side*1.637+2.177*i,.2);
       k.court.root.position.set(0,0,0);
       const tape=[k.duelPicture(d)];
       assert.ok(k.parryCall(d,side));
       for(let n=0;n<233;n++){k.duelStep(d);tape.push(k.duelPicture(d));}
       for(const ratio of [2.153,1.778,1,.718,.462,.394])for(const stride of [2,5,8]){
          const dt=stride/120;
          k.restart(side);k.camera.aspect=ratio;
          const q=new THREE.Quaternion();
          const eye=new THREE.Vector3();
          for(let n=0;n<tape.length;n+=stride){
             const d=tape[n],c=k.camera;k.pointCourtCamera(d,dt);
             const view=(a,y)=>{
                p.set(a.x,y,a.z).project(c);
                assert.ok(Math.abs(p.z)<1);
                maxX=Math.max(maxX,Math.abs(p.x));maxY=Math.max(maxY,Math.abs(p.y));
             };
             view(d.p,1.02);view(d.b,[2.076,1.68,2.43][i]);
             if(n){
                const spin=q.angleTo(c.quaternion)/dt;
                const speed=eye.distanceTo(c.position)/dt;
                if(spin>peak)top=[i,side,dist,ratio,stride,n].join(' ');
                if(k===quiet)calm=Math.max(calm,spin);
                peak=Math.max(peak,spin);jump=Math.max(jump,speed);
             }
             q.copy(c.quaternion);eye.copy(c.position);samples++;
          }
       }
    }
 }
 t.diagnostic(JSON.stringify({samples,maxX,maxY,peak,jump,calm,top}));
 assert.ok(samples>64000&&maxX<.82&&maxY<.68);
 assert.ok(peak<8.8&&calm<5.8);
});
