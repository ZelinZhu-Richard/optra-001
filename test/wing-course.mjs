// Start on the beach. Take the map excursion and follow the three ink
// paths using movement, fold, jump, open and recall. No position writes.
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';

export function course(day='2026-12-25',order=[0,1,2],options={}){
 const w=boot(day),{P,IN,step,unsent:h}=w;
 const wait=n=>{while(n-->0)step();};
 const event=[];
 const sealed=[];
 w.onWingEvent((type,q)=>{event.push(type);if(type==='letter')sealed.push(q.key);});
 const tick=(n=1)=>{wait(n);assert.equal(P.fade,0);};
 const about=()=>[day,h.mask,P.state,...w.alongFinch(P.x,P.z).map(n=>n.toFixed(1)),P.y.toFixed(1),w.stoodOnSheet()?.p?.name].join(' ');
 const face=point=>IN.cam=Math.atan2(P.x-point.x,P.z-point.z);
 function go(point){
   for(let t=0;t<2550;t++){
      const d=Math.hypot(point.x-P.x,point.z-P.z);
      if(d<.58){IN.y=0;IN.sprint=false;tick(47);return;}
      face(point);
      IN.y=Math.min(1,d*.63);IN.sprint=d>4.74;
      tick();
   }
   assert.fail('Could not reach '+JSON.stringify(point)+' from '+about());
 }
 function save(){
   const mark=w.snapshot();
   const record=JSON.parse(JSON.stringify(mark));
   const old={...P},here=about();
   if(!w.loadRecord(record))assert.fail('Invalid save at '+about());
   if(old.state==='ground'&&record.heron.foot)assert(Math.hypot(P.x-old.x,P.y-old.y,P.z-old.z)<.035,'Restored '+here+' '+JSON.stringify(record.heron.foot)+' as '+about());
   assert.equal(w.fileSummary(record).place,record.heron.fly?'Above Mount Quire':'Pale Finch');
 }
 tick(15);
 const start={...P};
 const before=w.STAT.track.map(a=>a.slice());
 assert(w.borrowFlight());
 IN.grab=1;tick(297);
 assert.equal(w.crease.tail.value,1);
 go(w.heartSpot());save();
 let apex=-100;
 for(const i of order){
   const q=w.wingLetters[i];
   assert.equal(w.unsent.recall,'heart',about());
   go(w.featherSpot(q));
   assert.equal(w.byFold()?.name,q.key,'Did not find '+q.key+' at '+about());
   if(i===2)IN.cam=w.finchYaw;
   IN.grab=1;
   if(i===0){
     tick(141);save();tick(237);save();
   }else if(i===1){
     const jump=options.jump??149;
     tick(jump);
     IN.jump=1;tick();
     assert.equal(P.state,'air','Jump failed at '+about());
     for(let j=0;j<248;j++){tick();apex=Math.max(apex,P.y);}
   }else{
     tick(278);
     IN.y=1;
     tick(options.run??239);IN.jump=1;
     tick(31);IN.jump=1;
     for(let t=0;t<450&&!w.unsent.solved&&!(h.mask&q.bit);t++)tick();
     IN.y=0;
   }
   assert(h.mask&q.bit,'Missed '+q.key+' at '+about());
   if(h.mask!==7){
      IN.drop=1;tick(4);assert.equal(h.recall,'heart');
      assert(Math.hypot(P.x-w.heartSpot().x,P.z-w.heartSpot().z)<.1,'Recall failed '+about());
   }
 }
 tick(463);
 assert.equal(h.mask,7);assert(h.solved);
 assert.deepEqual(sealed,order.map(i=>w.wingLetters[i].key));
 assert.equal(event.filter(k=>k==='awaken').length,1);
 assert(w.atHelm());save();assert(w.atHelm());
 assert(w.skipWingRise());tick(124);
 const age=w.paperBird.flight.age;save();assert(Math.abs(w.paperBird.flight.age-age)<.0001);
 assert(w.closeFinch());
 assert.deepEqual(w.STAT.track,before);
 assert(Math.hypot(P.x-start.x,P.y-start.y,P.z-start.z)<.002);
 assert.equal(w.unsent.mask,7);
 assert.equal(w.P.state,'ground');
 return {day,order:sealed,time:Math.round(h.elapsed*10)/10,apex:Math.round(apex*100)/100};
}
export const turns=[[0,1,2],[1,0,2],[2,0,1],[1,2,0],[0,2,1],[2,1,0]];
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const count=+(process.argv[2]||6);
 assert(Number.isInteger(count)&&count>=1&&count<=730);
 const epoch=Date.parse('2026-12-25T00:00:00Z');
 for(let i=0;i<count;i++){
    const day=new Date(epoch+86400000*i).toISOString().slice(0,10);
    const summary=course(day,turns[i%turns.length]);
    console.log(JSON.stringify(summary));
 }
}
