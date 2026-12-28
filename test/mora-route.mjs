// A complete flight under normal 120 Hz control. The courier never
// warps, refills a resource or edits a flag to get into the encounter.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {toIsland} from './high-post-route.mjs';
import {advance,use,runMail} from './high-mail-route.mjs';

export function openNight(w,options={}){
 runMail(w,options);
 toIsland(w,0,options);advance(w,86);
 assert.equal(w.highLog().marks,7);
 assert.ok(w.highFeet()===w.highPost);
 for(const line of w.moraWords){
    use(w);assert.deepEqual(w.highRead(),line);
 }
 use(w);
 assert.equal(w.inMora(),true);
 assert.equal(w.trip.high.game.state,'rise');
}
// Drive the boots relative to the clock face. A visible warning is
// enough to clear either wave. Steer towards an empty patch in a shower.
export function nightHands(w,opt={}){
 const {trip,IN,P}=w,g=trip.high.game;
 IN.x=IN.y=IN.jump=IN.grab=IN.sunbow=0;
 const r=trip.road,p=w.moraLocal();
 const walk=(x,v,s=.4)=>{
    const d=Math.hypot(x,v);
    if(d>s){const len=Math.max(1.06,d);IN.x=x/len;IN.y=v/len;}
 };
 if(g.state==='won'||g.state==='fall')return;
 if(g.state==='rise'||g.state==='shift'){IN.grab=+(opt.skip&&g.age>62);return;}
 const a=w.moraWarning(g),move=w.moraFigure(g);
 let shoot=true;
 if(g.state==='battle'){
    if(a&&!a.high&&P.state==='ground'&&a.until<=55&&a.until>12)IN.jump=1;
    if(a?.high&&a.until<23&&!g.cut){IN.grab=1;shoot=false;}
    if(g.marks.length&&!opt.still){
       if(move==='dive'){
          const dx=p.x-g.marks[0].x;
          if(g.age<315&&Math.abs(dx)<4.12)IN.x=g.marks[0].x>0?-1:1;
       }else{
          const alive=g.marks.filter(m=>m.land>g.age);
          if(alive.some(m=>Math.hypot(m.x-P.x,m.z-P.z)<m.r+.83)){
             let best=-Infinity,aim;
             for(let j=0;j<16;j++){
                const angle=j*Math.PI/8,x=Math.cos(angle),v=Math.sin(angle);
                const q=w.moraPoint(p.x+x*4.38,0,p.v+v*4.38);
                const d=Math.min(...alive.map(m=>Math.hypot(q.x-m.x,q.z-m.z)-m.r));
                const score=d-.26*Math.hypot(p.x+x*4.38,p.v+v*4.38);
                if(score>best){best=score;aim={x,v};}
             }
             IN.x=aim.x;IN.y=aim.v;
          }
       }
    }
 }else if(g.state==='open'&&!opt.bowOnly){
    if(g.age>=95&&!g.cut&&!g.struck){
       const q=w.moraCore(g);
       if(Math.hypot(q.x-P.x,q.y-P.y-1.224,q.z-P.z)<4.35){
          IN.grab=1;shoot=false;
       }else walk(g.land.x-p.x,g.land.v-.94-p.v);
    }
 }else if(g.state==='lens'){
    const m=w.moraSeal(g);
    walk(m.dx,m.dv,.37);
    shoot=m.aligned&&Math.hypot(m.dx,m.dv)<.61;
 }
 const draw=opt.draw||74;
 if(shoot&&!g.cool&&w.moraCanBow(g))IN.sunbow=+(!r?.held||r.bow<draw/120);
}
export function playNight(w,opt={}){
 const notes=[],wounds=[],stages=new Set();
 let t=0,reloads=0;
 const details=(g)=>[t,g.state,g.phase,g.hp,g.life,g.cycle,g.age,g.shots,g.parries,g.active];
 w.onHigh((k,p,g)=>{
    if(k==='mora-hurt')wounds.push(details(g));
    if(k==='breaker'||k==='pierce'||k==='return'||k==='glass-miss'||k.startsWith('mora'))notes.push([k,...details(g)]);
 });
 const stride=opt.frames||2;
 for(;t<120*220&&w.inMora();t+=stride){
    const g=w.trip.high.game;
    if(g.state==='won'||g.state==='fall')break;
    stages.add(g.phase+'-'+g.state);
    if(opt.reload&&t&&t%opt.reload<stride){
       const s=w.unpackJourney(w.packJourney(w.snapshot()));
       assert.ok(s?.flight.high?.game,'cannot write '+details(g));
       assert.equal(w.loadRecord(s),true);
       assert.ok(w.inMora(),'cannot read '+details(g));
       reloads++;
    }
    nightHands(w,opt);advance(w,stride);
 }
 w.onHigh(()=>{});
 const final=w.trip.high?.game;
 if(final?.state!=='won'||!w.highLog().mora?.wins){
    console.error([final&&details(final),notes.slice(-10),wounds,w.P.state,w.moraLocal()]);
    assert.fail('Mora did not make it home');
 }
 return {t,final,notes,wounds,stages,reloads};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),n=+(process.argv[2]||3);
 let best=1e9,worst=0,hurt=0,clear=0,parries=0,reloads=0;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    try{
       const options={day,time:i*429.21%3611,frames:[1,2,4,8][i%4],beat:i%3!==1,print:i%7===0};
       openNight(w,options);
       const r=playNight(w,{...options,draw:[76,89,98,67][i%4],skip:i%3===1,
         reload:process.argv.includes('--reload')&&!options.print?317:0});
       best=Math.min(best,r.final.active);worst=Math.max(worst,r.final.active);
       hurt+=r.wounds.length;clear+=+r.final.clean;parries+=r.final.parries;reloads+=r.reloads;
       if(n<10)console.log(day,r.final.active/120,r.final.shots,r.final.parries,r.wounds.length,r.notes.filter(n=>n[0]==='breaker').length);
    }catch(err){console.error(day);throw err;}
 }
 console.log({n,best:best/120,worst:worst/120,hurt,clear,parries,reloads});
}
