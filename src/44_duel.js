/* The duelling floor is a circle in local x,z. The adventure never changes
   coordinate systems and its clock stays frozen during a challenge. */
const DUEL_DT=1/120;
const inRing=(o,r=ARENA)=>{
 const d=Math.hypot(o.x,o.z);
 if(d>r){o.x*=r/d;o.z*=r/d;}
};
const toward=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
const betweenDuelists=d=>Math.hypot(d.p.x-d.b.x,d.p.z-d.b.z);
function newDuel(index=0,level=1){
 const card=GUARDIANS[index],rules=DUEL_RULES[level];
 if(!card||!rules)throw Error('Unknown challenge');
 return {
  index,level,card,rules,real:0,time:0,stop:0,slow:0,outcome:null,
  input:{x:0,y:0,press:'',until:0,held:''},
  p:{x:0,z:7.51,vx:0,vz:0,yaw:0,action:'',age:0,hp:100,ink:36,heals:rules.heals,
     combo:0,comboUntil:0,iframes:0,hurt:0,stun:0,reward:0,blink:0,swings:0,rollX:0,rollZ:1,
     moved:0,speed:0,step:0,spent:0,windup:0,brush:0,grace:0,hold:0},
  b:{x:0,z:-5.16,yaw:Math.PI,hp:card.hp,guard:0,guardHold:0,state:'rest',move:'',age:0,duration:.93,phase:0,
     cycle:0,step:0,wait:0,mark:null,flash:0,pulse:0,angle:0,hit:false},
  seals:[],shots:[],events:[],next:0,answer:'',answerUntil:0,
  record:{hits:0,damage:0,perfect:0,stagger:0,cuts:0,gales:0,lastMove:'',punished:''}
 };
}
function duelEvent(d,type,q=d.p,k=1,text=''){
 const e={id:++d.next,type,x:q.x,z:q.z,k,text,t:d.time,yaw:q.yaw||0};
 d.events.push(e);
 if(d.events.length>80)d.events.shift();
 return e;
}
function callDuel(d,text,length=.86){
 d.answer=text;d.answerUntil=d.real+length;
}
/* A short queue makes taps reliable. A second tap cannot interrupt a committed swing. */
function orderDuel(d,key){
 if(!d||d.outcome)return;
 if(d.dive&&starDivePress(d,key))return;
 d.input.press=key;d.input.until=d.real+(key==='roll'?.24:.188);
}
function loosenGrip(d){
 d.input.x=d.input.y=0;d.input.press=d.input.held='';
}
function beginAction(d,key){
 const {p,b,rules}=d;
 if(p.action||p.stun>0||!key||key==='dive'||key==='parry'||key==='partner')return;
 const gap=betweenDuelists(d)-d.card.radius;
 const finisher=b.state==='stagger'&&gap<3.8;
 if((key==='cut'||key==='heavy')&&finisher)key='finish';
 if(key==='cut'){
    if(d.time>p.comboUntil)p.combo=0;
    key=swingKeys[p.combo];p.combo=(p.combo+1)%3;p.comboUntil=d.time+.81;
 }else p.combo=0;
 if(!SWORD_MOVES[key])return;
 if(key==='mend'&&(p.hp>=100||!p.heals)){
    if(d.input.press)callDuel(d,p.hp>=100?'Already mended':'No patches left');d.input.press='';return;
 }
 if(key==='gale'&&p.ink<100){
   if(d.input.press)callDuel(d,'Strike or dodge to fill your gust');d.input.press='';return;
 }
 d.input.press='';p.action=key;p.age=0;p.spent=0;p.swings++;
 p.yaw=toward(p,b);p.step=0;
 if(key==='roll'){
    const {x,y}=d.input,h=Math.hypot(x,y),a=p.yaw;
    p.rollX=h<.2?Math.sin(a):(Math.cos(a)*x-Math.sin(a)*y)/h;
    p.rollZ=h<.2?Math.cos(a):(-Math.sin(a)*x-Math.cos(a)*y)/h;
    p.grace=rules.dodge;p.blink=0;duelEvent(d,'roll');return;
 }
 if(key==='mend'){duelEvent(d,'needle');return;}
 if(key==='gale'){p.ink=0;p.iframes=Math.max(p.iframes,.55);d.record.gales++;}
 if(key==='finish'){p.iframes=1.04;b.duration=Math.max(b.duration,b.age+.72);}
 d.record.cuts++;
 duelEvent(d,'swing',p,key==='heavy'?1.46:key==='gale'||key==='finish'?2:1,key);
}
function setBeat(d,name,duration){
 const b=d.b;b.state=name;b.age=0;b.duration=duration;
}
function releaseGuardian(d){
 const {b}=d;
 b.hp=0;d.outcome='won';setBeat(d,'free',4);
 d.seals.length=d.shots.length=0;duelEvent(d,'free',b,2.1);loosenGrip(d);
}
// The camera, sound and death reel share the impact object. Keep the
// point where the charged blade started outside the recorded duel.
const counterStrokes=new WeakMap(),clearedInk=new WeakMap();
function wound(d,key,strength,move=SWORD_MOVES[key]){
 const {p,b,card,rules}=d;
 if(d.outcome||b.state==='change')return;
 const heavy=key==='finish'||key==='heavy'||key==='gale'||key==='dive';
 const charged=p.reward>0;
 const multiplier=(charged?1.46:1)*strength*rules.force;
 const guarded=(b.state==='wind'||b.state==='strike')&&!p.reward;
 const factor=guarded?(key==='gale'?1:key==='heavy'?.77:d.index===1?.34:.54):1;
 const damage=Math.round(move.damage*multiplier*factor);
 p.reward=0;
 b.hp=Math.max(0,b.hp-damage);b.flash=.154;
 d.record.hits++;
 p.ink=Math.min(100,p.ink+(key==='gale'?0:key==='heavy'?18:key==='finish'?32:10));
 d.slow=Math.max(d.slow,key==='finish'?.34:0);
 d.stop=Math.max(d.stop,key==='finish'?.112:heavy?.072:.038);
 const spark=duelEvent(d,key==='finish'?'sealbreak':guarded&&!heavy?'block':'hit',b,heavy?1.47:1,String(damage));
 const near=toward(p,b);
 spark.yaw=near;spark.x+=Math.sin(near)*card.radius*.83;spark.z+=Math.cos(near)*card.radius*.83;
 if(charged)counterStrokes.set(spark,{x:p.x,z:p.z,key});
 if(!b.hp){releaseGuardian(d);return;}
 b.guardHold=3.85;
 if(key==='finish'){
   b.guard=0;setBeat(d,'recover',.86);callDuel(d,'The seal breaks');return;
 }
 if(b.state==='stagger')return;
 addGuardCrack(d,move.guard*strength);
}
function addGuardCrack(d,force){
 const {b,card,rules}=d;
 b.guard=Math.min(card.poise,b.guard+force);
 if(b.guard>=card.poise){
    setBeat(d,'stagger',2.64*rules.space);
    d.record.stagger++;d.seals.length=0;d.shots.length=0;
    duelEvent(d,'stagger',b);callDuel(d,'The seal is open',.72);
 }
}
function releaseSwing(d){
 const {p,b}=d,key=p.action;
 if(key==='mend'){
   const amount=Math.min(100-p.hp,42);p.hp+=amount;p.heals--;
   duelEvent(d,'mend',p,1,String(amount));return;
 }
 const move=SWORD_MOVES[key],gap=betweenDuelists(d)-d.card.radius;
 if(key==='gale'){
   // Keep the position of each erased mark for the dispersal. A replay
   // already borrows the event object, so no frame or event field changes.
   const quills=d.shots.map(({x,z,angle,dx,dz})=>({x,z,angle:angle??Math.atan2(-dx,-dz)}));
   const rings=d.seals.filter(s=>s.kind==='wave').map(({x,z,r,age})=>({x,z,r,age}));
   d.shots.length=0;d.seals=d.seals.filter(s=>s.kind!=='wave');
   clearedInk.set(duelEvent(d,'gale',p,1),{quills,rings});
 }
 const angle=Math.abs(angDiff(toward(p,b),p.yaw));
 if(gap<=move.reach+.08&&(angle<1.6||key==='wheel'||key==='gale'||key==='finish')){
    wound(d,key,1);
 }
}
function incoming(d,move,x,z){
 const {p,b,record,rules}=d;
 if(d.outcome||p.iframes>0||b.state==='change'||b.state==='stagger')return;
 if(p.action==='parry'&&parryCatch(d,move))return;
 if(p.action==='roll'&&p.age<=p.grace){
    if(!p.blink&&p.age<=Math.min(p.grace*.62,.208)){
       p.blink=1;p.reward=2.04;p.ink=Math.min(100,p.ink+39);
       d.slow=.32;d.stop=.041;record.perfect++;
       duelEvent(d,'perfect');callDuel(d,'Perfect fold');
    }
    p.iframes=Math.max(.08,p.grace-p.age+.07);
    return;
 }
 const k=INK_MOVES[move];
 const hit=Math.round(k.damage*rules.damage*(b.phase?1.09:1));
 const loss=Math.min(p.hp,hit);
 p.hp-=loss;p.iframes=.76;p.hurt=.34;p.stun=.24;p.combo=0;
 record.damage+=loss;record.lastMove=move;record.punished=p.action||'idle';
 if(p.action==='parry'&&(!p.spent||!p.hp))delete d.parry;
 if(!p.spent||p.action==='roll')p.action='';
 const length=Math.hypot(p.x-x,p.z-z)||1;
 p.vx=(p.x-x)*7.5/length;p.vz=(p.z-z)*7.5/length;
 d.stop=.054;
 duelEvent(d,'hurt',p,1,'−'+loss);
 if(p.hp===0){
    p.action='';d.outcome='lost';duelEvent(d,'fall');loosenGrip(d);
 }
}
function duelPlayer(d,dt){
 const {p,b,input}=d;
 for(const k of ['stun','iframes','hurt','reward'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt);
 if(input.until<d.real)input.press='';
 let action=p.action;
 if(action&&p.age>=SWORD_MOVES[action].span){
    if(action==='dive')delete d.dive;
    if(action==='parry')delete d.parry;
    if(action==='partner')delete d.partner;
    p.action='';
 }
 if(d.dive&&!p.action)starDiveLaunch(d);
 beginAction(d,input.press||input.held);
 action=p.action;
 const dx=p.x,dz=p.z;
 const yaw=toward(p,b);
 if(action==='partner')partnerWind(d,dt,yaw);
 else if(action&&action!=='roll'&&p.age<SWORD_MOVES[action].wind*.7)p.yaw+=angDiff(yaw,p.yaw)*(1-Math.exp(-dt*19));
 if(p.stun>0){
    p.x+=p.vx*dt;p.z+=p.vz*dt;
    p.vx*=Math.exp(-dt*8);p.vz*=Math.exp(-dt*8);
 }else if(action==='roll'){
    const t=ss(0,.48,p.age+dt),step=(t-p.step)*4.85;
    p.x+=step*p.rollX;p.z+=step*p.rollZ;p.step=t;
    p.vx=p.vz=0;
 }else if(action==='parry'){
    p.vx=p.vz=0;
 }else if(action==='dive'){
    starDiveStep(d,dt);
 }else if(action){
    const move=SWORD_MOVES[action];
    p.vx=p.vz=0;
    if(move.step){
       const t=ss(0,move.wind+.085,p.age+dt),gap=betweenDuelists(d)-d.card.radius-.57;
       const step=Math.min(Math.max(0,gap),(t-p.step)*move.step);
       p.x-=Math.sin(p.yaw)*step;p.z-=Math.cos(p.yaw)*step;p.step=t;
    }
    if(p.age+dt>=move.wind&&!p.spent){
       p.spent=1;
       if(action==='partner')partnerStrike(d);else releaseSwing(d);
    }
 }else{
    const k=6.68/Math.max(1,Math.hypot(input.x,input.y)),c=Math.cos(yaw),s=Math.sin(yaw);
    p.yaw+=angDiff(yaw,p.yaw)*(1-Math.exp(-dt*20));
    p.vx=damp(p.vx,k*(input.x*c-input.y*s),18,dt);
    p.vz=damp(p.vz,k*(-input.x*s-input.y*c),18,dt);
    p.x+=p.vx*dt;p.z+=p.vz*dt;
 }
 p.age+=dt;inRing(p);
 const run=Math.hypot(p.x-dx,p.z-dz);
 p.moved+=run;p.speed=damp(p.speed,run/Math.max(dt,.001),15,dt);
}

function ringLength(x,z,yaw,radius=ARENA){
 const dp=x*Math.sin(yaw)+z*Math.cos(yaw);
 return dp+Math.sqrt(Math.max(0,dp*dp+radius*radius-x*x-z*z));
}
function chooseMove(d){
 const {b,p,card}=d;
 const order=card.score[b.phase],far=betweenDuelists(d)>8.9;
 let move=order[b.cycle%order.length];
 if(far&&['arc','circle'].includes(INK_MOVES[move].shape)){
    move=card.away[b.cycle%card.away.length];
 }
 if(move===b.move){
   const other=order[(b.cycle+1)%order.length];
   if(!far||!['arc','circle'].includes(INK_MOVES[other].shape))move=other;
 }
 b.cycle++;b.move=move;b.yaw=toward(b,p);b.hit=false;
 const m=INK_MOVES[move];
 b.mark={x:p.x,z:p.z};b.angle=b.yaw;
 b.fromX=b.x;b.fromZ=b.z;
 setBeat(d,'wind',m.wind*d.rules.wind*(b.phase?.89:1));
 b.reach=Math.min(m.reach||35,ringLength(b.x,b.z,b.yaw,ARENA-1.38));
 duelEvent(d,'warning',b,1,move);
}
/* Every locator below is also used for the telegraphs. A fast rush stops
   at the rim instead of travelling across the player's blind side. */
function markDrops(d){
 const {b}=d,m=INK_MOVES[b.move],a=b.angle,t=[];
 const rot=(b.cycle%5)*1.7;
 for(let i=0;i<m.count;i++){
   const v=rot+i*TAU/(m.count-1);
   const r=i?4.79+(i%2)*.89:0;
   const q={x:b.mark.x+Math.sin(v)*r,z:b.mark.z+Math.cos(v)*r};
   inRing(q,ARENA-.3);t.push(q);
 }
 return t;
}
function rayAngles(m,yaw){
 const out=[];
 for(let i=0;i<m.rays;i++){
   out.push(yaw+(m.shape==='spokes'?i*TAU/m.rays:lerp(-m.fan,m.fan,i/(m.rays-1))));
 }
 return out;
}
function onStripe(x,z,angle,reach,width){
 const a=-Math.sin(angle)*x-Math.cos(angle)*z;
 const cross=Math.cos(angle)*x-Math.sin(angle)*z;
 return a>=-.3&&a<=reach+.3&&Math.abs(cross)<=width+.14;
}
function enemyRange(d){
 const {p,b}=d,m=INK_MOVES[b.move],r=betweenDuelists(d);
 switch(m.shape){
   case 'arc':return r<=m.reach+.17&&Math.abs(angDiff(toward(b,p),b.angle))<=m.angle+.025;
   case 'circle':return r<=m.reach+.14;
   case 'rush':return r<m.width+.16;
   case 'beam':return onStripe(p.x-b.x,p.z-b.z,b.angle,m.reach,m.width);
   case 'spokes':return rayAngles(m,b.angle).some(a=>onStripe(p.x-b.x,p.z-b.z,a,m.reach,m.width));
   default:return false;
 }
}
function strikeDown(d){
 const {b}=d,m=INK_MOVES[b.move];
 setBeat(d,'strike',m.span);b.hit=false;
 duelEvent(d,'cast',b,1,b.move);
 if(m.shape==='fan'){
   for(const a of rayAngles(m,b.angle)){
     const x=-Math.sin(a),z=-Math.cos(a);
     d.shots.push({x:b.x+x*d.card.radius,z:b.z+z*d.card.radius,dx:x*m.speed,dz:z*m.speed,angle:a,move:b.move});
   }
 }
 if(m.shape==='wave'){
    for(let i=0;i<m.waves;i++){
       d.seals.push({kind:'wave',x:b.x,z:b.z,r:0,age:-i*1.08,move:b.move,hit:false});
    }
 }
 if(m.shape==='drops'){
    markDrops(d).forEach(({x,z},i)=>{
      d.seals.push({kind:'blot',x,z,r:m.radius,age:-i*.117,move:b.move,hit:false});
    });
 }
}
function moveInk(d,dt){
 const {p}=d;
 d.shots=d.shots.filter(s=>{
   s.x+=s.dx*dt;s.z+=s.dz*dt;
   if(Math.hypot(s.x-p.x,s.z-p.z)<.732){
     incoming(d,s.move,s.x-s.dx*.13,s.z-s.dz*.13);return false;
   }
   return Math.hypot(s.x,s.z)<ARENA+.91;
 });
 d.seals=d.seals.filter(s=>{
   s.age+=dt;if(s.age<0)return true;
   const r=Math.hypot(p.x-s.x,p.z-s.z);
   if(s.kind==='wave'){
     s.r=INK_MOVES[s.move].speed*s.age;
     if(!s.hit&&Math.abs(r-s.r)<.64){
       s.hit=true;incoming(d,s.move,s.x,s.z);
     }
     return s.r<ARENA*2+.6;
   }
   if(!s.hit&&r<s.r+.12&&s.age<.25){s.hit=true;incoming(d,s.move,s.x,s.z);}
   return s.age<.52;
 });
}
function inkOpponent(d,dt){
 const {b,p,card,rules}=d;
 b.age+=dt;b.flash=Math.max(0,b.flash-dt);
 if(b.state!=='stagger'){
   b.guardHold-=dt;
   if(b.guardHold<0)b.guard=Math.max(0,b.guard-dt*5.5);
 }
 if(b.state==='change'){
   if(b.age>=b.duration)setBeat(d,'rest',.77);
   return;
 }
 if(!b.phase&&b.hp<=card.hp*card.shift&&['rest','recover'].includes(b.state)){
    b.guard*=.45;b.phase=1;b.cycle=0;
    d.shots.length=d.seals.length=0;
    setBeat(d,'change',2.08);
    duelEvent(d,'turn',b,1);callDuel(d,'A second fold',1.7);
    return;
 }
 if(b.state==='stagger'){
    if(b.age>=b.duration){b.guard=0;setBeat(d,'rest',.52);}
    return;
 }
 const dist=betweenDuelists(d);
 if(b.state==='rest'||b.state==='recover'){
   b.yaw+=angDiff(toward(b,p),b.yaw)*(1-Math.exp(-dt*6.2));
   if(b.state==='recover'&&d.index!==1&&b.age>b.duration*.68&&dist<6.6){
     const angle=b.yaw+(b.cycle%2?-1:1)*.44;
     const step=(d.index===0?7.2:5.7)*Math.sin(Math.PI*ss(.68,1,b.age/b.duration))*dt;
     b.x+=Math.sin(angle)*step;b.z+=Math.cos(angle)*step;
     inRing(b,ARENA-1.38);
   }
   if(b.state==='rest'){
     const pace=card.pace*(b.phase?1.18:1);
     const a=b.yaw+Math.sin(b.cycle*4.66)*ss(.2,5,7-dist)*1.42;
     const step=pace*dt*clamp((dist-card.radius-2.36)/1.16,-.45,1);
     b.x-=Math.sin(a)*step;b.z-=Math.cos(a)*step;b.step+=Math.abs(step);
     inRing(b,ARENA-1.38);
   }
   if(b.age>=b.duration){
     if(b.state==='recover')setBeat(d,'rest',rules.space*(b.phase?.36:.52));
     else chooseMove(d);
   }
   return;
 }
 const m=INK_MOVES[b.move];
 if(b.state==='wind'){
   const rem=b.duration-b.age;
   if(rem>Math.min(.53,b.duration*.5)){
      b.angle+=angDiff(toward(b,p),b.angle)*(1-Math.exp(-dt*11.3));
      b.yaw=b.angle;
      b.mark.x=p.x;b.mark.z=p.z;
      if(m.shape==='rush')b.reach=Math.min(m.reach,ringLength(b.x,b.z,b.angle,ARENA-1.38));
   }
   if(b.age>=b.duration)strikeDown(d);
   return;
 }
 if(b.state==='strike'){
   if(m.shape==='rush'){
     const s=ss(0,.93,b.age/b.duration)*b.reach;
     b.x=b.fromX-s*Math.sin(b.angle);b.z=b.fromZ-s*Math.cos(b.angle);
   }
   if(!b.hit&&(b.age<=.18||['beam','rush','spokes'].includes(m.shape))&&enemyRange(d)){
     b.hit=true;incoming(d,b.move,b.x,b.z);
   }
   if(b.age>=b.duration)setBeat(d,'recover',m.rest*rules.space*(b.phase?.86:1));
 }
}
function separateBodies(d){
 const {p,b}=d;
 if(p.action==='roll'&&p.age<p.grace||b.state==='strike'&&INK_MOVES[b.move].shape==='rush')return;
 const gap=d.card.radius+.44;
 const r=betweenDuelists(d);
 if(r>=gap)return;
 const a=r>.025?toward(p,b):b.yaw+Math.PI;
 p.x=b.x+gap*Math.sin(a);p.z=b.z+gap*Math.cos(a);
 inRing(p);
 const left=gap-betweenDuelists(d);
 if(left>.01){
   b.x-=Math.sin(a)*left;b.z-=Math.cos(a)*left;
   inRing(b,ARENA-1.38);
 }
}
function duelStep(d,raw=DUEL_DT){
 if(d.outcome)return;
 d.real+=raw;
 if(d.stop>0){d.stop-=raw;return;}
 const dt=raw*(d.slow>0?.34:1);
 if(d.slow>0)d.slow-=raw;
 d.time+=dt;
 duelPlayer(d,dt);
 if(d.rally&&!d.outcome)rallyStep(d);
 if(d.rebound&&!d.outcome)parryStep(d);
 if(!d.outcome)inkOpponent(d,dt);
 if(!d.outcome)moveInk(d,dt);
 separateBodies(d);
 while(d.events.length&&d.events[0].t<d.time-2)d.events.shift();
}

