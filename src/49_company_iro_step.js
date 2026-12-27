function crewIroFoot(q,o,at,height=0){
 const s=o.iro,r=o.feather;
 const dist=Math.hypot(r.x-at.x,r.z-at.z);
 if(!height)o.stride+=dist*1.947;
 const x=o.x,z=o.z;
 s.height=height;
 crewAlbaPin(q,o,at.x,at.z);
 o.vx=clamp((o.x-x)*CREW_HZ,-14,14);o.vz=clamp((o.z-z)*CREW_HZ,-14,14);
}
function crewIroWait(q,o){
 const w=q.alba,at=crewIroMark(w,crewLead(q)),r=o.feather,s=o.iro;
 o.phase='rest';
 const x=at.x-r.x,z=at.z-r.z,d=Math.hypot(x,z);
 if(d>.1)crewIroFace(w,o,x,z,.146);
 if(o.wait>0){
    const l=CREW_IRO_MOVES[s.previous]?.rest||86;
    const k=ss(l*.74,l*.34,o.wait);
    const pace=(o.second?5.954:4.184)*k*CREW_DT/Math.max(.321,d);
    const advance=clamp((d-3.8)*.539,-.412,1),side=(s.side||1)*.736*ss(8,3,d);
    const step=crewIroLimit(r.x+(x*advance+z*side)*pace,r.z+(z*advance-x*side)*pace,1.392);
    crewIroFoot(q,o,step);s.cover=0;
    return;
 }
 crewIroOrder(q,o,crewIroChoose(q,o));
}
function crewIroCanopy(o,p){
 if(!p)return 0;
 const t=p.age,n=t-p.wind;
 switch(p.key){
 case 'glass':return ss(0,37,t)*ss(31,-4,n);
 case 'dry':return ss(6,49,t)*ss(67,31,n);
 case 'rain':return ss(5,36,t)*ss(p.hit+7,p.hit-26,n);
 case 'leap':return ss(0,36,t)*ss(-4,-37,n);
 case 'flight':return ss(17,62,t)*ss(45,-9,n);
 case 'stone':return ss(2,49,t)*ss(33,10,n);
 case 'loom':return ss(6,39,t)*ss(p.hit+3,p.hit-36,n);
 }
 return 0;
}
function crewIroStep(q,o){
 const w=q.alba,s=o.iro,p=o.plan;
 o.pull=null;o.vx=o.vz=o.kx=o.kz=0;
 s.cover=0;s.glance*=.919;
 if(s.reel)s.reel--;
 if(s.after&&++s.after.elapsed>86)s.after=null;
 if(o.stun||o.open){
    s.canopy*=.88;
    if(s.height)crewIroFoot(q,o,o.feather,Math.max(0,s.height-.22));
    o.age++;return;
 }
 if(s.height&&!p)crewIroFoot(q,o,o.feather);
 if(!p){
    o.age++;s.canopy*=.889;
    crewIroWait(q,o);return;
 }
 const t=++p.age,n=t-p.wind;
 o.age=t;
 if(n>=p.hit){
    s.after={...p,elapsed:0};o.plan=null;o.phase='rest';o.wait=p.rest;o.age=0;
    return;
 }
 if(n<0)crewIroAim(q,o,p);
 o.phase=n<0?'wind':'attack';
 s.canopy=crewIroCanopy(o,p);
 if((p.form==='ribs'||p.form==='pools')&&s.canopy>.81)s.cover=1;
 if(p.form==='pools'){
    const h=crewLead(q);
    for(const a of p.strokes){
       if(a.locked||t<a.t-p.wind)continue;
       const at=crewIroMark(w,h);
       a.x=at.x;a.z=at.z;
       if(t>=a.t-p.hold){
          a.locked=true;
          if(a!==p.strokes[0])crewEvent(q,'lock',o,{foe:o.id,kind:p.key});
       }
    }
 }
 if(p.form==='dash'&&n>=0){
    const u=ss(-2,p.hit-3,n);
    crewIroFoot(q,o,{x:lerp(p.origin.x,p.end.x,u),z:lerp(p.origin.z,p.end.z,u)});
 }else if(p.form==='dive'){
    const rise=ss(.11,.61,t/p.wind)*(1-ss(-37,0,n));
    const u=ss(.313,.976,t/p.wind);
    crewIroFoot(q,o,{x:lerp(p.origin.x,p.end.x,u),z:lerp(p.origin.z,p.end.z,u)},rise*6.448);
 }
 if(n<0)crewIroFace(w,o,p.dx,p.dz,p.locked?.67:.33);
 else if(p.form==='wheel')crewIroFace(w,o,Math.sin(crewIroSpoke(p,0,n)),Math.cos(crewIroSpoke(p,0,n)));
 p.dir=o.yaw;p.x=o.x;p.y=o.y;p.z=o.z;
}
function crewIroBlock(q,a,o,h){
 if(!o.iro.cover||o.open||o.stun||h.bypass||h.reaction||h.kind==='counter')return false;
 const r=o.plan;
 // A bolt arriving after a switch has its own direction of travel.
 const yaw=h.yaw!=null?h.yaw+Math.PI:crewYaw(o,a);
 if(Math.abs(angDiff(yaw,o.yaw))>1.323)return false;
 const s=o.iro;
 s.glance=1;
 if(r?.form==='ribs')r.captured=Math.min(4,r.captured+1);
 if(r?.form==='pools')s.glance=.82;
 return true;
}
function crewIroBreak(q,o){
 const w=q.alba,s=o.iro;
 s.cover=0;s.puncture=false;s.after=null;s.reel=31;
 w.breaks++;
 o.open=o.stun=[351,258,193][q.level];
}
function crewIroWound(q,a,o,h,n,blocked){
 const w=q.alba,s=o.iro;
 if(blocked&&['pierce','arrow','return','star','quill','feather','ember','shoal'].includes(h.kind))n=0;
 // Find the seam with a close, deliberate strike. A delayed hit
 // from a previous partner cannot spend this opening.
 if(o.open&&!s.puncture&&h.kind==='edge'&&!h.passive&&!h.reaction&&crewGap(a,o)<3.511){
    s.puncture=true;w.finishes++;
    const bonus=Math.round(o.max*(o.second?.022:.018));
    n+=bonus;s.reel=46;
    crewPower(q,11);crewHealParty(q,82);
    crewEvent(q,'seam',o,{foe:o.id,slot:a.slot,value:bonus});
    crewFreeze(q,8,38,.31);q.jolt=.971;
 }
 // A single huge attack still has to face the second half of the
 // duel. Excess power returns to the party as energy.
 if(!o.second){
    const left=Math.max(0,o.hp-s.half);
    if(n>left)crewEnergy(a,Math.min(31,(n-left)*.038));
    n=Math.min(n,left);
 }
 return n;
}
