import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {harbour} from './crew-pleat-visit.mjs';
const C=rigBoot(),K=C.CREW_KEY;

function pearlMove(q,b){
 const a=C.crewLead(q),t=C.crewPleatLocal(b,a),yaw=Math.atan2(-b.dx,-b.dz);
 if(!b.goal&&t.r>14.1&&a.ground)return {y:1,tap:K.use,yaw};
 let g;
 if(!a.swim)g=t.r<14?{r:15,s:0}:{r:26.7,s:10.49};
 else g=C.crewPleatLocal(b,C.crewPleatPearl(b));
 const dx=g.s-t.s,dy=g.r-t.r;
 const mag=Math.max(1,Math.hypot(dx,dy));
 return {x:dx/mag,y:dy/mag,yaw};
}

test('mark four real pearls, swim from the hub, claim each whisper and return using the water prompt',()=>{
 for(let shape=0;shape<=15;shape++){
    const actor=shape%8;
    const {q,tick,a,book,ward}=harbour(C,{actor,raw:{pleat:{lit:15,shape}}});
    const l=book.pleat;
    C.crewPleatSeek(q);
    assert.ok(l.pin>=5);
    for(let count=1;count<=4;count++){
       const target=l.pin,b=ward(target-5);
       assert.ok(!(l.pearls&1<<b.i));
       let bent=!!b.goal;
       for(let n=0;n<880&&!(l.pearls&1<<b.i);n++){
          tick(pearlMove(q,b));
          if(b.goal)bent=true;
          if(!(l.pearls&1<<b.i))assert.equal(l.pin,target);
       }
       assert.ok(a().swim&&bent&&b.open>.88);
       assert.equal(C.crewCount(l.pearls),count);
       assert.equal(q.pleat.pearl.i,b.i);
       assert.equal(C.crewReadRecord(book).pleat.pin,l.pin);
       assert.equal(C.crewPleatStatus(q).key,'help');
       tick({tap:K.use});tick();
       assert.ok(a().ground&&!a().swim&&C.crewGap(a(),C.CREW_PLEAT)<2);
    }
    assert.equal(l.pearls,15);
    assert.equal(l.pin,-1);
    assert.ok(!l.reply);
    assert.equal(q.events.filter(x=>x.type==='harbourPearl').length,4);
    assert.equal(C.crewPleatSeek(q),-1);
 }
});

test('the pearl mark survives closing the game and retires on collection or a save merge',()=>{
 const reading=x=>C.crewReadRecord({pleat:x});
 const l=reading({lit:15,pin:8,shape:6});
 const other=reading({lit:3,pin:5,pearls:10});
 assert.equal(C.crewReadRecord(l).pleat.pin,8);
 // The incoming journey owns its mark. Local finds may retire it.
 assert.equal(C.crewJoinBooks(l,other).pleat.pin,5);
 assert.equal(C.crewJoinBooks(other,l).pleat.pin,-1);
 assert.equal(C.crewReadRecord({pleat:{pin:5,pearls:1}}).pleat.pin,-1);
 for(const pin of [-2,9,1.65,NaN,'4',true,null])assert.equal(reading({lit:15,pin}).pleat.pin,-1);
});

test('front crawl and treading water keep each neck above the sea and preserve both forearms and shins',()=>{
 let updates=0,depth=2,wet=-3,lo=4,hi=-3,stretch=0,jump=0;
 for(let actor=0;actor<8;actor++){
  const {q}=harbour(C,{actor});
  const a=C.crewLead(q),r=C.crewRig(actor,a.arm),j=r.j,h=C.crewCuttings[actor];
  const local=k=>j[k].getWorldPosition(C.crewV()).sub(r.mesh.position);
  Object.assign(a,{swim:true,ground:true,wet:true,vx:0,vz:-5.41});
  for(const speed of [0,1,2,2.8,3.25,3.7,4,5.76]){
     let last=null;
     for(let i=0;i<=333;i++){
        a.vz=-speed;
        a.stride=i*speed*.017;
        C.crewPose(r,a,i/120);
        const neck=local("neck").y-.475;
        depth=Math.min(depth,neck);wet=Math.max(wet,neck);
        const elbows=[];
        for(const d of [-1,1]){
           const wrist=local('hand'+d);
           if(speed>4){lo=Math.min(lo,wrist.y-.475);hi=Math.max(hi,wrist.y-.475);}
           const joints=[local('upper'+d),local('fore'+d),wrist,local('thigh'+d),local('knee'+d),local('foot'+d)];
           const spans=[h.upper,h.lower,0,h.thigh,h.shin];
           for(const [n,u] of spans.entries())if(u)stretch=Math.max(stretch,Math.abs(joints[n+1].distanceTo(joints[n])-u));
           elbows.push(joints[1]);updates++;
        }
        if(last)jump=Math.max(jump,...last.map((v,i)=>v.distanceTo(elbows[i])));
        last=elbows;
     }
  }
  C.crewDropRig(r);
 }
 assert.equal(updates,42752);
 assert.ok(depth>.12&&wet<.7);
 assert.ok(lo<-.21&&hi>.26);
 assert.ok(stretch<1e-6);
 assert.ok(jump<.055);
});

test('surface foam follows the real arc and the pearl burst decays without dropping a triangle',()=>{
 const {q,tick,a,ward}=harbour(C,{actor:5,raw:{pleat:{lit:15}}});
 const v=C.crewStage(q.field,0);v.eye=C.crewLens(a());
 const b=ward(C.crewPleatSeek(q)-5);
 const frame=()=>{
    C.crewShowActors(v,q);
    C.crewFollow(v,q,.04,1.52,{cinema:false});
    const fx=C.crewFX(v,q);
    for(const layer of [fx.paint,fx.add]){
       assert.ok(layer.at>0&&!layer.dropped);
       for(let n=0;n<layer.at*3;n+=7)assert.ok(Number.isFinite(layer.P[n]));
    }
    return fx;
 };
 let water=0,burst=0,seen=false;
 frame();
 for(let j=0;j<1162;j++){
    tick(q.pleat.pearl?{}:pearlMove(q,b));
    if(j%6)continue;
    const fx=frame();
    if(!a().swim)continue;
    assert.ok(fx.swim.length<=25);
    if(fx.swim.some(p=>p.contact))water++;
    if(!q.pleat.pearl)continue;
    const age=q.t-q.pleat.pearl.at;
    if(age<120)burst++;
    if(age>315)seen=true;
 }
 assert.ok(water>14&&burst>16&&seen);
 tick({tap:K.use});
 for(let i=0;i<139;i++)tick();
 assert.equal(frame().swim.length,0);
 C.crewCloseStage(v);
});
