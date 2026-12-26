import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {yesterdayWalkthrough as solve} from './yesterday-walk.mjs';
const w=boot(),{P,IN,thought:t}=w;
const ticks=n=>{while(n-->0)w.step();};
const reset=(learn=true)=>{
 w.resetRun();w.freshJournal();
 if(learn)w.journal.yesterday.star=1;
};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const rewind=(duration=5)=>{
 assert.ok(w.thoughtStart());
 w.thoughtWind(duration);
 const a={...w.thoughtCell(w.thoughtCheck())};
 assert.ok(w.thoughtChoose());
 assert.deepEqual(w.thoughtPose({}),w.thoughtPose({},a));
 assert.equal(a.cam,IN.cam);assert.equal(a.pitch,IN.pitch);
 return a;
};
test('the ninth letter unlocks six seconds on this island, and the gift survives a save but its timeline stays private',()=>{
 reset(false);IN.x=1;ticks(79);
 assert.equal(t.count,0);assert.equal(w.thoughtStart(),false);
 for(let i=0;i<9;i++){
    assert.equal(w.knowsThought(),false);
    assert.ok(w.yesterdayCommit(w.journal.yesterday,solve(w,i).r));
 }
 assert.ok(w.knowsThought());ticks(912);assert.equal(t.count,721);
 rewind(2);assert.ok(t.echo);
 const s=w.unpackJourney(w.packJourney(w.snapshot()));
 assert.ok(s.book.yesterday.star);
 assert.ok(w.loadRecord(s));assert.ok(w.knowsThought());
 assert.equal(t.echo,null);assert.equal(t.count,0);assert.equal(t.active,false);
 ticks(29);assert.ok(w.thoughtStart());
 reset(false);assert.equal(t.count,0);assert.equal(t.active,false);
});
test('the 721 poses cover exactly 6 seconds over repeated wraparound and the cursor never escapes them',()=>{
 reset();IN.x=.3;ticks(2397);
 assert.equal(t.count,721);assert.equal(t.cells.length,721);
 const seen=new Set();
 for(let i=0;i<t.count;i++){
    const a=w.thoughtCell(i);near(a.clock,w.clock-i/120);
    assert.equal(seen.has(a),false);seen.add(a);
 }
 for(const i of [-1,721,.9,NaN,Infinity])assert.equal(w.thoughtCell(i),null);
 assert.ok(w.thoughtStart());w.thoughtWind(Infinity);w.thoughtWind(NaN);
 assert.equal(t.cursor,0);w.thoughtWind(7);assert.equal(t.cursor,720);
 near(w.thoughtCell(720).clock+6,w.clock);
});
test('one hold length selects the same position through the acceleration curve on both clocks',()=>{
 reset();IN.y=.7;ticks(874);
 const before=w.thoughtPose({}),clock=w.clock,head=t.head;
 for(const hz of [12,24,30,40,45,50,60,75,90,120,144,165,240,360,500]){
    for(const span of [.19,.268,.46,1.027,1.77,1.92,2,2.85,4.83]){
       assert.ok(w.thoughtStart());
       let page=0,duration=0;
       const cursor=x=>w.rewindTicks(x,.357,1.7,1.1,2.68);
       const n=Math.ceil(hz*span);
       for(let j=0;j<n;j++){
          const dt=Math.min(1/hz,span-duration);
          page+=cursor(duration+dt)-cursor(duration);
          duration+=dt;w.thoughtWind(dt);
       }
       assert.equal(t.cursor,Math.min(720,w.rewindTicks(span,.27,1.92,.911,1.912)));
       if(span===2)assert.equal(t.cursor,426);
       assert.equal(page,cursor(span));
       ticks(12);
       assert.equal(w.clock,clock);assert.equal(t.head,head);
       assert.deepEqual(w.thoughtPose({}),before);
       w.thoughtCancel();assert.equal(t.active,false);
       assert.deepEqual(w.thoughtPose({}),before);assert.equal(t.echo,null);
    }
 }
});
test('a branch restores the courier only, costs stay paid, fire, mail and weather continue',()=>{
 reset();ticks(178);IN.use=1;ticks(172);
 assert.equal(P.matches,2);assert.ok(w.currents[0].heat>0);
 IN.jump=1;ticks(34);IN.jump=1;ticks(278);
 assert.equal(P.state,'glide');assert.ok(P.y>10);
 const clock=w.clock,hot=w.currents[0].heat;
 const p=w.LETTERS.find(a=>a.id!=='parcel');
 w.STAT.found.push(p.id);P.max+=12.5;P.wet=.19;P.heat=.38;
 w.trip.spent=2;w.trip.barrel={tick:2,side:1,yaw:0};
 const a=rewind();assert.equal(a.state,'ground');
 assert.ok(t.echo.route.some(v=>v.state==='glide'));
 near(w.clock,clock);near(w.currents[0].heat,hot);
 assert.equal(P.matches,2);assert.equal(w.STAT.struck,1);
 near(P.wet,.19);near(P.heat,.38);
 assert.equal(w.trip.spent,2);assert.equal(w.trip.barrel.tick,74);
 assert.equal(P.max,112.5);assert.equal(P.stam,112.5);assert.ok(w.STAT.found.includes(p.id));
 assert.equal(w.STAT.breakLine,true);assert.ok(t.cost>0);
 ticks(125);assert.equal(w.thoughtStart(),false);assert.ok(w.currents[0].heat<hot);
 ticks(16);assert.ok(w.thoughtStart());
});
test('the ghost owns a copy of every abandoned step even after the watch rolls through its slots',()=>{
 reset();IN.x=1;ticks(791);
 const history=Array.from({length:721},(_,i)=>({...w.thoughtCell(720-i)}));
 rewind();const c=t.echo;
 assert.deepEqual(c.route,history);assert.equal(t.count,1);
 assert.ok(!c.route.includes(w.thoughtCell(0)));
 ticks(720);assert.equal(c.tick,720);
 assert.deepEqual(c.route,history);
 assert.equal(t.count,721);assert.equal(t.echo,c);assert.equal(c.met,false);
 ticks(94);assert.equal(t.echo,null);assert.deepEqual(c.route,history);
});
test('two real paths can split, meet and return at most one pleat per copy',()=>{
 reset();IN.x=1;ticks(792);rewind();
 const e=t.echo;IN.x=0;ticks(95);
 assert.equal(e.apart,true);assert.equal(e.met,false);
 P.stam=56;IN.x=1;IN.sprint=true;
 let stamps=0;
 w.onThought(kind=>{if(kind==='met')stamps++;});
 for(let i=0;i<225&&!e.met;i++)w.step();
 assert.equal(e.met,true);assert.equal(stamps,1);assert.ok(t.shine>1);
 near(P.stam,56+12.5-(e.tick-95)*11/120);
 ticks(441);assert.equal(stamps,1);w.onThought(()=>{});
});
test('a climb and a swim can resume in place with their own normals, hand and air state',()=>{
 for(const [key,n,span,name] of [[1,3760,1.5,'climb'],[-1,1100,.84,'swim']]){
    reset();IN.y=key;ticks(n);
    assert.equal(P.state,name);const a=rewind(span);assert.equal(a.state,name);
    for(let i=0;i<42;i++){
       w.step();assert.ok(Number.isFinite(P.x+P.y+P.z));assert.equal(P.state,name);
    }
    assert.equal(w.STAT.falls,0);
 }
});
test('a closing floor or an occupied frame searches both ways, then returns to the original pose',()=>{
 reset();IN.y=.42;ticks(762);
 assert.equal(w.thoughtFits({...w.thoughtCell(),x:NaN}),false);
 assert.equal(w.thoughtFits({...w.thoughtCell(),y:P.y+150}),false);
 let before=w.thoughtPose({});
 assert.ok(w.thoughtStart());w.thoughtWind(2);
 const at=t.cursor;
 for(let j=-5;j<=13;j++)w.thoughtCell(at+j).y-=7;
 assert.equal(w.thoughtCheck(),at-6);
 for(let j=-92;j<=92;j++)w.thoughtCell(at+j).y-=12;
 assert.equal(w.thoughtCheck(),-1);
 assert.equal(w.thoughtChoose(),false);
 assert.deepEqual(w.thoughtPose({}),before);assert.equal(t.echo,null);
 assert.equal(t.active,false);
});
test('an accidental tap, discontinuous position, engaged hands or special activity cannot print a duplicate',()=>{
 reset();ticks(90);assert.ok(w.thoughtStart());
 w.thoughtWind(.012);assert.equal(w.thoughtChoose(),false);
 assert.equal(t.echo,null);assert.equal(t.count,90);
 P.x+=2;assert.equal(w.thoughtStart(),false);assert.equal(t.count,0);
 for(const [object,k,v] of [[P,'on',{}],[P,'carry',{}],[P,'match',2],[P,'burning',1],[P,'fade',1],[P,'state','hang'],
    [w.trip,'wing',{}],[w.trip,'cut',{}],[w.trip,'kind','race'],[w.trip,'kind','postcard']]){
    ticks(40);assert.ok(w.thoughtReady(),k);const original=object[k];object[k]=v;
    assert.equal(w.thoughtStart(),false,k);w.thoughtTick(1/120);
    assert.equal(t.count,0);object[k]=original;
 }
 for(let i=0;i<w.TRIALS.length;i++){
    reset();ticks(45);w.prepareTrial(i);
    assert.equal(w.thoughtReady(),false);assert.equal(w.thoughtStart(),false);
 }
});
test('the clock can cross the two facing pages without replaying transfers, skewing velocity or drawing through rock',()=>{
 reset();assert.ok(w.stampPage());
 Object.assign(P,{x:48,y:w.groundAt(48,40),z:40,yaw:Math.PI/2});IN.cam=P.yaw;
 assert.ok(w.stampPage());IN.y=1;ticks(191);
 const s=w.journal.pages,route=w.STAT.track.length;assert.equal(s.walk,1);
 const a=rewind(),e=t.echo;
 assert.equal(s.walk,1);near(a.clock,1/120);assert.equal(w.STAT.track.length,route);
 const gaps=e.route.filter((p,i)=>i&&w.facingSpan(p,e.route[i-1])>5);
 assert.equal(gaps.length,1);
 IN.y=0;ticks(202);assert.equal(s.walk,1);
 IN.y=1;ticks(192);assert.equal(s.walk,2);
 assert.ok(w.STAT.falls===0);assert.ok(P.z>164);
});
test('only a complete, fastest hidden walk can be the stored encore',()=>{
 reset(false);
 const book=w.journal.yesterday;
 for(let j=0;j<8;j++)w.yesterdayCommit(book,solve(w,j).r);
 assert.equal(book.encore,null);
 const {r}=solve(w,8,{duo:true,pulse:4});
 const late=solve(w,8,{pulse:4,duo:true,delay:20}).r;
 assert.ok(late.q.done>r.q.done);
 w.yesterdayCommit(book,late);w.yesterdayCommit(book,r);
 const expected=w.yesterdayCode(r);
 assert.equal(book.encore,expected);w.yesterdayCommit(book,late);assert.equal(book.encore,expected);
 w.yesterdaySeek(late,218);
 w.yesterdayCommit(book,late);assert.equal(book.encore,expected);
 const s=w.unpackJourney(w.packJourney(w.snapshot()));
 assert.ok(s.book.yesterday.encore);assert.equal(s.book.yesterday.live[8],w.yesterdayCode(late));
 const c=w.yesterdayRestore(w.yesterdayRead(s.book.yesterday.encore));
 assert.ok(c.q.duo);assert.equal(c.q.done,r.q.done);
 assert.deepEqual(w.yesterdayMark(c.q),w.yesterdayMark(r.q));
 for(const invalid of [w.yesterdayCode(late),w.yesterdayCode(solve(w,1).r),expected+'!',null,4,false,'']){
    const other=w.yesterdayBook({...book,encore:invalid});
    assert.equal(other.encore,null);assert.equal(other.star,1);assert.equal(other.done,511);
 }
});
