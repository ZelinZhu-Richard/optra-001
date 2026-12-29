import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
import {control} from './duel_bench.mjs';
import {rngOf} from './rng.mjs';

const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const kit=duelKit([
   read('45_review'),read('45_foresight'),read('45_rally'),read('45_silver'),
   read('74_edge'),read('74_duel_edge'),read('74_storm_ink'),
   read('73_bath_light').match(/const pearlPaint=.+/)[0],
   read('73_bath_render').split('function saltPaint')[0],
   read('27_waterway').split('function marbleHead')[0],
   read('75_turn_fish').split('function marbleLive')[0],
   read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
   read('73_first_reply'),read('74_duel_wax'),read('74_duel_cross'),read('74_duel_rally'),
   read('74_duel_camera').split('const escapeArrow=')[0],
   `const mode='duel',duel={cut:true,shot:{eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54}};
    const northSide=()=>journal.wick.fall.side,rig=()=>rallyWings;
    const restart=()=>duel.cut=true;`
].join('\n'),['rig','rallyGate','rallyClear','rallyCall','rallyArc','rallyPerch','rallyDive','courtRally',
   'courtWax','courtWaxPrint','crossShoulder','pointCourtCamera','restart','silverRead','counterCue','threadLesson','duelPicture']);
const {THREE}=kit;
function free(k,i=0,phase=1){
 const d=k.newDuel(i,1);
 d.b.duration=60;d.p.z=2+d.card.radius;d.b.z=0;d.b.phase=phase;
 k.orderDuel(d,'heavy');
 for(let j=0;j<140;j++)k.duelStep(d);
 return d;
}
test('the ring yields to a roll or a windup and never offers a disappearing gold window',()=>{
 for(const i of [0,1,2]){
    const d=free(kit,i),g=kit.rallyGate(d);
    const allows=(read,coach,answer,open=false)=>kit.rallyClear(d,g,read,coach,answer,open);
    assert.equal(allows(),true);
    for(const coach of ['wait','release','forward','mend'])assert.equal(allows(null,coach),false);
    assert.equal(allows(null,'','gale'),false);
    for(const read of [{now:true},{left:.41},{queued:true}])assert.equal(allows(read),false);
    d.b.duration=d.b.age+.28;assert.equal(allows(),false);
    d.b.state='wind';d.b.duration+=1.5;
    assert.equal(allows(null,'','',true),false);
    d.b.state='recover';
    assert.equal(allows(),true);g.age=.719;assert.equal(allows(),false);
 }
});
test('both schools leave the shoulder without a jump, hit the recorded point and clear the lens',()=>{
 for(const k of [kit,kit.courtTest(true)])for(const side of [-1,1])for(const i of [0,1,2]){
    k.journal.wick={fall:{side}};
    const d=free(k,i);k.restart();k.camera.aspect=i===1?.51:1.63;
    k.pointCourtCamera(d,0);
    const g=k.rallyGate(d),wait=k.rallyPerch(d,g,side);
    k.courtRally(d,d.time,true,true);
    assert.equal(k.rig().root.visible,true);
    assert.ok(k.rallyCall(d,side));
    const e=d.rally;
    assert.ok(k.rallyArc(d,d.time).at.distanceTo(wait.at)<1e-9);
    const at=k.rallyDive(e,d.b,d.card.radius,.5);
    d.shots.push({...at,move:'stars',dx:0,dz:0});
    let prev,hit,most=0;
    for(let j=0;j<160;j++){
       k.duelStep(d);k.pointCourtCamera(d,1/120);
       const frozen=structuredClone(d);
       const q=k.rallyArc(d,d.time);
       k.courtRally(d,d.time,true,false);
       assert.deepEqual(d,frozen);
       if(!q)continue;
       const v=k.rig(),wing=v.pair[+(side<0)],m=wing.mesh;
       assert.ok(!v.pair[+(side>0)]?.mesh.visible);
       assert.ok(q.at.y>1);
       if(m.visible){
          if(prev)assert.ok(prev.distanceTo(m.position)<.404);
          prev=m.position.clone();
          assert.ok(m.position.distanceTo(q.at)<1e-9);
       }
       if(!hit&&q.hit){
          hit=q.hit;assert.ok(Math.hypot(q.at.x-hit.x,q.at.z-hit.z)<1e-8);
       }
       const lines=v.lines,n=lines.used();
       most=Math.max(most,n);
       for(const name of ['position','color']){
          const a=lines.mesh.geometry.getAttribute(name);
          assert.ok(a.array.subarray(0,n*4*a.itemSize).every(Number.isFinite));
       }
    }
    assert.ok(hit&&d.events.some(e=>e.type==='scatter'));
    assert.ok(most<512);
    assert.equal(k.rig().root.visible,false);
    const back=k.rallyArc(d,hit.t).at;
    assert.ok(Math.hypot(back.x-hit.x,back.z-hit.z)<1e-8);
    d.b.x+=5;d.b.z-=2;
    assert.ok(k.rallyArc(d,hit.t).at.distanceTo(back)<1e-9);
 }
});
test('a moving gold pass keeps both fighters on screen at all three courts and on a phone',t=>{
 let count=0,calls=0,greatestX=0,greatestY=0;
 const a=new THREE.Vector3(),b=new THREE.Vector3();
 for(const k of [kit,kit.courtTest(true)])for(const i of [0,1,2])for(const side of [-1,1]){
    const cam=k.camera;
    k.journal.wick={fall:{side}};
    const rand=rngOf(1);
    let pending;
    for(const aspect of [16/9,320/740]){
       const state=k.newDuel(i,1);
       k.restart();cam.aspect=aspect;pending=null;
       for(let n=0;n<4800&&!state.outcome;n++){
          if(n%3===0)control(state,'trained',rand,.1);
          const g=k.rallyGate(state);
          if(g&&g.grade===2&&pending===g.source&&k.rallyCall(state,side))calls++;
          for(let j=0;j<4;j++)k.duelStep(state);
          const gate=k.rallyGate(state),read=gate&&k.silverRead(state);
          pending=gate&&k.rallyClear(state,gate,read,'',k.counterCue(state,read),pending===gate.source)?gate.source:null;
          k.pointCourtCamera(state,1/30);
          if(!k.rallyArc(state,state.time))continue;
          a.set(state.p.x,1.03,state.p.z).project(cam);
          b.set(state.b.x,[2.1,1.71,2.45][i],state.b.z).project(cam);
          greatestX=Math.max(greatestX,Math.abs(a.x),Math.abs(b.x));
          greatestY=Math.max(greatestY,Math.abs(a.y),Math.abs(b.y));
          assert.ok(Math.max(Math.abs(a.z),Math.abs(b.z))<1);
          count++;
       }
       assert.equal(state.outcome,'won');
    }
 }
 t.diagnostic(JSON.stringify({calls,count,greatestX,greatestY}));
 assert.ok(calls>=64&&count>2000&&greatestX<.82&&greatestY<.68);
});

function stagger(r,i,gap=1.31,yaw=0){
 const d=r.newDuel(i);
 d.b.z=0;d.b.state='stagger';d.b.duration=2.51;d.b.yaw=yaw+Math.PI;
 const dist=d.card.radius+gap;
 d.p.x=dist*Math.sin(yaw);d.p.z=dist*Math.cos(yaw);
 d.p.yaw=yaw;
 r.orderDuel(d,'cut');
 return d;
}

test('the broken seal gives enough notice before gold, throughout hit stop and a slow landing',()=>{
 for(const side of [-1,1])for(let i=0;i<3;i++){
    const d=stagger(kit,i);
    let lead,first,last;
    for(let j=0;j<285;j++){
       kit.duelStep(d);
       const g=kit.rallyGate(d);
       if(!g)continue;
       const ok=kit.rallyClear(d,g,null,'','',false);
       if(g.age<.051)assert.equal(ok,false);
       if(g.age>=.051&&g.age<.33){
          assert.equal(ok,true);
          assert.equal(kit.rallyClear(d,g,{now:true},'','',true),false);
          assert.equal(kit.rallyClear(d,g,null,'release','',true),false);
          if(!lead)lead=d.real;
       }
       assert.equal(g.grade,g.age>=.419&&g.age<=.827?2:1);
       if(g.grade===2){
          if(!first)first=d.real;
          last=d.real;
          const clone=kit.duelPicture(d);
          assert.equal(kit.rallyCall(clone,side),true);
          assert.equal(clone.rally.source,g.source.id);
          assert.equal(clone.rally.k,2);
          assert.equal(kit.rallyCall(clone,side),false);
       }
    }
    assert.ok(first-lead>.399&&last-first>.39);
 }
});

test('frame the whole gold ring around both shoulders and the two fighters on either side of the phone',t=>{
 const k=kit;
 let n=0,maxX=0,maxPilot=0,maxBoss=0,slew=0;
 for(let i=0;i<3;i++)for(const sign of [-1,1])for(const gap of [.59,2.166,3.775])
 for(const aspect of [320/880,390/844,688/600,16/9,844/390])for(const hz of [20,30,60]){
    k.camera.aspect=aspect;k.restart();
    k.journal.wick={fall:{side:sign}};
    const d=stagger(k,i,gap,sign*1.399+i);
    const {p,b}=d;
    let prev;
    for(let j=0;j<2.82*hz;j++){
       for(let n=0;n<120/hz;n++)k.duelStep(d);
       const focus=k.crossShoulder(d,sign);
       k.pointCourtCamera(d,1/hz,0,focus);
       const camera=k.camera;
       if(prev)slew=Math.max(slew,hz*camera.quaternion.angleTo(prev));
       prev=camera.quaternion.clone();
       const g=k.rallyGate(d);
       if(!g||!k.rallyClear(d,g,null,'','',g.age>.12))continue;
       const eye=k.rallyPerch(d,g,sign).at;
       for(const side of [-1,1]){
          const u=Math.min(1,g.age/.419),r=1.026+.361*(1-u*u*(3-2*u));
          const edge=new THREE.Vector3(side*r,0,0).applyQuaternion(camera.quaternion).add(eye);
          maxX=Math.max(maxX,Math.abs(edge.project(camera).x));
       }
       const pilot=new THREE.Vector3(p.x,1.016,p.z).project(camera);
       const foe=new THREE.Vector3(b.x,[2.072,1.676,2.424][i],b.z).project(camera);
       maxPilot=Math.max(maxPilot,Math.abs(pilot.x));
       maxBoss=Math.max(maxBoss,Math.abs(foe.x));n++;
    }
 }
 t.diagnostic(JSON.stringify({n,maxX,maxPilot,maxBoss,slew}));
 assert.ok(n>7000&&maxPilot<.77&&maxBoss<.77&&maxX<.966&&slew<9.1);
});

test('two moving wax faces meet the wing, only a successful gold hit folds two birds, and review can run backwards',t=>{
 const soft=kit.courtTest(true);
 let samples=0,crest=0,lines=0;
 for(const k of [kit,soft])for(const side of [-1,1])for(let i=0;i<3;i++)
 for(const delay of [.113,.56,.93,Infinity]){
    const d=stagger(k,i,3.667,-.415);
    k.journal.wick={fall:{side}};k.restart();k.camera.aspect=.57;
    const ink={lines:{eye:new THREE.Vector3(),line(){}},shine:{dot(){}}};
    const tape=[];
    const pose=(d,offer)=>{
       // Use a fixed camera to compare the event poses when seeking.
       k.camera.position.set(3,4,9);k.camera.lookAt(0,1.4,0);k.camera.updateMatrixWorld();
       ink.lines.eye.copy(k.camera.position);
       k.courtWaxPrint(ink,d,d.time,true);
       k.courtRally(d,d.time,true,offer);
       k.scene.updateMatrixWorld(true);
       const wax=k.courtWax[i],v=k.rig();
       const active=!!v?.root.visible;
       const birds=active&&v.birds?v.birds.filter(o=>o.visible):[];
       if(active)lines=Math.max(lines,v.lines.used());
       const points=birds.flatMap(m=>[m,...m.wings.map(w=>w.leaf)]);
       if(wax.root.visible)points.push(wax.root,...wax.bits.map(b=>b.m));
       const out=points.flatMap(o=>o.matrixWorld.toArray());
       assert.ok(out.every(Number.isFinite));
       return {out,wax:wax.root.visible,count:birds.length};
    };
    let sent=false,opened=false,passed=false,shown=0,seen=0;
    for(let tick=0;tick<359;tick++){
       k.duelStep(d);
       const gate=k.rallyGate(d);
       const open=gate&&k.rallyClear(d,gate,null,'','',opened);
       if(open)opened=true;
       if(open&&!sent&&gate.age>=delay){
          assert.ok(k.rallyCall(d,side));sent=true;
       }
       if(tick%2||!d.p.spent&&tick<55)continue;
       const frozen=structuredClone(d),offer=!!open&&!sent;
       const next=pose(d,offer);
       if(gate&&gate.grade===2&&offer&&k===kit)assert.ok(next.wax);
       if(next.count){
          seen++;crest++;
          assert.equal(next.count,2);
          assert.ok(d.pair?.gold&&k===kit);
       }
       if(next.wax&&gate?.grade===2)shown++;
       if(d.pair)passed=true;
       assert.deepEqual(d,frozen);
       if(tick%8===0)tape.push([frozen,offer,next]);
       samples++;
    }
    assert.equal(passed,Number.isFinite(delay));
    if(delay>.827&&k===kit)assert.ok(shown>5);
    if(k===kit&&delay===.56)assert.ok(seen>24);
    else assert.equal(seen,0);
    for(const [photo,offer,expected] of tape.reverse())assert.deepEqual(pose(photo,offer),expected);
    k.courtRally(d,d.time,false,false);
    assert.ok(!k.rig().root.visible);
 }
 assert.ok(lines<512&&crest>0);
 t.diagnostic(samples+' samples of the wax faces, '+crest+' bird pairs, peak '+lines+' ink segments');
});

test('the Crosscut click belongs to a visible gold call, never a blocked, repeated or muted invitation',()=>{
 const score=read('71_guardian_score');
 const effects=score.slice(score.indexOf('function crossClick'),score.indexOf('function markSound'));
 const s=new Function([read('00_util'),read('42_bestiary'),read('44_duel'),read('45_rally'),effects,
    read('83_rally'),`
    const AC={state:'running'},played=[],duel={},button={dataset:{},setAttribute(k,v){this[k]=v;}};
    const noise=(...a)=>played.push(['noise',...a]),tone=(...a)=>played.push(['tone',...a]);
    const northName=()=>'Marble',northSide=()=>1,$=()=>button,show=(id,draw)=>button.hidden=!draw;
    let muted=false,padUI=false,touchUI=false;
    return {newDuel,duelStep,orderDuel,rallyGate,rallySignal,played,button,crossFlutter,duel,
       quiet(){muted=true;},pad(){padUI=true;},touch(){touchUI=true;padUI=false;}};
    `].join('\n'))();
 const next=()=>{
    const d=stagger(s,1);
    for(let i=0;i<171;i++){
       s.duelStep(d);
       const g=s.rallyGate(d);
       if(g&&g.grade===2)return d;
    }
    assert.fail('missed gold');
 };
 const d=next(),frozen=structuredClone(d);
 const cue=read=>s.rallySignal(d,read,'','');
 assert.equal(cue({queued:true}),'');
 assert.equal(s.played.length,0);
 assert.equal(s.button.hidden,true);
 assert.match(cue(),/X.*Crosscut now/);
 assert.equal(s.played.length,3);
 assert.equal(s.button.hidden,false);
 assert.equal(s.button['aria-label'],'Crosscut with Marble');
 s.pad();assert.match(cue(),/D-pad ↑.*Crosscut/);
 s.touch();assert.match(cue(),/Wing.*Crosscut/);
 assert.equal(s.played.length,3);
 assert.deepEqual(d,frozen);
 const id=s.duel.offer.id;
 s.crossFlutter(d,{wing:7});assert.equal(s.played.length,3);
 d.events.push({type:'rally',id:73,source:id});
 s.crossFlutter(d,{wing:73});assert.equal(s.played.length,9);
 s.quiet();s.rallySignal(next(),null,'','');assert.equal(s.played.length,9);
});
