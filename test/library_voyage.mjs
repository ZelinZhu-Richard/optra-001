import {standAtPost} from './sea_calls.mjs';
import assert from 'node:assert/strict';

export function watchNorth(day,time){
 const b=standAtPost('hush',day,time),w=b.W,log=w.journal.sea;
 for(const {id,name} of w.SEA_STOPS){
   if(id==='hush')continue;
   log.stations.push(id);
   log.charted.push(name);
   log.chimes[id]={wins:1,stars:1,seals:1,time:44.12};
 }
 b.grab();assert.equal(w.passage?.id,'hush');
 assert.ok(w.beginCall());
 return b;
}
export function raiseStars(b,{call=true,steer=true,steps=23}={}){
 const {W,P,IN}=b,p=W.passage;
 const misses=[];
 let last=0;
 if(p.ready)b.jump();
 for(let i=0;i<84*120&&p.stage==='run';i+=steps){
    const target=W.nightStars[p.stamp];
    if(target&&steer){
       const dx=target.x-p.right-p.vr*.19,dy=target.y-p.up-p.vu*.17;
       IN.x=Math.abs(dx)<2.08?0:Math.sign(dx);
       IN.y=Math.abs(dy)<1.86?0:Math.sign(dy);
    }else IN.x=IN.y=0;
    IN.jump=+(target&&call&&p.charge<=0&&target.t-p.elapsed<.84)||0;
    b.tick(steps);
    if(p.stamp!==last){
       last=p.stamp;
       if(!p.last.lit)misses.push(last);
    }
    assert.ok(P.y>35&&Number.isFinite(P.y)&&P.y<233);
    assert.ok(Math.hypot(P.x,P.z)<W.TIDE_LIMIT);
 }
 return {won:p.stage==='won',caught:p.caught,stars:p.marks,misses};
}
