import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot();
test('a writing hand records three different footprints and spends each only during its own active frames',()=>{
 const q=C.crewNew({foes:[['lacquer',0,-7]]}),a=C.crewLead(q),o=q.foes[0];
 const p=C.crewPlan(q,o,'triple');
 for(let n=1;n<=p.wind;n++){
    a.x=-n*.125;p.age=n;C.crewAimFoe(q,o,p);
 }
 assert.equal(p.prints.length,3);
 const marks=structuredClone(p.prints);
 for(let i=0;i<3;i++){
    const h={...marks[i],r:.38};
    assert(C.crewGate(p,h,p.skip*i));
    assert(!C.crewGate(p,h,p.skip*i-1));
    assert(!C.crewGate(p,h,p.skip*i+p.length));
 }
 assert(marks[2].x<marks[1].x&&marks[1].x<marks[0].x);
 assert(!C.crewGate(p,{...marks[1],y:6,r:.38},p.skip));
});
test('closing shutters have two physical edges, with a safe corridor and a return stroke',()=>{
 const q=C.crewNew({foes:[['errata',0,-8,{yaw:Math.PI}]]}),o=q.foes[0];
 const p=C.crewPlan(q,o,'crop');
 const test=(x,t)=>C.crewGate(p,{...C.crewPoint({...p,yaw:p.dir},x,0,6),r:.314},t);
 assert(!test(0,0)&&test(-p.spread,0)&&test(p.spread,0));
 assert(test(0,p.hit/2)&&!test(3,p.hit/2));
 assert(test(p.spread,p.hit-1)&&!test(0,p.hit-1));
});
