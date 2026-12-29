/* The first rescue borrows a moment from the wind. A silver cue
   has to survive the real roll and earn a perfect fold. The clock
   on the wall keeps ticking. Never insert, repeat or skip a step
   in the combat tape. */
function breathNew(enabled=true){
 return {enabled,ready:false,phase:0,cycle:-1,used:0,spent:0};
}
function breathWatch(a,read){
 const q=a.thread?.breath;
 if(!q)return;
 const {d}=a;
 q.ready=false;
 if(!q.enabled||d.index||d.level===2||d.outcome||a.study||!d.b.cycle)return;
 // Four slow examples, then a little less help on each new attack.
 // Story always keeps the longer opening. A second wing marks a
 // new set of moves, even though its cycle counter starts over.
 if(q.cycle!==d.b.cycle||q.phase!==d.b.phase){
    q.cycle=d.b.cycle;q.phase=d.b.phase;
    q.used=0;
 }
 q.ready=!!(read?.now&&read.exact&&read.can&&!read.queued&&
    !d.p.stun&&d.p.action!=='roll'&&q.used<.74);
}
function breathDelta(a,dt){
 const q=a.thread?.breath;
 if(!q?.ready||!q.enabled||a.study||a.d.input.press==='roll'||a.d.outcome)return dt;
 const span=Math.max(0,Math.min(dt,.74-q.used));
 const {b,level}=a.d;
 const ease=b.phase?1:Math.min(1,Math.max(0,b.cycle-4)/6);
 const extra=span*(level===0?.734:.696-.173*ease);
 q.used+=span;q.spent+=extra;
 return dt-extra;
}
function breathTime(a){
 const wait=a.thread?.breath?.spent;
 return wait?a.d.real+wait:a.d.real;
}
