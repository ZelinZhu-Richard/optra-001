import {standAtPost} from './sea_calls.mjs';
import assert from 'node:assert/strict';
export function climbKites(b,{reaction=18,dive=true,calm=false,look=1,brake=2.3,stale=false,stop=7}={}){
 const {W,P,IN}=b;
 if(!W.passage){b.grab();assert.ok(W.beginCall());}
 const p=W.passage;let yaw=P.yaw,lastStamp=-1,attempts=0,strokes=0,hits=0;
 for(let j=0;j<340&&p.stamp<stop&&W.inChoir()&&p.resets<5;j++){
    if(lastStamp!==p.stamp){lastStamp=p.stamp;hits=0;}
    const turn=W.kiteAim(P,p.target)-yaw;
    const dx=-Math.sin(turn)*p.gap,dz=Math.cos(turn)*p.gap;
    IN.x=stale?0:Math.sign(dx)*+(Math.abs(dx)>1.44);
    IN.y=stale?1:Math.sign(dz)*+(Math.abs(dz)>brake);
    IN.jump=+(p.ready||dive&&p.gap<4.03&&p.height>.26&&!p.drop);
    if(IN.jump)strokes++;
    if(p.ready){attempts++;yaw=P.yaw;}
    IN.cam=yaw;
    for(let n=0;n<reaction&&W.inChoir()&&p.stamp<stop;n++){
       b.tick();
       if(!W.inChoir())break;
       const ang=W.choirHeading(p,calm)-yaw;
       yaw+=Math.atan2(Math.sin(ang),Math.cos(ang))*(1-Math.exp(-look*(p.flight<.71?5.53:3.31)/120));
    }
    hits++;
 }
 return {won:p.stage==='won',attempts,strokes,elapsed:+p.elapsed.toFixed(3),n:p.stamp,resets:p.resets,seals:p.marks};
}
if(process.argv[1]?.endsWith('choir_flight.mjs')){
 const date=Date.parse((process.argv[2]||'2026-12-25')+'T00:00:00Z'),n=Number(process.argv[3])||1;
 for(let i=0;i<n;i++){
   const day=new Date(date+i*86400000).toISOString().slice(0,10);
   const b=standAtPost('rook',day,(i*264+19)%977);
   const r=climbKites(b,{reaction:[14,22,27][i%3],dive:i%3!==1,calm:i%2===0});
   console.log(JSON.stringify({day,...r}));
 }
}
