// Start at the sundial with an earned bow. Keep the same courier alive
// through the climb, Oriel's message, the archipelago and the return.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {tryRoad} from './sun-road-route.mjs';
import {toIsland} from './high-post-route.mjs';
export const advance=(w,n=1)=>{for(let i=0;i<n;i++)w.step();};
export const use=w=>{w.IN.grab=1;advance(w,2);};
export function takeLetter(w,options={}){
 tryRoad(w,options);
 toIsland(w,0,{fromGate:true});advance(w,90);
 for(const line of w.highLetters){
    use(w);
    assert.deepEqual(w.highRead(),line);
 }
 use(w);assert.equal(w.highLog()?.letter,true);
}
export function getPeaches(w,opts={}){
 const {trip,IN}=w;
 if(w.highFeet()?.i!==1)toIsland(w,1,opts);
 advance(w,80);
 if(!trip.high?.game)use(w);
 const g=trip.high.game;
 assert.equal(g?.kind,1);
 for(let guard=0;guard<6500&&trip.high?.game;guard++){
    const arm=w.dawnTurns[g.hit];
    const age=g.tick-g.start;
    if(g.delay||!arm)IN.sunbow=0;
    else{
       const [period,peak]=arm;
       const release=peak-(opts.lead??14);
       const elapsed=(age-release+period)%period;
       IN.sunbow=+(elapsed>=period-(opts.draw??77));
    }
    w.step();
 }
 IN.sunbow=0;
 assert.ok(w.highMark(1),'orchard still closed '+JSON.stringify(g));
 assert.equal(g.hit,6);
 assert.deepEqual(w.highRead(),w.highFragments[0]);
 use(w);
 return g;
}
export function runMail(w,options={}){
 takeLetter(w,options);
 const g=getPeaches(w,options);
 assert.equal(g.shots,6);
 const glass=standInGlass(w,{...options,stride:options.frames||4,save:!options.print});
 assert.equal(glass.g.bright,7);
 const bells=soundBells(w,{...options,save:!options.print});
 assert.equal(bells.g.misses,0);
 return {peaches:g.white,ticks:g.tick,bells:bells.g.bright,reloads:bells.saves};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const n=Number(process.argv[2]||6),w=boot();
 let white=0,fast=Infinity,slow=0,chimes=0,reloads=0;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    try{
       const q=runMail(w,{day,time:i*429.21%3611,draw:[84,9,68,124,49][i%5],frames:[1,2,4,8][i%4],
          print:i%13===0,beat:i%3!==1,lead:[3,19,15,32,21][i%5]});
       white+=q.peaches;chimes+=q.bells;reloads+=q.reloads;fast=Math.min(fast,q.ticks);slow=Math.max(slow,q.ticks);
    }catch(e){console.error(day);throw e;}
 }
 console.log({days:n,white,chimes,reloads,fast:fast/120,slow:slow/120});
}

export function standInGlass(w,opts={}){
 const {trip,IN}=w;
 if(w.highFeet()?.i!==2)toIsland(w,2,opts);
 advance(w,101);
 if(!trip.high.game)use(w);
 let g=trip.high.game;
 assert.ok(w.inQuayGlass());
 const step=opts.stride||4;
 const turns=[];
 for(let guard=0;guard<3200&&w.inQuayGlass();guard+=step){
    const r=w.quayState(g);
    const x=Math.abs(r.dx),z=Math.abs(r.dz);
    IN.cam=opts.cam??1.315;
    IN.x=IN.y=0;
    if(g.glued){
       if(opts.save&&g.glued>42&&!turns.includes(g.plate)){
          const s=w.unpackJourney(w.packJourney(w.snapshot()));
          assert.ok(s.flight?.high?.game?.glued,'the window was not saved');
          assert.equal(w.loadRecord(s),true);
          assert.ok(w.inQuayGlass(),'the window was not restored');
          g=w.trip.high.game;turns.push(g.plate);
       }
    }else if(r.exact&&Math.hypot(w.P.vx,w.P.vz)<.45)IN.grab=1;
    else if(!r.exact){
       if(x>z)IN.x=Math.sign(r.dx);
       else IN.y=-Math.sign(r.dz);
    }
    advance(w,step);
 }
 IN.x=IN.y=0;
 assert.equal(w.highMark(2),true,'window still broken '+JSON.stringify([g,w.quayEye()]));
 assert.deepEqual(w.highRead(),w.highFragments[1]);
 use(w);
 return {g,turns};
}

export function soundBells(w,opts={}){
 const {trip,IN,P}=w;
 if(w.highFeet()?.i!==3)toIsland(w,3,opts);
 advance(w,85);
 if(!trip.high.game)use(w);
 let g=trip.high.game;
 assert.ok(w.inBelfry());
 const prior=new Set(),saves=new Set(),pace=opts.frames||2;
 for(let i=0;i<5100&&w.inBelfry();i+=pace){
    const a=w.belfryWave(g),q=a.q;
    if(opts.save&&!saves.has(g.next)&&((g.next%3===0&&P.state==='air'&&a.until<19)||
       (g.next%3===1&&g.wait&&g.wait<=34)||(g.next%3===2&&a.q.high&&g.cut>=6&&!g.wait))){
       const s=w.unpackJourney(w.packJourney(w.snapshot()));
       assert.ok(s.flight?.high?.game,'clock not saved '+JSON.stringify([g,P.state,P.y]));
       assert.ok(w.loadRecord(s));assert.ok(w.inBelfry(),'clock gone '+P.state+' '+g.next+' '+P.y);
       assert.deepEqual(trip.high.game,g);
       saves.add(g.next);g=trip.high.game;
    }
    if(!g.wait&&!prior.has(g.next)&&a.until<=(q.high?(opts.counter||21):(opts.jump||57))){
       if(q.high)IN.grab=1;
       else IN.jump=1;
       prior.add(g.next);
    }
    advance(w,pace);
 }
 assert.equal(w.highMark(3),true,'no chime '+JSON.stringify([g,P.state,P.y,P.x,P.z]));
 assert.deepEqual(w.highRead(),w.highFragments[2]);
 use(w);
 return {g,saves:saves.size};
}
