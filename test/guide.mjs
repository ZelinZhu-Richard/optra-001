import {Bot,light} from './bot.mjs';
import assert from 'node:assert/strict';
// Take real steering input from the bird's position. There is no teleportation
// or steering assistance in the game. The test chooses when to sprint, jump,
// throw a match and turn, just as the human player would.
export function followSwallow(day){
 const b=new Bot(day),{P,W,IN}=b;
 W.trip.focus="road";
 let lastTick=-20,peak=0,stuck=0,act=0;
 for(let i=0;i<120*540;i+=4){
  const q=W.roadGuide(P);
  if(q.total-q.at<9){assert.ok(light(b));break;}
  const e=q.at-W.bridgeAt,k=q.at-W.plankAt;
  if(i-lastTick>120||q.leg!=='road'&&i%30<4){
   lastTick=i; if(process.env.TRACE)console.log(i,(i/120).toFixed(1),q.leg,q.at.toFixed(2),[P.x,P.y,P.z].map(v=>v.toFixed(1)),P.state);
  }
  b.face(q.x,q.z);IN.y=1;IN.sprint=q.leg==='gutter'||q.leg==='flue';
  if(P.state==='ground'&&((e>5.78&&e<8)||(k>11.92&&k<13.4)))IN.jump=1;
  let gate=W.PLANTS.filter(o=>o.kind==='thicket'&&!o.gone&&Math.hypot(o.x-W.GATE.x,o.z-W.GATE.z)<4);
  if(gate.length&&b.dist(W.GATE.x,W.GATE.z)<6&&P.y>51&&P.z<W.GATE.z){
   b.face(W.GATE.x,W.GATE.z);IN.y=0;IN.pitch=-.04;
   if(!gate.some(o=>o.burning)&&i>act&&P.matches>0){
     b.use();b.tick(22);b.use();act=i+120*9;
   }
  }
  b.tick(4);if(q.at>peak+.1){peak=q.at;stuck=0;}else stuck+=4;
  assert.ok(stuck<120*26,day+' stuck on '+q.leg+' at '+Math.round(q.at)+' m');
 }
 assert.ok(b.S.done,day+' summit time limit');
 b.ok=true;
 return b;
}
if(process.argv[1]?.endsWith('guide.mjs')){
 const days=process.argv.slice(2);
 for(const day of days.length?days:['2026-12-25']){
   const b=followSwallow(day);
   console.log(day,'Long Fold',Math.round(b.S.t)+'s');
 }
}
