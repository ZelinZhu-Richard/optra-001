import test from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const C=rigBoot(),K=C.CREW_KEY,W=boot(undefined,C),paper=W.quirePaper();
const lead=C.crewLead,tick=C.crewSeriesStep;

function launch(role=0,city=true,level=1,id=0){
 const book=C.crewReadRecord({port:{visited:true,lead:role%4},front:role%4,level,hand:role>=4?15:0});
 const q=city?C.crewPortBegin(book):C.crewCarbonBegin(paper,book,W.readCarbonLedger({visited:true,lead:book.front}),
    {x:0,z:187,yaw:0,y:paper.bed(0,187)},{quiet:true});
 tick(q,{tap:K.fly});
 assert.equal(C.crewRole(lead(q)),role);
 assert.ok(C.crewNightBegin(q,id));
 return q;
}
function patrol(q,tags=false,observer=null){
 const f=q.plane,s=f.sky,d=s.mission;
 let tagged=0,pair=0;
 for(let i=0;i<8400&&q.plane&&!d.finish;i++){
    const a=lead(q),o=C.crewSkyLook(f,s.target);
    let tap=0;
    if(o&&!s.present){
       if(!a.skill)tap=K.skill;
       if(a.energy>=100&&!a.burstWait)tap=K.burst;
       if(q.team>=100&&q.signs===15&&!q.sealWait)tap=K.chorus;
    }
    if(tags){
       const cue=C.crewDefenseCue(f,a);
       if(cue?.ready&&!s.blink&&!f.guard&&!f.roll)tap|=cue.parry?K.use:K.evade;
       if(q.t-tagged>=103&&q.assist&&!s.present){
          tap|=pair%2?K.next:K.handoff;pair++;tagged=q.t;
       }
    }
    tick(q,{held:K.cut,tap});
    if(observer)observer(q);
 }
 assert.ok(d.finish,'Completed with '+C.crewBio(lead(q)).name);
 return d;
}

test('constant-velocity lead and crossing sweeps are invariant to a shared velocity',()=>{
 const origin={x:0,y:0,z:0},to={x:0,y:0,z:30,vx:4,vy:0,vz:0};
 const p=C.crewAeroLead(origin,to,5,30);
 assert.deepEqual([p.x,p.y,p.z,p.t],[40,0,30,10]);
 const b={ox:-2,oy:3,oz:0,x:2,y:3,z:0},o={ox:0,oy:1,oz:0,x:0,y:5,z:0};
 const t=C.crewAirSweep(b,o,.1);
 assert.ok(t>.476&&t<.5);
 assert.equal(C.crewAirSweep({...b,z:5},{...o,z:5},.1),t);
 assert.equal(C.crewAirSweep({...b,z:1,oz:1},o,.1),Infinity);
 assert.equal(C.crewAirSweep(b,b,.1),0);
});

test('a nearer wall takes the hit before a flying target, a farther wall does not',()=>{
 const q=launch(),a=lead(q),f=q.plane,s=f.sky;
 q.field.clip=()=>.081;
 const o={id:s.next++,x:2,y:51,z:0,ox:2,oy:51,oz:0,r:.634,coat:-1,hp:100,flash:0,stun:0};
 s.foes.push(o);
 const fire=()=>C.crewAirBolt(s,{x:0,y:51,z:0},o,{speed:384,power:32,r:.211,role:a.role});
 assert.ok(C.crewAirRound(q,f,a,fire()));
 assert.equal(o.hp,100);
 q.field.clip=()=>.823;
 assert.ok(C.crewAirRound(q,f,a,fire()));
 assert.equal(o.hp,68);
});

test('the catch cue uses moving time of arrival, including shots from behind and recovery expiry',()=>{
 const q=launch(),f=q.plane,s=f.sky;
 const a={x:0,y:61,z:0,vx:0,vy:0,vz:-14};
 f.yaw=0;
 C.crewAirBolt(s,{x:0,y:61,z:19},a,{enemy:true,speed:65,r:1,predict:false});
 const hint=C.crewDefenseCue(f,a);
 assert.ok(hint.ready&&hint.parry);
 assert.ok(Math.abs(Math.abs(hint.bearing)-Math.PI)<.00001);
 s.recover=34;
 assert.ok(C.crewDefenseCue(f,a).ready);
 s.recover=78;
 assert.equal(C.crewDefenseCue(f,a),null);
 s.recover=0;s.rounds[0].vx=65;
 assert.equal(C.crewDefenseCue(f,a),null);
});

test('every starter clears a default patrol with just gun, skill and burst',()=>{
 for(let i=0;i<8;i++){
    const q=launch(i,!!(i%2));
    const d=patrol(q);
    assert.equal(d.wave,4);
    assert.equal(d.final.kills,11);
    assert.equal(d.final.power,6627);
    assert.ok(d.final.hull>0);
    assert.ok(q.stats.casts[i%4]>0&&q.stats.bursts[i%4]>0);
    assert.equal(d.final.links,0);
    assert.equal(q.plane.sky.rounds.length,0);
    assert.ok(q.roster.every(a=>a.hp===a.max));
 }
});

test('all eight colours and partners can rotate through one airframe without losing their progress',()=>{
 const q=launch(),roles=new Set(),arts=new Set();
 const d=patrol(q,true,q=>{
    roles.add(C.crewRole(lead(q)));
    for(const e of q.events)if(e.type==='airArt')arts.add(e.role);
 });
 assert.equal(roles.size,8);
 assert.ok(arts.size>=4);
 assert.equal(d.flags,7);
 assert.ok(d.final.links>=4&&d.final.reactions>=3&&d.final.eight);
 assert.ok(q.stats.eightfold>0&&q.stats.duets>=4);
 const book=C.crewReadRecord(JSON.parse(JSON.stringify(q.book)));
 const win=book.air.night[0][1];
 assert.equal(win.best,d.final.elapsed);
 assert.equal(win.links,d.final.links);
 assert.equal(win.role,C.crewRole(lead(q)));
 assert.equal(win.clears,1);
 assert.equal(win.flags,7);
 assert.equal(book.air.night[0][0].best+book.air.night[0][2].best,0);
});

test('a sortie cannot overwrite a ghost or leave live rounds in free flight or the next course',()=>{
 const q=launch(3),a=lead(q);
 for(let i=0;i<323;i++)tick(q,{held:K.cut});
 const f=q.plane,old=f.sky;
 assert.ok(old.foes.length&&old.rounds.length);
 assert.equal(C.crewNightBegin(q,-3),false);
 assert.equal(C.crewRoadSelect(q,2),false);
 assert.equal(f.sky,old);
 assert.ok(C.crewRoadSelect(q,0));
 assert.ok(f.race&&f.race.id===0);
 assert.equal(f.sky.mission,undefined);
 assert.equal(f.sky.foes.length+f.sky.rounds.length,0);
 assert.ok(C.crewNightBegin(q,0,false));
 assert.equal(f.race,null);
 assert.equal(f.lock,0);
 tick(q,{tap:K.lock});
 assert.equal(f.lock,1);
 C.crewRoadSelect(q,-1);
 assert.equal(f.sky.mission,undefined);
 assert.equal(q.book.air.night[0][1].clears,0);
 assert.deepEqual([...q.book.air.roads].map(row=>row.best),[0,0,0,0]);
 assert.equal(lead(q),a);
});

test('a torn plane saves the courier with the original glider, including on Quire',()=>{
 for(const city of [true,false]){
    const q=launch(0,city),a=lead(q);
    const hp=a.hp;
    for(let i=0;i<9000&&q.plane;i++)tick(q,{});
    assert.equal(q.plane,null);
    assert.ok(a.glide&&!a.ground&&!a.swim);
    assert.equal(q.glideExit.reason,'repair');
    assert.equal(a.hp,hp);
    assert.equal(q.book.air.night[0][1].best,0);
    assert.ok(C.crewFlightBlock(q));
 }
});

test('a second print merges extra stamps without changing the faster pilot or accepting inflated sheets',()=>{
 const record=(best,role,flags)=>C.crewAirBook({night:[[{best,role,flags,clears:1,links:role*3,hull:200}]]});
 const a=record(4200,7,5),b=record(3100,5,3);
 C.crewAirJoin(a,b);
 const r=a.night[0][0];
 assert.equal(r.flags,7);assert.equal(r.role,5);assert.equal(r.best,3100);
 assert.equal(r.hull,100);assert.equal(r.links,21);
 const bad=C.crewAirBook({night:[[{best:121,flags:6,clears:46},{best:-1,flags:7,clears:1}]]});
 C.crewAirJoin(a,bad);
 assert.equal(r.best,3100);
 assert.equal(a.night[0][1].flags,0);
});

test('four moth patterns have independent paper hinges, finite lighting and bounded effects in real fights',()=>{
 const q=launch(),v=C.crewStage(q.field,0),models=new Map();
 C.crewReadyPortrait({q,view:v,book:q.book});
 const draw=q=>{
    C.crewShowActors(v,q);
    C.crewFollow(v,q,.04,1.64);
    const {paint,add}=C.crewFX(v,q);
    for(const r of v.moths||[]){
       if(!r.mesh.visible)continue;
       const mesh=r.mesh;
       assert.ok(mesh.isSkinnedMesh&&r.j.fore1&&r.j.hind1);
       assert.notEqual(r.j.fore1.rotation.z,r.j.hind1.rotation.z);
       if(!models.has(r.kind)){
          for(const attr of Object.values(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
          models.set(r.kind,mesh.geometry);
       }
       assert.equal(models.get(r.kind),mesh.geometry);
    }
    for(const batch of [paint,add]){
       assert.equal(batch.dropped,0);
       for(const [key,step] of [['P',3],['C',4],['U',3]])assert.ok(batch[key].subarray(0,batch.at*step).every(Number.isFinite));
    }
 };
 patrol(q,true,q=>{if(q.t%111===0)draw(q);});
 assert.equal(models.size,4);
 assert.ok(v.moths.length<=6);
 tick(q,{tap:K.fly});draw(q);
 assert.ok(v.moths.every(r=>!r.mesh.visible));
 C.crewCloseStage(v);
 for(const m of v.moths)assert.equal(m.mesh.parent,null);
});

function escort(city,pages=0,look){
 const q=launch(0,city,1,1),d=q.plane.sky.mission;
 let pair=0,tag=0;
 for(let i=0;i<9200&&!d.finish&&q.plane;i++){
    const a=lead(q),f=q.plane,s=f.sky;
    const cue=C.crewLeafCue(q,f),danger=C.crewDefenseCue(f,a);
    let tap=0;
    if(s.target&&!s.present){
       if(!a.skill)tap=K.skill;
       if(a.energy>=100&&!a.burstWait)tap=K.burst;
       if(q.team>=100&&q.signs===15&&!q.sealWait)tap=K.chorus;
    }
    if(danger?.ready&&!s.blink&&!f.guard&&!f.roll)tap|=danger.parry?K.use:K.evade;
    if(q.t-tag>=103&&q.assist&&!s.present){tap|=pair%2?K.next:K.handoff;pair++;tag=q.t;}
    if(cue?.dt===pages)tap|=K.use;
    if(look)look(q,f,d);
    tick(q,{held:K.cut,tap});
 }
 assert.ok(d.finish&&!d.failed,'The library arrived');
 return {q,d};
}

test('the mail road keeps the original whale above both coastlines, including across the seam',()=>{
 for(const city of [true,false]){
    const q=launch(1,city,1,1);
    const s=q.plane.sky.mission.ship;
    for(let i=0;i<=288;i++){
       s.age=i*31;
       s.body=C.crewLibraryPose(s.path,Math.PI*i/144,i%2?1:-1,14.464,s.age/120,s.scale);
       C.crewBookCases(s);
       for(const b of s.shell){
          const floor=C.crewWingTop(q,b.x,b.z,b.r*.831);
          assert.ok(b.y-b.r+1.911>floor,'Deck clears '+[city,i,b.x,b.y,b.z,b.r,floor].join('/'));
       }
       const far={x:s.body.x+50,y:s.body.y,z:s.body.z};
       assert.ok(C.crewBookCover(s,far,s.body)<1);
    }
 }
});

test('five pages return in order from the flight controls on either shore',()=>{
 for(const city of [true,false]){
    const read=new Set();
    const {q,d}=escort(city,0,(q,f,d)=>{
       for(const n of d.reading?.notes||[])if(n.perfect)read.add(n.index);
       const body=d.ship.body;
       assert.ok(Number.isFinite(body.y));
       for(const obj of d.ship.shell||[])assert.ok(C.crewAirDistance(lead(q),obj)>obj.r+3.71);
    });
    assert.deepEqual([...read],[0,1,2,3,4]);
    assert.equal(d.ship.lamps,15);assert.equal(d.answered,5);
    assert.equal(d.flags,7);assert.equal(q.book.air.night[1][1].clears,1);
    assert.equal(q.book.air.night[0][1].clears,0);
    const record=C.crewReadRecord(q.book);
    assert.deepEqual(record.air.night[1][1],q.book.air.night[1][1]);
    for(let i=0;i<1121;i++)tick(q,{});
    assert.equal(d.ship,null);
    assert.equal(q.book.air.night[1][1].clears,1);
 }
});

test('missed letters cost lights and the third stamp without stranding the pilot',()=>{
 const {q,d}=escort(false,-80);
 assert.equal(d.answered,0);
 assert.equal(d.rooms,10);
 assert.equal(d.flags&4,0);
 assert.equal(d.flags&1,1);
 assert.ok(C.crewNightBegin(q,1));
 assert.equal(q.plane.sky.mission.ship.lamps,15);
 assert.equal(q.plane.sky.mission.ship.replies,0);
});

test('no lit rooms is a failed passage, and cannot mint a successful record',()=>{
 const q=launch(0,true,1,1),f=q.plane,s=f.sky,d=s.mission;
 for(let i=0;i<1950&&!d.sent;i++)tick(q,{});
 const o=s.foes.find(o=>o.spool);
 d.ship.lamps=1;o.spool.pulled=o.spool.delay-1;
 o.age=337;o.broken=o.stun=o.etch=0;
 Object.assign(o,C.crewLibraryPosition(d.ship.body,0,24,0));
 C.crewStampThief(q,f,o);C.crewEscortTick(q,f,lead(q),d);
 assert.ok(d.failed&&d.finish);
 assert.equal(q.book.air.night[1][1].best,0);
 assert.equal(s.foes.length+s.rounds.length,0);
});

test('the letter stays in the sight while the ship, lamps and plumes move in three dimensions',()=>{
 let v,seen=0,out=0;
 const {q,d}=escort(true,0,(q,f,d)=>{
    if(!v){v=C.crewStage(q.field,0);C.crewReadyPortrait({q,view:v,book:q.book});}
    if(q.t%19)return;
    C.crewShowActors(v,q);
    C.crewFollow(v,q,19/120,.484);
    const fx=C.crewFX(v,q);
    assert.equal(fx.paint.dropped+fx.add.dropped,0);
    assert.equal(v.library.lights.length,16);
    assert.equal(v.library.lights.slice(1).filter(x=>x.visible).length,d.ship.lamps);
    const nose=C.crewLibraryPosition(d.ship.body,0,16.21,32.7);
    const point=v.library.lights[0].parent.getWorldPosition(C.crewV());
    assert.ok(C.crewAirDistance(nose,point)<.001);
    const cue=C.crewLeafCue(q,f);
    if(cue?.ready){
       const {p,k}=C.crewLeafPoint(q,f,d.ship,cue.page,v);
       assert.ok(k>.98);
       assert.ok(C.crewBookCover(d.ship,v.cam.position,p,.1)>.999);
       const u=p.project(v.cam);
       assert.ok(Math.abs(u.x)<.01&&Math.abs(u.y-.236)<.01&&u.z<1);
       seen++;
    }
    if(d.reading){
       const p=C.crewVec(d.ship.body).project(v.cam);
       if(Math.abs(p.x)>1||p.z>1)out++;
    }
 });
 assert.ok(seen>6);
 assert.ok(out<24);
 assert.equal(d.rooms,15);
 C.crewFlightOut(q);C.crewShowActors(v,q);
 assert.equal(v.library.root.visible,false);
 C.crewCloseStage(v);
});

function indexRoute(role,city=true,level=1,observe=()=>{}){
 const q=launch(role,city,level,2),f=q.plane,s=f.sky,d=s.mission;
 const w=d.index;
 const input=[];let armed=false;
 const phases=new Set(),moves=new Set();
 const end=23200;
 for(let t=0;t<end&&q.plane&&!d.finish;t++){
    const a=lead(q),cue=C.crewDefenseCue(f,a);
    if(cue?.ready&&!armed)input.push([q.t+24,cue.parry?K.use:K.evade]);
    armed=!!cue?.ready;
    const tap=input[0]?.[0]===q.t?input.shift()[1]:0;
    tick(q,{tap,held:K.cut});
    if(d.sent)phases.add(w.act);
    if(w.attack)moves.add(w.attack.kind);
    assert.ok(Number.isFinite(s.stats.power+w.pressure+w.strain));
    for(const o of s.foes)assert.ok(Number.isFinite(o.hp+o.x+o.y+o.z+o.shell));
    for(const b of s.rounds)assert.ok(Number.isFinite(b.power+b.x+b.y+b.z));
    observe(q,t);
 }
 assert.ok(q.plane&&d.finish);
 assert.deepEqual([...phases],[0,1,2]);
 assert.equal(s.foes.length+s.rounds.length,0);
 return {q,s,d,w,moves};
}

test('the Index can be broken on either shore with one pilot and a 200 ms response',()=>{
 const marks=new Set();
 for(const [role,city,level] of [[0,true,1],[5,false,1],[7,false,2],[3,true,0]]){
    const {q,s,d,w,moves}=indexRoute(role,city,level);
    for(const name of moves)marks.add(name);
    assert.ok(s.stats.kills>=7&&s.stats.power>12800);
    assert.ok(w.breaks&&w.deflects);
    assert.ok(d.flags&4);
    const save=C.crewReadRecord(JSON.parse(JSON.stringify(q.book)));
    const row=save.air.night[2][level];
    assert.equal(row.best,d.finish-d.start);
    assert.equal(row.clears,1);
    assert.equal(row.role,role);
    assert.equal(row.returned,d.final.returned);
    assert.ok(save.air.night[0].every((r)=>!r.best));
    assert.ok(save.air.night[1].every((r)=>!r.best));
 }
 for(const name of ['pins','rule','ripple','call','stop'])assert.ok(marks.has(name),name);
});

test('the three target types follow the moving skeleton and all four inserts clear the terrain',()=>{
 let v=null,count=0;
 const frames=new Set(),cuts=new Set();
 const {q}=indexRoute(0,true,1,(q,t)=>{
    if(t%13)return;
    const w=q.plane.sky.mission.index;
    if(!v){v=C.crewStage(q.field,0);C.crewReadyPortrait({q,view:v,book:q.book});}
    C.crewShowActors(v,q);
    C.crewFollow(v,q,13/120,t%2?1.79:.49);
    C.crewFX(v,q);
    const r=v.index;
    if(v.eye.indexCut){
       cuts.add(v.eye.indexCut.act);
       assert.ok(q.field.clip(w.body,v.cam.position,1.41)>.998);
       assert.ok(Math.abs(C.crewVec(w.body).project(v.cam).y)<.319);
    }
    for(const o of w.nodes)if(o.hp){
       frames.add(o.kind);
       const n=o.plate.n;
       const key=o.kind==='clasp'?'clasp'+(n?1:-1):o.kind==='tab'?'tab'+n:'heart';
       const p=r.j[key].getWorldPosition(C.crewV());
       assert.ok(C.crewAirDistance(p,o)<1e-7);
       count++;
    }
 });
 assert.ok(count>320);
 assert.equal(frames.size,3);
 for(let i=0;i<552;i++){
    tick(q,{});
    if(i%13)continue;
    C.crewShowActors(v,q);C.crewFollow(v,q,13/120,1.61);C.crewFX(v,q);
    if(v.eye.indexCut)cuts.add(v.eye.indexCut.act);
 }
 assert.equal(cuts.size,4);
 for(let i=0;i<175;i++)tick(q,{});
 C.crewShowActors(v,q);
 assert.ok(!q.plane.sky.mission.index);
 assert.equal(v.index.mesh.visible,false);
 C.crewCloseStage(v);
});

test('Watermark solves a lateral interception and gives an altitude escape',()=>{
 const q=launch(0,true,1,2),a=lead(q),f=q.plane,w=f.sky.mission.index;
 const p={kind:'ripple',x:a.x+47,y:a.y,z:a.z,r:10,power:26,speed:61,age:0,source:0};
 a.vx=0;a.vy=0;a.vz=29;
 w.hazards.push(p);
 const catchTime=C.crewIndexArrival(a,p,6.13);
 assert.ok(catchTime>0&&catchTime<1);
 assert.ok(Math.abs(Math.hypot(47,a.vz*catchTime)-p.r-p.speed*catchTime-6.13)<1e-6);
 const cue=C.crewIndexDanger(f,a);
 assert.equal(cue.eta,catchTime);
 assert.ok(cue.contact>cue.eta);
 a.y+=11.2;
 assert.equal(C.crewIndexDanger(f,a),null);
 w.wait=340;
 for(let i=0;i<120;i++)C.crewIndexFight(q,f,w,a,[]);
 assert.equal(f.sky.hull,100);assert.ok(p.passed);
});

test('a reflected beam has a finite payload and can break the charging eye',()=>{
 const q=launch(2,true,1,2),a=lead(q),f=q.plane,s=f.sky,d=s.mission;
 d.muster=false;
 C.crewIndexAct(q,f,d,2);C.crewIndexArise(q,f,d);
 const w=d.index,o=w.nodes[0];
 w.turn=1;
 Object.assign(o,{x:a.x,y:a.y+33,z:a.z-45});
 q.field.clip=()=>1;
 C.crewIndexWarn(q,f,w,a,[o]);
 assert.equal(w.attack.kind,'stop');
 f.guard=19;
 C.crewIndexClash(q,f,a,o,39);
 const b=s.rounds.at(-1);
 assert.equal(b.kind,'reflected');
 assert.equal(b.power,39*6.77+73);
 assert.equal(b.target,o.id);
 C.crewAirContact(q,f,b,o);
 assert.ok(Number.isFinite(o.hp+o.shell));
 assert.equal(w.attack,null);
 assert.ok(w.broken>0);
 assert.equal(w.deflects,1);
 assert.equal(s.hull,100);
});
