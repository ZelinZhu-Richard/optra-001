/* Twin Cut. A friend answers a committed hit. Read the player's attack
   back from the same short tape as the review, without buffering a
   sword input or adding events to an ordinary duel. */
const rallySpan=1.225,rallyGold=.419,rallyFade=.827;
function rallyGate(d){
 const {b,events,time}=d;
 if(d.outcome||d.partner||d.rally||d.rebound||d.p.action==='parry'||d.dive&&!d.p.spent||b.state==='stagger'||b.state==='change'||d.p.stun>0)return null;
 const last=d.pair?.last??-Infinity;
 // Leave time for the wing to clear the ink before another invitation.
 if(time-last<1.37)return null;
 let stroke='',source=null;
 for(const e of events){
    if(e.type==='swing')stroke=e.text;
    if(e.type==='hurt'||e.type==='stagger'||e.type==='turn'||e.type==='partner'){source=null;continue;}
    if(e.courier&&!e.gold)continue;
    if(source||time-e.t>rallySpan||e.t-last<1.07||e.wing||e.back)continue;
    if(e.type!=='sealbreak'&&e.type!=='hit'&&e.type!=='block')continue;
    // On a normal cut only a perfect reply can exceed the base hit.
    // This also works on a plain copy, without the renderer’s WeakMap.
    const base=SWORD_MOVES[stroke]?.damage;
    if(e.k>1||stroke==='wheel'||base&&Number(e.text)>Math.round(base*d.rules.force))source=e;
 }
 if(!source)return null;
 const age=time-source.t;
 return {source,age,grade:age>=rallyGold&&age<=rallyFade?2:1};
}
// Leave the roll and the downstroke alone. Once the seal has visibly
// parted, let the player see the ring before it turns gold.
function rallyClear(d,gate,read,coach,answer,open){
 const {p,b}=d;
 if(read||answer||p.hurt>0||p.action==='roll'||p.action==='dive'&&p.age<1.022)return false;
 if(p.action==='finish'&&p.age<.754&&(!p.spent||gate.source?.type!=='sealbreak'||gate.age<.051))return false;
 if(coach==='forward'||coach==='release'||coach==='wait'||coach==='mend')return false;
 if(b.state!=='rest'&&b.state!=='recover')return false;
 if(open)return true;
 // Only start if the player can still reach gold and has time to react.
 const room=b.duration-b.age+(b.state==='recover'?d.rules.space*(b.phase?.36:.52):0);
 return room>Math.max(.43,rallyGold-gate.age+.293)&&gate.age<rallyFade-.221;
}
function rallyShoulder(p,b,side,age){
 const yaw=toward(p,b),x=Math.cos(yaw),z=-Math.sin(yaw);
 const slide=side*(1.451+.513*Math.cos(3.474*age));
 const stride=.242-.891*ss(.036,.943,age);
 return {x:p.x+x*slide-z*stride,z:p.z+z*slide+x*stride,yaw};
}
function rallyCall(d,side){
 if(side!==-1&&side!==1)return false;
 const gate=rallyGate(d);
 if(!gate)return false;
 const {age,grade}=gate,start=rallyShoulder(d.p,d.b,side,age);
 const e=duelEvent(d,'rally',start,grade,side<0?'Lune':'Marble');
 e.side=side;e.lead=age;e.source=gate.source.id;
 e.span=.303+clamp((betweenDuelists(d)-d.card.radius)*.014,.017,.172);
 // Keep the launch immutable. A forecast or a death reel can finish this
 // strike on its own copy, independently of the live courier.
 d.rally=e;
 return true;
}
function rallyDive(e,b,radius,u){
 const yaw=toward(e,b),side=e.side;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const sweep=side*(1.984*Math.sin(Math.PI*u)-.608*u);
 const f=u*(1.36-.36*u);
 return {x:lerp(e.x,b.x+s*radius*.836,f)+c*sweep,
    z:lerp(e.z,b.z+c*radius*.836,f)-s*sweep,yaw};
}
function rallyStep(d){
 const {rally:e,b,card}=d,bright=e.k===2;
 const u=sat((d.time-e.t)/e.span),at=rallyDive(e,b,card.radius,u);
 if(bright&&d.shots.length){
    d.shots=d.shots.filter(s=>{
       if(Math.hypot(s.x-at.x,s.z-at.z)>1.824)return true;
       duelEvent(d,'scatter',s,1,e.text);return false;
    });
 }
 if(u<1)return;
 delete d.rally;
 if(b.state==='change'){
    duelEvent(d,'lift',at,1,e.text).wing=e.id;return;
 }
 // This is the friend's stroke. Preserve the player's combo, healing,
 // stored perfect fold, charge, strike queue and right to a finisher.
 const damage=Math.round((bright?18:8)*d.rules.force);
 b.hp=Math.max(0,b.hp-damage);b.flash=.154;
 const hit=duelEvent(d,'hit',at,bright?1.41:1,String(damage));
 hit.wing=e.id;hit.yaw+=e.side*.814;
 d.record.hits++;
 d.pair={last:e.t,cuts:(d.pair?.cuts||0)+1,gold:(d.pair?.gold||0)+Number(bright)};
 d.stop=Math.max(d.stop,bright?.059:.034);
 if(!b.hp){releaseGuardian(d);return;}
 if(b.state!=='stagger'){
    b.guardHold=3.85;
    addGuardCrack(d,bright?17:7);
 }
}
