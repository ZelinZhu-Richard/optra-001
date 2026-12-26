import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {makeCrossing,underOrder,divePilot} from './under-route.mjs';
import {atPress,pressRound} from './press-run.mjs';
const w=boot();
test('Every authored shot has a clear line of sight from inside the traced water volume',()=>{
 const d=w.beginSoundings(1473);
 let n=0;
 for(const [key,list] of Object.entries(w.lowerFilms)){
    let t=0;
    for(const a of list){
       for(let j=0;j<180;j++){
          const dt=j*a.span/180,ap=[.563,1,1.778][j%3];
          const v=w.directedLens(d,a,dt,ap,false);
          assert.equal(v.pushed,0,key);
          assert.equal(w.clearWater(d.map,v.eye,v.target,.1),1,key+' '+j);
          assert(w.insidePage(d.map,v.eye.x,v.eye.y,v.eye.z));
          n++;
       }
       t+=a.span;
    }
    assert.equal(w.sceneBelow(key,t+.1),null);
 }
 assert.equal(n,2340);
});
test('Eight stamps cover all bearings without tearing a brass sleeve',()=>{
 const p=w.blankPressArm();
 let max=0;
 for(let j=1;j<=8192;j++){
    const b={t:169,phase:j*.917,stamp:{at:0,hit:169,a:j*2.11,y:11*Math.sin(j*.493),arm:j%8,r:19+6.7*Math.sin(j*73.1)}};
    const r=w.printPose(p,j%8,j*.692,j*2.11+Math.cos(j)*1.99,1,b);
    const target=w.imprintPoint(b.stamp),v=p.at(-1);
    max=Math.max(max,Math.hypot(target.x-v.x,target.y-v.y,target.z-v.z));
    for(let i=1;i<p.length;i++){
       const a=p[i],q=p[i-1];
       assert(Math.abs(Math.hypot(a.x-q.x,a.y-q.y,a.z-q.z)-r)<1e-10);
    }
 }
 assert(max<.0021,'Stamp error in metres '+max);
});

test('A novice can rejoin after abandoning the six locks and earn a clean rematch',()=>{
 const d=atPress(w,1149,true);
 assert(w.enterTypesetter(d));
 w.soundingStep(d,{drive:1,ping:true});w.departTypesetter(d);
 assert.equal(d.q.shell,null);assert.deepEqual(d.q.p,w.minnowBody(w.BATH_HAIL));
 const a=pressRound(w,d,'hold');
 assert.equal(a.e.what,'spilled');assert(!d.q.clear);assert.equal(a.e.damage,w.SETTER_LIVES);
 const b=pressRound(w,d,'counter');
 assert.equal(b.e.what,'freed');assert(b.e.first);assert(d.q.unmarked);
 const c=pressRound(w,d,'dodge');
 assert(!c.e.first);assert(c.e.dodges>0);
 assert.equal(d.q.record,Math.min(b.time,c.time));assert.equal(d.q.wins,2);
 assert(!w.batheLight(d));
});
test('A dive does not survive a malformed callback but all surface progress does',()=>{
 const {d}=makeCrossing(w,4378,underOrder[2],false);
 const nav=divePilot(w,d);
 nav.sail('shell');
 w.soundingStep(d,{hook:true});
 for(let i=0;i<175;i++)w.soundingStep(d,{ping:i===128});
 assert(d.q.shell.stamp);assert(d.q.pulse);
 w.journal.deep=w.bookmarkDeep(d);
 const save=JSON.stringify(w.snapshot());
 const valid=JSON.parse(save);
 assert(w.recordCopy(valid).book.deep);
 for(const f of [q=>q.p.x=245,q=>q.p.vy=180,q=>q.shell.pin=7,q=>q.shell.stamp.hit+=8000,
    q=>q.heard=[],q=>q.pulse.frame=901,q=>q.shell.throttle=3,q=>q.flags=1,
    q=>q.tow={rest:9,line:[]},q=>q.run={},q=>q.seed=1e45,q=>q.lantern=true,
    q=>q.focus='<img>',q=>q.cargo.x='43']){
    const src=JSON.parse(save);f(src.book.deep.q);
    const rec=w.recordCopy(src);
    assert(rec&&rec.book.deep===null,f.toString());
    assert.deepEqual(rec.S,w.recordCopy(valid).S);
 }
 delete valid.book.deep;
 assert(w.loadRecord(valid));assert.equal(w.journal.deep,null);
});
test('The lens clears buildings during an uninterrupted voyage, press and ending',()=>{
 let n=0,shortest=1;
 const lens=w.flatDiveAim(w.minnowBody());
 const check=d=>{
    if(d.q.tick%3)return;
    const shot=w.diveView(d,lens,3/120,[.51,1.78,1.14][Math.floor(d.q.tick/2100)%3]);
    const {x,y,z}=shot.eye;
    assert(w.insidePage(d.map,x,y,z),'Eye at '+[x,y,z]+' tick '+d.q.tick);
    assert(w.nearestStone(d.map,shot.eye,.32).d>=.32);
    shortest=Math.min(shortest,shot.f);n++;
 };
 const {d}=makeCrossing(w,225,underOrder[5],true,check);
 const nav=divePilot(w,d,check);
 nav.sail('shell');pressRound(w,d,'dodge',check);
 nav.sail('lamp',11.3);nav.step({hook:true});
 assert(d.q.lantern);assert(n>4900);assert(shortest<.7);
});

test('The warning predicts the final legal counter and thrust ticks at both difficulties',()=>{
 for(const gentle of [false,true]){
    for(const how of ['ping','dash']){
       const edge=how==='ping'?(gentle?68:48):56;
       for(const early of [-1,0,1]){
          const d=atPress(w,225,gentle);
          assert(w.enterTypesetter(d));
          const q=d.q,b=q.shell;
          assert.equal(w.readStamp(q),null);
          const steps=n=>{for(let i=0;i<n;i++)w.soundingStep(d);};
          steps(121);const m=b.stamp;
          m.kind=3; // No sideways or vertical escape from Backwash.
          const remaining=edge+early;
          steps(m.hit-b.t-remaining);
          if(how==='dash')q.last=q.tick-28;
          const a=w.readStamp(q);
          assert.equal(a.left,remaining);assert(a.aimed);
          assert.equal(a.cue===(how==='ping'?'now':'dodge'),early<=0);
          w.soundingStep(d,{[how]:true});
          const forecast=w.readStamp(q);
          assert.equal(how==='ping'?forecast.counter:forecast.rushing,early<=0);
          steps(remaining-1);
          assert(m.checked);assert.equal(w.readStamp(q),null);
          assert.equal(b.damage,early>0?1:0);
          assert.equal(b.parries,how==='ping'&&early<=0?1:0);
          assert.equal(b.dodges,how==='dash'&&early<=0?1:0);
       }
    }
 }
});
test('Action hints correspond to reachable interactions across the entire island',()=>{
 const d=w.beginSoundings(77);
 const {q}=d;
 assert.equal(w.promptBelow(d),'gate');
 const {sail,pulse,wait,step}=divePilot(w,d);
 pulse();
 for(const [id,want] of [['chord','voices'],['race','start'],['tow','bell'],['shell','begin']]){
    sail(id,id==='tow'?10:2);wait(18);assert.equal(w.promptBelow(d),want,id);
    if(id==='chord'){pulse();continue;}
    if(id==='shell')break;
    step({hook:true});
    assert.equal(w.promptBelow(d),id==='race'?'ride':'carry');
    sail(id,0,3700);
 }
 assert.equal(q.flags,7);assert.equal(pressRound(w,d,'counter').e.what,'freed');
 for(const m of w.MAIL){
    sail('low-'+m.id,6);wait(19);
    assert.equal(w.promptBelow(d),'mirror',m.id);
    pulse();
 }
 sail('lamp',11.3);assert.equal(w.promptBelow(d),'lantern');
 step({hook:true});assert.equal(w.promptBelow(d),'free');
});

test('Every signature in the closing shot clears the town, title, frame edges and film bars',()=>{
 const d=w.beginSoundings(),shot=w.lowerFilms.reply.at(-1);
 const delta=(a,b)=>[a.x-b.x,a.y-b.y,a.z-b.z];
 const unit=a=>a.map(k=>k/Math.hypot(...a)),cross=(a,b)=>a.map((_,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]),dot=(a,b)=>a.reduce((r,v,i)=>r+v*b[i],0);
 for(const aspect of [.42,.52,1.14,1.778,2.57]){
  let side=0,top=0,bottom=0,hit=0,camera=0;
  for(let j=0;j<86;j++){
  const age=2.519+j/38,frame=w.directedLens(d,shot,age,aspect);
  camera=Math.max(camera,frame.pushed);
  const {eye,target,fov}=frame;
  const z=unit(delta(target,eye)),x=unit(cross(z,[0,1,0])),y=cross(x,z);
  for(let i=0;i<6;i++){
     const pt=w.answerFlight(i,age+13.312,true);
     const a=delta(pt,eye),h=dot(a,z)*Math.tan(fov*Math.PI/360);
     side=Math.max(side,(Math.abs(dot(x,a))+3.586)/h/aspect);
     top=Math.max(top,(dot(y,a)+2.56)/h);bottom=Math.max(bottom,(-dot(y,a)+2.56)/h);
     if(w.clearWater(d.map,eye,pt,1.52)<1)hit++;
  }
  }
  assert.equal(hit,0);assert.equal(camera,0);
  assert(side<.84&&top<.68&&bottom<.47,'letter clear of title and bars on '+aspect);}
});

test('Guided arrivals hold clear of the lantern from 360 bearings until the pilot takes over',()=>{
 const d=w.beginSoundings(174),{q}=d,a=w.overQuire;
 Object.assign(q,{awake:true,clear:true,flags:7,houses:63,guided:true});
 for(let j=0;j<360;j++){
    const yaw=j*Math.PI/180,r=24+6*Math.sin(.21*j);
    const x=a.x+Math.sin(yaw)*r,z=a.z-Math.cos(yaw)*r;
    const y=Math.max(w.basinFloor(d.map,x,z)+3,-92-19*Math.sin(j*2.47));
    q.phase=j*.47;q.p=w.minnowBody({x,y,z});q.p.yaw=yaw*.7;
    w.pointBelow(d,'lamp');
    const side=()=>Math.hypot(q.p.x-a.x,q.p.z-a.z);
    let low=Infinity;
    for(let t=0;t<5400;t++){
       w.soundingStep(d,t>=1200&&j%2?{}:{drive:1});
       low=Math.min(low,side());
    }
    assert(low>7,'Clipped from bearing '+j);
    assert(Math.hypot(side(),q.p.y-a.y)<11.3,'Outside hook range from '+j);
    assert.equal(w.promptBelow(d),'lantern');
    w.chooseGuide(d,false);
    for(let t=0;t<66;t++)w.soundingStep(d,{drive:1});
    assert(side()<4,'Pilot should be able to enter the cage at '+j);
    w.chooseGuide(d,true);
 }
});
