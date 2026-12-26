import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),K=C.CREW_KEY;
function wardrobe(front,range=2.37){
 return C.crewNew({front,book:{arms:[3,3,3,3]},foes:[['dummy',0,6-range]]});
}
function run(q,n,tap=0,held=0){
 for(let i=0;i<n;i++)C.crewStep(q,{tap:i?0:tap,held});
 return q;
}

function rigCheck(q){
 const view=C.crewStage(q.field,1);
 view.eye=C.crewLens(C.crewLead(q));C.crewBindFX(view,q);
 C.crewShowActors(view,q);C.crewFollow(view,q,1/60,1.6);
 const fx=C.crewFX(view,q);
 for(const b of [fx.add,fx.paint]){
    assert.equal(b.dropped,0);
    for(const attr of Object.values(b.g.attributes))assert(attr.array.subarray(0,attr.itemSize*b.at).every(Number.isFinite));
 }
 const visible=fx.spirits.filter(r=>r?.mesh.visible).length;
 C.crewCloseStage(view);
 return visible;
}
test('each fourth weapon belongs to one delivered address',()=>{
 for(let mask=0;mask<16;mask++){
    const book=C.crewReadRecord({arms:[3,3,3,3],port:{asked:15,held:15,sent:mask}});
    assert.equal(C.crewArmCount(book),4+C.crewCountBits(mask));
    assert.deepEqual(book.arms,[0,1,2,3].map(i=>C.crewBit(mask,i)?3:0));
    assert.equal(book.port.held,15-mask);
    for(let i=0;i<4;i++)assert.equal(C.CREW_CAST[i].arms[3][0],C.CREW_ADDRESSES[i].arm);
 }
});
test('a sabre string pays the next courier once and throws three physical embers',()=>{
 const q=wardrobe(0),a=q.heroes[2];
 a.hp-=316;
 run(q,197,K.cut,K.cut);
 assert.equal(q.heroes[0].crumbs,3);rigCheck(q);
 run(q,27,K.miri);
 assert.equal(q.front,2);assert.equal(a.max-a.hp,115);
 assert.equal(q.heroes[0].crumbs,0);
 assert.equal(q.events.filter(e=>e.type==='shot'&&e.kind==='ember'&&e.slot===0).length,3);
});
test('a drawn arrow released into a switch deploys a kite and that kite attacks for the new lead',()=>{
 const q=wardrobe(1);
 run(q,70,K.heavy,K.heavy);run(q,5,K.tuck);
 run(q,186,K.cut,K.cut);
 assert.equal(q.front,0);
 assert(q.kite&&q.events.some(e=>e.type==='shot'&&e.kind==='feather'&&e.slot===1));
 rigCheck(q);run(q,1014);
 assert(!q.kite);
});
test('the second margin exchanges sides and leaves two fully articulated copies',()=>{
 const q=wardrobe(2);run(q,49,K.skill);
 const z=C.crewLead(q).z;
 run(q,30,K.orris);assert.equal(q.front,3);
 assert.equal(q.effects.filter(e=>e.kind==='copy').length,2);
 assert(q.events.find(e=>e.type==='parcel').to.z>z+2);
 assert.equal(rigCheck(q),2);
});
test('a shield stores change for the anchor, even when the player switches before impact',()=>{
 const q=wardrobe(3),a=C.crewLead(q);
 run(q,85,K.skill);
 C.crewHurt(q,a,q.foes[0],{power:288});
 assert.equal(a.coins,2);rigCheck(q);
 run(q,85,K.heavy,K.heavy);run(q,111,K.tuck);
 assert.equal(q.front,0);assert.equal(a.coins,0);
 const e=q.events.find(e=>e.type==='parcel'&&e.slot===3);
 assert.equal(e.count,2);
 assert(q.events.some(x=>x.type==='strike'&&x.kind==='coin'&&x.t===e.t));
});
test('writ muzzles produce finite ink and only the designated strike can interrupt a volley',()=>{
 for(let i=0;i<5;i++){
    const p=i===4?C.CREW_BINDING:C.crewJobPlace(i);
    const q=C.crewPortBegin(C.crewReadRecord({port:{sent:i===4?7:0,visited:true,mark:{...p,z:p.z+7,yaw:0}}}));
    const o=q.foes.find(o=>o.boss);
    C.crewWritStart(q,o);o.writ.age=161;C.crewWritAim(q,o,o.writ);
    assert.equal(o.writ.marks.length,o.writ.spread);rigCheck(q);
    const slot=o.writ.slot;
    C.crewDeal(q,q.heroes[(slot+1)%4],o,{element:1,power:16});
    assert(o.writ);
    C.crewDeal(q,q.heroes[slot],o,{element:1,power:16,passive:true});
    assert(o.writ);
    C.crewDeal(q,q.heroes[slot],o,{element:1,power:16});
    assert(!o.writ&&o.cracked&&q.port.broken===1);
    rigCheck(q);
 }
});
