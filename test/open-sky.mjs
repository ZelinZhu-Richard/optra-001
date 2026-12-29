import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
const read=k=>fs.readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8');
const {skyDrop,skyReach,ledgePoint}=new Function(read('00_util')+'\n'+read('74_open_sky')+
  '\nreturn {skyDrop,skyReach,ledgePoint}')();

test('only invite a high, descending courier with a usable letter to open it',()=>{
 const p=Object.freeze({state:'air',airT:.43,stam:11,burning:0,fade:0,stun:0,match:0,vy:-7});
 assert.equal(skyDrop(p,9,false),true);
 assert.equal(skyDrop(p,1,false),false);
 for(const patch of [{state:'climb'},{state:'swim'},{state:'glide'},{airT:.07},{stam:2},
    {carry:{}},{on:1},{vy:4},{fade:.135},{burning:.02},{tired:1},{stun:1},{match:2}]){
    assert.ok(!skyDrop({...p,...patch},9,true));
 }
 const step={...p,airT:.147,vy:-1};
 assert.equal(skyDrop(step,21,false),false);
 assert.equal(skyDrop(step,21,true),true);
 assert.equal(skyDrop(step,1.92,true),false);
});

test('the real letter opens on a press throughout falls from every moving roof',()=>{
 const w=boot(),{P,IN,caravan:r}=w;
 let rides=0;
 for(let car=0;car<9;car++)for(const sign of [-1,1])for(const delay of [0,21,53,93]){
    w.resetRun();w.freshJournal();
    const s=32+car*8,u=car*16+5;
    r.offset=s+74;
    const p=w.lineSpot(w.lineDeck(r.now,s),u,sign*3.421,.002);
    Object.assign(IN,{x:0,y:0,cam:w.lineHeading(r.now,u),sprint:0,jump:0});
    Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:0,vy:-11.4,vz:0,state:'air',yaw:IN.cam});
    w.step();assert.equal(r.rider?.car,car);
    IN.x=sign;
    let shown=-1,pressed=-1;
    const film={};
    for(let tick=1;tick<401;tick++){
       w.step();
       const eligible=skyDrop(P,P.y-Math.max(w.groundAt(P.x,P.z),w.waterAt(P.x,P.z)),r.grace>0);
       skyReach(film,P,w.clock,w.journal,eligible);
       if(pressed>=0){
          assert.equal(P.state,'glide');
          assert.equal(film.open,w.clock);assert.ok(film.start<film.open);
          rides++;break;
       }
       if(eligible&&shown<0)shown=tick;
       if(shown>=0&&tick-shown===delay){
          assert.ok(eligible);IN.jump=1;pressed=tick;
       }
    }
    assert.ok(pressed>0,'a readable edge on car '+car+' side '+sign);
 }
 assert.equal(rides,72);
});

test('both bearings, photo pauses and restarts leave the catch tied to its own run',()=>{
 const r={},book={},p=Object.freeze({state:'glide',yaw:-1.8,x:32.3,y:43,z:51.63});
 for(const side of [-1,1]){
    const at=(t,u)=>ledgePoint(p,t,u,side,{});
    const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
    for(const phase of [.008,.174,.49,1.683,3.94]){
       let prev=at(phase,0);
       for(let j=1;j<=161;j++){
          const next=at(phase,j/120);
          assert.ok(d(prev,next)<.211);prev=next;
       }
    }
 }
 skyReach(r,p,18,book,true);skyReach(r,p,18.12,book,false);
 skyReach(r,p,18.12,book,false);
 assert.equal(r.open,18.12);
 for(const time of [15,15.5,17.271]){
    skyReach(r,p,time,book,false);
    assert.equal(r.open,null);assert.equal(r.start,null);
 }
 skyReach(r,p,17.4,book,true);
 skyReach(r,p,17.41,{},false);
 assert.equal(r.open,null);
});
