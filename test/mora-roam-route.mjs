// Pick up the pin with an ordinary delivery. Every run begins with real
// coordinates, a release from a stop or a glide, and the same six stamps.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {advance,use} from './high-mail-route.mjs';
import {home} from './supper-route.mjs';

export function launch(w,yaw=w.P.yaw){
 const {IN}=w;
 Object.assign(IN,{x:0,y:0,cam:yaw,sprint:false,grab:0,drop:0,jump:0,sunbow:0,sunTap:0,mora:1});
 w.step();
 assert.ok(w.freeMora(),'no response from Mora at '+[w.P.x,w.P.y,w.P.z,w.P.state]);
 assert.equal(w.freeMora().tick,1);
}
export function recall(w){
 const {P,trip}=w;
 const live=()=>[P.x,P.y,P.z,P.vx,P.vy,P.vz,P.yaw,P.stam,P.airT,P.speed,P.state,trip.focus,{...w.freeMora()}];
 const copy=live();
 const file=w.unpackJourney(w.packJourney(w.snapshot()));
 assert.ok(file?.flight?.high?.roam,'ride missing '+JSON.stringify(copy));
 assert.equal(w.loadRecord(file),true);
 assert.deepEqual(live(),copy);
}
export function travel(w,goal,interval=0){
 const {P,trip}=w;
 trip.focus=goal.id;
 if(!w.freeMora())launch(w);
 use(w);
 const stages=new Set();
 let saves=0,t=0;
 for(;w.freeMora()&&t<3500;t++){
    const a=w.freeMora();
    assert.equal(a.port,w.moraPorts().indexOf(goal),'wrong destination at '+[P.x,P.y,P.z,t]);
    stages.add(a.leg);
    if(interval&&t%interval===0){recall(w);saves++;}
    const x=P.x,y=P.y,z=P.z;
    w.step();
    assert.ok(Math.hypot(P.x-x,P.y-y,P.z-z)<.45);
 }
 advance(w,58);
 assert.equal(P.state,'ground',goal.title+' '+[P.x,P.y,P.z,t]);
 const at=w.moraBerth(goal);
 assert.ok(Math.hypot(P.x-at.x,P.z-at.z,P.y-at.y)<.188,goal.title);
 if(goal===w.noonDial)assert.ok(w.noonNear());
 else assert.equal(w.highFeet(),goal);
 return {t,saves,stages:[...stages]};
}
export function scatter(w,n,span,seed=1757){
 const {P,IN}=w;
 const rnd=()=>{seed=Math.imul(48271,seed)>>>0;return seed/4294967296;};
 const start=w.packJourney(w.snapshot());
 let count=0,closest=Infinity,highest=0,widest=0,travelled=0,fastest=0;
 for(let i=0;i<n;i++){
    const date=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    assert.ok(w.loadRecord(w.unpackJourney(start)));
    advance(w,48);
    if(i%2)travel(w,w.noonDial);
    w.setWX(w.makeWeather(date));w.setT((i*74.23)%3146);
    launch(w,rnd()*2*Math.PI);
    let change=0,idle=0,xIn=0,yIn=0,run=false;
    for(let t=0;t<span;t++){
       if(t===change){
          change+=37+Math.floor(358*rnd());
          xIn=(rnd()-.5)*2;yIn=rnd()<.61?-1:2*rnd()-1;run=rnd()<.34;
          IN.jump=+(rnd()<.52);
       }
       IN.x=xIn;IN.y=yIn;IN.sprint=run;
       const x=P.x,y=P.y,z=P.z;
       w.step();
       const d=Math.hypot(P.x-x,P.y-y,P.z-z);
       idle=d<.0021?idle+1:0;
       const water=w.waterAt(P.x,P.z),edge=Math.hypot(P.x,P.z);
       if(!w.freeMora()||!Number.isFinite(d)||idle>124||P.y<water-.02||P.y<w.groundAt(P.x,P.z)-.08||
          edge>w.moraBorder+.01||P.y>w.moraSky+4||d>.719){
          assert.fail(JSON.stringify({i,date,t,d,water,edge,idle,x,y,z,to:[P.x,P.y,P.z],r:w.freeMora()}));
       }
       closest=Math.min(closest,P.y-water);
       highest=Math.max(highest,P.y);widest=Math.max(widest,edge);
       fastest=Math.max(fastest,d);travelled+=d;
       if(t%977===0){recall(w);count++;}
    }
 }
 return {days:n,ticks:n*span,saves:count,highest,widest,closest,fastest,travelled};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot('2027-03-26');
 home(w);
 const base=w.packJourney(w.snapshot());
 let routes=0,saves=0;
 for(const from of w.moraPorts()){
    assert.ok(w.loadRecord(w.unpackJourney(base)));advance(w,48);
    if(from!==w.highPost)travel(w,from);
    const record=w.packJourney(w.snapshot());
    for(const to of w.moraPorts()){
       if(from===to)continue;
       assert.ok(w.loadRecord(w.unpackJourney(record)));advance(w,48);
       try{
          const r=travel(w,to,117);
          assert.deepEqual(r.stages,[1,2,3]);
          routes++;saves+=r.saves;
       }catch(e){console.error(from.title,'to',to.title);throw e;}
    }
 }
 console.log({routes,saves});
 assert.ok(w.loadRecord(w.unpackJourney(base)));advance(w,48);
 console.log(scatter(w,+(process.argv[2]??15),+(process.argv[3]??12660),+(process.argv[4]??1757)));
}
