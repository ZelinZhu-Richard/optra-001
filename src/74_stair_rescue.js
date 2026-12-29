/* On a miss the animal that flew the northern route carries the
   courier by the two shoulder straps. Both lines end on the moving
   wings, including in the middle of a restored catch. */
function stairRescueDraw(v,q){
 if(!q.slip){
    if(v.helper)v.helper.mesh.visible=false;
    return;
 }
 const side=northSide(),age=q.slip/stairRescue;
 if(!v.helper||v.helper.side!==side){
    if(v.helper)v.helper.mesh.visible=false;
    const friend=side<0?'lune':'marble';
    v.helper=v[friend]??=replySchool(v.root,side);
    v.helper.side=side;
 }
 const h=v.helper,t=q.tick*STEP;
 const open=ss(0,.194,age),release=ss(.661,.986,age);
 const reach=open*(1-release);
 const k=ss(0,.088,age)*ss(1,.857,age);
 const a=stairAxis(stairStride(q),t),turn=side*(release-(1-open));
 const y=P.y+3.627+1.841*(1-reach),z=1.217+2.07*(1-open)+4.29*release;
 const lane=(CALM?1.042:6.233)*turn;
 const at=crewV(P.x+a.dx*lane+a.dz*z,y,P.z+a.dz*lane-a.dx*z);
 const span=(side<0?5.954:5.494)*k;
 const lean=CALM?0:turn*-.541;
 const roll=CALM?0:.384*Math.sin(6.28*age)-.145;
 replyGuide(h,side,at,a.yaw+lean,roll,lean,span,t,reach*.718,reach,.11,CALM);
 const up=ss(.052,.168,age)*ss(.819,.682,age);
 const colour=side<0?0x84ffff:0xffc44f;
 for(const d of [-1,1]){
    const s=TK.j[d<0?'aL':'aR'].localToWorld(crewV(0,-.017,0));
    const e=replyCheek(h,side,d);
    const u=s.clone().lerp(e,up);
    if(up>0){
       v.lines.line(s.x,s.y,s.z,u.x,u.y,u.z,.041,.065,0x48222a,up);
       v.lines.line(s.x,s.y,s.z,u.x,u.y,u.z,.029,.043,colour,up);
       v.glow.dot(s.x,s.y,s.z,1.66,colour,up*.747);
    }
 }
 v.glow.dot(at.x,at.y,at.z,6.427,colour,k*.43);
}
