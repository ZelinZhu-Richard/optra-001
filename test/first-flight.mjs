import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const code=fs.readFileSync(new URL('../src/88_handling.js',import.meta.url),'utf8');
const turn=new Function(code+';return shoulderTurn')();
const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
export function launch(W,day,options={}){
 W.resetRun();W.freshJournal();W.setWX(W.makeWeather(day));
 const {P,IN}=W,steps=options.steps||4,until=options.until||14;
 let opened=0,alt=0,heading=0,first=0;
 IN.pitch=.125;
 for(let n=0;n<until*120;n++){
   if(n===(options.match??240))IN.use=1;
   if(n===(options.jump??516)||n===(options.open??552))IN.jump=1;
   if(n>=(options.steer??924))IN.y=1;
   W.step();
   if(P.state==='glide')opened++;
   alt=Math.max(alt,P.y);if(n===720)first=P.y;
   if((n+1)%steps===0&&P.speed>1.5&&P.state!=='climb'){
      if(options.previous){
         const d=wrap(Math.atan2(-P.vx,-P.vz)-IN.cam);
         if(Math.abs(d)<2.4)IN.cam+=d*steps/120*.8;
      }else IN.cam+=turn(IN.x,IN.y,P.speed,steps/120);
      heading=Math.max(heading,Math.abs(wrap(IN.cam)));
   }
 }
 return {day,z:P.z,alt,first,x:P.x,opened:opened/120,heading,state:P.state,drift:Math.hypot(P.x,P.z+45)-232};
}
if(process.argv[1]?.endsWith('first-flight.mjs')){
 const W=boot(),total=Number(process.argv[2])||12;
 const launches=[],previous=process.argv.includes('--compare');
 for(let i=0;i<total;i++){
   const day=new Date(Date.UTC(2026,11,25+i)).toISOString().slice(0,10);
   const options={steps:[1,2,4,6][i%4]};
   const r=launch(W,day,options);
   const old=previous?launch(W,day,{...options,previous}):null;
   launches.push({r,old});
   if((i+1)%50===0)console.log('tested',i+1);
 }
 for(const k of previous?['old','r']:['r']){
   const rows=launches.map(pair=>pair[k]);
   console.log(k,JSON.stringify({total,turned90:rows.filter(r=>r.heading>Math.PI/2).length,fromSummit:rows.filter(r=>r.drift>0).length,
    meanDistanceGained:Math.round(rows.reduce((n,r)=>n-r.drift,0)/total),low:rows.reduce((a,b)=>a.alt<b.alt?a:b),least:rows.reduce((a,b)=>a.drift>b.drift?a:b)}));
 }
 for(const {r} of launches){
    assert.equal(r.heading,0,r.day+' should hold bearing');
    assert.ok(r.alt>43&&r.opened>4,r.day+' lift at the grate');
    assert.ok(r.drift<0,r.day+' should gain ground on the lamp');
 }
 for(const x of [-1,-.4,0,.1,.5,1]){
    assert.ok(Math.abs(turn(x,1,5,1/60)+turn(-x,1,5,1/60))<1e-10);
    assert.equal(turn(x,-1,5,1/60),0);
    assert.equal(turn(x,1,0,1/60),0);
    assert.ok(turn(x,1,5,1/60)*x<=0);
 }
}
