/* A catch is a short, directional parry. The first hit of an
   incoming volley loads the canopy. Holding it open forever does
   not create cover. The next heavy remembers the exact rain count. */
function crewKeeperCharge(q,a,n){
 const before=a.rain;
 a.rain=Math.min(3,before+n);
 if(before!==a.rain)crewEvent(q,'raindrop',a,{slot:0,drops:a.rain});
}
function crewKeeperCatch(q,a,o,s){
 const u=a.action;
 if(u?.key!=='draw'||u.age<2||u.age>38||u.retaliate||s.allow===false||!o||
    s.kind!=='minuteHand'&&s.kind!=='clockPeal'&&Math.cos(angDiff(a.yaw,s.kind==='shot'&&Number.isFinite(s.dir)?s.dir+Math.PI:crewYaw(a,o)))<.16)return false;
 u.retaliate=1;
 q.stats.parries++;q.assist=92;a.safety=Math.max(52,a.safety);
 crewPower(q,13);crewEnergy(a,18);
 q.vigor=Math.min(100,q.vigor+16);
 crewKeeperCharge(q,a,3);crewFreeze(q,6,38,.41);
 if(!a.arm)crewHealParty(q,73);
 crewEvent(q,'canopy',a,{slot:0,foe:o.id,dir:a.yaw,timing:u.age});
 if(s.kind==='shot'&&o.hp>0){
    crewShot(q,a,o,{kind:'return',key:'heavy',element:1,power:153,guard:71,bypass:true,strong:true},
       {speed:33,r:.34,life:178,steer:7.6});
 }
 return true;
}
function crewKeeperPrepare(q,a,u){
 if(u.key==='heavy'){
    u.drops=a.rain;a.rain=0;
    if(u.drops===3)u.force=Math.max(u.force,1.29);
 }
}
function crewKeeperWeather(q){
 return q.weatherwire||(q.weatherwire={wire:null,eye:null,drops:[]});
}
function crewKeeperDrop(q,a,target,at,i,power,slot=0,arm=a.arm){
 crewKeeperWeather(q).drops.push({born:q.t,t:q.t+12+18*i,foe:target||0,slot,power,arm,
    p:{x:at.x,y:at.y,z:at.z},from:{x:a.x,y:a.y+1,z:a.z}});
}
function crewKeeperCast(q,a,u,hit,at){
 const w=crewKeeperWeather(q),kind=hit.kind;
 if(kind==='cloudburst'){
    // A well-timed release adds one more bolt even on an empty
    // canopy. A closed parasol still deals its normal melee damage.
    const n=u.drops+Number(u.perfect);
    for(let i=0;i<n;i++)crewKeeperDrop(q,a,u.target,at,i,i===n-1?128:92);
    return;
 }
 if(kind==='weatherwire'){
    const far=crewPoint(a,0,0,clamp(crewGap(a,at)+2.6,5.64,12.4));
    const p=crewClearCast(q,a,far);
    w.wire={p,age:0,life:701,marks:1,arm:a.arm,hit:new Map(),live:false,paid:0};
    crewBlast(q,a,at,2.94,hit);
    crewEvent(q,'wirePlant',p,{slot:0,role:8,arm:a.arm});
    return;
 }
 if(kind==='thunderhead'){
    const p={...at,height:1.72};
    w.eye={p,age:0,life:412,arm:a.arm,hit:new Map(),nodes:[],live:[]};
    crewBlast(q,a,p,5.46,{...hit,crack:132});
    crewEvent(q,'wireCrown',p,{slot:0,role:8,arm:a.arm});
 }
}
function crewKeeperLine(q,a,s,p,r,burst){
 // The same segment endpoints and obstruction bit go to the painter.
 // Intersect a vertical capsule by projecting to the horizontal line
 // first. Limit damage per victim even at a shared triangle vertex.
 const dx=r.x-p.x,dz=r.z-p.z,len=dx*dx+dz*dz;
 if(len>20*20||Math.abs(r.y-p.y)>12||!crewSight(q,p,r,.063))return false;
 for(const o of q.foes){
    if(o.gone||o.asleep||!o.hp||o.safety||(s.hit.get(o.id)||0)>q.t)continue;
    const f=len<.0001?0:sat(((o.x-p.x)*dx+(o.z-p.z)*dz)/len);
    const x=p.x+dx*f,z=p.z+dz*f,y=lerp(p.y+p.height*.61,r.y+r.height*.49,f);
    if((x-o.x)**2+(z-o.z)**2>(o.r+(burst?.97:.68))**2||y<o.y-.51||y>o.y+o.height+.55)continue;
    if(!crewSight(q,{x,y:y-.61,z,height:1},o))continue;
    s.hit.set(o.id,q.t+(burst?56:79));
    const n=crewDeal(q,a,o,{kind:'wire',key:burst?'burst':'skill',element:1,power:burst?96:72,guard:burst?23:17,
       passive:true,contact:{x,y,z},yaw:Math.atan2(p.x-o.x,p.z-o.z)});
    if(!burst&&n&&s.paid<3){
       s.paid++;crewKeeperCharge(q,a,1);
    }
 }
 return true;
}
function crewKeeperTick(q){
 const w=q.weatherwire,a=q.keeper,h=crewLead(q),s=w.wire,e=w.eye;
 if(!a||!a.hp||!crewRainStreet(q)){q.weatherwire=null;return;}
 if(s){
    s.age++;
    s.p.height=1.96;
    s.live=crewKeeperLine(q,a,s,s.p,h,false);
    if(s.live&&s.arm&&!(s.marks&1<<h.slot)){
       s.marks|=1<<h.slot;
       const b=crewChoose(q,h,{reach:16,forced:true,free:true});
       if(b)crewKeeperDrop(q,h,b.id,b,0,161,h.slot,s.arm);
    }
    if(s.age>=s.life)w.wire=null;
 }
 if(e){
    const t=++e.age;
    const radius=(4.99+.63*Math.cos(t*.036))*ss(0,38,t)*ss(e.life,e.life-143,t);
    for(let j=0;j<3;j++){
       const angle=t*.0126+j*Math.PI*2/3+ss(273,412,t)*2.57;
       const x=e.p.x+Math.sin(angle)*radius,z=e.p.z+Math.cos(angle)*radius;
       e.nodes[j]={x,z,y:e.p.y,height:1.92};
    }
    for(let j=0;j<3;j++){
       const p=e.nodes[j],b=e.nodes[(j+1)%3];
       e.live[j]=crewSight(q,e.p,p)&&crewKeeperLine(q,a,e,p,b,true);
    }
    if(t>=e.life){
       crewBlast(q,a,e.p,5.21,{kind:'collapse',key:'burst',element:1,power:382,guard:91,lift:6.1,strong:true});
       crewEvent(q,'wireEnd',e.p,{slot:0,role:8,arm:e.arm,r:5.21});
       q.jolt=Math.max(q.jolt,.82);w.eye=null;
    }
 }
 for(let i=w.drops.length-1;i>=0;i--){
    const b=w.drops[i],o=crewFind(q,b.foe);
    const clear=o&&crewGap(h,o)<22&&Math.abs(o.y-h.y)<14&&crewSight(q,h,o);
    if(clear){b.p.x=o.x;b.p.y=o.y;b.p.z=o.z;}
    if(q.t<b.t)continue;
    w.drops.splice(i,1);
    if(clear||!b.foe&&crewGap(h,b.p)<22&&crewSight(q,h,{...b.p,height:1.5})){
       crewBlast(q,a,b.p,2.48,{kind:'rainbolt',key:'heavy',element:1,power:b.power,guard:32,passive:true});
       crewEvent(q,'wireBolt',b.p,{slot:b.slot,role:8,arm:b.arm,r:2.48});
    }
 }
 if(!w.eye&&!w.wire&&!w.drops.length)q.weatherwire=null;
}
