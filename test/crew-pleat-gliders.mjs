import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
import {harbour} from './crew-pleat-visit.mjs';
const C=rigBoot(),K=C.CREW_KEY,W=boot('2026-12-25',C),S=W.quirePaper();
const h=C.crewLead,step=C.crewSeriesStep;
const base=(city=false,options={})=>{
 const b=C.crewReadRecord({port:{visited:true},...options});
 if(city){const q=C.crewPortBegin(b);q.port.dialog=null;return q;}
 return C.crewCarbonBegin(S,b,W.readCarbonLedger({visited:true,lead:b.front}),
    {x:0,z:187,y:S.bed(0,187),yaw:0},{quiet:true});
};
const unlock=wing=>({lit:15,gliders:15,wing});

test('each pattern requires its own lamp and a visit to its maker, then travels with the party',()=>{
 const empty=harbour(C);
 for(let i=0;i<4;i++){
    const b=empty.ward(i);
    C.crewPleatPlace(empty.q,b,b.r-5.2,-5.61);
    assert.equal(C.crewGliderNear(empty.q),i);
    assert.equal(C.crewGliderTake(empty.q,i+1),false);
 }
 assert.equal(empty.q.book.pleat.gliders,0);
 for(const shape of [0,3,10,15]){
    const {q,ward,book,wait}=harbour(C,{raw:{pleat:{lit:15,shape}}});
    assert.ok(q.book===book);
    for(let i=0;i<4;i++){
       const b=ward(i);
       C.crewPleatPlace(q,b,b.r-5.2,-5.61);
       assert.equal(C.crewPleatStatus(q).key,'shop');
       wait(2,K.use);
       assert.equal(q.pleat.workshop,i+1);q.pleat.workshop=0;
       if(i<3)assert.ok(!C.crewGliderTake(q,i+2));
       assert.ok(C.crewGliderTake(q,i+1));
       assert.equal(book.pleat.gliders,(1<<(i+1))-1);
    }
    assert.equal(book.pleat.wing,4);
    const {pleat}=C.crewReadRecord(JSON.parse(JSON.stringify(book)));
    assert.equal(pleat.wing,4);
    for(const city of [true,false]){
       const r=base(city,{pleat});
       assert.ok(C.crewGliderAccess(r));
       for(const n of [0,4,1,2,3])assert.ok(C.crewGliderTake(r,n));
       assert.equal(r.book.pleat.wing,3);
       for(const n of [-1,5,'2',1.3,NaN,null])assert.ok(!C.crewGliderTake(r,n));
       r.plane={};
       assert.ok(!C.crewGliderTake(r,4));
    }
 }
 const {meet,q}=harbour(C,{raw:{pleat:unlock(1)}});
 meet(1,true);
 assert.ok(!C.crewGliderTake(q,3));
});
test('old books get their original letter, invalid claims are discarded and independent collections merge',()=>{
 for(const raw of [undefined,{}, {lit:0,gliders:15,wing:4},{lit:15,gliders:17,wing:1},
    {lit:4,gliders:15,wing:1},{lit:15,gliders:15,wing:'3'}]){
    const l=C.crewReadRecord({pleat:raw}).pleat;
    assert.equal(l.wing,0);
    assert.equal(l.gliders&~l.lit,0);
    assert.ok(C.crewGliderOwns(l,0));
 }
 const a=C.crewReadRecord({pleat:{lit:9,gliders:9,wing:4}});
 const b=C.crewReadRecord({pleat:{lit:6,gliders:2,wing:2}});
 const both=C.crewJoinBooks(a,b);
 assert.equal(both.pleat.lit,15);
 assert.equal(both.pleat.gliders,11);
 assert.equal(both.pleat.wing,2);
 assert.equal(a.pleat.gliders,9);
});


function glideTest(wing=1,city=true,actor=0,hook=null){
 const q=base(city,{front:actor%4,hand:actor>=4?15:0,port:{visited:true,lead:actor%4},pleat:{lit:15,gliders:15,wing}});
 const a=h(q);
 const o=C.crewFoe(q,'snip',a.x,a.z-5.43,{hp:5000});
 o.stun=730;
 const start=a.y;let height=0,track;
 for(let j=0;j<639;j++){
    const tap=j===2||j===25?K.jump:j===39?K.cut:0;
    const input=hook?.(q,o,j)||{tap,yaw:0,y:j<29?1:0};
    step(q,input);
    height=Math.max(height,h(q).y-start);
    if(q.glider)track=q.glider;
 }
 return {hit:o.max-o.hp,events:q.events.filter(e=>e.type.startsWith('sail')).map(e=>e.type),height:height.toFixed(2),track,q,o};
}
function mothTest(swap=true,city=true,actor=0){
 let marked=false;
 return glideTest(4,city,actor,(q,o,j)=>{
    const tag=q.glider?.marks.length>0&&swap&&!marked;
    if(tag)marked=true;
    const tap=[2,25,49].includes(j)?K.jump:j===39?K.cut:tag?K.next:0;
    return {tap,yaw:0,y:j<29||j>53&&C.crewGap(h(q),o)>1.49?1:0,held:j>=75?K.cut:0};
 });
}

test('all eight couriers fire all four canopies with Jump, Jump and Attack on either shore',()=>{
 for(let actor=0;actor<8;actor++)for(const city of [true,false]){
    for(let i=1;i<=3;i++){
       const r=glideTest(i,city,actor);
       assert.equal(r.track.role,actor);
       assert.equal(r.hit,[0,248,396,296][i]);
       assert.equal(r.events.filter(v=>v==='sailCast').length,1);
       if(i===1)assert.ok(+r.height>8&&+r.height<11);
       if(i===2){
          assert.equal(r.events.filter(v=>v==='sailCross').length,1);
          assert.ok(r.track.blades.every(b=>b.contacts.size===1&&b.trail.length<=r.track.flight+23));
       }else assert.equal(r.track.beat,4);
    }
    const r=mothTest(true,city,actor);
    assert.equal(r.track.role,actor);
    assert.equal(r.events.filter(x=>x==='sailCast').length,1);
    assert.ok(r.track.marks.length>0&&r.track.marks.length<=3);
    assert.ok(r.track.marks[0].hit);
    assert.ok(r.track.marks[0].swap);
 }
});
test('a held attack and a change of pattern cannot repeat an activation in the same flight',()=>{
 const r=glideTest(1,true,3,(q,o,j)=>{
    if(j===59)assert.ok(C.crewGliderTake(q,3));
    if(j===120){
       assert.ok(q.gliderUsed);
       assert.equal(q.glider.i,1);
       assert.ok(!C.crewGliderCast(q,h(q)));
    }
    const tap=j===2||j===25?K.jump:j===39?K.cut:j===72?K.next:0;
    return {tap,held:j>=39&&j<160?K.cut:0,yaw:0,y:j<29?1:0};
 });
 assert.equal(r.events.filter(w=>w==='sailCast').length,1);
 assert.equal(r.track.i,1);
 assert.equal(r.q.gliderHold,false);
});
test('the garden heals only near the roots and a solid wall stops both blades before contact',()=>{
 const r=glideTest(3,true,1,(q,o,j)=>{
    if(!j)for(const a of q.heroes)a.hp-=390;
    if(j===146)h(q).x-=13;
 });
 assert.ok(r.events.filter(v=>v==='sailPulse').length===4);
 const pulses=r.q.events.filter(e=>e.type==='sailPulse');
 assert.ok(pulses[0].watered&&!pulses.at(-1).watered);
 const gain=pulses.filter(e=>e.watered).length*43;
 assert.ok(r.q.heroes.every(a=>a.max-a.hp===390-gain));
 const c=glideTest(2,false,0,(q,o,j)=>{
    if(j===42){
       const clip=q.field.clip;
       q.field.clip=(a,b,...args)=>Math.abs(a.z-b.z)>.016?.005:clip(a,b,...args);
    }
 });
 assert.equal(c.hit,0);
 assert.ok(c.track.blades.every(b=>b.stopped&&!b.contacts.size));
});
test('three sealed blows each echo once, delayed by 79 ticks, and tags double the returned damage',()=>{
 for(const switched of [true,false]){
    const q=base(true,{pleat:unlock(4)}),a=h(q);
    const o=C.crewFoe(q,'snip',a.x,a.z-2,{hp:7000});
    o.stun=1000;
    a.glide=true;
    assert.ok(C.crewGliderCast(q,a));
    const e=q.glider;
    for(let j=0;j<4;j++)C.crewMothWrite(q,a,o,{kind:'edge'},100);
    assert.equal(e.left,0);assert.equal(e.marks.length,3);
    if(switched)q.front=1;
    q.t=e.at+78;C.crewMothEcho(q,e);
    assert.equal(o.hp,7000);
    q.t++;C.crewMothEcho(q,e);
    const echoes=q.events.filter(v=>v.type==='strike'&&v.kind==='echo');
    // The second empowered hit cracks a cutter's guard. The last
    // echo also receives its existing 47% exposed damage bonus.
    assert.deepEqual(echoes.map(v=>v.value),switched?[114,114,168]:[57,57,57]);
    assert.equal(echoes.at(-1).exposed,switched);
    q.t+=40;C.crewMothEcho(q,e);
    assert.equal(q.events.filter(v=>v.type==='sailEcho').length,3);
 }
 const r=mothTest(false);
 assert.ok(r.track.marks.every(m=>m.hit&&!m.swap));
});

test('five one-draw patterns keep valid bone transforms with every courier, including a midair refit',()=>{
 const s=C.crewGliderSalon();
 const keys=new Set();
 for(let i=0;i<4;i++)for(let key=0;key<5;key++){
    for(const time of [0,.081,.173,.359,.492,1,17.61]){
       C.crewGliderModel(s,key,i,time,time*.77,time>.71?-1.1:1.06,false);
       const w=s.rig;
       keys.add(w.mesh.name);
       assert.equal(w.mesh.parent===s.sc,true);
       w.mesh.updateMatrixWorld(true);
       for(const j of Object.values(w.j))assert.ok(j.matrixWorld.elements.every(Number.isFinite));
    }
    const g=s.rig.mesh.geometry;
    assert.ok(g.attributes.position.count/3<5300);
    for(const k of Object.values(g.attributes))assert.ok(k.array.every(Number.isFinite));
    assert.equal(s.sc.children.filter(b=>b.isSkinnedMesh).length,1);
 }
 assert.equal(keys.size,8);
 C.crewGliderClose(s);
 assert.equal(s.sc.children.filter(b=>b.isSkinnedMesh).length,0);
 for(let role=0;role<8;role++){
    const q=base(true,{front:role%4,hand:role>=4?15:0,port:{visited:true,lead:role%4},pleat:unlock(0)});
    const v={sc:new C.THREE.Scene(),heroes:[]},a=h(q);
    v.heroes[a.slot]=C.crewRig(role);
    Object.assign(a,{ground:false,y:a.y+4,sail:30,glide:true});
    for(let i=0;i<5;i++){
       assert.ok(C.crewGliderTake(q,i));
       C.crewShowWings(v,q);
       const w=v.sails[a.slot];
       assert.equal(w.wing,i);
       assert.equal(w.mesh.visible,true);
       assert.equal(v.sc.children.length,1);
       w.mesh.updateMatrixWorld(true);
       for(const j of Object.values(w.j))assert.ok(j.matrixWorld.elements.every(Number.isFinite));
    }
    a.sail=0;C.crewShowWings(v,q);
    assert.equal(v.sails[a.slot].mesh.visible,false);
    C.crewDropRig(v.sails[a.slot]);C.crewDropRig(v.heroes[a.slot]);
 }
});

test('flight framing clears awnings and keeps close targets on screen at three aspect ratios',()=>{
 const aspects=[.437,1.7,2.246];
 const lens=()=>({heroes:[],foes:[],cam:new C.THREE.PerspectiveCamera(55,1,.05,600)});
 let bodies=0,targets=0;
 function inside(v,a,height){
    const p=C.crewV(a.x,a.y+a.height*height,a.z).project(v.cam);
    return Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z>0&&p.z<1;
 }
 for(const moving of [false,true])for(const city of [true,false]){
    const courses=moving?[1.571,-.822,.513,3.123,-1.931]:[0,Math.PI*.5,1.208,-1.811,2.76,-.367];
    for(const heading of courses)for(const actor of moving?[1,2,4,6]:[0,1,5,7])for(const wing of [1,2,3,4]){
       const q=base(city,{front:actor%4,hand:actor>=4?15:0,port:{visited:true,lead:actor%4},pleat:unlock(wing)});
       const a=h(q);a.yaw=heading;
       const pos=C.crewPoint(a,0,0,moving?7.11:6.78);
       const o=C.crewFoe(q,'snip',pos.x,pos.z,{hp:5000});
       o.stun=moving?15:719;
       if(actor%2||actor===0&&heading>0)q.focus=o.id;
       const vs=aspects.map(lens);
       for(let j=0;j<420;j++){
          const tap=j===2||j===25?K.jump:j===52?K.cut:0;
          step(q,{tap,yaw:heading,y:j<29?1:0,x:moving&&j>=38?Math.sin(j*.017):0});
          if(j%3)continue;
          for(const [i,v] of vs.entries()){
             if(!j){v.eye=C.crewLens(a);v.eye.yaw=heading;}
             const ratio=aspects[i];
             C.crewFollow(v,q,.025,ratio,{cinema:false});
             if(j<30||!a.glide)continue;
             bodies++;
             assert.ok(inside(v,a,0)&&inside(v,a,.5)&&inside(v,a,1),
                `courier ${actor} on ${wing} at ${j} / ${heading} / ${ratio}`);
             if(j>43&&q.focus&&C.crewGap(o,a)<12&&C.crewSight(q,a,o)){
                targets++;
                assert.ok(inside(v,o,.52),`lost cutter at ${j} / ${heading} / ${ratio}`);
             }
          }
       }
    }
 }
 assert.ok(bodies>76000&&targets>32000);
});

test('the colliding ribbons fit both paint buffers and true wingtips trace at half the simulation rate',()=>{
 for(let wing=1;wing<=4;wing++){
    let v,peak=0,tipCount=0,steps=0;
    const r=glideTest(wing,true,wing,(q,o,j)=>{
       if(!v){v=C.crewStage(q.field,1);v.eye=C.crewLens(h(q));}
       if(j%6===0){
          C.crewShowActors(v,q);
          C.crewFollow(v,q,.05,1.53,{cinema:false});
          const fx=C.crewFX(v,q);
          if(fx.sailWake.length){
             tipCount++;assert.ok(fx.sailWake.length<=22);
             const sample=fx.sailWake.at(-1);
             if(sample.at===q.t){
                const [x,y,z]=C.crewGliderTips[wing];
                const w=v.sails[h(q).slot];
                w.mesh.updateMatrixWorld(true);
                for(const [k,d] of [-1,1].entries()){
                   const p=C.crewV(x*d,y,z).applyMatrix4(w.j['flap'+d].matrixWorld);
                   assert.ok(p.distanceTo(sample.tips[k])<.0001);
                }
             }
          }
          for(const layer of [fx.add,fx.paint]){
             peak=Math.max(peak,layer.at);
             assert.equal(layer.dropped,0);
             for(const arr of [layer.P,layer.C,layer.U]){
                const stride=arr===layer.C?4:3;
                for(let k=0;k<layer.at*stride;k+=29)assert.ok(Number.isFinite(arr[k]));
             }
          }
          steps++;
       }
       if(wing===4)return {tap:[2,25,49].includes(j)?K.jump:j===39?K.cut:0,yaw:0,
          y:j<29||j>53&&C.crewGap(h(q),o)>1.49?1:0,held:j>=75?K.cut:0};
    });
    assert.ok(peak>2500&&peak<14500);
    assert.ok(steps>100&&tipCount>3);
    C.crewCloseStage(v);
    assert.equal(r.q.onSample,null);
 }
});
