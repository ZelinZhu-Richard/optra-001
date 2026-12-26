/* Sail by sight with digital steering. Reconsider the line every
   tenth of a second. Do not read the future movement of any gate. */
import {Bot,light} from './bot.mjs';
import assert from 'node:assert/strict';

export function standAtPost(id='bell',day='2026-12-25',time=0){
 const b=new Bot(day);
 const {W,P}=b,q=W.seaStop(id),a=q.entry;
 // Identify a real lit journey for the station offer and snapshot.
 Object.assign(P,{x:0,y:W.groundAt(0,-39),z:-39});
 b.idle(.3);
 assert.ok(light(b),'The watch is lit');W.freezePostcard();
 const timeUp=W.STAT.t;W.setT(W.clock+time);W.STAT.t=timeUp;
 Object.assign(P,{x:a.x,y:a.y+.06,z:a.z,yaw:q.yaw,stam:100,match:0,
  vx:0,vy:0,vz:0,fade:0,stun:0,on:null,carry:null,safe:[],good:null,good2:null,state:'ground'});
 b.IN.cam=q.yaw;b.idle(1.02);
 assert.ok(W.journal.sea.stations.includes(q.id));
 return b;
}
export function circleBell(b,{jump=true,trim=true,interval=12,collect=null,log=false,steer=true}={}){
 const {W,P,IN}=b;
 if(!W.passage)b.grab();
 assert.equal(W.passage?.id,'bell');
 if(W.passage.stage!=='run')assert.ok(W.beginCall());
 const ref=W.passage;let last=-1,lastJump=-1;
 for(let i=0;i<120*120&&ref.stage==='run';i+=interval){
   const a=ref.target;
   const dx=P.x-a.x,dz=P.z-a.z,d=Math.hypot(dx,dz);
   if(last!==ref.stamp){
     last=ref.stamp;
     if(log)b.say('gate '+(last+1)+' from '+d.toFixed(1)+'m at '+P.speed.toFixed(1)+' m/s · '+ref.marks);
   }
   const heading=Math.atan2(dx,dz);
   const angle=Math.atan2(Math.sin(heading-P.yaw),Math.cos(heading-P.yaw));
   const aim=angle+W.skiff.helm*.112;
   const left=Math.abs(aim)>.119?Math.sign(aim):0;
   IN.x=steer?-left:0;
   IN.y=Math.abs(angle)<1.09?1:-1;
   IN.sprint=trim&&Math.abs(angle)<.67&&P.stam>10;
   if(a.medal&&jump&&W.isSailing()&&d<P.speed*.503+.65&&lastJump!==ref.stamp){
     IN.jump=1;lastJump=ref.stamp;
   }
   b.tick(interval);
   if(collect)collect(ref,b);
 }
 IN.x=IN.y=0;IN.sprint=false;
 return ref;
}
if(process.argv[1].endsWith('sea_calls.mjs')){
 const epoch=Date.parse((process.argv[2]||'2026-12-25')+'T00:00:00Z');
 const count=Number(process.argv[3])||6;
 for(let i=0;i<count;i++){
    const day=new Date(epoch+i*86400000).toISOString().slice(0,10);
    const b=standAtPost('bell',day,(i*89.817)%1200),q=circleBell(b,{interval:+process.argv[4]||12});
    console.log(JSON.stringify({day,skies:b.W.SKY.u.toFixed(1),elapsed:q.elapsed.toFixed(2),complete:q.stage==='won',marks:q.marks,resets:q.resets,gate:q.stamp}));
    if(q.stage!=='won')process.exitCode=1;
 }
}
