import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
const C=rigBoot(),K=C.CREW_KEY,A=C.CREW_ARCHIVE;
const fresh=(opts={})=>C.crewPortBegin(C.crewReadRecord({port:{visited:true,mark:C.CREW_ARCHIVE_DESK},...opts}));
const step=(q,n,cmd={})=>{
 for(let i=0;i<n;i++)C.crewSeriesStep(q,typeof cmd==='function'?cmd(i,q):cmd);
 return C.crewLead(q);
};
function stand(q,x=0,z=0,y=0,a=C.crewLead(q)){
 const w=q.archive,p=C.crewArchiveWorld(w.pose,x,y,z);
 Object.assign(a,p,{ground:true,deck:w.roof.id,yaw:w.pose.yaw,swim:false,wet:false});
 C.crewRemember(a);return a;
}
test('the eight stamp feet support the hull and keep a planted foot motionless through both turns',()=>{
 const legs=[],old=[],q=fresh(),f=q.field;
 const length=4*A.half+A.r*Math.PI*2;
 for(let t=0;t<=A.lap;t++){
    const sea=C.crewSeaAt(t),m=C.crewArchivePose(t,sea);
    const speed=C.crewGap(m,C.crewArchivePose(t-1,sea));
    assert(Math.abs(speed-length/A.lap)<1e-6);
    for(let i=0;i<8;i++){
       const l=legs[i]=C.crewArchiveStride(m,t,i,sea,legs[i]);
       if(l.plant&&old[i]?.plant){
          assert(C.crewGap(l.foot,old[i])<1e-10);
          assert(Math.abs(l.foot.y-sea-.063)<1e-8);
       }
       old[i]={...l.foot,plant:l.plant};
       const {p,a,b}=C.crewArchiveKnee(m,l);
       assert(Math.abs(p.distanceTo(b)-10.84)<1e-9);
       assert(Math.abs(a.distanceTo(b)-13.84)<1e-9);
       const B=C.crewArchiveLocal(m,b);
       if(B.y>-.7)for(const joint of [p,a]){
          const v=C.crewVec(C.crewArchiveLocal(m,joint));
          const pos=v.lerp(B,(-.7-v.y)/(B.y-v.y));
          assert(Math.hypot(pos.x,pos.z)>A.rim+1.5);
       }
       if(t%16===0){
          for(const s of f.grid.get(C.crewCell(l.foot.x,l.foot.z))||[]){
             if(!s.off&&!s.archive)assert(!C.crewWithin(s,l.foot.x,l.foot.z,2.5));
          }
       }
    }
    const feet=legs.filter(l=>l.plant).map(l=>l.foot);
    assert(feet.length>=4);
    for(let i=0;i<feet.length;i++)for(let j=0;j<i;j++){
       const a=feet[i],b=feet[j],len=C.crewGap(a,b);
       assert(len>8);
       // A pair with all other contacts to one side is a hull edge.
       const d=p=>((p.x-a.x)*(b.z-a.z)-(p.z-a.z)*(b.x-a.x))/len,values=feet.map(d);
       if(Math.max(...values)<.0001)assert(-d(m)>4.4);
       if(Math.min(...values)>-.0001)assert(d(m)>4.4);
    }
 }
});
test('the same tile stays underfoot through a complete circuit and a handoff conserves jump momentum',()=>{
 const q=fresh(),w=q.archive;
 const a=stand(q,7.35,-6.551),p={...a};
 step(q,A.lap);
 assert(C.crewArchiveHere(q));
 assert(C.crewGap(a,p)<1e-8);
 const u=C.crewArchiveLocal(w.pose,a);
 assert(Math.abs(u.y)<1e-9);
 step(q,1,{tap:K.jump});
 assert(!a.ground);
 const wind={...a.rideWind};
 const b=step(q,1,{tap:K.handoff});
 assert.notEqual(a,b);assert.deepEqual(b.rideWind,wind);
 step(q,117);
 assert(C.crewArchiveHere(q));
 assert(C.crewGap(u,C.crewArchiveLocal(w.pose,b))<.45);
});
test('the registered sorting floor, pen instances and twin belfries share a world transform at both detail levels',()=>{
 const q=fresh(),w=q.archive,v=C.crewStage(q.field,2);
 stand(q);
 for(const range of [59,187,29]){
    step(q,327);
    const p=(x,y,z)=>C.crewArchiveWorld(w.pose,x,y,z,C.crewV());
    C.crewShowActors(v,q);C.crewFollow(v,q,1/60,1.7);
    C.crewViewSet(v,p(0,0,0),p(0,0,-range),1.7,42);
    C.crewFX(v,q);
    const b=v.walker.active;
    assert.equal(b.far,range===187);
    b.root.updateMatrixWorld(true);
    assert(b.hall.localToWorld(C.crewV(11,-2,3)).distanceTo(p(11,-2,3))<1e-8);
    let faces=0;
    b.root.traverse(o=>{
       if(o.geometry){
          faces+=o.geometry.attributes.position.count*(o.count||1)/3;
          for(const k of Object.values(o.geometry.attributes))assert(k.array.every(Number.isFinite));
       }
    });
    assert(faces>9200&&faces<(b.far?28000:160000));
    for(let i=0;i<8;i++){
       const arr=b.foot.instanceMatrix.array;
       const f=C.crewV(...arr.slice(16*i+12,16*i+15));
       assert(f.distanceTo(w.legs[i].foot)<.0001);
    }
 }
 C.crewCloseStage(v);
});
test('shore saves keep earned seals across two tabs and never resurrect a position on open sea',()=>{
 const a=fresh(),b=fresh();
 const original={...a.port.log.mark};
 stand(a);
 a.port.log.archive.seal=3;b.port.log.archive.seal=12;
 C.crewPortSave(a);
 assert.deepEqual(a.port.log.mark,original);
 const copy=C.crewJoinBooks(a.book,b.book);
 assert.equal(copy.port.archive.seal,15);
 assert.equal(copy.port.archive.clears,0);
 const r=C.crewPortBegin(copy);
 assert(C.crewGap(C.crewLead(r),original)<.01);
 assert.deepEqual(C.crewArchiveRead({seal:'15',clears:-1,clean:57,wake:true}),C.crewArchiveRead());
});

test('a dodge and committed aim rotate with the tile entering a turn',()=>{
 const q=fresh(),w=q.archive;
 w.t=1792;step(q,1);const a=stand(q);
 step(q,1,{yaw:w.pose.yaw,tap:K.evade,y:1});
 const u=a.action,destination=C.crewArchiveLocal(w.pose,u.aim),wind=w.pose.yaw;
 assert.equal(u.key,'dodge');
 step(q,41,()=>({yaw:w.pose.yaw,y:1}));
 const end=C.crewArchiveLocal(w.pose,a);
 assert(end.z< -4.72&&Math.abs(end.x)<.024);
 assert(Math.abs(w.pose.yaw-wind)>.073);
 assert(C.crewGap(destination,C.crewArchiveLocal(w.pose,u.aim))<1e-8);
 assert(C.crewGap({x:0,z:0},C.crewArchiveLocal(w.pose,u.origin))<1e-7);
});
test('unsteered shots cross twenty metres in eight directions at 48 points on the course',()=>{
 const q=fresh(),w=q.archive,a=C.crewLead(q),o=C.crewFoe(q,'dummy',w.pose.x,w.pose.z);
 for(let phase=0;phase<A.lap;phase+=120)for(let r=0;r<8;r++){
    const yaw=r*Math.PI/4,x=10*Math.sin(yaw),z=10*Math.cos(yaw);
    for(const speed of [16.14,24,45]){
       w.t=phase;w.clock=q.clock-1;
       C.crewArchiveSail(q);
       C.crewArchiveStand(q,a,x,z,yaw);
       C.crewArchiveStand(q,o,-x,-z,yaw+Math.PI);
       q.clock++;q.t++;C.crewTideTick(q);
       const b=C.crewShot(q,a,o,{kind:'shot',power:37},{speed,r:.18,life:223});
       const drift={...b.drift},angle=b.yaw;
       for(let i=0;i<223&&!b.dead;i++){
          if(i){C.crewRemember(o);q.t++;q.clock++;C.crewTideTick(q);}
          C.crewFlight(q,b);
       }
       assert.equal(b.steer,0);assert.equal(b.yaw,angle);
       assert.deepEqual(b.drift,drift);
       assert(b.crossed.has(o.id),[phase,r,speed].join(' / '));
       q.shots.length=0;
    }
 }
});

test('Aster can stand still on the clock through both bends without galloping or sliding',()=>{
 const q=fresh(),a=stand(q),w=q.archive;
 Object.assign(q.book.hart.rows[0][0],{flags:1,clears:1});
 const s=C.crewSaddle(q,true),o=s.o;
 const feet=()=>o.track.legs.map(b=>C.crewArchiveLocal(w.pose,b));
 const first=feet();
 for(let i=0;i<A.lap;i++){
    step(q,1);
    if(i%8)continue;
    assert(s.on&&C.crewArchiveHere(q,o));
    feet().forEach((p,j)=>assert(C.crewGap(first[j],p)<1e-7));
 }
 assert(a.stride<1e-6&&o.stride<1e-6&&s.covered<1e-6);
 assert.equal(o.track.beats,0);
 step(q,54,{y:1});
 assert(s.covered>3&&o.track.beats>0);
});
test('water and balcony hoists clear the sorting room and both towers from all sides',()=>{
 const q=fresh(),w=q.archive,a=C.crewLead(q),v=C.crewStage(q.field,1);
 v.eye=C.crewLens(a);
 const safe=point=>{
    const p=C.crewArchiveLocal(w.pose,point);
    const r=Math.hypot(p.x,p.z),tower=Math.hypot(Math.abs(p.x)-16.712,p.z);
    if(p.y<20.5&&p.y>-3.18)assert(tower>(p.y<=3?2.936:4.021),'belfry');
    if(p.y<-.212&&p.y>-11.47){
       assert(r>(p.y<-4?15.9+(p.y+4)*.744:15.3),'hull');
       assert(!(p.z<-8.1&&p.z>-17.2&&Math.abs(p.x)<9&&p.y<-.5),'face');
    }
 };
 for(const mode of ['board','return','launch','water','roof']){
    const launch=mode==='launch',deck=mode==='roof'||mode==='return';
    for(let t=0;t<A.lap;t+=launch?19:720)for(let j=0;j<(launch?1:16);j++){
       w.t=t;w.pose=C.crewArchivePose(t,q.field.sea);w.line=null;w.mode='hunt';
       const yaw=j*Math.PI/8,r=deck?(j%3===1?13.313:13.35*(j%7)/6):
          [1.0,7,11.3,14.33,16.75,18.4,21.3,22.59,24.37,36.63,42.978][j%11];
       const p=launch?C.CREW_ARCHIVE_DESK:C.crewArchiveWorld(w.pose,r*Math.sin(yaw),0,r*Math.cos(yaw));
       Object.assign(a,p,{ground:deck,deck:deck?w.roof.id:-1,swim:!deck&&!launch,hp:1,stun:0});
       if(a.swim)a.y=q.field.sea;
       if(a.swim&&a.z<253)continue; // solid ground at First Ferry
       const kind=mode==='water'?'return':mode==='roof'?'launch':mode;
       assert(C.crewArchiveLine(q,kind));
       for(let i=1;i<w.line.span;i++){
          C.crewRemember(a);C.crewArchivePose(++w.t,q.field.sea,0,1,w.pose);
          C.crewArchivePass(q,a);
          safe(a);
          assert(Math.hypot(a.vx,a.vy,a.vz)<112,'continuous path');
          if(i%23===0){
             C.crewArchiveStamp(q.field,w,w.roof);
             const eye=v.cam,ea=v.eye;
             ea.at=C.crewV(a.x,a.y+1.88,a.z);
             eye.position.copy(C.crewPolar(ea.at,a.yaw,-7.66,4.47));
             C.crewArchiveLens(v,q,a,ea,1.8);
             safe(eye.position);
          }
       }
    }
 }
 C.crewCloseStage(v);
});


function chase(q){
 const w=q.archive,a=C.crewLead(q);
 if(w.line)return {};
 const o=C.crewArchiveNearest(q);
 if(o){
    const d=C.crewGap(a,o),yaw=C.crewYaw(a,o);
    return {yaw,y:d>14?1:0,held:K.cut,tap:!q.stag?.on?K.use:0};
 }
 return {yaw:C.crewYaw(a,w.pose),y:C.crewGap(a,w.pose)>28?1:0,tap:!C.crewArchiveHere(q)?K.use:0};
}
function duel(q,t){
 const w=q.archive,o=w.guard,a=C.crewLead(q),d=C.crewGap(a,o),p=o.plan;
 if(!o.hp)return {};
 const input={yaw:C.crewYaw(a,o),y:d>(C.crewRanged(a)?9:1.98)?1:0,held:K.cut};
 if(C.crewArchiveWindow(q))input.tap=K.handoff;
 else if(p&&p.wind-p.age<=13&&p.wind-p.age>=7&&!p.low){
    input.tap=K.evade;input.x=1;input.y=0;
 }else if(p?.low&&p.age-p.wind>=-4&&p.age-p.wind<=0)input.tap=K.jump;
 else if(w.memory?.count>=2&&!q.tagCool)input.tap=K.next;
 else if(q.team>=100&&!q.sealWait&&C.crewEightReady(q))input.tap=K.chorus;
 else if(q.assist&&!q.tagCool)input.tap=K.handoff;
 else if(q.team>=100&&!q.sealWait)input.tap=K.chorus;
 else if(a.energy>=100)input.tap=K.burst;
 else if(!a.skill&&d<5)input.tap=K.skill;
 else if(q.heroes.some((b,j)=>j!==q.front&&b.hp>0&&b.energy>=100)&&!q.tagCool&&t%13===0)input.tap=K.next;
 else if(a.hp<a.max*.36&&q.heroes.some(b=>b.hp>a.hp+90)&&!q.tagCool&&t%11===0){
    const pick=q.heroes.reduce((best,b)=>best.hp<b.hp?b:best);
    input.tap=256<<pick.slot;
 }
 return input;
}
test('meet Mara, borrow Aster, board, win the duel, race, return and reload the same shore save',()=>{
 let book=C.crewReadRecord({port:{visited:true,mark:C.CREW_ARCHIVE_DESK}});
 for(const route of ['first','duel','race']){
    const q=C.crewPortBegin(book),w=q.archive,p=q.port.log.archive;
    assert.equal(q.stag,undefined);
    step(q,2);
    assert.equal(q.port.focus.kind,'archive');
    step(q,1,{tap:K.use});assert.equal(q.port.dialog.kind,'archive');
    assert(C.crewArchiveStart(q,route==='race'));
    assert(q.stag.on&&q.stag.borrowed);
    assert.equal(w.seal,route==='duel'?15:0);
    assert.equal(p.seal,route==='first'?0:15);
    let i=0;
    while(++i<11000&&!C.crewArchiveHere(q)&&!q.outcome)step(q,1,chase(q));
    assert(C.crewArchiveHere(q)&&!q.stag.on);
    assert.equal(w.earned,route==='duel'?0:4);
    assert.equal(p.seal,15);
    for(let j=0;j<460&&!q.port.dialog;j++){
       const a=C.crewLead(q);
       step(q,1,{y:C.crewGap(a,w.pose)>2?1:0,yaw:C.crewYaw(a,w.pose),tap:K.use});
    }
    assert.equal(q.port.dialog.kind,'clock');
    assert(C.crewArchiveWind(q));
    let first=null;
    for(i=1;i<26500&&!q.port.dialog&&!q.outcome;i++){
       step(q,1,duel(q,i));
       if(!first&&w.result)first=q.real;
    }
    assert.equal(q.port.dialog?.kind,'birthday');
    assert.equal(w.mode,'home');
    assert(w.guard.second&&w.guard.hp===0);
    assert.equal(w.result.first,route==='first');
    assert.equal(w.result.run,route==='race'?first-w.runAt:0);
    if(route==='race'){
       assert(w.result.run>w.result.time&&w.result.run<14400);
       assert(w.result.wings);
    }
    assert(!p.sprints[0]&&!p.sprints[2]&&!p.duels[0]&&!p.duels[2]);
    q.port.dialog=null;
    assert(C.crewArchiveLine(q,'return'));step(q,459);
    assert.equal(w.mode,'idle');
    assert(!q.stag&&C.crewGap(C.crewLead(q),C.CREW_ARCHIVE_DESK)<.2);
    C.crewPortSave(q);
    book=C.crewReadRecord(JSON.parse(JSON.stringify(q.book)));
    assert(!C.crewHartRank(book));
    assert.equal(C.crewHasDawn(book.port.archive),route==='race');
    assert.equal(book.port.archive.clears,['first','duel','race'].indexOf(route)+1);
    assert.equal(book.port.archive.duels[1],book.port.archive.best);
 }
});


function ready(level=1){
 const q=fresh({level}),w=q.archive,a=stand(q);
 w.mode='open';w.seal=q.port.log.archive.seal=15;
 assert(C.crewArchiveWind(q));
 return {q,w,a,o:w.guard};
}
test('a twelve-second carbon copy stays in sorting-floor space through a turn and a tape wrap',()=>{
 const {q,w,o}=ready(),length=C.CREW_MINUTE;
 for(let i=1;i<=length*2+73;i++){
    q.t=i;q.clock++;C.crewArchiveSail(q);
    const a=q.roster[i%8],x=5*Math.cos(.031*i),z=5*Math.sin(.031*i);
    C.crewArchiveStand(q,a,x,z,.122*i);
    a.vx=3*w.pose.c;a.vz=-3*w.pose.s;a.action=null;
    C.crewBegin(q,a,'one');a.action.age=i%23;
    a.action.aim=C.crewArchiveWorld(w.pose,-x,.931,-z);
    a.action.heading=w.pose.yaw+.71;
    C.crewArchiveRecord(q,w,a);
    if(i%83===0)for(let j=0;j<4;j++)C.crewArchiveImpress(q,o,a,{key:'one',contact:a},220);
 }
 const r=w.recorder;
 assert.equal(r.last-r.first+1,length);
 assert(r.strokes.length>=17&&r.strokes.length<=18);
 assert(r.strokes.every(s=>s.at>=r.first&&s.power===858));
 C.crewArchivePlay(q,w);
 assert(w.echo.tape===r&&w.recorder!==r);
 const seen=new Set();
 for(let i=0;i<length;i++){
    q.t++;q.clock++;C.crewArchiveSail(q);
    C.crewArchiveRecord(q,w,C.crewLead(q));
    const h=C.crewArchiveActor(q,w,w.echo,i),t=r.first+i;
    seen.add(h.role);
    assert.equal(h.role,t%8);
    const p=C.crewArchiveLocal(w.pose,h),mark=C.crewArchiveLocal(w.pose,h.action.aim);
    assert(Math.abs(p.x-5*Math.cos(.031*t))<1e-9);
    assert(Math.abs(p.z-5*Math.sin(.031*t))<1e-9);
    assert(Math.abs(p.x+mark.x)+Math.abs(p.z+mark.z)<1e-8);
    assert(Math.abs(mark.y-.931)<1e-10);
    assert(Math.abs(h.action.heading-w.pose.yaw-.71)<1e-9);
    assert(Math.abs(h.vx-3*w.pose.c)<1e-9);
 }
 assert.equal(seen.size,8);
 assert.equal(C.crewArchiveActor(q,w,w.echo,length),null);
 q.t+=39;C.crewArchiveRecord(q,w,C.crewLead(q));
 assert.equal(w.recorder.first,q.t);
 assert.equal(w.recorder.last,q.t);
});
test('only a gold handoff or a precise counter returns a hostile imprint, with a single shield',()=>{
 for(const level of [0,1,2])for(const use of ['handoff','early','dodge','miss','jump']){
    const {q,w,a,o}=ready(level),window=[52,37,27][level],hp=a.hp;
    const hit={frame:95,x:0,z:5.916,slot:0,role:0,r:3,power:220};
    const e=w.echo={strikes:[hit],at:0,duration:141,age:0,mine:false};
    const bossHP=o.hp;
    a.safety=0;q.t=94-window;assert(!C.crewArchiveWindow(q));
    if(use==='early')assert(C.crewHandoff(q));
    q.t++;assert(C.crewArchiveWindow(q));
    if(use==='handoff')assert(C.crewHandoff(q));
    if(use==='dodge'){
       assert(C.crewBegin(q,a,'dodge'));a.action.age=2;
    }
    if(use==='jump'){a.y+=2.8;a.ground=false;}
    q.t=95;C.crewArchiveEcho(q,w);
    assert(hit.hit&&!C.crewArchiveWindow(q));
    if(use==='handoff'||use==='dodge'){
       assert(e.mine&&w.saved===1&&o.hp<bossHP);
       assert(q.ward>=183&&a.hp===hp);
       const health=o.hp;
       C.crewArchiveCatch(q,w,'handoff');C.crewArchiveEcho(q,w);
       assert.equal(w.saved,1);assert.equal(health,o.hp);
       assert.equal(w.recorder.strokes.length,0);
    }else{
       assert(!e.mine&&!w.saved);
       if(use==='miss')assert(a.hp<hp);
       if(use==='jump')assert.equal(a.hp,hp);
    }
 }
});
test('Orla learns three repeats on Courier and Tempest, changes and heavy blows break her guard',()=>{
 for(const level of [0,1,2])for(const counter of ['heavy','different','expired']){
    const {q,w,a,o}=ready(level);
    for(let i=0;i<3;i++){C.crewArchiveLearn(q,o,a.slot);q.t+=38;}
    if(level===0){assert(!w.memory);continue;}
    assert.equal(w.memory.count,3);
    const weak=C.crewArchiveAnswer(q,a,o,{key:'tag'});
    assert(weak>0&&weak<=.2);
    assert.equal(C.crewArchiveAnswer(q,a,o,{key:'one'}),1);
    if(counter==='expired'){
       q.t+=731;C.crewArchiveDuel(q,w);
       assert(!w.memory&&!w.answers);continue;
    }
    const changed=counter==='different';
    const answer=C.crewArchiveAnswer(q,changed?q.heroes[1]:a,o,{key:changed?'tag':'heavy'});
    assert(answer>1&&!w.memory&&w.answers===1);
 }
});


test('replaying the last three seconds suggests a real perfect dodge, then retries without a free win',()=>{
 const {q,w}=ready();
 step(q,15000);
 const r=w.review,b=r.best;
 assert.equal(q.outcome,'lost');assert.equal(C.crewArchiveRetry(q),'duel');
 assert.equal(r.last-r.first,360);
 assert(w.film.frames.length===361&&b&&b.perfect);
 const frozen=JSON.stringify(q.book),time=q.t;
 const v=C.crewStage(q.field,2);
 v.eye=C.crewLens(C.crewLead(q));
 for(const aspect of [.325,.462,.841,1.17,1.777,2.34]){
    for(let t=0;t<=8.32;t+=.19){
       C.crewShowActors(v,q);
       const u=C.crewArchiveReview(v,q,t,aspect);
       assert.equal(u.frame.t,q.t-u.left);
       assert(v.kin.keeper.mesh.visible&&v.heroes.some(r=>r?.mesh.visible));
       for(const batch of [v.fx.paint,v.fx.add])assert(!batch.dropped);
       if(u.age>=-.161){
          for(const p of [C.crewArchiveWorld(w.pose,b.tx,0,b.tz,C.crewV()),C.crewArchiveWorld(w.pose,b.x,0,b.z,C.crewV())]){
             p.project(v.cam);assert(Math.abs(p.x)<.87&&p.y>-.32&&p.y<.842);
          }
       }
    }
 }
 assert.equal(C.crewArchiveMoment(w,0,true).left,b.dt);
 for(let t=r.first;t<=r.last;t++){
    r.seek=t;
    assert.equal(C.crewArchiveMoment(w,0).frame.t,t);
 }
 assert.equal(q.t,time);assert.equal(JSON.stringify(q.book),frozen);
 C.crewCloseStage(v);
 const replay=ready(),attempt=replay.q;
 for(let n=0;n<15000&&attempt.t<r.last-b.dt;n++)step(attempt,1);
 const h=C.crewLead(attempt),before=h.hp;
 const dir=C.crewYaw({x:b.x,z:b.z},{x:b.tx,z:b.tz});
 for(let n=0;n<400&&attempt.t<r.last+15;n++){
    step(attempt,1,{tap:attempt.t===r.last-b.dt?K.evade:0,yaw:replay.w.pose.yaw+dir,y:1});
 }
 assert.equal(h.hp,before);
 assert.equal(attempt.stats.perfect,1);
 assert(!attempt.outcome);
 C.crewPortSave(q);
 const trip=C.crewPortBegin(q.book,0);
 assert(C.crewArchiveReplay(trip,C.crewArchiveRetry(q)));
 assert.equal(trip.archive.mode,'duel');
 assert(trip.heroes.every(h=>h.hp===h.max));
 assert.equal(trip.port.log.archive.clears,0);
 assert.equal(trip.port.log.falls,1);
 assert(!trip.archive.review&&!trip.archive.echo&&!trip.archive.race);
});
test('a stamina-starved or locked fighter is never shown an impossible dodge input',()=>{
 for(const why of ['stun','stamina','exhaustion']){
    const {q,w,a}=ready();
    if(why==='stamina')q.vigor=21;
    if(why==='stun')a.stun=16;
    if(why==='exhaustion')a.evade=55;
    for(let i=0;i<=36;i++)C.crewArchiveFootage(q,i);
    q.t=37;C.crewArchiveLastHit(q,a,{kind:'shot'},112);
    assert(!w.review.best&&w.review.choices.length===0);
    assert.equal(w.review.empty,why==='stamina');
 }
});


function validRig(r){
 r.mesh.updateMatrixWorld(true);
 for(const joint of Object.values(r.j))assert(joint.matrixWorld.elements.every(Number.isFinite),joint.name);
}
test('the roof reunion, the saddle reveal and all nine clock attacks have valid bones at every lens size',()=>{
 const {q,w,o}=ready(),v=C.crewStage(q.field,2);
 const r=C.crewEnemyRig('orla');
 const moves=new Set([...C.CREW_FOES.orla.pattern,...C.CREW_FOES.orla.second]);
 assert.equal(moves.size,9);
 for(const k of moves){
    const p=C.crewPlan(q,o,k);
    for(let i=0;i<=p.wind+p.hit;i+=6){
       o.plan.age=i;C.crewEnemyPose(r,o,i/120);
       validRig(r);
    }
 }
 C.crewDropRig(r);
 for(const name of ['Daughter','Mother','Wharf','Keeper','Guard','Hands','Home','Wings','Hug','Letters']){
    for(const ratio of [.416,.767,1.771,2.5])for(let t=0;t<=6;t+=.396){
       C.crewShowActors(v,q);C.crewHideParty(v);
       const f=C.crewArchiveFamilyFrame(v,q,w.pose,'archive'+name,t,ratio);
       assert(f.at.distanceTo(f.eye)>.7&&f.fov<90);
       assert.equal(!!v.dawn?.mesh.visible,name==='Wings');
       for(const r of [...Object.values(v.kin),v.dawn])if(r?.mesh.visible)validRig(r);
    }
 }
 for(const ratio of [.413,.879,1.531,2.1])for(let i=0;i<=260;i+=4){
    const m=C.crewArchivePose(3488+i,q.field.sea);
    const {eye}=C.crewArchivePan(m,i/260,ratio,true,ratio<=.8);
    assert(eye.y-q.field.sea>8);
 }
 assert.equal(v.dawn.mesh.skeleton.bones.length,35);
 C.crewCloseStage(v);
});
test('clock hands unfold on both riding stances and disappear when stowed without discarding the rig',()=>{
 const book=C.crewReadRecord({hart:{rows:[[{flags:1,clears:1}]]},port:{visited:true,archive:{clears:4,sprints:[13000]}}});
 const q=C.crewPortBegin(book),v=C.crewStage(q.field,2),h=C.crewLead(q);
 assert(C.crewMount(q,h,true));
 const size=()=>{
    C.crewShowActors(v,q);
    const r=v.dawn;validRig(r);
    const p=d=>r.j['quill'+d+'/0'].localToWorld(C.crewV(2.176*d,.108,.285));
    return p(1).distanceTo(p(-1));
 };
 const folded=size(),rig=v.dawn;
 C.crewStagJump(q,h);step(q,32);
 assert(size()>folded*1.22&&q.stag.wings>.91);
 C.crewFollow(v,q,.016,1.777);
 const fx=C.crewFX(v,q);assert(!fx.add.dropped);
 q.book.hart.foldWings=true;C.crewShowActors(v,q);
 assert(!rig.mesh.visible);
 q.book.hart.foldWings=false;C.crewShowActors(v,q);
 assert(v.dawn===rig&&rig.mesh.visible);
 C.crewCloseStage(v);
 assert(!rig.mesh.parent);
});
test('separate echoes and attack particles resolve and fit the same buffers when the player takes control',()=>{
 const {q,w,o}=ready();
 step(q,1460);
 for(let i=0;i<5;i++){
    C.crewDeal(q,C.crewLead(q),o,{key:'skill',kind:'edge',power:600});
    step(q,131);
 }
 C.crewDeal(q,C.crewLead(q),o,{key:'heavy',kind:'edge',power:30000});
 assert(o.hp>=Math.floor(o.max*.539));
 step(q,236);assert(o.second&&w.echo&&w.echo.strikes.length>=5);
 const v=C.crewStage(q.field,2);
 let frames=0;
 for(let i=0;i<1600&&w.echo;i+=17){
    if(C.crewArchiveWindow(q))C.crewHandoff(q);
    C.crewShowActors(v,q);C.crewFollow(v,q,.016,1.66);
    const fx=C.crewFX(v,q);
    for(const r of fx.spirits)if(r?.mesh.visible)validRig(r);
    for(const b of [fx.paint,fx.add]){
       assert(!b.dropped);
       for(const attr of ['position','dye','printUV']){
          const data=b.g.attributes[attr];
          assert(data.array.subarray(0,data.itemSize*b.at).every(Number.isFinite));
       }
    }
    frames++;step(q,17);
 }
 assert(frames>69&&w.saved===1&&o.hp>0&&!w.echo);
 C.crewCloseStage(v);
});
