/* Star Dive. A perfect fold can buy one flight on the rising wing.
   Queue it while still rolling. The launch waits for the last tick
   of the roll, and the first stroke in the air owns the landing. */
const starDiveOpen=.238,starDiveClose=.413;
function starDiveGrade(age){
 return age>=starDiveOpen&&age<=starDiveClose?2:1;
}
function starDiveOffer(d,side=1){
 const {p,b,input}=d;
 if(d.outcome||d.dive||d.rally||p.reward<.976||!p.blink||p.hurt>0||p.stun>0||
    p.action&&p.action!=='roll'||input.held||input.press&&input.until>=d.real)return false;
 if(b.state==='stagger'||b.state==='change'||b.state==='free')return false;
 if(side!==1&&side!==-1||betweenDuelists(d)>d.card.radius+19.25)return false;
 // A second ray can catch a perfect roll on the way out. A long
 // rush can also carry the guardian beyond an airborne cut. Check
 // the same path and the live ink on an independent court first.
 const last=d.events.findLast(e=>e.type==='perfect'||e.type==='hurt');
 if(last?.type!=='perfect')return false;
 const trial=duelPicture(d);
 loosenGrip(trial);
 trial.dive={side,jump:null,stroke:null};
 for(let i=0;i<396&&!trial.outcome&&trial.dive;i++){
    if(trial.dive.jump&&!trial.dive.stroke&&trial.p.age>=starDiveOpen)starDivePress(trial,'cut');
    duelStep(trial);
    if(trial.p.hp<d.p.hp)return false;
    if(trial.dive?.jump&&trial.p.spent){
       return trial.events.some(e=>e.dive===trial.dive.jump.id);
    }
 }
 return false;
}
function starDiveCall(d,side){
 if(!starDiveOffer(d,side))return false;
 // All leaves of d.dive are immutable. A replay can land an earlier
 // jump with a different input without changing the original frame.
 d.dive={side,jump:null,stroke:null};
 return true;
}
function starDivePress(d,key){
 const {p,dive}=d;
 if(!dive||p.spent||key!=='cut'&&key!=='heavy')return false;
 if(!dive.stroke){
    const age=dive.jump?p.age:0;
    const stroke=duelEvent(d,'crest',p,starDiveGrade(age),key);
    d.dive={...dive,stroke};
 }
 return true;
}
function starDiveLaunch(d){
 const {p,b,dive}=d;
 if(!p.reward||p.stun>0||p.hurt>0||b.state==='stagger'||b.state==='change'){
    delete d.dive;return;
 }
 const yaw=toward(p,b),side=dive.side;
 const jump=duelEvent(d,'soar',p,1,side<0?'Lune':'Marble');
 jump.yaw=yaw;jump.side=side;
 d.dive={...dive,jump};
 p.action='dive';p.age=0;p.spent=0;p.step=0;p.combo=0;p.swings++;
 p.yaw=yaw;p.vx=p.vz=0;
 p.iframes=Math.max(p.iframes,SWORD_MOVES.dive.wind+.105);
 d.slow=Math.max(d.slow,1.128);
}
function starDiveLine(jump,b,radius,age){
 // The wing climbs abeam of the player, then glides toward a point
 // on the near rim. A retreating guardian can outrun the last metre.
 const {side,yaw}=jump;
 const u=sat(age/SWORD_MOVES.dive.wind);
 const flight=ss(.028,1,u),bend=side*Math.sin(u*Math.PI);
 const angle=yaw+side*.543*ss(.086,.911,u),r=.83*radius+2.467;
 const dx=b.x+r*Math.sin(angle)-jump.x,dz=b.z+r*Math.cos(angle)-jump.z;
 const reach=Math.min(1,18.761/Math.max(.1,Math.hypot(dx,dz)));
 const curl=bend*(1.579+.516*Math.sin(3.612*u));
 const away=Math.abs(bend)*1.376*(1-.63*flight);
 const x=jump.x+Math.cos(yaw)*curl+Math.sin(yaw)*away+dx*flight*reach;
 const z=jump.z-Math.sin(yaw)*curl+Math.cos(yaw)*away+dz*flight*reach;
 return {x,z};
}
function starDiveStep(d,dt){
 const {p,b,dive,card}=d;
 const {jump,stroke}=dive;
 if(p.spent)return;
 const move=SWORD_MOVES.dive,age=p.age+dt;
 if(!stroke&&p.age<starDiveOpen&&age>=starDiveOpen)duelEvent(d,'highbell',p);
 const at=starDiveLine(jump,b,card.radius,age);
 inRing(at);
 p.x=at.x;p.z=at.z;
 p.yaw=toward(p,b);
 if(age<move.wind)return;
 p.spent=1;
 const dist=betweenDuelists(d)-card.radius;
 if(!stroke||dist>move.reach+.08||b.state==='change'){
    p.reward=0;
    duelEvent(d,'alight',p,1,stroke?'away':'land');
    return;
 }
 const force=stroke.k===2?1.64:1;
 const edge=stroke.text==='heavy'?{...move,damage:16,guard:36}:move;
 d.record.cuts++;
 wound(d,'dive',force,edge);
 const hit=d.events.findLast(e=>e.id>jump.id&&e.type==='hit');
 if(hit&&hit.t===d.time){
    hit.dive=jump.id;hit.stroke=stroke.text;hit.gold=stroke.k===2;
    d.dives={hits:(d.dives?.hits||0)+1,gold:(d.dives?.gold||0)+Number(hit.gold)};
    if(hit.gold)d.stop=Math.max(.104,d.stop);
 }
}
