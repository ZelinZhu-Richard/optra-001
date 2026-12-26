/* Exercise the same field the artwork samples, then use the controls
   to leave and catch the rising air during a live flight. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';

const w=boot(),{P,IN,STEP}=w;
function newFan(train=false){
 w.resetRun();w.freshJournal();
 Object.assign(w.journal.line,{lights:7,best:[5361,0],wins:1});
 if(train)assert(w.callLine(true,true));
 assert(w.canFan());
}
function reopen(){
 const saved=w.packJourney(w.snapshot());
 assert(w.loadRecord(w.unpackJourney(saved)));
}
test('the fan is earned, never spends a match and cannot stack columns',()=>{
 w.resetRun();w.freshJournal();
 assert(!w.hasFan());IN.fan=1;w.step();assert(!w.trip.firefly);
 newFan();
 const stam=P.stam,matches=P.matches;
 IN.fan=1;w.step();
 const f=w.trip.firefly;
 assert(f);assert.equal(f.tick,0);assert.equal(P.stam,stam-9);
 assert.equal(w.journal.line.flies,1);assert(!w.canFan());
 for(let i=0;i<244;i++){IN.fan=1;w.step();}
 assert.equal(f,w.liveFirefly());assert.equal(w.journal.line.flies,1);
 assert.equal(P.matches,matches);assert.equal(w.STAT.struck,0);
 assert(!P.burning);assert.equal(P.state,'glide');
});
test('volume is conserved, the outer annulus returns the flux and the edge matches ordinary air',()=>{
 const f={x:0,y:0,z:0,dx:11,dz:-4,wx:.1,wz:-.3,spin:1,tick:143};
 const q=w.fireflyAxis(f),R=w.fireflyRadius,N=12000;
 function sample(x,y,z){
    const o={x:3.8,z:1.77,lift:0,fire:0,hot:0};
    w.fanAir(f,q.x+x,y,q.z+z,o);
    return o;
 }
 let peak=0,balance=0;
 for(const y of [-2,.4,4.45,6,11.97,13,15.76,19,22,26,30.3]){
    const h=.00003;
    let flux=0;
    for(let j=0;j<N;j++){
       const r=(j+.5)/N*R;
       flux+=sample(r,y,0).lift*r*(R/N)*2*Math.PI;
    }
    assert(sample(0,y,0).lift>0);
    assert(sample(R*.63,y,0).lift<0);
    assert(Math.abs(sample(R/Math.sqrt(5),y,0).lift)<1e-12);
    for(let i=-18;i<19;i++)for(let j=-13;j<14;j++){
       const x=i*.676,z=j*.533;
       const div=((sample(x+h,y,z).x-sample(x-h,y,z).x)+
          (sample(x,y+h,z).lift-sample(x,y-h,z).lift)+
          (sample(x,y,z+h).z-sample(x,y,z-h).z))/(h*2);
       peak=Math.max(peak,Math.abs(div));
    }
    balance=Math.max(balance,Math.abs(flux));
 }
 for(const [x,y,z] of [[R+.01,7,0],[0,5,R+.01],[0,31,0],[0,-4,0]]){
    assert.deepEqual(sample(x,y,z),{x:3.8,z:1.77,lift:0,fire:0,hot:0});
 }
 assert.equal(sample(0,8,0).hot,0);assert.equal(sample(0,8,0).fire,0);
 assert(peak<2e-8,'peak divergence '+peak);assert(balance<1e-5,'unbalanced flux '+balance);
});
test('the axis travels at the derivative of the displacement and fades into the prevailing wind',()=>{
 const f={x:-19,y:31,z:17,dx:13,dz:-9,wx:1,wz:-.9,spin:-1,tick:113};
 const h=.00001;
 for(let t=0;t<8;t+=.026){
    const a=w.fireflyAxis(f,{},t-h),b=w.fireflyAxis(f,{},t+h),c=w.fireflyAxis(f,{},t);
    assert(Math.abs((b.x-a.x)/(2*h)-c.dx)<1e-8);
    assert(Math.abs((b.z-a.z)/(2*h)-c.dz)<1e-8);
    assert(c.power>=0&&c.power<=1);
 }
 const end=w.fireflyAxis(f,{},w.fireflyTicks*STEP);
 assert.equal(end.power,0);assert(Math.hypot(end.dx-f.wx,end.dz-f.wz)<.005);
});
test('a moving roof, a deployed wing and a standing start all catch the rising eye',()=>{
 for(let i=0;i<3;i++){
    newFan(i===2);
    if(i===1)Object.assign(P,{y:P.y+12,state:'glide',vx:9,vz:4,vy:-5});
    const y=P.y;
    let peak=0;
    IN.fan=1;
    for(let j=0;j<511;j++){
       w.step();peak=Math.max(peak,P.y-y);
       if(j===45)assert.equal(P.state,'glide');
    }
    assert(peak>[20,18,8][i],'rise '+i+' '+peak);
    assert(w.journal.line.rise>750);
    if(i===2)assert(Math.hypot(w.trip.firefly.dx,w.trip.firefly.dz)>9);
 }
});
test('loose paper rises and falls through the same air without heat or ignition',()=>{
 newFan();
 const t=w.THINGS[0];
 Object.assign(t,{x:P.x+1,y:P.y+.23,z:P.z,nap:0,asleep:true});
 const y=t.y;
 IN.fan=1;let high=0;
 for(let j=0;j<801;j++){
    w.step();high=Math.max(high,t.y-y);
    assert(!t.burning);
    assert.equal(w.STAT.struck,0);
 }
 assert(high>17&&t.y-y<high-6);
});
test('a pilot can leave the eye, turn and regain altitude in the same column',()=>{
 newFan();IN.fan=1;
 let rMax=0,low=Infinity,off=false,best=0;
 for(let j=0;j<770;j++){
    if(j>61&&j<211){IN.x=0;IN.y=-1;}
    w.step();
    const q=w.fireflyAxis(w.trip.firefly),x=q.x-P.x,z=q.z-P.z,dl=Math.hypot(x,z);
    if(j>188){rMax=Math.max(rMax,dl);off||=dl>w.fireflyRadius/Math.sqrt(5);}
    if(off&&j>201){low=Math.min(low,P.y);best=Math.max(best,P.y-low);}
    if(j>=211){
       const s=P.state==='glide'?.294:.15;
       const steer=a=>Math.min(1,Math.max(-1,a/2));
       IN.x=steer(x-s*P.vx);IN.y=steer(-z+s*P.vz);
    }
 }
 assert(off,'turn at '+rMax);assert(best>4,'recovery '+best);
 assert.equal(w.journal.line.flies,1);assert.equal(P.state,'glide');
});
test('save every frame of the opening hop, then unfold and glide through reloads',()=>{
 for(const start of ['beach','roof','air']){
    newFan(start==='roof');
    if(start==='air'){
       IN.jump=1;
       for(let i=0;i<32;i++)w.step();
       assert.equal(P.state,'air');
    }
    IN.fan=1;
    for(let j=0;j<=551;j++){
       w.step();
       if(j>33&&![60,120,201,360,551].includes(j))continue;
       const f={...w.trip.firefly},p={...P};
       reopen();
       const label=start+' '+j;
       assert.deepEqual(w.trip.firefly,f,label);
       for(const k of ['x','y','z','vx','vy','vz','stam','state'])assert.equal(P[k],p[k],label+' '+k);
       if(P.state==='air')assert(Math.abs(P.airT-p.airT)<1e-8,label+' air '+P.airT+' vs '+p.airT);
       if(j===31)assert.equal(P.state,'glide');
       assert.equal(w.journal.line.flies,1);
    }
 }
});
test('recharging requires a continuous landing and keeps partial progress on reload',()=>{
 newFan();IN.fan=1;
 for(let i=0;i<=w.fireflyTicks;i++)w.step();
 assert.equal(w.liveFirefly(),null);
 assert(!w.canFan());assert.equal(P.state,'glide');assert.equal(w.trip.firefly.rest,0);
 let n=0;
 while(w.trip.firefly.rest<28&&n++<5000)w.step();
 assert.equal(w.trip.firefly.rest,28);
 reopen();assert.equal(w.trip.firefly.rest,28);
 w.step();assert.equal(w.trip.firefly.rest,29);
 assert.equal(P.state,'ground');
 IN.jump=1;
 for(let i=0;i<5;i++)w.step();
 assert.equal(w.trip.firefly.rest,0);
 for(let i=0;i<500&&w.trip.firefly;i++)w.step();
 assert(w.canFan());IN.fan=1;w.step();
 assert.equal(w.journal.line.flies,2);
});
test('invalid field bounds or a missing win discard the gust without corrupting the save',()=>{
 newFan();IN.fan=1;w.step();
 const bytes=w.packJourney(w.snapshot());
 for(const patch of [{x:914},{y:-90},{spin:0},{dx:2e9},{tick:-1},{tick:1.34},{tick:925},{rest:1},{wz:74}]){
    const s=w.unpackJourney(bytes);
    Object.assign(s.flight.fan,patch);
    assert(w.loadRecord(s));assert(!w.trip.firefly);
 }
 const s=w.unpackJourney(bytes);
 s.book.line.best=[0,0];assert(w.loadRecord(s));
 assert(!w.hasFan());assert(!w.trip.firefly);
});
