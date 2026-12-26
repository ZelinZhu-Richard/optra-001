import {boot} from './core.mjs';
import {chaseSeals,turnRound} from './endless-route.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
const w=boot(),L=w.TURN_SPAN;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const near=(a,b,t)=>assert(Math.abs(a-b)<t,a+' vs '+b+' (limit '+t+')');
test('One turn swaps both axes. Two restore the point and orientation, including across the seam',()=>{
 let max=0;
 for(let j=-4000;j<4000;j++){
    const s=j*L/880,x=Math.cos(j*.019)*w.TURN_EDGE,h=Math.sin(j*.72)*74;
    const a=w.turnWorld(s,x,h),b=w.turnWorld(s+L,-x,-h),c=w.turnWorld(s+2*L,x,h);
    const p=w.fromCurl(a,s+L*.498),q=w.fromCurl(b,s+L);
    assert(Math.max(gap(a,b),gap(a,c))<1e-9);
    assert(Math.hypot(a.y,a.z)>20);
    max=Math.max(max,Math.abs(p.s-s),Math.abs(p.x-x),Math.abs(p.h-h),
       Math.abs(s+L-q.s),Math.abs(q.x+x),Math.abs(q.h+h));
    const ea=w.turnCourse(s),eb=w.turnCourse(s+L),ec=w.turnCourse(s+2*L);
    near(ea.x,-eb.x,1e-9);near(ea.sx,-eb.sx,1e-9);
    near(ea.h,ec.h,1e-9);near(ea.sh,ec.sh,1e-9);
 }
 assert(max<1e-9);
});
test('The tangent of an arbitrary flight agrees with a central difference in 3D',()=>{
 for(let i=0;i<5027;i++){
    const s=2*L*i/5027,x=62*Math.sin(7*s),h=55+44*Math.cos(s);
    const frame=w.curlFrame(s),du=Math.sin(s),dv=Math.cos(s)*.81,u=23*Math.cos(.9*s),v=13*Math.sin(.5*s);
    const rate=w.turnAdvance(frame,x,h,du,dv,u,v,53);
    const dx=u+du*rate,dh=v+dv*rate;
    const vel=w.twistVelocity(frame,x,h,rate,dx,dh);
    assert(rate>0);
    near(Math.hypot(vel.x,vel.y,vel.z),53,1e-10);
    const dt=.0001;
    const a=w.turnWorld(s-rate*dt,x-dx*dt,h-dh*dt),b=w.turnWorld(s+rate*dt,x+dx*dt,h+dh*dt);
    for(const k of ['x','y','z'])near((b[k]-a[k])/(2*dt),vel[k],4e-7);
 }
});
test('Mountain and seabed meet back to back along their normals',()=>{
 for(let j=0;j<28000;j++){
    const s=1.84371*j,x=Math.sin(s*27.193)*162;
    const a=w.turnGround(s,x),b=w.turnGround(s+L,-x);
    near(a+b,2*w.TURN_SKIN,1e-7);
    near(gap(w.turnWorld(s,x,a),w.turnWorld(s+L,-x,b)),2*w.TURN_SKIN,1e-7);
 }
});
test('The two-key pilot can collect all six pairs. Accurate steering can gild all twelve',()=>{
 const breeze=turnRound(w,221,0),gale=turnRound(w,221,1);
 for(const {r:{q}} of [breeze,gale]){
    assert.equal(q.hits,12);assert.equal(q.both,6);assert.equal(q.spent,13);
    assert.equal(q.high,12);assert.equal(w.twinnedStamps(q),63);
 }
 assert.equal(gale.r.q.gilt,12);assert(breeze.r.q.time>gale.r.q.time);
 const idle=turnRound(w,221,0,{hand:()=>w.twinWord()});
 assert(idle.r.q.both<3);assert(idle.r.q.score<breeze.r.q.score);
 const other=turnRound(w,221,0,{hand:q=>w.twinWord({slow:q.s>=L})});
 const track=idle.r;
 for(let j=0;j<100;j++){
    const s=L*(1+j/100);
    const a=w.matchTrace(track,s,true),b=w.matchTrace(other.r,s,true);
    assert.deepEqual(a,b);
 }
});
test('The slowest hard turn finishes in time, the fastest cannot skip a stamp',()=>{
 for(let k=0;k<4;k++){
    const r=turnRound(w,k*349,1,{hand:q=>w.twinWord({x:k===3?(q.tick&8?-1:1):1,h:-1,
     slow:k===0||k===2&&q.tick%53>27,boost:k>0})});
    assert.equal(r.r.q.next,12);assert(r.tick<w.TURN_LIMIT);
    for(let i=1;i<12;i++)assert(r.r.q.marks[i].time>r.r.q.marks[i-1].time);
 }
});
test('The left and right halves of a run meet after exporting the courier’s journal',()=>{
 const r=w.openTurn(47151,1);
 while(r.q.s<1.2*L)w.writeTurn(r,chaseSeals(w,r.q));
 const mid=r.q.tick;
 w.journal.turn={live:w.turnCode(r),best:[null,null]};
 const v=boot('2027-01-26'),text=w.packJourney(w.snapshot());
 assert(v.loadRecord(v.unpackJourney(text)));
 const fork=v.unpackTurn(v.journal.turn.live);
 assert.deepEqual(fork.q,r.q);
 while(!w.twinDone(r.q)){
    const c=chaseSeals(w,r.q);
    w.writeTurn(r,c);v.writeTurn(fork,c);
 }
 assert.deepEqual(r.q,fork.q);assert.deepEqual(r.track,fork.track);
 assert(v.noteTurn(fork));assert(!v.journal.turn.live);
 assert(!v.noteTurn(fork));assert.deepEqual(v.turnSummary(v.journal.turn.best[1]).score,r.q.score);
 const other=v.forkTurn(fork,mid);
 assert.deepEqual(other.q,w.readTurn(r,mid));
 while(v.writeTurn(other,v.twinWord())){}
 assert(other.q.both<fork.q.both);
 assert(!v.noteTurn(other));assert.deepEqual(r.q,fork.q);
 assert(!v.forkTurn(fork,fork.q.tick));
});
test('Bad runs, reserved directions and trailing control words cannot open a flight',()=>{
 const q=w.openTurn(7741,1);
 for(let j=0;j<650;j++)w.writeTurn(q,w.twinWord({x:j/650}));
 const t=w.sealTurn(q);
 for(let i=0;i<t.length;i++){
    const bytes=t.slice();bytes[i]^=1;
    assert.equal(w.decodeTurn(bytes),null);
 }
 const edit=bytes=>{
    const n=bytes.length-4;new DataView(bytes.buffer).setUint32(n,w.cardCrc(bytes,0,n));
    assert.equal(w.decodeTurn(bytes),null);
 };
 for(const i of [6,7,8,9]){
    const a=t.slice();a[i]=255;edit(a);
 }
 const c=turnRound(w,73,0).r;
 const a=w.sealTurn(c);a[a.length-7]++;const data=new DataView(a.buffer);data.setUint16(6,c.q.tick+1,true);edit(a);
 assert.equal(w.checkTurns({live:w.turnCode(c),best:['',w.turnCode(c)]}),null);
 assert.equal(w.unpackTurn('ab'.repeat(57000)),null);
});

test('Stamps lie on the guide and face along the fold, from the flat opening to a closed loop',()=>{
 const dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;
 const q=w.twinPilot(1281);
 for(const g of q.gates){
    const p=w.stampThread(q,g.s);
    near(p.x,g.x,1e-12);near(p.h,g.h,1e-12);
    const s=w.ribbonS(g.s),back=!!w.ribbonFace(g.s);
    const flat=w.foldedStamp(g.s,g.x,g.h,0);
    near(flat.point.x,back?-g.h:g.h,1e-9);
    near(flat.point.z,s,1e-9);
    near(flat.point.y,w.TURN_R+(back?-g.x:g.x),1e-9);
    const end=w.foldedStamp(g.s,g.x,g.h,1);
    near(gap(end.point,w.turnWorld(g.s,g.x,g.h)),0,1e-9);
    for(const a of [0,.00001,.31,.75,.999,1]){
       const frame=w.foldedStamp(g.s,g.x,g.h,a);
       const {right,up,aft,point}=frame;
       near(dot(right,up),0,1e-10);near(dot(aft,right),0,1e-10);
       near(dot(aft,up),0,1e-10);
       const x=w.paperCurl(s,g.x+1,g.h,a,back),y=w.paperCurl(s,g.x,g.h+1,a,back);
       for(const k of ['x','y','z']){
          near(x[k]-point[k],right[k],1e-9);
          near(y[k]-point[k],up[k],1e-9);
       }
    }
 }
});
test('The boom clears the folded terrain through both transitions at portrait and wide aspects',()=>{
 const q=w.twinPilot(63),k={};
 let min=1e4;
 for(let s=0;s<=w.TURN_LENGTH;s++){
    q.s=s;
    const c=w.turnCourse(s);
    for(const u of [-23,0,23])for(const h of [-10.3,10.3]){
       q.x=c.x+(q.dx=u);q.h=c.h+(q.dh=h);
       for(const a of [.375,.45,.61,1.5,2.8]){
          const b=w.twinBoom(q,a),pos=w.fromCurl(b.eye,s,k);
          min=Math.min(min,pos.h-w.turnGround(pos.s,pos.x));
          near(Math.hypot(b.up.x,b.up.y,b.up.z),1,1e-8);
          assert(b.fov>60&&b.fov<82);
       }
    }
 }
 assert(min>28,'Boom height '+min);
});
test('The koi keeps the same bone lengths under the mountain and above the village',()=>{
 let err=0,m=1000,o=[];
 for(let s=1200;s<2667;s+=.3){
    const t=s/33+Math.cos(s);
    const a=w.marbleSpine(s,t,o);
    assert.equal(a.length,w.finJoints);
    for(let j=0;j<a.length;j++){
       const p=a[j],q=a[j-1];
       if(j)err=Math.max(err,Math.abs(gap(p,q)-w.finSpacing));
       if(Math.abs(p.s-s)>44)continue;
       const c=w.turnCourse(p.s);
       m=Math.min(m,Math.hypot(Math.max(0,Math.abs(c.x-p.xLocal)-23),Math.max(0,Math.abs(c.h-p.hLocal)-10.3)));
    }
 }
 assert(m>16);
 assert(err<.001);
});

test('Crossing forecast includes an immediate roll, braking and full stick without advancing the live pilot',()=>{
 let seen=0;
 for(const level of [0,1])for(const seed of [335,8279,63513]){
    const r=w.letterLesson(seed,level);
    assert.equal(r.q.gilt,12);
    for(const m of r.q.marks){
       for(const seconds of [.08,.7,1,1.45,1.71]){
          const q=w.readTurn(r,(m.time-seconds)/w.TURN_TICK);
          const before=structuredClone(q);
          for(const hand of [{},{slow:true},{x:-1,h:1,boost:true},{h:-1,x:1},{x:.84,slow:true,h:-1},{boost:true}]){
             const word=w.twinWord(hand);
             const a=w.turnSight(q,word);
             if(!a?.active)continue;
             const check=structuredClone(before);
             let i=0;
             do{w.turnTick(check,i++?word&32767:word);}while(check.next===q.next&&i<720);
             const hit=check.marks[q.next];
             assert(hit);
             near(hit.time-q.time,a.eta,1e-10);
             near(hit.dx,a.dx,1e-10);near(hit.dh,a.dh,1e-10);
             assert.equal(hit.value===2,a.centre);
             assert.equal(!!hit.value,a.on);
             seen++;
          }
          assert.deepEqual(q,before);
       }
    }
 }
 assert(seen>1250);
});
test('The loose title flight saves a personal best without touching adventure data',()=>{
 const a=boot(),r=a.letterLesson(7762,1);
 const j=structuredClone(a.journal),slot={turn:null};
 assert(a.noteTurn(r,slot));
 assert.deepEqual(a.journal,j);
 assert.equal(a.turnSummary(slot.turn.best[1]).both,6);
 assert(a.checkTurns(slot.turn));
});

test('Only whole flights can travel inside a poster or film. They leave the other media readers alone',()=>{
 const run=w.letterLesson(783,1),tape=w.sealTurn(run);
 const stub=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
 const inside=png=>w.readPaperPng(png,w.filmTapeLimit,w.readPressTape);
 const png=w.stampPng(stub,tape);
 const mp4=new Uint8Array([...w.movieLabel(tape),0,0,0,8,109,111,111,118]);
 assert.deepEqual(inside(png).turn.q,run.q);
 assert.deepEqual(w.readMovieNegative(mp4,w.readPressTape).turn.q,run.q);
 assert.equal(w.readMovieNegative(mp4),null);
 assert.equal(w.readFilmPng(png),null);
 assert.equal(w.readCardPng(png),null);
 assert.equal(inside(w.stampPng(png,tape)),null);
 assert.equal(inside(w.stampPng(stub,w.sealTurn(w.forkTurn(run,1100)))).turn,null);
 assert.equal(w.readTurnMedia(tape.subarray(1)),null);
 const bad=tape.slice();bad[14]^=1;
 assert.equal(inside(w.stampPng(stub,bad)).turn,null);
 for(let j=0;j<mp4.length;j++)assert.equal(w.readMovieNegative(mp4.subarray(0,j),w.readPressTape),null);
});

test('A rival is compared at equal distance, standings use the exact clock and earned pairs',()=>{
 const rival=w.letterLesson(173,0),code=w.turnCode(rival);
 for(let i=0;i<rival.q.tick;i+=17){
    const q=w.readTurn(rival,i);
    near(w.turnLeadAt(q,rival),0,.00048);
    assert.equal(w.turnLeadAt({...q,seed:9432},rival),null);
    assert.equal(w.turnLeadAt({...q,level:1},rival),null);
 }
 assert.equal(w.turnCode(rival),code);
 const q=rival.q,slow={...q,time:q.time+.004};
 assert.equal(w.turnLeadAt(q,rival),0);
 assert.equal(w.raceStanding(q,q),'Dead heat');
 assert.equal(w.raceStanding(q,slow),'Won by under 0.01 s');
 assert.equal(w.raceStanding({...slow,score:q.score+100},q),'Won by 100 pts');
 assert.equal(w.raceStanding({...q,both:5,score:9999},slow),'Lost by 1 pair');
 assert(w.compareTurns(slow,q)<0);
});

test('The moving lens stays over the front of the seam, including in portrait and on the golden reply',()=>{
 const finish=w.letterLesson(56037,0).q;
 const box=w.turnBox(1),path=[];
 const smooth=(a,b,t)=>{
    const k=Math.min(1,Math.max(0,(t-a)/(b-a)));
    return k*k*(3-2*k);
 };
 for(let i=0;i<=320;i++){
    const t=i/64,bones=w.replySpine(t),length=w.replySize(t)*w.finSpacing;
    for(let j=1;j<bones.length;j++)near(gap(bones[j],bones[j-1]),length,.00011);
    path.push(bones);
 }
 for(const aspect of [.375,.55,.85,.917,1,1.32,1.77,2.57]){
    const scale=aspect<.901?Math.max(1.685,1/aspect):Math.max(1,1.58/aspect);
    for(const dx of [-23,0,23])for(const dh of [-10,10]){
       const c=w.turnCourse(finish.s);
       const b=w.twinBoom({...finish,dx,dh,x:c.x+dx,h:c.h+dh},aspect);
       for(const side of [-1,0,1,2]){
          for(let i=0;i<path.length;i++){
             const t=i/64,k=smooth(.51,4.92,t),hero=side===2;
             const spin=hero?.145+.62*Math.sin(k*Math.PI):.092+.506*side+.391*Math.sin(k*Math.PI);
             const tilt=hero?.156+.092*Math.sin(k*Math.PI):.311-.161*side;
             const {eye:e,target:p,up:u}=w.turnCrane(b,box,935*scale,spin,tilt,k,hero?t:0);
             const h=w.fromCurl(e,finish.s);
             if(Math.abs(h.x)<w.TURN_EDGE+6)assert(h.h-w.turnGround(h.s,h.x)>31);
             const along=((p.x-e.x)*u.x+(p.y-e.y)*u.y+(p.z-e.z)*u.z)/gap(e,p);
             assert(Math.abs(along)<.57);
             if(hero)for(const bone of path[i])assert(gap(e,bone)>92);
          }
       }
    }
 }
});

test('A newer bookmark survives an older tab. The fastest complete records merge without granting a rival’s stamps',()=>{
 const a=w.letterLesson(4121,0),b=w.letterLesson(5512,1);
 const active=w.turnCode(w.forkTurn(b,3881)),old=w.turnCode(w.forkTurn(b,3114));
 const rival=w.turnCode(b),best=w.turnCode(a);
 const local=w.checkTurns({live:old,best:[best,null],rival});
 assert.equal(local.rival,rival);
 assert.equal(w.checkTurns({...local,rival:best}).rival,null);
 assert.equal(w.checkTurns({...local,rival:active}).rival,null);
 assert.equal(w.checkTurns({best:[null,null],rival}),null);
 const newer=w.checkTurns({live:active,best:[null,null],rival});
 const {slot,conflict}=w.joinTurnRecords(local,newer,old);
 assert(conflict);assert.equal(slot.live,active);assert.equal(slot.rival,rival);
 assert.equal(slot.best[1],null);assert.equal(slot.best[0],best);
 const owner={turn:local};
 assert(w.noteTurn(b,owner));assert.equal(owner.turn.rival,null);
 const result=w.joinTurnRecords(owner.turn,newer,old);
 assert.equal(result.slot.live,active);
 assert.deepEqual(result.slot.best,[best,rival]);
 const own=w.joinTurnRecords(owner.turn,newer,active);
 assert.equal(own.conflict,false);assert.equal(own.slot.live,null);assert.equal(own.slot.rival,null);
});
