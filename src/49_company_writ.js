/* A keeper can write with a free hand while the main attack is
   already committed. Each hovering envelope is a physical launch
   point. Seal it with that courier's element, parry it or leave the
   crossing before the volley. The same points drive the warning. */
const CREW_WRITS=[
 {name:'Bellows',spread:5,steps:1,gap:0,r:.361,speed:15.7,power:213,turn:.233,angle:.531},
 {name:'Tailwind',spread:3,steps:3,gap:28,r:.263,speed:18.4,power:132,turn:0,angle:2.314},
 {name:'Footnote',spread:2,steps:3,gap:41,r:.296,speed:14.9,power:141,turn:0,angle:1.771},
 {name:'Coin toss',spread:4,steps:2,gap:51,r:.396,speed:17.8,power:181,turn:.168,angle:1.12}
];
function crewWritStart(q,o){
 const slot=crewSigilWeak(o);
 if(slot<0)return;
 const tone=o.kind==='errata'?(slot+3)%4:CREW_FOES[o.kind].tone;
 const data=CREW_WRITS[tone];
 const span=Math.round((o.second?256:309)/q.rules.speed);
 const origin={x:o.x,y:o.y+o.height*.837,z:o.z};
 o.writ={...data,age:0,span,slot,tone,origin,marks:[],at:span,step:0,
    heading:crewYaw(o,crewLead(q)),locked:false};
 crewEvent(q,'writ',o,{foe:o.id,slot});
}
function crewWritAim(q,o,w){
 const h=crewLead(q),m=w.origin,progress=sat((w.age-w.step*w.gap)/w.span);
 const swing=ss(0,.61,progress);
 const wide=o.kind==='errata'?1.19:1;
 for(let i=0;i<w.spread;i++){
    const j=i-(w.spread-1)*.5;
    let p=w.marks[i];if(!p)w.marks[i]=p={point:{},target:{}};
    const a=w.heading+j*w.angle+(w.step%2?-.33:.17);
    const d=(4.763+Math.abs(j)*.291)*wide*swing;
    const x=m.x-Math.sin(a)*d,z=m.z-Math.cos(a)*d;
    const y=m.y+swing*(1.896+Math.cos(j*1.657)*.819)+Math.sin((i+q.t*.048))*.187;
    const u=crewClip(q.field,m,{x,y,z},.42);
    const point=p.point;
    point.x=lerp(m.x,x,u*.983);point.y=lerp(m.y,y,u*.983);point.z=lerp(m.z,z,u*.983);
    const offset=w.tone===0?1.32:w.tone===3?1.1:.51;
    p.target.x=h.x+Math.cos(w.heading)*offset*j;
    p.target.z=h.z-Math.sin(w.heading)*offset*j;
    p.target.y=h.y+h.height*.464;
 }
}
function crewWritStep(q,o){
 if(!o.aware||o.home||!o.hp||o.gone||o.asleep||o.boss<2){
    o.writ=null;o.writWait=0;return;
 }
 const a=crewLead(q);
 if(o.angry){
    if(!o.resetWrit){
       o.writ=null;o.writWait=1;o.resetWrit=true;o.inscribed=0;
    }
    if(o.angry>88)return;
 }
 if(!o.writ){
    if(crewGap(a,o)>26||!crewSight(q,o,a))return;
    if((o.writWait??68)>0){
       o.writWait=(o.writWait??68)-1;return;
    }
    crewWritStart(q,o);
 }
 const w=o.writ;
 if(!w)return;
 w.age++;
 if(w.age<w.span-46||w.step>0&&w.age===w.at-w.gap+1)crewWritAim(q,o,w);
 w.locked=w.age>=w.span-46;
 if(w.age<w.at)return;
 for(const {point,target} of w.marks){
    crewShot(q,o,target,{kind:'shot',chain:true,power:Math.round(w.power*(o.second?1.19:1)*Math.sqrt(o.level))},
       {origin:point,speed:w.speed,r:w.r,life:261});
 }
 crewEvent(q,'stampShot',o,{foe:o.id,slot:w.slot});
 if(++w.step<w.steps){w.at+=w.gap;return;}
 o.writ=null;
 o.writWait=Math.round((o.second?154:251)/q.rules.speed);
 if(o.kind==='errata')o.glyph=(o.glyph||0)+1;
}
function crewWritBreak(q,o,a){
 const w=o.writ;
 if(!w||w.step||w.slot!==a.slot)return;
 o.writ=null;
 o.writWait=Math.round((o.second?299:418)/q.rules.speed);
 o.cracked=Math.max(o.cracked,207);
 o.stun=Math.max(o.stun,31);o.plan=null;o.age=0;o.phase='flinch';
 for(const p of w.marks)crewEvent(q,'signBreak',p.point,{slot:a.slot,foe:o.id});
 q.port.broken=(q.port.broken||0)+1;
 crewEvent(q,'saved',o,{slot:a.slot,foe:o.id});
}
function crewWritFactor(q,o){
 if(!q.port||o.boss<2||o.archiveGuard||o.open||o.cracked)return 1;
 if(o.writ&&!o.writ.step)return [.807,.53,.413][q.level];
 return [.938,.856,.717][q.level];
}
