/* Side by Side uses the same world and skinning library as the island. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),K=C.CREW_KEY,W=boot('2026-12-25',C),S=W.quirePaper(),step=C.crewSeriesStep;
function start(x=0,z=187,lead=0,won=16383,hand=0){
 let book=C.crewReadRecord({level:1,hand});
 return C.crewCarbonBegin(S,book,W.readCarbonLedger({visited:true,won,lead}),{x,y:S.bed(x,z),z,yaw:0},{quiet:true});
}
function make(q){
 const v=C.crewStage(q.field,2);
 v.eye=C.crewLens(C.crewLead(q));C.crewBindFX(v,q);
 return v;
}
function paint(v,q,aspect=16/9){
 C.crewShowActors(v,q);C.crewFollow(v,q,1/60,aspect,{snap:true});
 C.crewOutingShow(v,q);C.crewFX(v,q);
 v.sc.updateMatrixWorld(true);
}
test('The guest who signed the last letter takes one seat without changing the other pairs',()=>{
 for(const visited of [true,false])for(let hand=0;hand<16;hand++)for(const sender of [0,1,2,3,4,8,-1]){
    const p=W.readCarbonLedger({visited,lead:2}),book=C.crewReadRecord({front:3,hand});
    const prior=p.lead,from=book.front,x=0,z=187;
    const q=C.crewCarbonBegin(S,book,p,{x,z,y:S.bed(x,z),yaw:0},{sender});
    const guest=sender>0&&sender<4?sender:0;
    const want=guest?hand&~(1<<guest):hand;
    assert.equal(q.front,guest||(visited?prior:from));assert.equal(p.lead,q.front);
    assert.equal(q.hand,want);assert.equal(book.hand,want);assert.equal(book.front,from);
    if(guest)assert.equal(C.crewLead(q).role,guest);
    assert.equal(q.carbon.dialog?.sender||0,visited?0:guest);
    C.crewCarbonSave(q);
    const back=C.crewCarbonBegin(S,C.crewReadRecord(book),W.readCarbonLedger(p),{x,z,y:S.bed(x,z),yaw:0});
    assert.equal(back.front,q.front);assert.equal(back.hand,q.hand);
    assert.equal(back.carbon.dialog,null);
 }
});

test('The first patrol plays and saves identically with no view, 24 Hz, or 120 Hz through three tag-ins',t=>{
 const full=start(0,187,1,0),movie=start(0,187,1,0),control=start(0,187,1,0);
 const live=C.crewOutingUpdate(full),slow=C.crewOutingUpdate(movie),v=make(movie);
 let crowded=0,peace=0,threat=0;
 for(let j=0;j<900;j++){
    const tap=j===122?K.orris:j===246?K.miri:j===436?K.sen:j>310&&!(j%24)?K.cut:0;
    for(const q of [full,movie,control])step(q,{y:j<380?1:0,tap});
    C.crewOutingUpdate(full);
    if(j%5!==4)continue;
    if(!movie.carbon.dialog)paint(v,movie);
    C.crewOutingUpdate(movie);
    assert.deepEqual(live,slow);
    if(movie.carbon.threat){
       threat++;
       if(v.outingActors.length)crowded++;
    }else if(v.outingActors?.length===3)peace++;
    const slots=new Set((movie.people||movie.roster).filter(a=>a.fade).map(u=>u.slot));
    for(const {p} of v.outingActors||[]){
       assert(!slots.has(p.slot),'no double exposure on a tag');
       slots.add(p.slot);
    }
    if(j%50===49){
       const old=JSON.stringify(control);
       assert.equal(JSON.stringify(full),old);assert.equal(JSON.stringify(movie),old);
    }
 }
 assert(threat>40&&peace>9&&crowded<=6);
 assert(full.stats.hits>10&&full.carbon.ledger.won===1);
 assert.equal(full.carbon.dialog.kind,'first');
 assert.deepEqual(C.crewCarbonSave(movie),C.crewCarbonSave(control));
 C.crewCloseStage(v);
 t.diagnostic(JSON.stringify({threat,crowded,peace,hits:full.stats.hits}));
});
test('The walkers clear walls, bridge decks, the leader and each other on all fourteen patrol routes and four approaches',t=>{
 let feet=0,n=0,turns=0;
 const paths=[...C.CREW_CARBON,['Beach',0,187],['Grate',4.71,179.22],['Shore',1.02,185],['Summit',S.post.x||3,S.post.z||0]];
 for(const [i,path] of paths.entries()){
    const q=start(path[1],path[2],i%4),s=C.crewOutingUpdate(q);
    let front=q.front;
    for(let j=0;j<2400;j++){
       const moving=j>148&&j<2100,angle=i*.878+j*.0023+Math.floor(j/271)*2.19;
       const tap=[227,517,921,1250,1786].includes(j)?K.jump:j===660?K.sen:j===1492?K.orris:0;
       step(q,{x:moving?Math.sin(angle):0,y:moving?Math.cos(angle):0,tap,held:j>=945&&j<1111?K.jump:0});
       if(j%3)continue;
       C.crewOutingUpdate(q);
       const h=C.crewLead(q);
       if(q.front!==front){front=q.front;turns++;}
       const walk=s.quiet>24&&h.ground&&h.hp>0;
       if(walk)n++;
       const mates=s.mates.map(m=>m.person).filter(p=>p?.fade>.493);
       for(const p of mates){
          assert.notEqual(p.slot,q.front);
          if(p.glide)continue;
          if(walk)feet++;
          assert(C.crewGap(p,h)>.88);
          for(const other of mates)if(p!==other)assert(C.crewGap(p,other)>1.05);
          assert(!S.blocks(p.x,p.y+1.11,p.z,p.r*.81));
          assert(!S.blocks(p.x,p.y+.562,p.z,p.r*.764));
          assert(Math.abs(S.floor(p.x,p.z,p.y+.215)-p.y)<.035);
          assert(p.y>S.water(p.x,p.z)-.343);
       }
    }
 }
 t.diagnostic(JSON.stringify({feet,n,turns}));
 assert(n>10000&&feet>n*3*.95&&turns>=25);
});

test('Sharp banks, low approaches and reversals keep three wings clear over twenty launch points',t=>{
 let high=0,flying=0;
 for(let i=0;i<20;i++){
    const [,x,z]=[...C.CREW_CARBON,['Flyleaf',0,187]][i%15];
    const q=start(x,z,i%4,16383,i>=10?15:0),h=C.crewLead(q),s=C.crewOutingUpdate(q);
    Object.assign(h,{y:h.y+(i%2?14:53),vy:-2,ground:false,flight:27});
    const prev=[];
    for(let j=0;j<1588;j++){
       const angle=i%3?Math.floor(j/143)*1.36+i*.965:Math.floor(j/140)*3.1;
       step(q,{x:Math.sin(angle),y:Math.cos(angle),tap:j===2?K.jump:0});
       if(j%3!==2)continue;
       C.crewOutingUpdate(q);
       if(!h.glide&&j>30)break;
       const clear=h.glide&&s.air>21&&h.y-S.floor(h.x,h.z,h.y+.47)>8.4;
       if(clear)high++;
       const mates=s.mates.map(m=>m.person).filter(p=>p?.glide&&p.fade>.492);
       for(const a of mates){
          if(clear)flying++;
          assert(S.floor(a.x,a.z,a.y+.51)<a.y-.262);
          assert(!S.blocks(a.x,a.y+1.031,a.z,a.r));
          const was=prev[a.slot];
          if(was&&was.p===a)assert(C.crewGap(a,was)<.92);
          prev[a.slot]={x:a.x,z:a.z,p:a};
          assert(C.crewGap(a,h)>5);
          for(const b of mates)if(b!==a)assert(C.crewGap(a,b)>3.641||Math.abs(a.y-b.y)>1.34);
       }
    }
 }
 t.diagnostic(JSON.stringify({high,flying}));
 assert(high>5500&&flying>high*3*.97);
});
test('A crosswind drifts all four pilots past the phone portraits without hiding a face',t=>{
 let frames=0,drift=0;
 for(let i=0;i<8;i++)for(const windX of [-8,8]){
    const q=start(0,187,i%4,16383,i>=4?15:0),h=C.crewLead(q);
    q.field.paper={...q.field.paper,weather(at,out){out.windX=windX;out.windZ=-3;}};
    const v=make(q);
    C.crewOutingUpdate(q);
    Object.assign(h,{y:h.y+48,vy:-2,ground:false,flight:27});
    for(let j=0;j<366;j++){
       step(q,{y:1,tap:j===2?K.jump:0});
       if(j%4!==3)continue;
       C.crewShowActors(v,q);
       C.crewFollow(v,q,1/30,375/812,{calm:i%2===1});
       C.crewOutingShow(v,q);v.cam.updateMatrixWorld(true);
       if(j<66)continue;
       frames++;
       assert.equal(v.outingActors.length,3);
       for(const {p,wing} of v.outingActors){
          assert(wing&&wing.mesh.visible);
          const pt=C.crewV(p.x,p.y+p.height*.75,p.z).project(v.cam);
          // The active portrait expands to the left of the right rail.
          assert(pt.x>-.91&&pt.x<.72&&pt.y>-.28&&pt.y<.76);
       }
    }
    assert(h.x*Math.sign(windX)>10);
    drift+=Math.abs(h.x);
    C.crewCloseStage(v);
 }
 t.diagnostic(JSON.stringify({frames,drift}));
});

test('Every outfit and wing borrows only empty seats, keeps the leader visible, then gives the stage back cleanly',t=>{
 const cast=new Set(),sails=new Set();
 let frames=0;
 for(let i=0;i<8;i++)for(const glide of [false,true]){
    const q=start(0,187,i%4,16383,i>3?15:0),h=C.crewLead(q),v=make(q);
    if(glide){
       Object.assign(h,{y:h.y+35,vy:-2,ground:false,flight:27});
       q.book.pleat.wing=i%5;
    }
    for(let j=0;j<154;j++){
       step(q,{y:j<90?0:1,tap:glide&&j===2?K.jump:0});
       if(j%4)continue;
       paint(v,q,j%8?.43:16/9);
       if(j>=80)assert.equal(v.outingActors.length,3);
       for(const {rig,p,wing} of v.outingActors){
          assert.equal(rig.role,q.heroes[p.slot].role);
          assert.equal(rig.arm,q.heroes[p.slot].arm);
          assert(rig.aperture.w>0&&rig.mesh.visible);
          assert.equal(rig.show.x,p.fade);
          assert(!q.roster.includes(p));cast.add(rig.role);
          if(wing){
             assert.equal(wing.wing,q.book.pleat.wing);sails.add(wing.wing);
             assert(wing.mesh.visible&&wing.aperture.equals(rig.aperture));
          }else assert(!glide);
          const pt=C.crewV(p.x,p.y+p.height*.654,p.z).project(v.cam);
          assert(Math.abs(pt.x)<.999&&Math.abs(pt.y)<.9);
       }
       v.sc.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),o.name));
       for(const b of [v.fx.paint,v.fx.add]){
          assert.equal(b.dropped,0);
          for(const n of ['position','dye','printUV']){
             const a=b.g.attributes[n];
             for(let k=0;k<a.itemSize*b.at;k++)if(!Number.isFinite(a.array[k]))assert.fail(n+' '+k);
          }
       }
       frames++;
    }
    const castNow=v.outingActors.slice();
    C.crewShowActors(v,q);
    for(const {rig,wing} of castNow){
       assert(!rig.mesh.visible&&rig.aperture.w===0);
       if(wing)assert(!wing.mesh.visible&&wing.aperture.w===0);
    }
    assert.equal(v.outingActors.length,0);
    assert(v.heroes[q.front].mesh.visible);
    C.crewCloseStage(v);
 }
 assert.equal(cast.size,8);assert.equal(sails.size,5);
 t.diagnostic(JSON.stringify({frames}));
});

test('Both dawn routes can swing to Vesper, invite each courier, and go solo on the very same beach',()=>{
 for(const side of [-1,1])for(const sender of [1,2,3]){
    W.resetRun();Object.assign(W.journal.carbon,W.readCarbonLedger());
    W.journal.wick={fall:{side,save:2,caught:6,perfect:6}};W.journal.duels={};
    assert(W.slingStart(true));
    for(let j=0;j<W.slingSpan;j++){W.IN.jump=j===W.slingSilver+5;W.step();}
    const h=W.P,spot=[h.x,h.y,h.z],matches=h.matches,time=W.STAT.t;
    assert.equal(W.nearestGuardian(),0);assert.equal(W.quireStopReason(),'');
    const b=C.crewReadRecord({hand:15}),q=C.crewCarbonBegin(W.quirePaper(true),b,W.journal.carbon,h,{sender});
    W.quireLink(q);assert.equal(q.carbon.dialog.sender,sender);
    const eye=C.crewLens(C.crewLead(q));
    q.carbon.dialog=null;C.crewOutingWelcome(q,eye);
    assert.equal(eye.yaw,C.crewYaw(C.crewLead(q),q.field.nests[0]));
    assert.equal(C.crewOutingUpdate(q).mates.filter(m=>m.person?.fade===1).length,3);
    for(let j=0;j<138;j++){step(q,{});if(!(j%6))C.crewOutingUpdate(q);}
    assert.equal(C.crewLead(q).role,sender);
    assert.equal(C.crewOutingUpdate(q).mates.filter(m=>m.person?.fade===1).length,3);
    assert(!q.carbon.threat);C.crewCarbonSave(q,false);
    assert(W.quireLeave(q));assert.equal(h.matches,matches);assert.equal(h.state,'ground');
    assert(Math.hypot(h.x-spot[0],h.y-spot[1],h.z-spot[2])<.036);
    assert(Math.abs(W.STAT.t-time-138/120)<1e-6);
    assert(W.journal.carbon.visited&&!W.journal.carbon.active);
 }
});

test('A jump travels down the line and lands, while a low beam keeps the walkers grounded',()=>{
 for(const low of [false,true]){
    const q=start(),v=make(q),begin=[],peaks=[0,0,0,0];
    if(low)q.field.paper={...S,roof:(x,y,z,n)=>Math.min(n,1.92)};
    for(let j=0;j<216;j++){
       step(q,{tap:j===66?K.jump:0});
       paint(v,q);
       for(const {p} of v.outingActors)if(!p.ground){
          begin[p.slot]??=q.t;
          peaks[p.slot]=Math.max(peaks[p.slot],p.y-S.floor(p.x,p.z,p.y+.164));
          assert(!p.glide);
       }
    }
    if(low)assert(Math.max(...peaks)<.6);
    else{
       assert.deepEqual(begin.slice(1),[73,79,85]);
       for(const peak of peaks.slice(1))assert(peak>1.3&&peak<1.51);
    }
    assert.equal(v.outingActors.length,3);
    assert(v.outingActors.every(o=>o.p.ground));C.crewCloseStage(v);
 }
});

test('An interrupted trip restores the active seat and summons fresh walkers from the existing save',()=>{
 for(const sender of [1,2,3])for(const swap of [false,true]){
    W.resetRun();Object.assign(W.journal.carbon,W.readCarbonLedger());
    const b=C.crewReadRecord({hand:15});
    const q=C.crewCarbonBegin(W.quirePaper(true),b,W.journal.carbon,W.P,{sender,quiet:true});
    W.quireLink(q);
    const s=C.crewOutingUpdate(q);
    for(let i=0;i<117;i++){
       step(q,{y:i<47?.72:0,tap:swap&&i===32?K.handoff:0});
       if(i%4===0)C.crewOutingUpdate(q);
    }
    const role=sender+(swap?4:0);
    assert.equal(C.crewLead(q).role,role);
    C.crewCarbonSave(q);
    const snap=W.snapshot(),live=W.packJourney(snap,b);
    const clean=W.unpackJourney(live);
    assert(W.validRecord(clean));assert(W.loadRecord(clean));
    assert(W.journal.carbon.active);
    const again=C.crewCarbonBegin(W.quirePaper(true),C.crewReadRecord(clean.couriers),W.journal.carbon,W.P);
    W.quireLink(again);
    assert.equal(C.crewLead(again).role,role);assert.equal(again.carbon.dialog,null);
    assert(C.crewGap(C.crewLead(again),snap.P)<.01);
    const view=C.crewOutingUpdate(again);
    assert.notEqual(view,s);assert(!view.mates.some(m=>m.person));
    for(let i=0;i<90;i++){step(again,{});C.crewOutingUpdate(again);}
    assert.equal(view.mates.filter(m=>m.person?.fade===1).length,3);
    assert(W.quireLeave(again));
 }
});

test('At Vesper’s post a first-time guest can walk straight into a duet without touching the camera',()=>{
 for(const sender of [1,2,3]){
    W.resetRun();Object.assign(W.journal.carbon,W.readCarbonLedger());
    W.journal.wick={fall:{side:-1,save:2,caught:6,perfect:6}};W.journal.duels={};
    assert(W.slingStart(true));
    for(let j=0;j<W.slingSpan;j++){W.IN.jump=j===W.slingSilver+5;W.step();}
    const q=C.crewCarbonBegin(W.quirePaper(true),C.crewReadRecord(),W.journal.carbon,W.P,{sender});
    const eye=C.crewLens(C.crewLead(q));
    W.quireLink(q);q.carbon.dialog=null;C.crewOutingWelcome(q,eye);
    let cue=0,press=0,duet=0;
    for(let j=1;j<480;j++){
       if(!cue&&C.crewTandemReady(q))cue=j;
       const tap=cue&&!press&&j>=cue+13?K.handoff:0;
       if(tap)press=j;
       step(q,{y:j<260?1:0,yaw:eye.yaw,held:j>164?K.cut:0,tap});
       if(q.stats.duets){duet=j;break;}
    }
    assert(cue>0&&duet>press&&duet<240);assert.equal(C.crewLead(q).role,sender+4);
    W.quireLeave(q,true);
 }
});
