/* One uninterrupted crossing, including the hanging parcel and the
   lantern maker's doorstep. Only the duel results are fixtures. */
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {Bot} from './bot.mjs';

export function starWin(w,i){
 const d=w.newDuel(i);
 d.outcome='won';d.b.hp=0;d.real=43.27;
 assert.ok(w.recordDuel(d));
}
export function starBridge(b,delay=41,fast=false){
 const {W:w,P:p,IN:h}=b,post=w.guardiansHome[0];
 b.go(post.x,post.z,{tol:2.51});b.idle(.47);
 assert.equal(w.nearestGuardian(),0);
 assert.equal(w.starCatch(),false);
 if(!w.journal.duels.kite)starWin(w,0);
 const q=w.lineRide;
 assert.equal(w.silkTarget()?.key,0);
 h.cast=1;h.sprint=fast;
 let due=0;
 for(let j=0;j<1800;j++){
    if(!q.lit)due=0;
    else if(q.mask===7){
       h.sprint=false;assert.ok(w.starCatch());return;
    }else if(!due)due=j+delay;
    if(j&&j===due){h.cast=1;due=0;}
    b.tick();
    assert.ok(!w.starCatch()||q.mask===7);
    assert.ok(!p.fade&&p.stam>0);
 }
 assert.fail('missed handoff '+w.DAY.key+' '+q.mask);
}
export function starPilot(b,offset=12){
 const {W:w,IN:h}=b,q=w.trip.star,g=w.starLights[q.next];
 h.x=g?Math.max(-1,Math.min(1,(g.lane-q.lane)*1.42)):0;
 if(g?.at===q.tick+offset+1)h.grab=1;
}
export function starLand(b,{delay=41,fast=false,late=1,offset=12,each=()=>{}}={}){
 const {W:w,P:p,IN:h}=b;
 starBridge(b,delay,fast);b.tick(late);
 assert.ok(w.starCatch(),'third kite');
 const x=p.x,y=p.y,z=p.z,start=w.clock;
 h.grab=1;b.tick();
 const ride=w.trip.star;
 assert.ok(ride&&ride.tick===1);
 assert.ok(Math.hypot(p.x-x,p.y-y,p.z-z)<.34,'continuous transfer');
 let speed=0;
 while(w.trip.star){
    starPilot(b,offset);
    const {x,y,z}=p;
    each(b,ride);
    b.tick();
    speed=Math.max(speed,Math.hypot(p.x-x,p.y-y,p.z-z)*120);
    assert.ok(p.y>w.groundAt(p.x,p.z)&&p.y>w.waterAt(p.x,p.z)&&!p.fade);
    assert.ok(!w.nearSurface(p.x,p.y+.61,p.z,.545),'obstruction at '+ride.tick);
 }
 assert.ok(Math.abs(w.clock-start-w.starEnd/120)<1e-7);
 assert.ok(speed<47,'flight speed '+speed);
 assert.equal(ride.tick,w.starEnd);
 b.idle(.94);
 assert.equal(p.state,'ground');assert.equal(w.nearestGuardian(),1);
 assert.equal(p.stun<=0,true);
 assert.ok(!w.onSilkLine());
 return {ride,speed};
}
export function starDoor(b){
 const {W:w,P:p,IN:h}=b;
 starWin(w,1);
 const r=w.ROPES[0],t=r.t;
 for(let j=0;j<690&&!w.quillTarget()?.rope;j++){
    b.face(t.x,t.z);h.y=1;b.tick();
 }
 b.idle(.31);
 assert.equal(p.state,'ground');assert.equal(w.quillTarget()?.rope,r);
 h.slash=1;b.tick();b.idle(.81);
 assert.equal(r.cut,1);
 // Wind continues to carry the box until the first bounce. Walk to
 // the live marker, then to the spot where the letter came to rest.
 b.go(128,86,{tol:.65});
 for(let j=0;j<1440&&!w.STAT.found.includes('parcel');j++){
    const spot=w.mapGoal('parcel');
    b.face(spot.x,spot.z);h.y=1;b.tick();
 }
 b.idle(.4);
 assert.ok(w.STAT.found.includes('parcel'));
 b.go(128,86,{tol:.76});
 const letter=w.MAIL.find(m=>m.id==='parcel');
 b.go(letter.x,letter.z,{tol:2.3});b.idle(.3);
 h.grab=1;b.tick();
 assert.ok(w.STAT.delivered.includes('parcel'));assert.equal(p.matches,3);
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const count=Number(process.argv[2]||8);
 assert.ok(Number.isInteger(count)&&count>0&&count<=730);
 let top=0,lights=0;
 for(let i=0;i<count;i++){
    const day=new Date(Date.UTC(2026,11,25+Math.floor(i*365/count))).toISOString().slice(0,10);
    const b=new Bot(day),{W:w}=b;
    const options={delay:[17,41,64,96,133,61,24][i%7],fast:!!(i%2),late:[0,7,34,63,106,171][i%6]};
    try{
       const {ride,speed}=starLand(b,options);
       assert.equal(ride.gold,15);
       top=Math.max(speed,top);lights+=w.starCount(ride.lit);
       starDoor(b);
       const s=w.unpackJourney(w.packJourney(w.snapshot()));
       assert.ok(w.loadRecord(s));
       assert.ok(w.STAT.delivered.includes('parcel'));
       assert.equal(w.journal.wick.coast.best,4);
    }catch(e){console.error(day,options);throw e;}
    if((i+1)%30===0)console.log(i+1,day,top.toFixed(3));
 }
 console.log(JSON.stringify({days:count,lights,top,deliveries:count}));
}
