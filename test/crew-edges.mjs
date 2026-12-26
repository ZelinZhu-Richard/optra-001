import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const c=crewBoot();
test('grips and tips agree with all four weapon lengths across every melee pose',()=>{
 let n=0;
 for(const [slot,sheet] of c.CREW_MOVES.entries()){
    const reach=c.CREW_CAST[slot].reach;
    for(const [key,move] of Object.entries({...sheet,...c.CREW_STANCE})){
       const a={x:217,y:14,z:-59,yaw:1.121,vx:4.51,vz:-3.01,stride:2,slot,action:{key,age:0}};
       for(let i=0;i<=move.total;i++)for(const s of (slot===2?[-1,1]:[1])){
          const {grip,tip}=c.crewBladeWorld(a,s,i);
          const d=Math.hypot(grip.x-tip.x,grip.y-tip.y,grip.z-tip.z);
          assert.ok(Math.abs(d-reach)<1e-10,key+' '+slot+' tick '+i);
          n++;
       }
    }
 }
 assert(n>4030);
});
test('edge to torso distance agrees with a dense independent search including vertical and degenerate blades',()=>{
 let seed=193;
 const rnd=()=>((seed=Math.imul(1103515245,seed)+12345>>>0)>>>8)/16777216;
 const coord=()=>rnd()*8-4;
 for(let i=0;i<720;i++){
    const a=[coord(),coord(),coord()],b=i%7?[coord(),coord(),coord()]:a.slice(),v=[coord(),coord(),coord()];
    if(i%4===0){b[0]=a[0];b[2]=a[2];}
    const y=.18+.78*rnd(),h=y+rnd()*4.61;
    const d=c.crewBladeDistance(...a,...b,...v,y,h);
    let best=Infinity;
    for(let k=0;k<=2048;k++){
       const point=j=>a[j]-v[j]+(b[j]-a[j])*k/2048;
       const value=point(1),dy=Math.max(0,y-value,value-h);
       best=Math.min(best,point(0)**2+dy**2+point(2)**2);
    }
    assert.ok(d<=best+1e-9&&best-d<.000013,'distance '+d+' / '+best);
 }
});
test('a fast blade crosses an enemy between samples, misses overhead and respects an enemy crossing back',()=>{
 const stroke=x=>({heel:{x,y:1,z:-1},tip:{x,y:1,z:-3}});
 const target={x:0,y:0,z:-2,r:.22,height:1.6};
 assert(c.crewBladeSwept(stroke(-1),stroke(1),target));
 assert(!c.crewBladeSwept(stroke(-1),stroke(1),{...target,y:1.5}));
 assert(c.crewBladeSwept(stroke(0),stroke(0),{...target,ox:1,x:-1}));
 assert(!c.crewBladeSwept(stroke(1),stroke(-1),{...target,ox:.25,x:-1.75}));
});
test('the actual edge of every basic swing reaches a standing target in front, never across a room',()=>{
 for(const slot of [0,2,3]){
    const sheet=c.CREW_MOVES[slot];
    for(const key of ['one','two','three','four','five','heavy','tag','air']){
       const m=sheet[key];if(!m)continue;
       const a={x:1,y:3,z:-4,yaw:-.42,vx:0,vz:0,slot,action:{key,age:0}};
       const contact=d=>{
          const target={...c.crewPoint(a,0,0,d),r:.54,height:1.95};
          for(const e of m.strikes){
             if(e.kind!=='edge')continue;
             for(let t=e.at;t<=e.end;t++){
                const frame=n=>c.crewBladeWorld(a,e.side||1,n);
                if(c.crewBladeSwept(frame(t-1),frame(t),target,c.crewBladeRadius[slot]+(e.wide||0)))return true;
             }
          }
          return false;
       };
       assert(contact(1.59),key+' '+slot);
       assert(!contact(6));
    }
 }
});
