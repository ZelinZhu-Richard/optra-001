import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const game=boot('2026-12-29');

function makeArt(w){
 const {lens,THREE}=rigBoot({terrain:w,source:[
    'const lens=(()=>{',
    'const {STEP,P,IN,lineRide,caravan,skyfish,silkVelocity,eyeAt,groundAt,rayHit,lineDistance,lineAllowed,lineAxes,lineBasis,lineWrap,linePoint,saffronPost,lineCourse,dragonSpan,canUseSilk,DOGEAR,trip}=terrain;',
    'let journal,clock,CALM=false,mode="play";const G=17,CAM={},said={},saffronReelTime=()=>-1;',
    'const camera=new THREE.PerspectiveCamera(58,1,.081,911);',
    'const isAdventure=()=>terrain.trip.kind==="adventure",wantsAim=()=>false,firstUpdraft=()=>false,firstPostNear=()=>false;',
    read('74_saffron'),
    'function frame(dt,calm=false,here="play"){journal=terrain.journal;clock=terrain.clock;CALM=calm;mode=here;saffronLens(dt);}',
    'return {camera,CAM,frame,said,v:saffronView,saffronCross,saffronGreet,saffronCorner,saffronUnder,saffronDistance};})();'
 ].join('\n'),exports:['lens']});
 return {...lens,THREE};
}
const art=makeArt(game);
function start(w){
 w.resetRun();w.journal.silk=0;
 w.journal.wick={fall:{}};delete w.journal.duels.kite;
 w.trip.focus='lamp';
 w.IN.cam=0;
}
function view(w,a,aspect=16/9){
 const {camera,CAM}=a,p=w.P;
 const dist=p.state==='ground'?7:14;
 camera.aspect=aspect;
 camera.position.set(p.x,p.y+1.47-dist*Math.sin(.13),p.z+dist*Math.cos(.13));
 camera.lookAt(p.x,p.y+1.47,p.z);camera.fov=58;
 camera.updateProjectionMatrix();
 Object.assign(CAM,{dist,fov:58,idle:3,bearing:null,pitch:.13});
}
function run(delay,hold,draw,pace=4,w=game){
 start(w);
 const {P:p,IN:h,lineRide:q}=w;
 h.y=1;let due=-1;
 for(let i=0;i<1600;i++){
    if(p.z<173.1&&due<0&&w.silkTarget())due=i+delay;
    if(i===due){h.cast=1;h.y=hold;due=-1;}
    w.step();
    if(draw&&i%pace===0)draw(w,pace*w.STEP);
    if(q.mask===7)break;
 }
 assert.equal(q.mask,7);
 return [p.x,p.y,p.z,p.vx,p.vy,p.vz,p.stam,w.clock,{...q},w.STAT.track.slice()];
}

test('walk past the grate, catch a kite and keep actual input and play identical at three draw cadences',t=>{
 const ref=boot('2026-12-29');
 let frames=0;
 for(const [delay,hold] of [[62,0],[29,1],[77,0],[116,0]])for(const pace of [8,4,2]){
    let peak=-1,trough=1;
    const state=run(delay,hold,(w,dt)=>{
       const {v,CAM,camera}=art;
       const b=v.bank,r=v.rise;
       const original={...w.lineRide},keys={...w.IN};
       view(w,art);const before={...CAM};
       art.frame(dt);
       assert.deepEqual(CAM,before);assert.deepEqual(w.IN,keys);assert.deepEqual(w.lineRide,original);
       if(w.lineRide.group===0){
          assert.ok(Math.abs(b-v.bank)<=dt*2.161);
          assert.ok(Math.abs(r-v.rise)<=dt*3.133);
          peak=Math.max(peak,v.bank);trough=Math.min(trough,v.bank);
          assert.ok(Math.abs(camera.quaternion.length()-1)<1e-9);
          frames++;
       }
    },pace);
    assert.deepEqual(state,run(delay,hold,null,pace,ref));
    if(delay===62)assert.ok(peak>.79,'go under '+peak);
    if(delay===29)assert.ok(trough<-.52&&peak<.21,'go over '+[trough,peak]);
 }
 t.diagnostic(frames+' swing views checked against an independent island');
});

test('the hat and moving brass socket fit a narrow screen as the cast becomes available',()=>{
 const {camera,THREE,v}=art;
 for(const aspect of [320/920,390/844,4/3,16/9,844/390]){
    start(game);game.IN.y=1;
    for(let i=0;i<501;i++){
       game.step();
       if(i%4)continue;
       view(game,art,aspect);art.frame(1/30);
       if(!game.silkTarget())continue;
       assert.ok(v.glance>.85);
       camera.updateMatrixWorld();
       const e=game.eyeAt(game.skyfish[0]),p=game.P;
       for(const [point,y] of [[p,1.72],[p,.41],[e,0],[e,3.39]]){
          const q=new THREE.Vector3(point.x,point.y+y,point.z).project(camera);
          assert.ok(Math.abs(q.x)<.925&&Math.abs(q.y)<.921&&q.z<1,[aspect,q.x,q.y].join('/'));
       }
       break;
    }
    assert.equal(game.silkTarget()?.key,0);
 }
});

test('the collar stays pinned to the coupling through either bank and does not move the collision bed',()=>{
 const {saffronGreet}=art;
 for(const s of [-15,37,96,628,game.lineCourse.length-.06]){
    const train=game.lineDeck(game.lineBed(),s),head=train.joints[game.lineCars];
    const original={...head},pivot=game.lineOffset(head,-3.94,0,-3.36);
    assert.equal(saffronGreet(head,0),head);
    for(const k of [-.397,-.14,.31,.52,.94,1]){
       const a=saffronGreet(head,k),c=game.lineOffset(a,-3.94,0,-3.36);
       assert.deepEqual(head,original);
       for(const key of 'xyz')assert.ok(Math.abs(pivot[key]-c[key])<1e-9);
       for(const u of 'anr')for(const v of 'anr'){
          const dot=[...'xyz'].reduce((out,k)=>out+a[u+k]*a[v+k],0);
          assert.ok(Math.abs(dot-+(u===v))<1e-9);
       }
    }
 }
});

test('the sweep yields to a hand on the lens, quiet motion, photos and the next adventure',()=>{
 const {CAM,camera,v}=art;
 start(game);game.IN.y=1;
 for(let i=0;i<368;i++)game.step();
 const untouched=(quiet,mode)=>{
    view(game,art);
    const q=camera.quaternion.clone(),p=camera.position.clone();
    art.frame(1/24,quiet,mode);
    assert.deepEqual(camera.position,p);assert.ok(camera.quaternion.equals(q));
    assert.equal(camera.fov,58);
    assert.equal(v.tilt+v.bank+v.rise+v.glance+v.yaw,0);
 };
 view(game,art);
 for(let i=0;i<18;i++){view(game,art);art.frame(1/24);}
 assert.ok(v.glance>.96);
 for(let i=0;i<24;i++){view(game,art);CAM.idle=0;art.frame(1/24);}
 assert.ok(v.glance<1e-6);
 for(const mode of ['photo','postcard','pause','title'])untouched(false,mode);
 untouched(true,'play');
 start(game);untouched(false,'play');
});


test('the lens stays in the open air while the letter skims either side of the folded corner',t=>{
 const {camera,saffronCorner,THREE}=art;
 const {DOGEAR:a}=game,c=Math.cos(a.yaw),s=Math.sin(a.yaw);
 const paths=[
   // Recorded local coordinates along the front. The third column
   // is the gap from the spine, the fourth the ordinary orbit arm.
   [[-3.26,22.37,5.76,9.39],[-1.26,21.69,2.72,9.37],[.29,21.09,2.72,9.37],
    [1.73,20.5,2.72,9.37],[3.27,19.83,2.72,9.37],[3.88,19.56,2.72,1.04],
    [4.63,19.22,2.72,.7],[5.56,18.19,2.7,.7],[6.21,17.14,2.7,.7],
    [6.9,16.1,2.69,.7],[8.22,15.24,2.72,.7],[9.56,14.59,2.72,5.8],[10.01,14.37,2.72,7.09]],
   [[3.23,24.6,3.1,11.97],[3.23,24.12,3.31,11.97],[3.52,23.66,3.55,11.97],
    [4.32,23.12,3.58,11.97],[5.52,22.46,3.42,11.97],[6.75,21.85,3.21,11.97],
    [8.18,21.15,2.93,11.97],[9.51,20.51,2.66,11.97],[10.85,19.87,2.38,11.97],
    [12.37,19.14,2.07,11.97],[13.76,18.47,1.78,11.97]]
 ];
 let n=0;
 for(const path of paths)for(const aspect of [390/844,844/390,16/9])for(const yaw of [-.94,-.672,-1.08]){
    let last=null;
    for(let i=1;i<path.length;i++)for(let j=0;j<16;j++){
       const [u,h,d,r]=path[i-1].map((k,z)=>k+(path[i][z]-k)*j/16);
       const x=a.x+u*c+d*s,y=a.y+h,z=a.z-u*s+d*c;
       const target=new THREE.Vector3(x,y+1.21,z);
       camera.aspect=aspect;camera.updateProjectionMatrix();
       const pos=camera.position;
       pos.set(x+Math.sin(yaw)*.958*r,y+1.47+.286*r,z+Math.cos(yaw)*.958*r);
       camera.lookAt(x,y+1.47,z);
       saffronCorner(camera,{x,y,z},1);
       const v=target.clone().sub(pos),arm=v.length();v.normalize();
       const hit=game.rayHit(pos.x,pos.y,pos.z,v.x,v.y,v.z,arm);
       assert.ok(hit>=arm-.14&&arm>6.7,[u,h,d,r,arm,hit].join());
       camera.updateMatrixWorld();
       assert.ok(Math.abs(target.project(camera).y)<.26);
       if(last)assert.ok(camera.quaternion.angleTo(last)<.152);
       last=camera.quaternion.clone();
       n++;
    }
 }
 t.diagnostic(n+' gliding sight lines past the turn');
});

test('one escort per brass eye and a great carp on a gold release only',t=>{
 const {paths}=rigBoot({terrain:game,source:[
    'const {silkRuns,eyeAt,groundAt,skyfish,sweetArc,lineWrap}=terrain;',
    read('74_saffron_fish'),
    'const paths={saffronCall,saffronLeap,saffronBloom,saffronPaper};'
 ].join('\n'),exports:['paths']});
 const mesh=paths.saffronPaper();
 assert.ok(mesh.p.every(Number.isFinite)&&mesh.c.length>160);
 assert.equal(mesh.solid,false);
 let fish=0,n=0,great=0,peak=0;
 const hook=(stroke,t,size,phase,heat,trail)=>{
    if(size<.016)return;
    const a={},b={},tail={};
    stroke(t,a);stroke(t+.001,b);stroke(t-trail,tail);
    for(const p of [a,b,tail])assert.ok(Object.values(p).every(Number.isFinite));
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>1e-9);
    great+=+(size>2.5);peak=Math.max(peak,++n);
    fish++;
 };
 for(let i=0;i<212;i++){
    n=0;paths.saffronCall(game.eyeAt(game.skyfish[0],i/30),hook,i/30,1);
    assert.ok(n>0&&n<=6);
 }
 const p={x:91,y:38,z:102};
 for(const mask of [1,3,7]){
    n=0;paths.saffronLeap(p,{id:0,mask,age:.71,lit:true,flash:.13},hook,1);
    assert.equal(n,{1:1,3:2,7:3}[mask]);
 }
 for(const carry of [1.42,2.25]){
    great=0;
    for(let i=1;i<carry*120;i++){
       p.airT=i/120;n=0;
       paths.saffronBloom(p,{carry:carry-p.airT},hook);
    }
    assert.equal(great>0,carry===2.25);
 }
 assert.equal(peak,67);
 t.diagnostic(fish+' three-dimensional fish and wake samples, '+peak+' fish at the crest');
});

function arrive(w){
 start(w);
 const {P:p,IN:h,lineRide:q}=w;
 h.y=1;h.sprint=false;
 let next=-1,release=-1;
 for(let i=0;i<1700;i++){
    if(i%4===0){
       if(q.id>=0){
          const f=w.skyfish[q.id],a=f.heading-h.cam;
          h.cam+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-w.STEP*4*2.69));
       }else if(p.state==='glide'&&p.air.silk>.22){
          const a=Math.atan2(-p.air.x,-p.air.z)-h.cam;
          h.cam+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-w.STEP*4*2.66));
       }
       if(release<0&&q.mask!==7&&p.z<174.52&&w.silkTarget()&&next<0)next=i+64;
       if(next===i){h.cast=1;h.y=0;next=-1;}
       if(q.mask===7&&w.sweetArc()&&release<0)release=i+32;
       if(i===release){assert.ok(w.sweetArc());h.jump=1;}
       if(release>=0&&i>=release+40)h.sprint=true;
       if(release>=0&&i>=release+124&&!w.silkTarget()&&w.saffronHook())return;
    }
    w.step();
 }
 assert.fail('expected an unblocked fourth cast');
}

test('cast from the real glide, save in the air and deliver only the Star from the hanging parcel',()=>{
 const w=boot('2026-12-29');
 arrive(w);
 const {P:p,IN:h,STAT:s,lineRide:q}=w,post=w.saffronHook();
 assert.equal(post.id,'parcel');
 assert.equal(q.mask,7);
 assert.equal(w.silkTarget(),null);
 assert.equal(w.saffronHook(h.cam+Math.PI),null);
 const d=w.silkDist(p,post);
 assert.ok(d>11&&d<=w.silkRange);
 const old=p.max,cord=w.ROPES[0],before=w.packJourney(w.snapshot());
 const save=boot('2026-12-29');
 assert.ok(save.loadRecord(save.unpackJourney(before)));
 assert.equal(save.STAT.found.includes('parcel'),false);
 assert.equal(save.saffronHook(h.cam)?.id,'parcel');
 assert.equal(cord.t.letter,'parcel');
 h.cast=1;w.step();
 assert.equal(q.id,-1);
 assert.equal(q.queue,0);
 assert.equal(p.state,'glide');
 assert.equal(p.max,old+12.5);
 assert.deepEqual(s.found,['parcel']);
 assert.equal(w.ROPES[0],cord);assert.ok(!cord.cut);
 assert.equal(cord.t.letter,null);assert.equal(post.held,0);
 assert.equal(w.saffronHook(),null);
 const record=w.packJourney(w.snapshot());
 assert.ok(save.loadRecord(save.unpackJourney(record)));
 assert.deepEqual(save.STAT.found,['parcel']);
 assert.equal(save.P.max,old+12.5);
 // The old pickup also leaves the box on its string in play. Loading
 // an already collected Star puts the box away in either case.
 const walk=boot('2026-12-29');
 start(walk);
 const l=walk.postBoxFor('parcel');
 Object.assign(walk.P,{x:l.x,y:l.y-.8,z:l.z,state:'air',vx:0,vy:0,vz:0});
 walk.step();
 assert.deepEqual(walk.STAT.found,['parcel']);
 assert.ok(!walk.ROPES[0].cut);
 const bag=walk.packJourney(walk.snapshot());
 assert.ok(walk.loadRecord(walk.unpackJourney(bag)));
 assert.deepEqual(save.STAT.found,walk.STAT.found);
 assert.equal(save.P.max,walk.P.max);
 assert.equal(save.ROPES[0].cut,walk.ROPES[0].cut);
 assert.equal(save.ROPES[0].t.letter,walk.ROPES[0].t.letter);
 assert.equal(save.postBoxFor('parcel').held,walk.postBoxFor('parcel').held);
 assert.equal(save.saffronHook(),null);
 for(let i=0;i<7;i++){h.cast=1;w.step();}
 assert.deepEqual(s.found,['parcel']);assert.equal(p.max,old+12.5);
 const m=save.MAIL.find(k=>k.id==='parcel');
 Object.assign(save.P,{x:m.x,y:m.y,z:m.z,state:'ground'});
 assert.ok(save.deliver(m));assert.equal(save.deliver(m),false);
 assert.deepEqual(save.STAT.delivered,['parcel']);
 assert.ok(w.loadRecord(w.unpackJourney(save.packJourney(save.snapshot()))));
 assert.deepEqual(w.STAT.delivered,['parcel']);
 assert.deepEqual(w.STAT.found,['parcel']);
 assert.equal(w.P.max,old+12.5);
 assert.equal(w.deliver(m),false);
});

test('the Star leaves ordinary casts, other modes, blocked sight and hands alone',()=>{
 const w=boot('2026-12-29');
 arrive(w);
 const {P:p,IN:h,lineRide:q,trip,DOGEAR:d}=w,l=w.saffronHook();
 const restore=(source,changes)=>{
    for(const [key,v] of Object.entries(changes)){
       const old=Object.getOwnPropertyDescriptor(source,key);
       source[key]=v;
       assert.equal(w.saffronHook(),null,key);
       if(old)Object.defineProperty(source,key,old);
       else delete source[key];
       assert.equal(w.saffronHook(),l,key);
    }
 };
 restore(p,{on:true,tired:true,carry:{},stam:7.94,fade:.1,match:1,tumble:.4,stun:.43,
    burning:.29,state:'air',airT:8.651});
 restore(q,{id:0,mask:3,last:1,group:1,lock:.01});
 restore(trip,{kind:'daily',sun:{},sling:{},north:{},star:{},cut:1,trial:1,high:{game:{}},noon:{}});
 trip.silk=true;
 restore(trip,{kind:'postcard'});
 restore(w.ROPES[0],{cut:1});
 restore(l,{held:0});
 h.cam=d.yaw;
 Object.assign(p,{x:d.x+Math.sin(h.cam)*8,y:57,z:d.z+Math.cos(h.cam)*8});
 assert.ok(w.silkDist(p,l)<w.silkRange);
 assert.ok(!w.silkClear(p,l));
 assert.equal(w.saffronHook(),null);
 p.y=32;
 assert.ok(w.silkClear(p,l));
 assert.equal(w.saffronHook(),l);
 p.z+=60;
 assert.equal(w.saffronHook(),null);
 Object.assign(p,{x:95,y:31,z:115});h.cam=-.31;
 assert.equal(w.saffronHook(),l);
 assert.equal(w.silkTarget().key,2);
 h.cast=1;w.step();
 assert.equal(q.id,2);
 assert.deepEqual(w.STAT.found,[]);
 assert.ok(l.held);
});

test('a fresh button is required and other hand actions never spend it on the letter',()=>{
 const w=boot('2026-12-29');
 arrive(w);
 const {IN:h,lineRide:q}=w;
 const record=w.packJourney(w.snapshot());
 for(const key of ['queue','drop','grab','jump','use']){
    assert.ok(w.loadRecord(w.unpackJourney(record)));
    h.sprint=true;h.cam=-.918;
    assert.equal(w.saffronHook()?.id,'parcel');
    if(key==='queue')q.queue=.25;
    else h[key]=h.cast=1;
    w.step();
    assert.deepEqual(w.STAT.found,[],key);
 }
});

test('the return arc closes on the live hand and opens a single note even after a late frame',t=>{
 const {a,THREE}=rigBoot({terrain:game,source:[
    'const {lineWrap,groundAt}=terrain;',
    'const camera=new THREE.PerspectiveCamera(),hand=new THREE.Group(),TK={j:{eR:hand}};',
    'let clock=0,journal={},noteT=8.5,enabled=true,n=0,STAT={found:["parcel"]};',
    'const $=()=>({classList:{add(){enabled=true;n++},remove(){enabled=false}}}),inBag=()=>true;',
    read('72_court').split('function paintDie')[0],
    read('74_saffron_star'),
    'const a={camera,hand,saffronSeal,saffronReel,saffronCord,saffronWink,saffronGuide,reset(){journal={}},open(t){clock=t;saffronOpen();return [saffronReelTime(),enabled,n]}};'
 ].join('\n'),exports:['a']});
 const letter=a.saffronSeal(new THREE.Group()),l={x:128,y:21,z:86};
 const p=a.hand.position;
 p.set(108,40,96);
 a.camera.position.set(90,45,99);a.camera.lookAt(p);
 a.saffronReel(l);
 assert.deepEqual(a.open(0),[0,false,0]);
 assert.ok(!letter.visible);
 assert.ok(letter.geometry.attributes.position.array.every(Number.isFinite));
 let strokes=0,dots=0,swimmers=0,visible=0;
 const finite=(...v)=>assert.ok(v.every(Number.isFinite));
 const ink={line(...v){finite(...v);strokes++;}},glow={dot(...v){finite(...v);dots++;}};
 const swim=(point,u,size,side,heat,tail)=>{
    finite(u,size,side,heat,tail);
    for(const k of [u,u-tail,u+.001]){
       const v={};point(k,v);finite(v.x,v.y,v.z);
    }
    swimmers++;
 };
 a.saffronWink(l,ink,glow);
 assert.equal(strokes,40);
 for(let i=0;i<=147;i++){
    const age=i/120;
    p.set(108+age*14,40-age*7,96-age*8);
    a.saffronCord(letter,age,swim,ink,glow);
    if(letter.visible){
       visible++;
       letter.updateMatrixWorld();
       finite(...letter.matrixWorld.elements);
       if(i===24)assert.ok(letter.position.distanceTo(l)<.001);
       if(i===118)assert.ok(letter.position.distanceTo(p)<1.2);
    }
 }
 assert.ok(visible>80&&swimmers>160);
 assert.equal(dots,297);
 assert.equal(a.open(.903)[1],false);
 assert.deepEqual(a.open(1.47),[-1,true,1]);
 assert.deepEqual(a.open(1.48),[-1,true,1]);
 a.saffronReel(l);a.reset();
 assert.deepEqual(a.open(2.48),[-1,false,1]);
 const before=swimmers;
 for(let i=0;i<300;i++)a.saffronGuide({x:114,z:91},l,swim,i/60);
 assert.equal(swimmers-before,1500);
 t.diagnostic(strokes+' segments, '+visible+' visible letter poses and '+swimmers+' fish');
});
