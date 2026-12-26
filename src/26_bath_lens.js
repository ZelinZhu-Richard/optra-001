/* Dive lens. The same camera path and per-triangle collisions run in
   the normal view, the contact sheets and the headless crossing tests. */
function flatDiveAim(p){
 return {yaw:p.yaw,pitch:p.pitch,bank:0,dist:11.52,dx:0,dy:0,idle:0};
}
function diveView(d,aim,dt,aspect=1.6,calm=false,portrait=false){
 const {q,map}=d,p=q.p,b=q.shell;
 const rise=clamp(1.109-aspect,0,.53),narrow=aspect<.82;
 aim.idle=Math.max(0,aim.idle-dt);
 if(!aim.idle&&!portrait){
    const k=1-Math.exp(-dt*4.3);
    aim.dx=lerp(aim.dx,0,k);aim.dy=lerp(aim.dy,0,k);
 }
 const rig=b?-b.angle:p.yaw;
 const want=portrait?aim.dx:rig+(b?0:aim.dx);
 aim.yaw+=angDiff(want,aim.yaw)*(1-Math.exp(-dt*(b?21:10)));
 aim.yaw=angDiff(aim.yaw,0);
 const angle=portrait?aim.dy:b?0:clamp(aim.dy+p.pitch*.987,-1.11,1.09);
 aim.pitch=damp(aim.pitch,angle,portrait?19:6.39,dt);
 aim.bank=damp(aim.bank,calm||portrait?0:clamp(p.bank*.149,-.066,.066),7.5,dt);
 const r=portrait?aim.dist:(b?9.2+narrow*3.2:11.49+3.774*rise+Math.min(2,p.glide*.085));
 const theta=aim.yaw,cs=Math.cos(theta),sn=Math.sin(theta);
 const height=b?3.46-.033*b.h:4.27;
 const tilt=aim.pitch-(portrait?0:Math.atan(height/r)),a=Math.sin(tilt),k=Math.cos(tilt)*r;
 const side=portrait?0:b?2.52-2.31*rise:2.18-1.86*rise;
 const rail={x:p.x-k*sn+side*cs,y:clamp(p.y-a*r,-138,-1.51),z:p.z+k*cs+side*sn};
 const f=clearWater(map,p,rail,.526);
 const edge=Math.max(.04,r*f);
 if(portrait)aim.reach=edge;
 else aim.reach=Math.min(edge,damp(aim.reach??edge,edge,5.19,dt));
 const eye=cablePoint(p,rail,aim.reach/r);
 const target={x:p.x,y:p.y+.233,z:p.z};
 if(!portrait){
    const follow=ss(2,9,aim.reach);
    if(b){
       const q=NAUTILUS_HOME;
       target.x=lerp(p.x,q.x,.684*follow);
       target.z=lerp(p.z,q.z,.684*follow);
       target.y=lerp(p.y,q.y,.434*follow);
    }else{
       const drift=(1.976+.22*p.turn-1.643*rise)*follow;
       target.x+=3.55*sn+cs*drift;
       target.z-=3.55*cs-sn*drift;
       target.y+=follow*1.05+3.55*Math.sin(aim.pitch);
    }
 }
 const kick=calm||portrait?0:p.shake;
 eye.x+=kick*.087*Math.sin(q.tick*.486);
 eye.y+=kick*.087*Math.cos(q.tick*.346);
 const fade=ss(2.12,4.83,aim.reach);
 const windowPin=b&&!portrait?printPin(b):null;
 const fov=portrait?57:b?66+10*rise:60+15*rise+.166*p.glide+(calm?0:3.44*ss(0,48,p.dash));
 return {eye,target,fov,roll:aim.bank,fade,f,windowPin};
}
function directedLens(d,take,time,aspect,calm=false){
 const {from,to,start,end,span,fov=53,zoom,roll=0}=take;
 const v=sat(time/span);
 const u=calm?.53:v*.49+ss(0,1,v)*.51;
 const at=(a,b,k)=>({x:lerp(a[0],b[0],k),y:lerp(a[1],b[1],k),z:lerp(a[2],b[2],k)});
 const eye=at(from,to||from,u),target=at(start,end||start,u);
 const before={...eye};
 bumpStone(d.map,eye,.76);
 const view=lerp(fov,zoom??fov,u)+clamp(.94-aspect,0,.6)*26;
 const cover=take.fit?2*Math.atan(take.fit/Math.max(.3,aspect))*180/Math.PI:0;
 return {eye,target,roll:calm?0:roll*(u-.5),fov:Math.max(view,cover),
    fade:ss(1.28,2.68,distanceTo(d.q.p,eye)),pushed:distanceTo(eye,before)};
}
