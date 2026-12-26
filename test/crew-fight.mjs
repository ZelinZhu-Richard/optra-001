import test from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
const c=crewBoot(),k=c.CREW_KEY;
function run(q,n,play=()=>({})){
 for(let j=0;j<n&&!q.outcome;j++)c.crewStep(q,play(j,q));
 return q;
}
test('an anchor impact, arrows and cuts respect cover, even during forced motion',()=>{
 for(let front=0;front<4;front++){
    const field=c.crewCourt();
    field.walls.push({x:0,z:2.18,y:-.2,r:.41,top:6});
    const q=c.crewNew({field,front,pos:{z:5.23},foes:[['dummy',0,0]]});
    run(q,301,j=>({y:1,held:k.cut,tap:j===125?k.evade:0}));
    assert.equal(q.stats.damage,0);
    assert(c.crewLead(q).z>2.85);
    assert.equal(q.soft,0);
    field.walls[0].broken=true;
    run(q,272,j=>({y:1,held:k.cut}));
    assert(q.stats.damage>0);
 }
});
test('Miri crosses the guard, rotates and hits a vulnerable back before it can turn',()=>{
 const q=c.crewNew({front:2,foes:[['wall',0,0]],pos:{z:2.35}});
 run(q,140,j=>({tap:j?0:k.heavy,held:j<65?k.heavy:0}));
 const hits=q.events.filter(e=>e.type==='strike'||e.type==='block');
 assert.deepEqual(hits.map(e=>e.type),['block','strike']);
 assert(hits[1].value>4*hits[0].value);
 assert(c.crewLead(q).z<q.foes[0].z);
});
test('a blocked enemy and a free one have distinct target priorities, even when cycling',()=>{
 const field=c.crewCourt();
 field.walls.push({x:0,z:3,y:-1,r:.64,top:4});
 const q=c.crewNew({field,foes:[['dummy',0,0],['dummy',-5,0],['dummy',9,0]]});
 c.crewStep(q,{tap:k.lock});
 assert.equal(q.focus,q.foes[1].id);
 c.crewStep(q,{tap:k.aim});assert.equal(q.focus,q.foes[2].id);
 q.foes[2].hp=0;c.crewStep(q,{});
 assert.equal(q.focus,q.foes[1].id);
 c.crewStep(q,{tap:k.lock});assert.equal(q.focus,0);
});
test('support, ring, fan, bolt, charge and recovery all run on the battle clock',()=>{
 for(const kind of Object.keys(c.CREW_FOES)){
    if(kind==='dummy')continue;
    const q=c.crewNew({foes:[[kind,0,0]]});
    run(q,1650);
    assert(q.stats.taken>0,kind);
    const names=new Set(q.events.filter(e=>e.type==='tell').map(e=>e.kind));
    assert(names.size>=2,kind);
    assert(q.events.some(e=>e.type==='lock'));
 }
});
test('attacks cannot swivel once locked, low attacks are jumpable and the wave is hollow',()=>{
 const q=c.crewNew({foes:[['lance',0,0]],pos:{z:3}});
 const o=q.foes[0],a=c.crewLead(q);
 const p=c.crewPlan(q,o,'sweep');
 run(q,65);
 assert(p.locked);
 const yaw=p.dir;
 a.x=.4;
 run(q,72,i=>({tap:i===8?k.jump:0}));
 assert.equal(q.stats.taken,0);
 assert.equal(p.dir,yaw);
 const w=c.crewPlan(q,o,'gong');
 assert(c.crewGate(w,{x:0,z:w.reach/2,r:.3},w.hit/2));
 assert(!c.crewGate(w,{x:0,z:0,r:.3},w.hit/2));
 assert(!c.crewGate(w,{x:0,z:w.reach,r:.3},w.hit/2));
});
test('armour breaks, a shared ward blocks damage and a lost hero can be brought back',()=>{
 const q=c.crewNew({foes:[['stamp',0,0]],pos:{z:2}});
 const o=q.foes[0];
 c.crewShield(q,q.heroes[3],200,90);
 c.crewHurt(q,c.crewLead(q),o,{power:108,kind:'test'});
 assert.equal(q.ward,92);assert.equal(q.stats.taken,0);
 run(q,61);
 c.crewHurt(q,c.crewLead(q),o,{power:4051,kind:'test'});
 assert.equal(q.heroes[0].hp,0);assert.notEqual(q.front,0);
 c.crewHealParty(q,134,true);assert(q.heroes[0].hp>0);
 c.crewCrack(q,o,c.crewLead(q),500);assert(o.open);
 assert.equal(q.stats.breaks,1);assert.equal(q.stats.rescues,1);
});
test('the same timing impulses cannot stunlock a group on Tempest',()=>{
 const q=c.crewNew({foes:[['snip',1,2],['hound',-4,0],['wall',0,-3],['quill',-1,-8]],level:2});
 run(q,10000);
 assert.equal(q.outcome,'lost');
 assert(q.heroes.every(a=>a.hp===0));
 assert(q.stats.taken>3820);
});
test('all 12 weapons have an observable effect on the outcomes of ordinary actions',()=>{
 const action=(front,arm,what,ticks=470,kind='dummy',distance=2.35)=>{
    const arms=[0,0,0,0];arms[front]=arm;
    const q=c.crewNew({front,book:{arms},pos:{z:distance},foes:[[kind,0,0]]});
    const a=c.crewLead(q);
    if(front===2)for(const h of q.heroes)h.hp=Math.floor(h.max*.36);
    run(q,ticks,(i,w)=>{
       if(typeof what==='function')return what(i,w);
       return {tap:i?0:what,held:what===k.cut?k.cut:i<c.crewDrawTime(a)+9&&what===k.heavy?k.heavy:0};
    });
    return q;
 };
 const defend=(key)=>(i,q)=>{
    const p=q.foes[0].plan;
    return {tap:p&&p.wind-p.age===(key===k.evade?7:12)?key:0};
 };
 assert(action(0,0,defend(k.evade),169,'snip').heroes[0].blaze);
 assert(action(0,1,defend(k.skill),169,'snip').heroes[0].reprise>0);
 assert(action(0,2,k.heavy,313).effects.some(e=>e.kind==='coal'));
 assert(action(1,0,k.cut).stats.shots>action(1,1,k.cut).stats.shots);
 assert(action(1,1,k.heavy).stats.shots>action(1,2,k.heavy).stats.shots);
 assert(action(1,2,k.skill,680).stats.damage>action(1,0,k.skill,680).stats.damage);
 assert(action(2,0,k.cut).stats.health>action(2,1,k.cut).stats.health);
 assert(action(2,1,k.skill).stats.damage>action(2,0,k.skill).stats.damage);
 assert(action(2,2,k.heavy).stats.damage>action(2,0,k.heavy).stats.damage);
 assert(action(3,0,k.heavy,126,'stamp').foes[0].fracture>action(3,1,k.heavy,126,'stamp').foes[0].fracture);
 assert(action(3,1,k.skill,135).ward>action(3,2,k.skill,135).ward);
 assert(action(3,2,k.cut).stats.damage>action(3,0,k.cut).stats.damage);
});
