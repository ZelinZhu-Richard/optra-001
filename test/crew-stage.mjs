import assert from 'node:assert/strict';
import test from 'node:test';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),K=C.CREW_KEY;
const flat=C.crewCourt(23.7);
const climb={...C.crewCourt(24),key:'hill',floor:(x,z)=>Math.sin(x*.81)*.29+z*.14};
const stage=C.crewStage(flat,2);
function fresh(options={}){
 const q=C.crewNew({field:flat,lab:true,...options});
 q.immortal=true;
 stage.eye=C.crewLens(C.crewLead(q));
 C.crewBindFX(stage,q);
 return q;
}
function check(q,ratio=1,show=false){
 C.crewShowActors(stage,q);
 C.crewFollow(stage,q,1/60,ratio);
 const fx=C.crewFX(stage,q);
 const count=fx.paint.at+fx.add.at;
 for(const b of [fx.paint,fx.add]){
    assert.equal(b.dropped,0);
    assert.equal(b.at%3,0);
    for(const name of ['position','dye','printUV']){
       const attr=b.g.attributes[name];
       const data=attr.array;
       for(let i=0;i<attr.itemSize*b.at;i++)if(!Number.isFinite(data[i]))assert.fail(name+' '+q.t+' '+q.front);
    }
 }
 assert(stage.cam.matrixWorld.elements.every(Number.isFinite));
 if(show)console.log(q.real,q.t,count);
 return count;
}
test('all enemy actors have normalized faces and finite transforms through windup and contact',()=>{
 for(const kind of Object.keys(C.CREW_FOES)){
    const q=fresh({foes:[[kind,0,0]]});
    const o=q.foes[0],r=C.crewEnemyRig(kind),n=r.mesh.geometry.attributes.normal.array;
    for(let j=0;j<n.length;j+=3)assert(Math.abs(Math.hypot(n[j],n[j+1],n[j+2])-1)<.0001);
    for(let i=0;i<910;i++){
       C.crewStep(q);
       if(i%7)continue;
       C.crewEnemyPose(r,o,q.t/120);r.mesh.updateMatrixWorld(true);
       for(const bone of r.mesh.skeleton.bones)assert(bone.matrixWorld.elements.every(Number.isFinite));
    }
    C.crewDropRig(r);
 }
});
test('windups and all plan geometries paint on both a dial and a sampled incline',()=>{
 for(const field of [flat,climb]){
    for(const key of Object.keys(C.CREW_PLANS)){
       const q=fresh({field,foes:[['harrow',0,1]]}),foe=q.foes[0];
       const empty=check(q),p=C.crewPlan(q,foe,key);
       for(let age=1;age<=p.wind;age++){
          p.age=age;C.crewAimFoe(q,foe,p);
       }
       if(p.prints)assert.equal(p.prints.length,3);
       for(const t of [p.wind-1,p.wind,p.wind+Math.floor(p.hit*.5),p.wind+p.hit-1]){
          p.age=t;foe.phase=t<p.wind?'wind':'attack';p.locked=true;
          assert(check(q)>empty,key);
       }
    }
 }
});
test('the painted tip survives slow displays and frozen impact frames at its exact contact',()=>{
 const obs=[];
 for(const fps of [24,30,60,120]){
    const q=fresh({foes:[['dummy',.64,3.83]]});
    for(let i=0;i<22;i++){
       C.crewStep(q,{tap:i===0?K.cut:0});
       if(i%Math.floor(120/fps)===0)check(q);
    }
    check(q);
    const strike=q.events.find(e=>e.type==='strike');
    assert(strike);
    const h=strike.contact;
    assert(Number.isFinite(h.x+h.y+h.z));
    assert(C.crewGap(h,q.foes[0])<1);
    const fx=stage.fx;
    // The camera normally eases independently of the weapon. Compare
    // billboard positions in one fixed view, even while the hit freezes.
    const snap=()=>{
       const batch=fx.add;
       batch.begin(new C.THREE.PerspectiveCamera());
       C.crewBladeInk(fx,q);C.crewHits(fx,q);batch.end();
       return [fx.swipes.length,...batch.P.slice(0,batch.at*3)];
    };
    const v=snap();obs.push(v);check(q);
    assert.deepEqual(snap(),v);
 }
 for(const v of obs)assert.deepEqual(v,obs[0]);
});
test('all skills, bursts, dual knife echoes and the full assembly are finite from portrait to wide',()=>{
 for(const front of [0,1,2,3]){
    for(const attack of [K.skill,K.burst,K.chorus,K.heavy]){
       const q=fresh({front,foes:[['harrow',0,1]]});
       q.signs=15;q.team=100;C.crewLead(q).energy=100;
       let peak=0,saw=false;
       for(let i=0;i<335;i++){
          C.crewStep(q,{tap:i===0?attack:0,held:i<86?attack:0});
          if(i%13===0){
             const count=check(q,i%3?.57:2.41);
             peak=Math.max(peak,count);
             const spirits=stage.fx.spirits.filter(r=>r?.mesh.visible);
             if(attack===K.chorus&&spirits.length===3)saw=true;
             if(front===2&&attack===K.skill&&spirits.some(r=>r?.ghost))saw=true;
          }
       }
       assert(peak>120);
       if(attack===K.chorus||front===2&&attack===K.skill)assert(saw);
    }
 }
});
test('four-person rotation retains its wind, flame, rainfall and copy without drawing stale bones',()=>{
 const q=fresh({foes:[['harrow',0,-3]]}),events={1:K.skill,29:K.sen,92:K.skill,128:K.miri,196:K.skill,277:K.orris,350:K.skill};
 const found=new Set();
 for(let i=0;i<1200;i++){
    C.crewStep(q,{tap:events[q.t+1]||0,yaw:stage.eye.yaw});
    if(i%7===0)check(q);
    for(const e of q.effects)found.add(e.kind);
 }
 for(const s of ['funnel','firestorm','rain','copy'])assert(found.has(s),s);
 const blank=fresh();check(blank);
 assert.equal(q.onSample,null);
 assert.equal(stage.fx.swipes.length,0);
 assert(stage.fx.spirits.every(r=>!r.mesh.visible));
 C.crewCloseStage(stage);assert.equal(stage.sc.children.length,0);
 assert.equal(blank.onSample,null);
});

test('every folding canopy deploys over its pilot and retracts on landing',()=>{
 for(const [i] of C.CREW_CAST.entries()){
    const q=fresh({front:i,stage:'field'});
    const a=C.crewLead(q);
    const jump=t=>t===0||t===29;
    let pose=0,airborne=false;
    for(let j=0;j<480;j++){
       C.crewStep(q,{tap:jump(j)?K.jump:j===87?K.cut:0,y:1,yaw:1.21+Math.sin(j*.014)});
       if(j%4===0)check(q);
       if(a.sail>0&&j%4===0){
          const w=stage.sails[i];
          assert(w.mesh.visible);
          assert.ok(w.mesh.geometry.attributes.position.array.every(Number.isFinite));
          w.mesh.updateMatrixWorld(true);
          for(const b of w.mesh.skeleton.bones)assert(b.matrixWorld.elements.every(Number.isFinite));
          if(a.sail===25){
             pose++;
             const left=w.j['flap-1'].getWorldPosition(C.crewV()),right=w.j.flap1.getWorldPosition(C.crewV());
             assert(left.distanceTo(right)>2);
             assert((right.y+left.y)*.5>a.y+a.height);
          }
          if(i===1&&a.action?.key==='air'&&a.glide){
             airborne=true;
             assert(stage.heroes[1].j['weapon-1'].scale.y===1);
          }
       }
    }
    if(i===1)assert(airborne);
    assert(pose>=5);
    assert(!a.glide&&a.ground&&!a.sail);
    assert(!stage.sails[i].mesh.visible);
 }
});

test('Harrow summons six rolling decks and fixes a broadside to the gun position at release',()=>{
 const q=fresh({foes:[['harrow',0,-3]],level:2,climate:{night:1,rain:1}});
 const o=q.foes[0];
 C.crewTwinPhase(q,o);
 for(let i=0;i<260&&o.angry;i++){
    C.crewStep(q);
    if(i%4===0)check(q);
 }
 assert.equal(o.angry,0);
 assert.equal(stage.packets.length,6);
 for(const ship of stage.packets){
    assert(ship.visible);
    ship.updateMatrixWorld(true);
    assert(ship.position.y>1);
    const tip=ship.localToWorld(C.crewV(3.174,1.233,2.592));
    assert(tip.distanceTo(C.crewFleetPoint(ship.orbit,3.174,1.233,2.592))<1e-6);
 }
 const p=C.crewPlan(q,o,'fall');
 let gun,release,seen=0;
 for(let i=0;i<300&&p.age<p.wind+p.hit;i++){
    C.crewStep(q);
    if(i%4===0)check(q);
    if(!p.locked||p.age>=p.wind)continue;
    const tick=q.clock-(p.age-p.wind+p.hold);
    const where=C.crewFleetPoint(C.crewFleetTransform(0,tick,o.summons),0,1.233,2.592);
    if(!gun){gun=where;release=tick;}
    assert.equal(tick,release);
    assert(gun.distanceTo(where)<1e-6);
    seen++;
 }
 assert(seen>=p.hold-1);
 check(fresh());
 assert(stage.packets.every(b=>!b.visible));
});

test('body, weapon and mask follow the incoming hit even after the attacker tags out',()=>{
 const q=fresh({pos:{z:1.58},foes:[['lance',0,0]]}),o=q.foes[0];
 for(let i=0;i<24;i++)C.crewStep(q,{tap:i?0:K.cut});
 const e=q.events.find(e=>e.type==='strike');
 assert(e);assert.equal(o.last,e.t);
 const p=C.crewRecoil(o,q);
 assert(p&&p.z>.53&&Math.abs(p.x)<.01);
 assert.equal(C.crewRecoil(o,q,true),null);
 const before=JSON.stringify([q.events,q.seed,q.stats,q.roster,q.foes]);
 C.crewShowActors(stage,q);
 const r=stage.foes.get(o),j=r.j;
 const pose=()=>[j.frame,j.head,j['tool1'],j['shoe1']].map(b=>[...b.position.toArray(),...b.quaternion.toArray()]);
 const impact=pose();
 for(let i=0;i<9;i++)C.crewShowActors(stage,q);
 assert.deepEqual(pose(),impact,'holding a frame is idempotent');
 assert.equal(JSON.stringify([q.events,q.seed,q.stats,q.roster,q.foes]),before);
 C.crewEnemyPose(r,o,q.clock/120);
 const quiet=pose();
 for(let i=0;i<3;i++)assert.notDeepEqual(impact[i],quiet[i]);
 assert.deepEqual(impact[3],quiet[3],'the boot stays planted');
 q.front=2;q.heroes[2].x=12;q.heroes[2].z=-3;
 assert.deepEqual(C.crewRecoil(o,q),p);
 C.crewShowActors(stage,q);
 assert.deepEqual(pose(),impact);
});
test('recoil respects the guard, angle, lock and hit pause without stacking or changing the simulation',()=>{
 const q=fresh({foes:[['wall',0,0]]}),o=q.foes[0];
 const hit=(type,dir,hard=false)=>C.crewEvent(q,type,o,{dir,foe:o.id,slot:0,hard});
 o.last=q.t;
 hit('block',o.yaw);
 q.t+=7;
 const block=C.crewRecoil(o,q);
 assert(block.k>0&&block.k<.25&&block.z<0);
 o.last=q.t;hit('strike',o.yaw+Math.PI/2,true);
 q.t+=7;
 const side=C.crewRecoil(o,q);
 assert(side.k>block.k*2&&side.x<0&&Math.abs(side.z)<1e-8);
 q.halt=5;
 for(let j=0;j<5;j++){
    C.crewStep(q);assert.deepEqual(C.crewRecoil(o,q),side);
 }
 o.last=q.t;
 for(let j=0;j<120;j++)hit('strike',o.yaw+Math.PI/2,true);
 q.t+=7;
 assert.equal(C.crewRecoil(o,q).k,side.k);
 o.plan={locked:true};assert(C.crewRecoil(o,q).k<side.k/2);
 o.plan=null;o.last=q.t;hit('block',o.yaw);hit('break',o.yaw);
 q.t+=7;assert(C.crewRecoil(o,q).k>side.k);
 q.t+=19;assert(C.crewRecoil(o,q).k<0);
 q.t+=18;assert.equal(C.crewRecoil(o,q),null);
});
test('a party relay with a guard, hound and archer plays identically with and without drawing',()=>{
 const party=()=>fresh({pos:{z:1.58},foes:[['wall',0,0],['hound',1.36,-.42],['quill',-1.32,-.24]]});
 const left=party(),right=party(),keys={0:K.skill,78:K.sen,142:K.skill,220:K.miri,284:K.skill,362:K.orris,426:K.skill,504:K.heavy};
 const bent=new Set();
 for(let i=0;i<640;i++){
    for(const q of [left,right])C.crewStep(q,{tap:keys[i]||0,held:i>=504&&i<549?K.heavy:0});
    if(i%4)continue;
    C.crewShowActors(stage,left);
    for(const [o,r] of stage.foes){
       if(C.crewRecoil(o,left))bent.add(o.kind);
       r.mesh.updateMatrixWorld(true);
       for(const b of r.mesh.skeleton.bones)assert(b.matrixWorld.elements.every(Number.isFinite));
    }
 }
 assert.equal(bent.size,3);
 for(const k of ['events','heroes','foes','stats','seed','t','real'])assert.deepEqual(left[k],right[k],k);
});
