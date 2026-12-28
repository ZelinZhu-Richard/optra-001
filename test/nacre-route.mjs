// Follow the distress call from a real delivery. Attack inputs know the
// telegraphed move and its beat, not the unexposed state of the anchor.
import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {home} from './supper-route.mjs';
import {launch,travel,scatter} from './mora-roam-route.mjs';
import {advance,use} from './high-mail-route.mjs';

export function answerBell(w){
 w.trip.focus=w.nacreSite.id;
 if(!w.freeMora())launch(w);
 if(!w.freeMora().leg)use(w);
 for(let i=0;i<3700&&!w.nacreFight();i++)w.step();
 assert.equal(w.nacreFight()?.state,'rise');
}
export function nacreKeys(w,g,opts={}){
 const k=w.IN,q=w.nacreAttack(g);
 k.x=k.y=k.grab=k.jump=k.sunbow=k.sunTap=0;
 if(g.state==='rise'){k.grab=+!!opts.skip;return;}
 if(g.state==='fight'&&q.left>0){
    if(q.move==='hook'&&q.left===(opts.guard??17))k.grab=1;
    if(q.move==='low'&&q.left===(opts.lift??74))k.jump=1;
    if(q.move==='high'&&q.left<=(opts.early??78))k.y=-1;
    if(q.move==='left'&&q.left<=(opts.early??78))k.x=-1;
    if(q.move==='right'&&q.left<=(opts.early??78))k.x=1;
 }
 if(g.state==='open'&&g.age>(opts.lag??0)&&!g.shot&&(g.held?g.bow<(opts.draw??83)/120:true))k.sunbow=1;
}
export function resumeNacre(w){
 const g=w.nacreFight();
 const before=structuredClone(g);
 const file=w.unpackJourney(w.packJourney(w.snapshot()));
 assert.ok(file?.flight.high?.roam?.nacre,'lost '+JSON.stringify(before));
 assert.ok(w.loadRecord(file));
 if(!before.held)assert.deepEqual(w.nacreFight(),before);
 assert.ok(w.nacreOpen()&&w.nacreFight()&&!w.nacreFight().held);
}
export function saveNacre(w,opts={}){
 const events=[],positions=[];
 let reloads=0,steps=0;
 if(!w.nacreFight())answerBell(w);
 w.onHigh((key,p,g)=>events.push([key,g?.tick]));
 for(;steps<21600;steps++){
    const g=w.nacreFight();
    if(opts.until?.(g))break;
    if(g.state==='free'||g.state==='fall')break;
    nacreKeys(w,g,opts);
    const x=w.P.x,y=w.P.y,z=w.P.z,t=g.tick;
    w.step();
    assert.ok(Math.hypot(x-w.P.x,y-w.P.y,z-w.P.z)<.47);
    if(opts.reload&&!g.held&&(t%opts.reload===0||g.shot&&g.shot.age===w.STEP)){
       resumeNacre(w);reloads++;
    }
    if(opts.trace)positions.push([w.P.x,w.P.y,w.P.z,w.P.vx,w.P.vy,w.P.vz,w.P.yaw,g.tick,g.state,g.lock,g.life]);
 }
 w.onHigh(()=>{});
 const g=w.nacreFight();
 if(!opts.until)assert.equal(g?.state,'free',JSON.stringify({g,events}));
 return {events,reloads,steps,positions,g};
}
export function yearNacre(n=365){
 const w=boot('2027-02-24');
 home(w);const save=w.packJourney(w.snapshot());
 let ticks=0,arrows=0,parries=0,restores=0,first=1e8,last=0;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    assert.ok(w.loadRecord(w.unpackJourney(save)));
    w.setWX(w.makeWeather(day));advance(w,41);
    const a=saveNacre(w,{draw:[72,100,17,112,121][i%5],guard:1+(i*17)%56,
       early:62+i%67,lift:56+i%70,skip:i%8===0,lag:i%48,reload:217});
    assert.equal(a.g.hurt,0);
    assert.equal(w.nacreLog().wins,1);
    assert.ok(w.nacreLog().clear);
    const wins=w.nacreLog().wins;
    ticks+=a.steps;arrows+=a.g.arrows;restores+=a.reloads;parries+=a.g.parries;
    first=Math.min(first,a.g.elapsed);last=Math.max(last,a.g.elapsed);
    if(i%4)use(w);else advance(w,w.nacreFarewell+1);
    assert.ok(!w.nacreFight()&&w.freeMora()&&!w.freeMora().leg);
    assert.equal(w.nacreLog().wins,wins);
    if(i%50===49)console.log(i+1,{arrows,parries,restores});
 }
 return {runs:n,ticks,arrows,parries,restores,first,last};
}
export function yearWake(n){
 const w=boot('2027-02-24');
 home(w);saveNacre(w);use(w);travel(w,w.highPost);
 assert.ok(w.nacreLog().wins);
 let pearls=0;
 w.onHigh(kind=>{if(kind==='pearl')pearls++;});
 const result=scatter(w,n,12660,29353);
 assert.ok(pearls>0);
 return {...result,pearls};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const n=+(process.argv[2]||12);
 console.log(process.argv.includes('--wake')?yearWake(n):yearNacre(n));
}
