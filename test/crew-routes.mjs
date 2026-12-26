import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const C=crewBoot();
test('wide guards, cutters and archers can hunt through streets but cannot choose a strike through a house',()=>{
 const f=C.crewBellwater(),paths=[[8,128,26,128],[8,231,23,231],[-11,104,27,84],[0,106,-26,126]];
 for(const kind of ['snip','wall','quill'])for(const [u,v,x,z] of paths){
    const q=C.crewNew({field:f,stage:'field',pos:{x,z},foes:[[kind,u,v,{aware:true}]]});
    const a=q.foes[0],b=C.crewLead(q);
    const old=f.counters.scanned||0;
    for(let i=0;i<2210&&!a.plan;i++){
       C.crewStep(q);
       assert(a.y>f.sea+.81);
       assert(Math.abs(a.y-a.oy)<.343);
       assert(C.crewGap(a,{x:a.ox,z:a.oz})<.111);
    }
    assert(a.plan,kind+' at '+u+','+v);
    assert(C.crewSight(q,a,b));
    assert((f.counters.scanned||0)-old<7674);
 }
});
test('the rooftop evasion gives up pursuit, keeps the tower solid and allows a fresh encounter',()=>{
 for(const kind of ['snip','quill','wall']){
    const f=C.crewBellwater(),q=C.crewNew({field:f,stage:'field',pos:{x:-8,z:87},
       foes:[[kind,-24,87,{aware:true}]]});
    const a=q.foes[0],h=C.crewLead(q);
    let search=false,back=false;
    for(let i=0;i<1932;i++){
       C.crewStep(q);
       search||=a.search>31;back||=a.home>0;
       assert(!a.plan);assert.equal(q.stats.taken,0);
    }
    assert(search&&back&&!a.aware);
    assert(C.crewGap(a,a.from)<.76);
    h.x=a.x;h.y=a.y;h.z=a.z+2;
    C.crewStep(q);
    assert(a.aware);
 }
});
