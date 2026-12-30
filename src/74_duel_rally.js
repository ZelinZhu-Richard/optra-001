/* The two high fliers fold down to court size. Bring an invitation in
   from the side, follow the exact intercept curve, then draw its exit
   from the saved contact, even when the guardian has since moved. */
let rallyWings;
function rallyRig(parent){
 const root=branch(parent);
 return {root,pair:[],lines:chaseInk(root,15,512),shine:chaseGlows(root,16,48)};
}
function rallyArc(d,t){
 const e=d.events.findLast(e=>e.type==='rally');
 if(!e||t>e.t+e.span+.68)return;
 const hit=d.events.findLast(h=>h.wing===e.id);
 const end=hit?hit.t:e.t+e.span;
 const f=sat((t-e.t)/(end-e.t)),after=Math.max(0,t-end);
 const {side}=e;
 // A hit stays anchored to its own shoulder normal, not the next
 // facing of a creature already in recoil.
 const radius=d.card.radius;
 let b=d.b;
 if(hit){
    const yaw=hit.yaw-(hit.type==='hit'?side*.814:0);
    const l=.608*side;
    b={x:hit.x-Math.sin(yaw)*radius*.836+Math.cos(yaw)*l,
       z:hit.z-Math.cos(yaw)*radius*.836-Math.sin(yaw)*l};
 }
 const yaw=toward(e,b),c=Math.cos(yaw),s=Math.sin(yaw);
 const point=(u,k)=>{
    const a=rallyDive(e,b,radius,u);
    const lift=.533*Math.sin(u*Math.PI);
    const y=lerp(rallyHeight(e.lead),1.331,u)+lift;
    if(!k)return crewV(a.x,y,a.z);
    const bank=side*(k*7.67+1.447*ss(0,.58,k));
    const fly=k*(1.461+3.143*ss(0,.56,k));
    return crewV(a.x-c*bank-s*fly,y+k*4.13+2.542*k*k,a.z+s*bank-c*fly);
 };
 const tail=u=>point(sat((u-e.t)/(end-e.t)),Math.max(0,u-end));
 const at=tail(t),next=tail(t+.003);
 const dir=toward(at,next);
 const yaw0=e.yaw+side*.941;
 const angle=yaw0+angDiff(dir,yaw0)*ss(0,.367,f);
 const pitch=.351*Math.cos(f*Math.PI)+ss(0,.223,after);
 const bank=side*(.427-1.361*Math.sin(Math.PI*f)+ss(.04,.53,after)*.51);
 return {at,side,angle,pitch,bank,e,hit,tail,after,f};
}
function rallyHeight(t){
 return 1.384+.289*Math.sin(t*5.18-.272);
}
function rallyPerch(d,gate,side){
 const {age}=gate;
 const a=rallyShoulder(d.p,d.b,side,age);
 const at=crewV(a.x,rallyHeight(age),a.z);
 return {at,side,angle:a.yaw+side*.941,
   pitch:.113+.181*Math.sin(6.74*age),bank:side*.427,age};
}
function rallyDial(v,m,hot){
 const {lines,shine}=v,{at,age,side}=m;
 const open=ss(0,.136,age)*ss(rallySpan,1.076,age);
 const plane=edgePlane(lines,at.x,at.y,at.z,1);
 const ink=hot?edgeGold:edgePearl;
 const reach=.856+(CALM?0:.361*(1-ss(0,rallyGold,age)));
 const turn=side*(CALM?0:.81*age);
 for(let k=0;k<4;k++){
    const base=k*Math.PI*.5;
    for(let i=0;i<10;i++){
       const a=turn+base+.127+i*.131,b=a+.131;
       const p=plane(reach*Math.cos(a),reach*Math.sin(a),-.094);
       const q=plane(reach*Math.cos(b),reach*Math.sin(b),-.094);
       const width=(hot?.054:.032)*open*(.33+.67*Math.sin(Math.PI*(i+.5)/10));
       lines.line(...p,...q,width,width,ink[0],open*.91);
       lines.line(...p,...q,width*.63,width*.63,ink[hot?3:2],open);
    }
    const a=turn+base,tip=r=>plane(r*Math.cos(a),r*Math.sin(a),-.03);
    lines.line(...tip(reach-.142),...tip(reach),0,.083*open,ink[2],open);
    lines.line(...tip(reach+.171),...tip(reach),0,.083*open,ink[3],open);
 }
 shine.dot(at.x,at.y,at.z,hot?3.19:2.28,ink[2],open*(hot?.58:.27));
}
function rallySilks(v,m,r,t){
 const {e,tail,side,after}=m,{lines,shine,root}=v;
 const gold=e.k===2,k=ss(.668,.293,after);
 const ink=side<0?edgePearl:edgeGold;
 const point=root.worldToLocal(replyTail(r,side));
 const fire=gold?0xffd85d:ink[2];
 shine.dot(point.x,point.y,point.z,1.73,fire,.511*k);
 if(CALM)return;
 for(const dir of [-1,1]){
    const cheek=root.worldToLocal(replyCheek(r,side,dir));
    const sample=(u,p)=>{
       const stamp=tail(t-.284*u);
       const curl=(1-u)*Math.sin(u*7.89+8.11*t);
       const w=1-ss(0,.472,u);
       p.x=stamp.x+(cheek.x-m.at.x)*w+dir*.146*curl*u;
       p.y=stamp.y+(cheek.y-m.at.y)*w+dir*(u*.434+.116*curl*u);
       p.z=stamp.z+(cheek.z-m.at.z)*w+dir*.137*curl*u;
    };
    const w=k*ss(0,.091,t-e.t);
    for(const [width,col] of [[.125,ink[0]],[.091,dir<0?ink[2]:fire],[.029,ink[3]]]){
       lines.trail(sample,14,width*w,col,w);
    }
 }
 for(let i=0;i<13;i++){
    const u=(i*.382+t*2.22)%1,at=tail(t-u*.328);
    const w=.102*k*(1-u)*ss(0,.141,t-e.t);
    lines.star(at.x+Math.sin(8*i)*.607*u,at.y+Math.cos(13*i)*.706*u,at.z,w*.42,w*1.638,
       i%2?ink[3]:fire,k,t+i);
 }
}
function rallyPaper(v,m,t,gate){
 const {at,side,e,after}=m,call=!!e;
 const index=+(side<0);
 if(v.pair[1-index])v.pair[1-index].mesh.visible=false;
 const r=v.pair[index]??=replySchool(v.root,side);
 const scale=call?ss(.618,.288,after):ss(.003,.219,gate.age)*ss(rallySpan,1.063,gate.age);
 const hot=(call?e.k:gate.grade)===2;
 const span=(side<0?2.126:1.931)*scale*(call?1.038+.148*Math.sin(Math.PI*m.f):1);
 const drive=call?.912:.29,glow=hot?.947:call?.63:.254;
 replyGuide(r,side,at,m.angle,CALM?.08:m.pitch,CALM?.126*side:m.bank,span,t,
    drive,glow,side*(call?.58:1)*.674,CALM);
 if(!call)rallyDial(v,m,hot);
 else if(r.mesh.visible)rallySilks(v,m,r,t);
}
function courtRally(d,t,live,offer){
 if(rallyWings){
    rallyWings.root.visible=false;
    if(rallyWings.birds)for(const bird of rallyWings.birds)bird.visible=false;
    if(rallyWings.stars)rallyWings.stars.pin.visible=false;
 }
 if(!live)return;
 const boarding=mode==='duel'&&duel.spring;
 if((d.dive&&!offer)||boarding)return courtDivePrint(d,t,boarding?d.dawn?.side||northSide():0);
 const arc=rallyArc(d,t);
 const gate=arc||!offer?null:rallyGate(d);
 if(!arc&&!gate)return;
 const v=rallyWings??=rallyRig(court.root);
 v.root.visible=true;
 v.lines.clear();v.shine.clear();
 const m=arc||rallyPerch(d,gate,d.dawn?.side||northSide());
 rallyPaper(v,m,t,gate);
 if(!CALM){
    const source=gate?.source||d.events.find(e=>e.id===arc.e.source);
    if(source?.type==='sealbreak')courtCross(v,d,t,m,source);
 }
 if(arc){
    const {hit,e}=arc;
    if(hit&&t-hit.t<.436){
       const k=ss(.433,.036,t-hit.t);
       const col=e.side<0?edgePearl:edgeGold;
       if(!CALM){
          const plane=edgePlane(v.lines,hit.x,1.322,hit.z,1);
          edgeSplit(v.lines,plane,e.side*.902,e.k===2?2.64:1.80,t-hit.t,col);
          if(e.k===2)edgeSplit(v.lines,plane,-e.side*.865,1.937,t-hit.t,edgeGold);
       }
       v.shine.dot(hit.x,1.322,hit.z,3.15,col[2],.47*k);
    }
    for(const s of d.events){
       if(s.type!=='scatter'||s.t<e.t||t-s.t>.34)continue;
       const age=t-s.t,w=ss(.34,.042,age);
       v.lines.star(s.x,1.124,s.z,.123*w,.609*w,0xffed92,w,2.113*age);
       v.shine.dot(s.x,1.124,s.z,1.414,0x62ffea,w*.713);
    }
 }
 v.lines.finish();v.shine.finish();
}
