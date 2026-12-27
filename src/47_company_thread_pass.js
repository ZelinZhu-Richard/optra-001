/* Both issue a short request to turn the thread. Cross-stitch takes
   them around the target on two separate arcs, landing on its flanks.
   A solo partner always agrees. No cost until both can actually move. */
function crewThreadTarget(q){
 const a=crewThreadPlayer(q,0),b=crewThreadPlayer(q,1);
 const focus=crewFind(q,q.thread.side?q.thread.other.focus:q.focus);
 if(focus&&crewGap(a,focus)<26)return focus;
 let best,score=Infinity;
 for(const f of q.foes){
    if(!f.hp||f.asleep||f.gone)continue;
    const rank=crewGap(f,a)+.384*crewGap(f,b)-f.r-(f.spool?6:0);
    if(rank<score){best=f;score=rank;}
 }
 return best;
}
function crewThreadPass(q){
 const t=q.thread;
 if(t.cross||t.pass||t.unpick||t.down[0]||t.down[1]||t.ask[0]<q.t||t.person&&t.ask[1]<q.t)return;
 const a=crewThreadPlayer(q,0),b=crewThreadPlayer(q,1);
 if([a,b].some(h=>h.stun||!h.hp||crewFormOf(h)?.cinema&&crewBusy(h)))return;
 const f=crewThreadTarget(q);
 if(!f||f.sail||crewGap(a,f)>22||crewGap(b,f)>22){
    t.ask.fill(0);crewDeny(q,a.slot,'Move closer for Cross-stitch');return;
 }
 // Near the rim, turn along its tangent. Clamping the two targets
 // radially would otherwise put both couriers on one side of the bell.
 const dx=a.x-f.x,dz=a.z-f.z,d=Math.hypot(dx,dz);
 const dist=Math.hypot(f.x,f.z),reach=2.68+f.r;
 let x=d>.04?dx/d:-1,z=d>.04?dz/d:0;
 if(dist+reach>q.field.radius-.92){
    const sign=x*f.z-z*f.x>0?1:-1;
    x=sign*f.z/(dist||1);z=-sign*f.x/(dist||1);
 }
 const span=Math.round(60+1.67*Math.max(crewGap(a,f),crewGap(b,f)));
 const move=t.cross={start:q.t,span,foe:f.id,paths:[]};
 for(let i=0;i<2;i++){
    const h=i?b:a,s=i?-1:1;
    const px=f.x+x*s*reach,pz=f.z+z*s*reach;
    const away=Math.min(5.57,1.759+Math.hypot(px-h.x,pz-h.z)*.29);
    move.paths.push({x:h.x,y:h.y,z:h.z,px,pz,ax:-z*away*s,az:x*away*s});
    h.safety=span+16;h.stun=0;
    h.action=null;h.aim=h.glide=h.ground=false;
    h.chain=h.vx=h.vy=h.vz=h.kx=h.kz=0;
 }
 t.crosses++;t.ask.fill(0);t.pass=span+545;
 crewEvent(q,'crossStitch',f,{foe:f.id,span});
}
function crewThreadMove(q,a){
 const m=q.thread.cross,p=m.paths[q.thread.side];
 const u=sat((q.t-m.start)/m.span),f=ss(0,1,u),s=Math.sin(Math.PI*f);
 const x=lerp(p.x,p.px,f)+p.ax*s,z=lerp(p.z,p.pz,f)+p.az*s;
 const o=crewFind(q,m.foe);
 crewCollide(q,a,x,z);
 const floor=crewFloor(q,a.x,a.z);
 a.y=Math.max(floor,lerp(p.y,floor,f)+s*(q.thread.side?2.268:1.637));
 a.vy=Math.cos(Math.PI*f)*6.81;
 a.airCuts=0;a.ground=u>=1;a.flight=1;
 if(o)crewFace(a,crewYaw(a,o),.21);
 if(a.ground)a.vy=0;
}
