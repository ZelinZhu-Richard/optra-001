/* Start on the sand with different cameras and wait before following
   the prompt. Hold one of eight keyboard directions, read the cue at
   five hertz and hand the flight to the actual First Class course. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
const read=k=>fs.readFileSync(new URL('../src/'+k+'.js',import.meta.url),'utf8');
const W=boot(),{IN,trip,P,STEP,STAT}=W;
const total=Number(process.argv[2])||6,days=[];
const {flyleafBearing,flyleafTakeoff}=new Function('P','trip','STAT',
  read('00_util')+'\n'+read('65_first_handoff')+`
 const classAvailable=()=>P.state==='glide'&&trip.trial<0;
 const isAdventure=()=>trip.kind==='adventure',journal={firstClass:{}};
 return {flyleafBearing,flyleafTakeoff};`)(P,trip,STAT);
const keys=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
function run(day,i){
 W.setWX(W.makeWeather(day));W.resetRun();W.freshJournal();trip.kind='adventure';
 const cam=i%8*Math.PI/4+.194*Math.sin(i*2.714);
 Object.assign(IN,{x:0,y:0,cam,use:1,sprint:0,jump:0});
 let shown=-1,first=-1,guide=-1,peak=0,turns=0;
 const gap=[22,40,12,56,17,31,45][i%7],delay=[44,109,67,35,156,72,86,137,48][i%9];
 for(let t=0;t<1840;t++){
    if(t===63||t===63+gap)IN.jump=1;
    const line=trip.classRun;
    if(line?.gates){
       if(first<0){first=t;assert.ok(!flyleafTakeoff(line));}
       if(line.hit)return {first,shown,peak,turns,hit:line.hit};
       if(line.tick%24===0){
          const sector=(Math.round(((line.guide||0)+cam)*4/Math.PI)%8+8)%8;
          [IN.x,IN.y]=keys[sector];
       }
    }else if(flyleafTakeoff(line)){
       if(shown<0)shown=t;
       const next=flyleafBearing(P,cam,guide);
       if(next!==guide&&guide>=0)turns++;
       guide=next;
       if(t>=shown+delay&&(t-shown-delay)%24===0){
          [IN.x,IN.y]=keys[guide];
       }
    }
    W.step(STEP);
    peak=Math.max(peak,P.y);
 }
 return {first,shown,peak,turns,hit:0,x:P.x,z:P.z};
}
for(let i=0;i<total;i++){
 const day=new Date(Date.UTC(2026,11,25+i)).toISOString().slice(0,10);
 days.push({day,...run(day,i)});
}
const no=days.filter(d=>d.first<0),miss=days.filter(d=>!d.hit);
console.log('Flights',total,'No prompt',days.filter(d=>d.shown<0).length,'No course',no.length,
 'No seal',miss.length,'Peak guidance changes',Math.max(...days.map(d=>d.turns)),
 'Last course at',Math.max(...days.map(d=>d.first))/120);
if(miss.length)console.log(miss.slice(0,4));
assert.ok(days.every(d=>d.shown>0&&d.first>d.shown));
assert.equal(miss.length,0);
