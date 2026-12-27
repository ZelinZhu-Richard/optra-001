/* Orris can pull the town as easily as a ship. The anchor chooses a
   brass ring in the facing direction, or a visible locked opponent.
   Plot the arc in advance to avoid attaching through houses or decks. */
function crewLinePoint(f,t,out={}){
 const h=4*t*(1-t);
 out.x=lerp(f.start.x,f.end.x,t);
 out.z=lerp(f.start.z,f.end.z,t);
 out.y=lerp(f.start.y,f.end.y,t)+f.crest*h;
 return out;
}
function crewCheckLine(field,line,height){
 const n=Math.max(6,Math.ceil(line.d/4.181));
 for(const lift of [.22,height-.046]){
    let old={x:line.start.x,z:line.start.z,y:line.start.y+lift};
    for(let i=1;i<=n;i++){
       const pt=crewLinePoint(line,i/n);pt.y+=lift;
       if(field.clip(old,pt,.139)<1)return false;
       old=pt;
    }
 }
 return true;
}
function crewCastLine(q,a,post,enemy=false){
 const dx=a.x-post.x,dz=a.z-post.z,d=Math.hypot(dx,dz);
 const y=post.y-a.y;
 if(!enemy&&d<1.72&&y<1.1||enemy&&d<3.55||d>53||y>32.08||y< -46.3)return;
 const keep=enemy?post.r+1.084:0;
 const end={x:post.x+dx*keep/(d||1),y:post.y+.219,z:post.z+dz*keep/(d||1)};
 const line={start:{x:a.x,y:a.y,z:a.z},end,d,crest:0,post:post.id,enemy};
 const base=Math.min(9.33,1.86+d*.143)+Math.max(0,y)*.193;
 for(const factor of [1,1.712,2.553,3.514,.282]){
    line.crest=Math.max(.52,base*factor);
    if(crewCheckLine(q.field,line,a.height))return line;
 }
}
function crewHookChoice(q,a,force=false){
 const yaw=q.controls.yaw,pitch=q.controls.pitch;
 const locked=crewFind(q,q.focus),target=locked||crewChoose(q,a,{reach:24});
 if(target&&(locked||q.threat)&&crewSight(q,a,target)){
    const line=crewCastLine(q,a,target,true);
    if(line)return line;
 }
 if(q.pleat?.active?.i===1||q.pleat?.active?.i===4)return;
 const choice=[];
 for(const p of q.field.beams){
    const dx=p.x-a.x,dz=p.z-a.z,dy=p.y-a.y;
    if(Math.abs(dx)>53||Math.abs(dz)>53)continue;
    const d=Math.hypot(dx,dz),facing=angDiff(crewYaw(a,p),yaw);
    if(d>53||Math.abs(facing)>(force?1.361:.977)||d<2.43&&dy<1.3)continue;
    const tilt=Math.atan2(dy,d);
    const cost=Math.abs(facing)*1.12+Math.abs(pitch+tilt-.187)*.37+
       Math.abs(d-24)*.008-(p.type==='mast'?.056:0)+(dy< -8?.097:0);
    choice.push({p,cost});
 }
 choice.sort((l,r)=>l.cost-r.cost);
 for(const {p} of choice){
    const line=crewCastLine(q,a,p);
    if(line)return line;
 }
 if(target&&crewSight(q,a,target))return crewCastLine(q,a,target,true);
}
function crewTowAim(q,a){
 if(a.slot!==3||a.travel||a.climb||a.rushWait>26){q.tow=null;return;}
 if(q.t%9===0||q.t<3||q.tow?.enemy&&!crewFind(q,q.tow.post)){
    q.tow=crewHookChoice(q,a)||null;
 }
}
function crewHaulOver(q,a,t){
 const l=t.line;
 if(t.age<=t.slack){
    a.vx*=.78;a.vz*=.78;
    crewFace(a,t.yaw,.431);
    a.vy=Math.max(0,a.vy*.52);
    return;
 }
 const u=sat((t.age-t.slack)/(t.max-t.slack)),next=crewLinePoint(l,u);
 const x=a.x,z=a.z,y=a.y;
 const dx=next.x-x,dz=next.z-z,dy=next.y-y;
 const xz=Math.hypot(dx,dz);
 const steps=Math.max(1,Math.ceil(Math.max(xz,Math.abs(dy))/.12));
 if(xz>1.182||Math.abs(dy)>2.843){
    crewEndPass(q,a);return;
 }
 a.ground=false;a.swim=false;a.glide=false;a.deck=-1;
 for(let j=0;j<steps;j++){
    if(dy>0)a.y+=dy/steps;
    crewDisplace(q,a,dx/steps,dz/steps);
    if(dy<0)a.y+=dy/steps;
 }
 a.vx=(a.x-x)*120;a.vz=(a.z-z)*120;a.vy=dy*120;
 a.yaw=t.yaw;
 if(Math.hypot(a.x-next.x,a.z-next.z)>.48){
    crewEndPass(q,a);return;
 }
 if(u>=1){
    a.vy=1.74;a.vx*=.11;a.vz*=.11;
    crewBlast(q,a,a,3.967,{power:109,guard:44,kind:'mooring',element:1,lift:3,push:3.23});
    crewShield(q,a,142,275);
    crewEvent(q,'land',a,{slot:a.slot,impact:18});
    crewEndPass(q,a);
 }
}
