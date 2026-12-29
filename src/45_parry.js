/* Return to Sender. The player plants both feet for one beat.
   The promise belongs to a real quill or a moving rim about to hit
   those feet. A strip on the floor is never enough on its own. */
const parrySilver=.216;
function parryInk(move){
 const shape=INK_MOVES[move]?.shape;
 return shape==='wave'||shape==='fan';
}
function parryFree(d){
 const {b,p,input}=d;
 return !(d.outcome||d.stop>0||d.dive||d.rally||d.rebound||b.state==='stagger'||b.state==='change'||
    p.action||p.stun>0||p.hurt>0||p.reward>0||input.held||input.press&&input.until>=d.real);
}
function parryPlant(d,side,read){
 const {p}=d;
 const e=duelEvent(d,'plant',p,1,read.move);
 e.side=side;e.lead=read.left;
 d.parry=e;
 p.yaw=e.yaw=toward(p,d.b);
 p.action='parry';p.age=0;p.spent=0;p.swings++;p.step=0;p.combo=0;
 p.vx=p.vz=0;
}
function parryOffer(d,side,read=duelContact(d)){
 if(!read||read.left>.53||!parryInk(read.move)||side!==1&&side!==-1||!parryFree(d))return 0;
 // A moving gap between two rays, the rim of the arena or a second
 // ring can fool a distance-only cue. Confirm the catch on a copy.
 const q=duelPicture(d);
 parryPlant(q,side,read);
 for(let i=0;i<138&&!q.outcome;i++){
    duelStep(q);
    if(q.p.hp<d.p.hp||q.p.action!=='parry')return 0;
    if(q.rebound)return q.rebound.text===read.move?q.rebound.k:0;
 }
 return 0;
}
function parryCall(d,side){
 const read=duelContact(d);
 if(!parryOffer(d,side,read))return false;
 parryPlant(d,side,read);
 return true;
}
function parryCatch(d,move){
 const {p,parry:a,b}=d;
 if(!a||p.spent||p.age>SWORD_MOVES.parry.wind||!parryInk(move))return false;
 const silver=p.age<=parrySilver;
 const e=duelEvent(d,'rebound',p,silver?2:1,move);
 e.side=a.side;e.source=a.id;e.beat=p.age;
 p.yaw=e.yaw=toward(p,b);
 e.x-=Math.sin(e.yaw)*.784;e.z-=Math.cos(e.yaw)*.784;
 e.span=.273+clamp((betweenDuelists(d)-d.card.radius)*.014,.044,.37);
 d.rebound=e;
 p.spent=1;p.age=SWORD_MOVES.parry.wind;
 p.iframes=Math.max(p.iframes,.211);
 p.ink=Math.min(100,p.ink+(silver?24:13));
 d.stop=Math.max(d.stop,silver?.062:.042);
 if(silver)d.slow=Math.max(d.slow,.193);
 callDuel(d,silver?'Return to sender!':'Sent back',.802);
 return true;
}
function parryStep(d){
 const {b,card,rebound:e}=d;
 const silver=e.k===2;
 if(b.state==='change'){
    delete d.rebound;
    return;
 }
 if(d.time<e.t+e.span)return;
 delete d.rebound;
 const damage=Math.round((silver?32:17)*d.rules.force);
 const yaw=toward(e,b),r=card.radius*.83;
 const hit=duelEvent(d,'hit',b,silver?1.54:1.12,String(damage));
 hit.back=e.id;hit.yaw=yaw;
 hit.x+=Math.sin(yaw)*r;hit.z+=Math.cos(yaw)*r;
 b.hp=Math.max(0,b.hp-damage);b.flash=.154;
 d.record.hits++;
 d.returns={count:(d.returns?.count||0)+1,silver:(d.returns?.silver||0)+Number(silver)};
 d.stop=Math.max(d.stop,silver?.078:.046);
 if(!b.hp){releaseGuardian(d);return;}
 if(b.state!=='stagger'){
    b.guardHold=3.85;
    addGuardCrack(d,silver?27:12);
 }
}
