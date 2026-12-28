// Play using the real inputs. The only jumps are the takeoff and
// opening the letter. Aim assistance only knows the current flower.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {dialWalk} from './noon-route.mjs';

export function tryRoad(w,options={}){
 const {P,IN,trip}=w;
 if(options.race){
    assert.ok(w.backToStamp(w.noonDial.id,true));
    assert.ok(w.swiftBook().rival);
 }else if(options.print)w.visitRoad();
 else{
    w.resetRun();w.freshJournal();
    w.journal.noon=w.readNoonBook({wins:1,bests:[{time:51}]});
    dialWalk(w);
 }
 if(options.day){
    w.setT(options.time||0);
    w.setWX(w.makeWeather(options.day));
 }
 const held=options.draw??78,history=[],track=[],c={yaw:IN.cam,pitch:IN.pitch,idle:1};
 let tick=0,start=-1,pressed=0,bows=0,beats=0,queued=0,reloads=0;
 w.onRoad((name,b)=>{
    history.push([tick,name,b?.target]);
    if(name==='fire'){if(start<0)start=tick;bows++;}
    if(name==='beat')beats++;
    if(name==='ready')queued++;
 });
 const fail=()=>JSON.stringify({tick,day:options.day,state:P.state,history});
 for(;tick<3100&&(options.race?trip.road?.order!==7:!w.solarFull());tick++){
    const r=trip.road,b=w.solarCurrent(),i=Math.min(bows,6),q=w.solarPlace(i);
    if(options.manual){
       c.yaw=Math.atan2(P.x-q.x,P.z-q.z);c.pitch=0;
    }else if(!(tick%(options.frames||2)))w.solarLook(c,w.STEP*(options.frames||2),false);
    IN.cam=c.yaw;IN.pitch=c.pitch;
    const j=tick-start;
    IN.jump=+(start>=0&&(j===14||j===38));
    IN.grab=+(options.beat!==false&&w.solarFeather()&&r.join>(options.delay??.221));
    IN.y=options.forward||0;
    if(bows<7&&!pressed&&!r?.held&&!r?.wait&&!r?.queued&&(!bows||b&&b.target===bows-1)){
       pressed=held;
    }
    IN.sunbow=+(pressed>0);
    if(pressed)pressed--;
    w.step();
    const active=trip.road;
    if(options.trace)track.push([P.x,P.y,P.z,P.vx,P.vy,P.vz,P.stam,P.state,trip.beat,active?.ride,active?.order]);
    if(![P.x,P.y,P.z,P.stam].every(Number.isFinite))assert.fail(fail());
    options.observe?.(w,tick,history);
    if(options.reload&&active?.id&&!active.held&&!IN.sunbow&&(tick%options.reload===0||active.queued&&active.join<.75&&!active.boost)){
       const packet=w.packJourney(w.snapshot()),read=w.unpackJourney(packet);
       assert.ok(read?.flight.road,'missing flight '+fail());
       assert.ok(w.loadRecord(read)&&trip.road,'missing road '+fail());
       IN.cam=c.yaw;IN.pitch=c.pitch;
       reloads++;
    }
    if(tick>300&&P.state==='ground')break;
 }
 const stats=w.journal.road;
 w.onRoad(()=>{});
 assert.equal(stats?.mask,127,fail());
 assert.equal(stats.best,7,fail());
 if(options.race){
    assert.ok(trip.road?.finish>0,fail());
    assert.equal(stats.time,Math.min(w.swiftBook().rival.end,trip.road.finish),fail());
 }else assert.ok(stats.time>0&&stats.time===trip.road?.finish,fail());
 assert.equal(bows,7,fail());
 return {stats,history,track,bows,beats,queued,reloads};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const n=Number(process.argv[2]||12),w=boot();
 let beats=0,reloads=0,races=0,slowest=0,fastest=Infinity;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    const r=tryRoad(w,{day,time:i*429.21%3611,draw:[84,9,68,124,49][i%5],frames:[1,2,4,8][i%4],
       manual:i%9===4,forward:i%3===1?.46:0,beat:i%4!==1,reload:i%11===7?113:0,print:i%11===0});
    races++;beats+=r.beats;reloads+=r.reloads;
    slowest=Math.max(slowest,r.stats.time);fastest=Math.min(fastest,r.stats.time);
 }
 console.log({races,beats,reloads,fastest:fastest/120,slowest:slowest/120});
}
