import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot(),K=C.CREW_KEY,M=C.CREW_MILL;
test('the twelve moving mail trays index once each in every touched cell',()=>{
 const f=C.crewBellwater();
 for(let t=0;t<=M.period*2;t+=18){
    C.crewMoveQuays(f,t);
    for(const s of f.mill.seats){
       const rows=f.grid.get(C.crewCell(s.x,s.z));
       assert.equal(rows.filter(b=>b===s).length,1);
       assert(Math.abs(Math.hypot(s.x-M.x,s.y-M.y)-M.hand)<1e-7);
       assert(Math.abs(f.floor(s.x,s.z,s.y+.17)-s.y)<.002);
       for(const u of [-3.064,0,3.064])for(const v of [-1.64,0,1.64]){
          const a={x:s.x+u,y:s.y+.041,z:s.z+v};
          assert.equal(f.clip(a,{...a,y:a.y+2.164},.241),1,'obstacle at '+t+' / '+u+' / '+v+' / '+s.extra.pin);
       }
    }
 }
});
test('each courier can board, ride the wheel and jump to the gallery using ordinary movement',()=>{
 for(const hand of [0,15])for(const front of [0,1,2,3]){
    for(const clock of [0,4*360,7*360]){
       const f=C.crewBellwater({clock});
       const q=C.crewNew({clock,field:f,front,hand,stage:'field',pos:{x:1.372,y:42,z:M.z+8.29,yaw:0}}),a=C.crewLead(q);
       const deck=f.mill.seats[(M.trays-clock/360)%M.trays].id;
       for(let i=0;i<2308;i++){
          C.crewStep(q,{tap:i===0||i===2118?K.jump:0,y:i>=2118&&i<2215?1:0,yaw:0});
          if(i>93&&i<2118)assert(a.ground&&a.deck===deck&&Math.abs(a.y-f.solids[deck].y)<.002);
       }
       assert(a.y>97&&a.ground&&!a.swim);
       assert.equal(f.solids[a.deck].kind,'mill');
    }
 }
});
