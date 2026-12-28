/* Walk all the way from the first print, using ordinary inputs. The
   courier has no party, letters, guardian gifts or weather override. */
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';

export function dialWalk(w){
 const {P,IN}=w;
 for(let i=0;i<1060&&!w.noonNear();i++){
    const dx=w.noonDial.x-P.x,dz=w.noonDial.z-P.z,d=Math.hypot(dx,dz)||1;
    IN.x=dx/d;IN.y=-dz/d;IN.sprint=true;
    w.step();
 }
 Object.assign(IN,{x:0,y:0,sprint:false});
 assert.ok(w.noonNear(),'the walk to the dial was blocked');
}
export function postNoon(w){
 const {P,trip}=w;
 const before=structuredClone(trip.noon);
 const pos=[P.x,P.y,P.z,P.yaw,P.state,P.vx,P.vy,P.vz,P.stun,P.stam,trip.beat,trip.beaten];
 const packet=w.packJourney(w.snapshot());
 assert.ok(packet&&w.loadRecord(w.unpackJourney(packet)));
 assert.deepEqual(trip.noon,before);
 assert.deepEqual([P.x,P.y,P.z,P.yaw,P.state,P.vx,P.vy,P.vz,P.stun,P.stam,trip.beat,trip.beaten],pos);
}
export function lionRoute(day,level=1,interval=0,style=0){
 const w=boot(day),{IN,P,trip}=w;
 dialWalk(w);
 assert.ok(w.startNoon(level));
 let letters=0,flight=0;
 const heard=new Set(),moves=new Set();
 w.onNoon((e,n,m)=>{heard.add(e);if(e==='cast')moves.add(m.kind);});
 let i=0;
 for(;i<120*135&&!w.noonEnded(trip.noon);i++){
    const n=trip.noon,d=w.noonThreat(n);
    const cadence=.711+.053*Math.sin(style*7+i*.01);
    IN.nock=+(n.bow<cadence);
    if(d&&d.eta<=.103&&d.eta>=-.029)IN.wing=1;
    if(w.noonCrown(n)&&n.act<2)IN.gust=1;
    if(P.state==='glide'){
       if(!trip.beaten&&P.airT>.4)IN.grab=1;
       flight++;
       if(P.airT>1.39&&(P.vy<1||P.y-w.noonCoast(P.x,P.z)>7))IN.drop=1;
    }
    w.step();
    if(interval&&i%interval===19&&!w.noonEnded(trip.noon)){
       postNoon(w);letters++;
    }
 }
 const n=trip.noon;
 assert.equal(n.scene,'won',day+' '+level+' '+n.wrong+' act '+(n.act+1)+' · '+n.life);
 assert.ok(flight>120&&n.stats.beats>0&&n.stats.parries>0&&n.stats.high>0&&n.stats.storms>0);
 assert.ok(!w.journal.sea.stations.length&&!w.STAT.found.length&&!w.STAT.done);
 const race=w.hourFinish(n),paper=w.noonPrintPack(race);
 assert.ok(race&&paper);
 assert.equal(race.ticks,Math.round(n.seconds*120));
 assert.deepEqual(w.noonPrintRead(paper),race);
 const record=w.journal.noon.bests[level];
 assert.ok(record.time===n.seconds&&record.medals&1);
 assert.equal(w.journal.noon.wins,1);
 w.closeNoon();
 assert.ok(!trip.beat&&!trip.beaten);
 assert.ok(!w.snapshot().noon);
 const book=w.packJourney(w.snapshot());
 assert.ok(book&&w.loadRecord(w.unpackJourney(book)));
 assert.deepEqual(w.journal.noon.bests[level],record);
 assert.equal(w.journal.noon.wins,1);
 return {n,i,flight,letters,moves,heard,trail:w.STAT.track};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const count=Number(process.argv[2]||12),moves=new Set();
 let beats=0,letters=0,clean=0;
 const start=performance.now();
 for(let i=0;i<count;i++){
    const date=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    const a=lionRoute(date,1,961+i%531,i);
    for(const m of a.moves)moves.add(m);
    letters+=a.letters;beats+=a.n.stats.beats;clean+=+!a.n.stats.hurt;
    if(i%51===50)console.log(date+' · '+(i+1)+' crossings');
 }
 console.log('Oriel · '+count+' routes · '+beats+' wingbeats · '+letters+' archive reloads · '+clean+' clean · '+moves.size+' attacks · '+((performance.now()-start)/1000).toFixed(2)+' s');
}
