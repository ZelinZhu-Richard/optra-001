/* Wind, bells, ink and flame leave their own physical sources behind.
   The artist reads these same centres, ages and radii. No controller
   or renderer ever schedules a hit with a wall-clock timer. */
function crewField(q,a,kind,o,r,life,interval,hit,opts={}){
 const field={kind,x:o.x,y:o.y,z:o.z,yaw:o.yaw||0,r,life,interval,hit,age:0,
    id:++q.next,ownerRole:crewRole(a),slot:a.slot,born:q.t,delay:0,pulse:0,heal:0,link:0,...opts};
 q.effects.push(field);
 crewEvent(q,'field',field,{idField:field.id,kind,slot:a.slot,r});
 return field;
}
function crewBlast(q,a,centre,r,h){
 let count=0;
 for(const o of q.foes){
    if(o.asleep||o.gone||o.hp<=0||o.safety||crewGap(centre,o)>r+o.r||
       Math.abs(centre.y-o.y)>r*.86+o.height*.71)continue;
    if(!crewSight(q,{x:centre.x,y:centre.y,z:centre.z,height:1.45},o))continue;
    const yaw=h.yaw??(crewGap(centre,o)<.01?crewYaw(a,o):crewYaw(centre,o));
    const n=crewDeal(q,a,o,{...h,yaw});
    if(!n)continue;
    count++;
    if(h.crack)o.cracked=Math.max(o.cracked,h.crack);
    if(h.etch){
       o.etched=Math.max(o.etched,h.etch);o.shield=0;
       if(!o.boss)o.root=Math.max(o.root,204);
    }
    if(h.stagger&&!o.boss&&!o.statue&&!o.open){
       o.stun=Math.max(o.stun,h.stagger);o.phase='flinch';o.age=0;o.plan=null;
    }
 }
 if(count&&!h.passive&&!h.reaction&&a.action){
    a.action.hits+=count;a.lastHit=q.t;q.assist=Math.max(q.assist,34);
 }
 return count;
}
function crewLift(q,a){
 let lift=0;
 for(const e of q.effects){
    if(!['updraft','funnel','firestorm','sun','storm'].includes(e.kind))continue;
    const u=ss(e.r+.7,.3,crewGap(e,a)),v=ss(21,7,a.y-e.y);
    lift+=u*v*(e.kind==='updraft'?13.2:8.6);
 }
 if(q.glider?.i===1)lift+=crewPetrelLift(q,a,q.glider);
 if(q.field.lift)lift+=q.field.lift(a.x,a.y,a.z,q.clock);
 return Math.min(13.61,lift);
}
function crewPull(q,e,strength){
 for(const o of q.foes){
    if(o.anchored||o.boss||o.statue||!o.hp||o.asleep||o.gone)continue;
    const d=crewGap(e,o);
    if(d>e.r+o.r||d<.27||Math.abs(e.y-o.y)>6)continue;
    if(q.field.clip&&!crewSight(q,{...e,height:1.27},o))continue;
    const force=strength*(.44+ss(.43,e.r,d))*(1-.39*ss(e.r*.78,e.r,d));
    crewImpulse(o,crewYaw(o,e),force);
 }
}
function crewFieldStep(q){
 for(let i=q.effects.length-1;i>=0;i--){
    const e=q.effects[i],a=crewOwner(q,e);
    if(e.age>=e.life){
       if(q.stars===e){q.stars=null;crewPips(q,a,-3);}
       q.effects.splice(i,1);continue;
    }
    if(e.link){
       const o=crewFind(q,e.link);
       if(o){
          e.x=lerp(e.x,o.x,.074);e.z=lerp(e.z,o.z,.074);
          e.y=lerp(e.y,Math.max(crewWaterline(q,o.x,o.z),crewFloor(q,o.x,o.z,o.y+.36)),.13);
       }
    }
    if(e.dx||e.dz){
       e.x+=e.dx;e.z+=e.dz;
       e.y=Math.max(crewWaterline(q,e.x,e.z),crewFloor(q,e.x,e.z,e.y+.36));
    }
    if(e.kind==='chart')crewStarStep(q,e,a);
    if(e.eight)crewEightStrike(q,e);
    if(e.kind==='lances'&&e.age<221)crewPull(q,e,.457);
    if(e.kind==='lances'&&e.age===248){
       crewBlast(q,a,e,e.r,{...e.hit,power:224,guard:86,push:5.4,lift:6.1,passive:true});
       crewEvent(q,'ring',e,{slot:1,role:5,r:e.r,kind:'plunge'});
    }
    if(e.kind==='firestorm'||e.kind==='storm'||e.kind==='funnel')crewPull(q,e,e.kind==='funnel'?.66:.46);
    if(e.hit&&e.age>=e.delay&&(e.age-e.delay)%e.interval===0){
       const n=crewBlast(q,a,e,e.r,{...e.hit,passive:true});
       const p=crewLead(q);
       if(e.heal&&e.kind==='water')crewHealParty(q,e.heal,e.pulse===0);
       else if(e.heal&&e.kind==='copy'){if(n)crewMend(q,p,e.heal);}
       else if(e.heal&&crewGap(e,p)<e.r+p.r)crewMend(q,p,e.heal);
       if(e.kind==='cathedral')crewShield(q,a,227,540);
       if(e.kind==='planetarium')crewHealParty(q,73);
       if(e.kind==='hook')crewReel(q,e,p);
       if(e.kind==='funnel'&&e.pulse===10&&a.arm===2){
          crewBlast(q,a,e,e.r+1.25,{...e.hit,power:119,guard:34,lift:9,push:5});
       }
       crewEvent(q,'pulse',e,{slot:a.slot,kind:e.kind,r:e.r,pulse:e.pulse});
       e.pulse++;
    }
    e.age++;
 }
}
function crewReel(q,centre,a){
 for(const o of q.foes){
    if(!o.hp||o.gone||o.asleep||o.boss||o.anchored||o.statue)continue;
    if(crewGap(o,centre)>centre.r+o.r||!crewSight(q,a,o))continue;
    const distance=Math.max(0,crewGap(a,o)-1.75);
    o.pull={x:a.x,z:a.z,age:0,span:39,distance,travel:0};
    o.stun=Math.max(o.stun,51);o.vy=4;o.ground=false;
    o.plan=null;if(!o.open)o.phase='flinch';
 }
}
function crewOnSoil(q,b){
 const y=crewFloor(q,b.x,b.z,b.y+.47);
 return {x:b.x,y:Math.max(y,crewWaterline(q,b.x,b.z)),z:b.z,yaw:b.yaw};
}
function crewClearCast(q,a,point){
 const v=crewOnSoil(q,point);
 if(crewSight(q,a,{...v,height:1},.1))return v;
 // The point of impact stays on this side of walls. Check each
 // shorter segment on the ground as a mound may interrupt the ray.
 let lo=0,hi=1,where=crewOnSoil(q,a);
 for(let i=0;i<11;i++){
    const t=(lo+hi)*.5;
    const b=crewOnSoil(q,{x:lerp(a.x,v.x,t),z:lerp(a.z,v.z,t),yaw:a.yaw});
    if(crewSight(q,a,{...b,height:1},.1)){where=b;lo=t;}else hi=t;
 }
 return where;
}
function crewCastMove(q,a,e){
 const u=a.action;if(!u)return;
 const k=e.kind,target=crewFind(q,u.target),slot=a.slot;
 const o=target||u.aim;
 const hit={...e,key:u.key,force:u.force,element:e.element||u.element,strong:!!u.perfect};
 const foot=crewOnSoil(q,a),at=crewClearCast(q,a,o),inFront=d=>crewClearCast(q,a,crewPoint(a,0,0,d));
 const range=crewGap(a,o);
 const under=range>5?inFront(5):at;
 if(crewRole(a)===8&&k!=='land'&&k!=='seal')return crewKeeperCast(q,a,u,hit,at);
 if(crewPartner(a)&&k!=='land'&&k!=='seal')return crewOtherCast(q,a,u,hit,o,foot,at,inFront);
 switch(k){
    case 'arrow':
    case 'flock':
    case 'pierce':{
       const piercing=k==='pierce';
       if(piercing)crewKiteStation(q,a,u);
       const n=k==='flock'&&(a.arm===0||u.key==='air')||piercing&&a.arm===1&&u.force>1.1?3:1;
       for(let j=0;j<n;j++){
          const side=j===1?-1:j===2?1:0;
          const other=side?crewChoose(q,a,{reach:25,ignore:target?.id||0}):null;
          const victim=other||target||o;
          crewShot(q,a,victim,{...hit,power:hit.power*(side?.48:1),guard:hit.guard*(side?.6:1)},
             {speed:piercing?42:36,r:piercing?.38:.19,life:143,steer:piercing?.41:3.81,side,pierce:piercing?5:1});
       }
       break;
    }
    case 'pillar':{
       const v=inFront(Math.min(2.12,range));
       crewField(q,a,'pillar',v,2.71,69,32,{...hit,lift:7.8},{delay:1});
       break;
    }
    case 'wheel':
       crewBlast(q,a,foot,3.29,{...hit,push:8});
       crewEvent(q,'ring',foot,{slot,kind:k,r:3.29});
       if(u.force>1.1&&a.arm===2)crewField(q,a,'coal',foot,3.97,409,51,{...hit,force:1,power:52});
       break;
    case 'funnel':
       crewField(q,a,'funnel',range>18?inFront(18):at,5.66,a.arm===2?614:480,57,{...hit,power:44,guard:9});
       crewBlast(q,a,range>18?inFront(18):at,5,hit);
       break;
    case 'copy':{
       const v={...under,yaw:a.yaw};
       crewField(q,a,'copy',v,3.45,a.arm===1?355:251,53,
          {...hit,power:a.arm===1?104:66},{heal:a.arm===1?0:71,arm:a.arm,delay:27,link:target?.id||0});
       break;
    }
    case 'impact':{
       const x=inFront(1.84);
       crewBlast(q,a,x,3.62,{...hit,lift:6.14,push:4});
       crewEvent(q,'ring',x,{slot,kind:k,r:3.6});
       if(u.key==='heavy')crewCoinWave(q,a,x);
       if(u.key==='three'&&a.arm===2)crewField(q,a,'teeth',inFront(2.45),2.19,91,22,{...hit,power:86},
          {dx:-Math.sin(a.yaw)*.102,dz:-Math.cos(a.yaw)*.102});
       break;
    }
    case 'hook':{
       const v=range>16?inFront(16):at;
       crewField(q,a,'hook',v,a.arm===1?5.12:3.51,83,120,hit,{delay:19,
          origin:{x:a.x,y:a.y+1.19,z:a.z}});
       break;
    }
    case 'land':
       crewBlast(q,a,foot,slot===3?4.62:3.34,{...hit,push:4.2,lift:5,byFall:true});
       crewEvent(q,'ring',foot,{slot,kind:k,r:slot===3?4.62:3.34});
       break;
    case 'sun':
       crewField(q,a,'sun',inFront(1.6),4.92,130,44,{...hit,push:4.6},
          {dx:-Math.sin(a.yaw)*.079,dz:-Math.cos(a.yaw)*.079});
       break;
    case 'storm':
       crewField(q,a,'storm',range>22?inFront(20):at,6.81,572,39,{...hit,power:69,guard:12});
       crewBlast(q,a,range>22?inFront(20):at,6.81,hit);
       break;
    case 'water':
       crewField(q,a,'water',foot,6.63,492,87,{...hit,power:91,guard:12},{heal:147});
       crewBlast(q,a,foot,6.63,hit);
       break;
    case 'bell':{
       const x=inFront(2.1);
       crewBlast(q,a,x,8.64,{...hit,bypass:true,lift:10.8,stagger:106});
       crewShield(q,a,580,918);
       crewField(q,a,'bell',x,8.64,169,70,{...hit,power:81,guard:48},{delay:57});
       break;
    }
    case 'seal':{
       const x=q.hart?.ready&&u.eight?crewOnSoil(q,q.foes[0]):range<13&&target?at:inFront(3.1);
       crewBlast(q,a,x,13.42,{...hit,bypass:true,lift:12,stagger:154});
       crewField(q,a,'seal',x,13.42,148,25,
          {...hit,bypass:true,power:172,guard:25},{delay:26,eight:!!u.eight,heading:a.yaw});
       crewShield(q,a,395,636);
       crewHealParty(q,287,true);
       crewFreeze(q,9,44,.48);
       q.jolt=1;
       break;
    }
 }
}
