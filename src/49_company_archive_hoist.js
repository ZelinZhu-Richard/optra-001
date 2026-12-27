/* A postal sling has three clear corridors. A swimmer directly under
   the keel skims out along its length. A swimmer beyond the stamp feet
   swings outside a belfry first. Either path rises between two legs
   and ends on the same painted tile as the manual boarding prompt. */
function crewArchiveHoist(w,h){
 const m=w.pose,dx=h.x-m.x,dz=h.z-m.z;
 const x=m.c*dx-m.s*dz,z=m.s*dx+m.c*dz,r=Math.hypot(x,z);
 const side=z<0?-1:1,inside=Math.abs(x)<11.541&&Math.abs(z)<20.477;
 const bearing=Math.atan2(x,Math.abs(z));
 const out=clamp(bearing,-.513,.513),ring=26.442;
 const sweep=inside?0:Math.abs(out-bearing)*ring;
 const reach=inside?Math.hypot(x-Math.sin(out)*ring,z-side*Math.cos(out)*ring):Math.abs(r-ring);
 const above=h.y>=m.y-.284&&r<=14.227;
 const pull=above?0:Math.ceil(reach*3.616+sweep*2.419);
 return {x,z,r,bearing,out,side,ring,inside,above,pull,span:above?131:152+pull};
}
function crewArchiveLift(q,line,a,B){
 const {side,x,z,r,bearing,out,ring,inside,above,pull}=line.hoist;
 const m=q.archive.pose,k=line.age/line.span;
 if(above){
    const pos=crewArchiveWorld(m,line.start.x,line.start.y,line.start.z);
    const u=ss(0,1,k);
    a.x=lerp(pos.x,B.x,u);a.z=lerp(pos.z,B.z,u);
    a.y=lerp(pos.y,B.y,u)+Math.sin(k*Math.PI)*2.418;
    return;
 }
 const t=line.age,sea=q.field.sea;
 const entry=ss(0,Math.max(pull,1),t);
 let X,Z;
 if(inside){
    X=lerp(x,ring*Math.sin(out),entry);
    Z=lerp(z,side*ring*Math.cos(out),entry);
 }else{
    const s=lerp(r,ring,ss(0,Math.abs(r-ring)*3.616+1,t));
    const angle=lerp(bearing,out,ss(Math.abs(r-ring)*1.837,pull+1,t));
    X=s*Math.sin(angle);Z=side*s*Math.cos(angle);
 }
 const u=sat((t-.81*pull)/(line.span-.81*pull));
 const haul=ss(.259,.967,u);
 a.x=lerp(m.x+m.c*X+m.s*Z,B.x,haul);
 a.z=lerp(m.z-m.s*X+m.c*Z,B.z,haul);
 const y=lerp(line.from.y,sea,ss(0,.83*pull+1,t));
 a.y=lerp(y,B.y,ss(0,.507,u))+Math.sin(Math.PI*u)*6.126;
}
// If the courier arrived under their own steam on a still-locked
// balcony, vault off its end. No folding through the sorting room.
function crewArchiveDive(w,line,a,k,sea){
 const p=line.start,m=w.pose,t=line.t;
 const u=ss(.173,.848,k);
 const x=lerp(p.x,t.lateral,ss(0,.693,k));
 const z=lerp(p.z,t.end,u);
 const g=crewArchiveWorld(m,x,0,z);
 a.x=g.x;a.z=g.z;
 a.y=lerp(g.y+p.y,sea,ss(.517,1,k))+4*k*(1-k)*6.73;
 t.x=g.x;t.z=g.z;
}
function crewArchiveHome(w,line,a,k){
 const f=line.from,t=line.t,deck=line.onDeck,m=w.pose;
 const g=deck?crewArchiveWorld(m,line.start.x,line.start.y,line.start.z):f;
 const drift=deck?1-sat(1-k/.463)**2:0;
 const x=lerp(g.x,m.x,drift),z=lerp(g.z,m.z,drift);
 // Clear the top of both belfries before crossing either eave.
 const go=ss(.267,1,k);
 a.x=lerp(x,t.x,go);a.z=lerp(z,t.z,go);
 a.y=lerp(g.y,t.y,ss(0,1,k))+4*k*(1-k)*(deck?29.143:37.488);
}
