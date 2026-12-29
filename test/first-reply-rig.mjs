import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const g=boot('2026-12-29');
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const kit=rigBoot({
 terrain:g,
 source:[
    'const {STEP,sparkSplice,sparkLaunch,sparkLiftStart,sparkBasis,sparkPoint,sparkMarks,sparkLand,sparkParting,sparkHeight}=terrain;',
    'const camera=new THREE.PerspectiveCamera(58,1,.081,999),scene=new THREE.Scene();',
    read('52_first_reply'),read('73_bath_light').match(/const pearlPaint=.+/)[0],
    read('73_bath_render').split('function saltPaint')[0],
    read('27_waterway').split('function marbleHead')[0],
    read('75_turn_fish').split('function marbleLive')[0],
    read('72_court').split('function flatModel')[0],
    read('73_first_reply'),read('74_storm_ink'),
    read('74_first_reply'),read('74_first_light')
 ].join('\n'),
 exports:['replyBook','replyWindow','replySeat','replyLens','replySchool','replyGuide','replyCheek','replyLine',
    'replyPose','replyTail','replyRise','replyFishBones','replySwim','finJoints','finSpacing','camera','scene','sparkCamera']
});
const {THREE,crewV:V,camera}=kit;
test('Marble swims at fixed joint spacing and the ribs stay orthogonal while she rolls in either direction',()=>{
 const r=kit.replyFishBones(),p=V(),prev=V();
 for(let i=0;i<901;i++){
    const t=i/120,drive=Math.sin(t*4.17),tilt=.927*Math.cos(t*3.171);
    kit.replySwim(r,t,drive,tilt);
    assert.equal(r.bones.length,kit.finJoints);
    for(let k=0;k<kit.finJoints;k++){
       const m=r.bones[k];
       assert.ok(Math.abs(m.determinant()-1)<1e-7);
       p.setFromMatrixPosition(m);
       if(k===10)assert.ok(p.lengthSq()<1e-13);
       if(k)assert.ok(Math.abs(p.distanceTo(prev)-kit.finSpacing)<1e-7);
       prev.copy(p);
    }
 }
});
test('a roll keeps its bridle pivot, even following a full steering reversal or a rewind',()=>{
 const actor={root:new THREE.Group(),body:new THREE.Group()};
 actor.root.add(actor.body);
 const j=Object.fromEntries(['torso','head','eL','eR','kL','kR','lL','lR'].map(k=>[k,new THREE.Group()]));
 for(let i=136;i>=-4;i--)for(const side of [-1,1]){
    const v=kit.replySeat({tick:1600+i,t:14+i/120,side},{tick:1600,grade:2},false);
    const yaw=Math.sin(i*.311)*Math.PI;
    for(const a of Object.values(j))a.rotation.set(0,0,0);
    actor.root.position.set(-41,137,166);actor.body.position.set(0,.76,0);actor.body.rotation.set(-.62,0,0);
    actor.root.rotation.set(0,yaw,0);
    const pivot=actor.root.localToWorld(V(0,1.246,0));
    if(v.arc)kit.replyPose(v,actor,yaw,j);
    assert.ok(actor.root.localToWorld(V(0,1.246,0)).distanceTo(pivot)<1e-7);
 }
});
test('the lead passes the centre of the high star on the first tick of silver',()=>{
 for(const side of [-1,1]){
    const q={t:g.sparkLiftStart,side};
    const v={side,blue:side<0,leave:0,turn:side*Math.PI*2};
    const line={at:V(-71,0,4),bank:-2,yaw:Math.PI,pitch:0,span:5};
    kit.replyRise(line,q,v);
    assert.ok(line.at.distanceTo(g.sparkTarget(4,side))<1e-8);
    const r=kit.replySchool(kit.scene,side);
    kit.replyGuide(r,side,line.at,line.yaw,line.pitch,line.bank,line.span,q.t,0,1,0,false);
    for(const p of [kit.replyTail(r,side),kit.replyCheek(r,side,-side)]){
       assert.ok(p.distanceTo(line.at)<7);
       assert.ok(p.distanceTo(line.at)>.58);
    }
 }
});
function follow(side,tap,dive){
 const q=g.sparkNew(),book=kit.replyBook(),list=[];
 while(q.t<21.92){
    const x=(g.sparkMarks[q.next]?.[1]||0)*(q.next===1?side:1);
    const reverse=q.t>13.069&&q.t<15.647;
    const steer=reverse?Math.sign(Math.cos(6*q.t)):Math.max(-1,Math.min(1,x-q.x));
    g.sparkStep(q,{steer,dive,tap:q.t>tap&&q.t<tap+.075},e=>{if(e==='beat')book.beat(q);});
    if(q.t<12.8)continue;
    const v=kit.replySeat(q,book.note,false);
    if(v)list.push([{...q},g.sparkPlace(q),v]);
 }
 assert.equal(book.note.side,side);
 return list;
}
test('both camera handoffs carry the bank, with the pilot visible through the turn at every input tick',result=>{
 const target=V(),last=new THREE.Quaternion(),fly=new THREE.Quaternion();
 let speed=0,jerk=0,edge=0,fish=0,where='',jerkAt='';
 for(const d of [-1,1])for(const t of [13.076,14.313,15.196])for(const dive of [-1,1]){
    const list=follow(d,t,dive);
    for(const aspect of [.415,.73,1.293,1.89,2.412]){
       camera.aspect=aspect;
       let rate=null,prior=false;
       for(const [q,p,v] of list){
          kit.sparkCamera(q,p);kit.replyLens(v,p,camera);
          target.set(p.x,p.y+1.246,p.z).project(camera);
          assert.ok(target.z>0&&target.z<1);
          edge=Math.max(edge,Math.abs(target.x),Math.abs(target.y));
          const line=kit.replyLine(q,v,p,camera);
          if(q.t>16.934)kit.replyRise(line,q,v);
          const rot=new THREE.Quaternion().setFromEuler(new THREE.Euler(line.pitch,line.yaw,line.bank,'YXZ'));
          if(prior){
             const delta=camera.quaternion.angleTo(last);
             speed=Math.max(speed,delta);
             if(rate!==null&&Math.abs(delta-rate)>jerk){jerk=Math.abs(delta-rate);jerkAt=[d,t,dive,aspect,q.t,q.rush,v.age,delta,rate].join(' ');}
             rate=delta;
             if(fly.angleTo(rot)>fish){fish=fly.angleTo(rot);where=[d,t,dive,aspect,q.t].join(' ');}
          }
          last.copy(camera.quaternion);fly.copy(rot);prior=true;
       }
    }
 }
 result.diagnostic(JSON.stringify({edge,speed,jerk,fish}));
 assert.ok(edge<.53&&speed<.05&&jerk<.008&&fish<.194,JSON.stringify({edge,speed,jerk,fish,where,jerkAt}));
});
