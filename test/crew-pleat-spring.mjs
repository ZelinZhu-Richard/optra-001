import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),K=C.CREW_KEY,W=boot('2026-12-25',C),paper=W.quirePaper();
const step=C.crewSeriesStep,h=C.crewLead;
const prize={lit:15,pearls:15,reply:true,rounds:[{flags:7,clears:1,best:8326}]};

function shore(city,role=0,pleat=prize){
 const book=C.crewReadRecord({front:role%4,hand:role<4?0:15,port:{visited:true,lead:role%4},pleat});
 if(city){
    const q=C.crewPortBegin(book);
    q.port.dialog=null;
    return q;
 }
 return C.crewCarbonBegin(paper,book,W.readCarbonLedger({visited:true,lead:book.front}),
    {x:0,z:187,y:paper.bed(0,187),yaw:0},{quiet:true});
}

function run(q,duration,heading=0,tag=-1,sample=null){
 let returning=false,home=null,activate=null,high=0;
 const base=h(q).y;
 for(let j=0;j<duration+191;j++){
    const tap=j===2?K.jump:j===29||j===29+duration?K.use:j===tag?K.next:0;
    step(q,{tap,yaw:heading+Math.sin(j*.06)*.35,y:1});
    const a=h(q);
    if(q.spring)activate=q.spring.from;
    if(q.spring?.back)returning=true;
    if(returning&&!q.spring&&!home)home={x:a.x,y:a.y,z:a.z,t:q.t};
    high=Math.max(high,a.y-base);
    assert.ok(Number.isFinite(a.x+a.y+a.z)&&!q.outcome);
    sample?.(q,a,j);
 }
 return {home,activate,high,end:q.events.find(e=>e.type==='springLand')};
}

test('all eight couriers retrace a curved leap on either shore while the world clock advances',()=>{
 let count=0;
 for(const city of [true,false])for(let i=0;i<8;i++)for(const wait of [34,72,131]){
    const q=shore(city,i);
    assert.equal(C.crewRole(h(q)),i);
    const {home,activate,high,end}=run(q,wait,i*Math.PI/4,-1,(q,a)=>{
       const s=q.spring;
       if(!s?.back)return;
       const point=s.trail[s.back.idx];
       assert.ok(Math.hypot(point.x-a.x,point.y-a.y,point.z-a.z)<.24);
       assert.ok(q.t>=point.t);
       count++;
    });
    assert.equal(end.reason,'returned');
    assert.equal(end.hit,0);
    assert.equal(q.ward,121);
    assert.ok(high>3.67&&home.t>activate.t+wait);
    assert.ok(Math.hypot(home.x-activate.x,home.y-activate.y,home.z-activate.z)<1e-6);
 }
 assert.ok(count>1000);
});

test('a swept return hits a cutter only once, gets stronger on a tag and grants shelter only for the reply',()=>{
 for(const city of [true,false])for(const secret of [true,false])for(const swap of [false,true]){
    const q=shore(city,0,{...prize,pearls:secret?15:1,reply:secret});
    let target,hits=0;
    const {end}=run(q,123,0,swap?84:-1,(q,a,j)=>{
       if(j===148){
          const pos=q.spring.trail[8];
          target=C.crewFoe(q,'snip',pos.x,pos.z,{hp:4075});
          target.stun=200;
       }
       if(target&&target.hp!==(target.previous??target.max)){hits++;target.previous=target.hp;}
    });
    assert.equal(end.reason,'returned');
    assert.equal(end.hit,1);assert.equal(hits,1);
    assert.equal(target.max-target.hp,swap?388:248);
    assert.equal(q.ward,secret?231:0);
    assert.equal(h(q).slot,Number(swap));
 }
});

test('an obstacle raised after the launch arrests retrace without a hit or free shelter',()=>{
 const q=shore(true);
 let target;
 const {home,activate,end}=run(q,123,0,84,(q,a,j)=>{
    if(j!==148)return;
    const t=q.spring.trail[8],p=q.spring.trail[61];
    target=C.crewFoe(q,'snip',t.x,t.z,{hp:4075});target.stun=200;
    C.crewBlock(q.field,p.x,p.y+8,p.z,4,1.31,{base:p.y-4,kind:'house'});
 });
 assert.equal(end.reason,'blocked');
 assert.ok(C.crewGap(home,activate)>3);
 assert.equal(target.hp,target.max);
 assert.equal(q.ward,0);
});

test('the gift requires a rescue, never overrides local actions and cannot chain into a second launch',()=>{
 for(const city of [true,false]){
    const locked=shore(city,1,{lit:15,pearls:15});
    assert.ok(!run(locked,79).activate);
    const q=shore(city),a=h(q),c=q.port||q.carbon;
    for(let j=0;j<22;j++)step(q,{tap:j===1?K.jump:0});
    assert.equal(c.focus?.kind,'spring');
    c.focus={kind:'bell',label:'Meet'};
    q.queue.push({key:K.use,expires:q.t+6});
    C.crewSpringAfter(q);
    assert.ok(!q.spring);
    assert.equal(c.focus.kind,'bell');
    c.focus=null;
    C.crewSpringAfter(q);
    assert.ok(q.spring);
    for(let j=0;j<388;j++)step(q,{tap:j===72||j%24===21?K.use:0});
    assert.equal(q.events.filter(e=>e.type==='springOpen').length,1);
    assert.ok(a.ground&&!q.spring&&!q.springSpent);
    step(q,{tap:K.fly});
    assert.ok(!C.crewSpringOpen(q,h(q)));
 }
});

test('the Springfold camera follows the whole body around trunks on a phone, tablet and wide display',()=>{
 const ratios=[.43,1.5,2.26];
 let count=0;
 for(let d=0;d<8;d++)for(const city of [true,false]){
    const q=shore(city,d%4),yaw=d*Math.PI/4;
    const views=ratios.map(()=>({heroes:[],foes:[],cam:new C.THREE.PerspectiveCamera(55,1,.05,600)}));
    run(q,165,yaw,-1,(q,a,j)=>{
       if(j%3||j>309)return;
       for(const [index,v] of views.entries()){
          if(!j){v.eye=C.crewLens(a);v.eye.yaw=yaw;}
          C.crewFollow(v,q,.025,ratios[index],{cinema:false});
          if(j<30)continue;
          for(const y of [a.y,a.y+a.height*.5,a.y+a.height]){
             const p=C.crewV(a.x,y,a.z).project(v.cam);
             assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z>0&&p.z<1,[city,d,j,index,p.x,p.y].join('/'));
          }
          count++;
       }
    });
 }
 assert.ok(count>4400);
});
