/* A successful handoff is a promise until the incoming tool actually
   touches a target. Dodging or hitting a wall can spend the opening.
   The extra ink is passive, so it cannot recursively start a duet. */
const CREW_DUETS=['Double ignition','Scissor wind','Twin moons','Overtone'];
const CREW_PIP_MAX=[6,3,3,3];
function crewDuet(q,a,o,promise=a.action?.duet){
 if(!promise||promise.spent)return;
 const role=promise.from,from=q.roster[role],i=a.slot;
 promise.spent=true;
 if(from===a||!from||from.slot!==i)return;
 if(o.archiveGuard&&q.archive.memory?.count===3&&q.archive.memory.slot===i){
    // A learned entry still lands, with its normal protection frames.
    // It cannot repeat a team heal, shield or follow-up field forever.
    q.archive.memory.last=q.t;
    return;
 }
 q.stats.duets++;
 const before=q.duetMask;
 q.duetMask|=1<<i;
 const pos={x:o.x,y:o.y,z:o.z,yaw:o.yaw};
 const hit={key:'tag',kind:'duet',power:[127,88,83,99][i],guard:i===3?73:24,element:1,passive:true};
 const radius=[3.26,4.7,4.16,4.45][i];
 if(i===0)hit.crack=131;
 if(i===1){hit.lift=7.3;hit.stagger=44;}
 if(i===2)crewHealParty(q,56);
 if(i===3)crewShield(q,a,183,418);
 crewField(q,from,'duet',pos,radius,62,120,hit,{delay:10,origin:{x:from.x,y:from.y+1,z:from.z},to:crewRole(a)});
 crewEvent(q,'duet',pos,{role:crewRole(a),fromRole:role,slot:i,foe:o.id,r:radius,added:before!==q.duetMask,mask:q.duetMask});
 a.skill=Math.max(0,a.skill-104);from.skill=Math.max(0,from.skill-104);
 crewPower(q,7);crewFreeze(q,3,25,.52);
 if(q.hart)crewHartDuet(q,a,o);
 if(o.archiveGuard)crewArchiveLearn(q,o,i);
}
function crewPips(q,a,n){
 const max=CREW_PIP_MAX[a.slot],v=clamp(a.pips+n,0,max);
 if(v===a.pips)return;
 a.pips=v;
 crewEvent(q,'pips',a,{slot:a.slot,count:v,max});
}
function crewPrepareOther(q,a,u){
 const role=crewRole(a);
 if(u.key==='air'&&role===5)a.vy=Math.max(a.vy,1.74);
 if(u.key==='air'&&role===6)a.vy=Math.max(a.vy,2.13);
 if(u.key==='heavy'&&role===5&&!a.ground){
    u.diving=true;
    // The plunge is armed on release, not as you leave the floor.
    a.vy=Math.max(-3.14,a.vy);
 }
 if(role===7&&u.key==='skill')a.defend=38;
}
function crewPartnerHit(q,a,o,e){
 const u=a.action,k=u.key,role=crewRole(a);
 if(role===4&&(CREW_NAMES.includes(k)||k==='air'||k==='tag')){
    if(u.fired===e.at)return;
    u.fired=e.at;crewPips(q,a,1);
 }
 if(role===5&&k==='air'&&!u.lifted){
    u.lifted=true;crewPips(q,a,1);
    a.vy=Math.max(a.vy,3.76);
    if(a.arm===0)a.skill=Math.max(0,a.skill-109);
    // Three clean contacts buy another extension, only on a hit.
    if(a.airCuts>=3&&a.pips===3&&u.age<=18&&a.flight<220)a.airCuts=2;
 }
 if(role===7&&k==='three'&&!u.note){u.note=true;crewPips(q,a,1);}
}
function crewSpendPips(q,a,u){
 if(u.spent!=null)return u.spent;
 u.spent=a.pips;crewPips(q,a,-a.pips);
 return u.spent;
}
function crewOtherGift(q,from,to){
 if(from.slot===2){
    if(q.stars)q.stars.fast=q.t+360;
    return;
 }
 const n=from.pips;
 if(!n)return;
 if(from.slot===0){
    crewMend(q,to,43*n);crewEnergy(to,n*4);
 }else if(from.slot===1){
    const target=crewChoose(q,to,{reach:27});
    if(!target)return;
    for(let i=0;i<n;i++){
       const side=i-(n-1)*.5;
       crewShot(q,from,target,{kind:'quill',key:'tag',power:99,guard:22,passive:true,element:1},
          {origin:crewPoint(to,side*.95,2.62-Math.abs(side)*.34,-.5),side,steer:7.42,r:.247,speed:29.85,life:160});
    }
 }else{
    q.answer={until:q.t+820,n};
    crewShield(q,from,n*128,820);
 }
 crewPips(q,from,-n);
 crewEvent(q,'otherGift',to,{source:crewRole(from),slot:from.slot,count:n});
}
function crewBelltoll(q,a,o){
 const p=q.answer;q.answer=null;
 if(q.t>p.until)return;
 const b=q.roster[7],origin=crewOnSoil(q,a);
 crewBlast(q,b,origin,5.32,{kind:'curfew',key:'tag',power:72*p.n,guard:38*p.n,element:1,passive:true,stagger:54});
 crewEvent(q,'ring',origin,{slot:3,kind:'gong',r:5.32});
}

/* Each stamp belongs to a different pair. The field outlives the
   animation, so a tag after contact cannot reassign the last voices. */
const CREW_EIGHT_BEATS=[13,35,61,89];
function crewEightStrike(q,e){
 const j=CREW_EIGHT_BEATS.indexOf(e.age);
 if(j<0)return;
 const i=(e.slot+j)%4;
 for(const role of [i,i+4]){
    const a=q.roster[role];
    const hit={key:'chorus',kind:'fold',power:68,guard:12,bypass:true,
       passive:true,push:0,element:0};
    crewBlast(q,a,e,e.r,hit);
 }
 crewEvent(q,'fold',e,{slot:i,r:e.r,index:j});
 if(q.hart)crewHartChime(q,e,i,j);
}
