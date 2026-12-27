/* Shots stay in three frames of reference. Use a dolly in formation
   with Alba for wide shots, a foot mark for two actors, and a joint
   on a live rig for a detail. Neither a bank nor a change of lead
   requires a second set of paths. */
function crewAlbaTrack(p,x,y,z){
 return crewV(p.x+x*p.right.x+y*p.up.x+z*p.aft.x,
    p.y+y*p.up.y+z*p.aft.y,p.z+x*p.right.z+y*p.up.z+z*p.aft.z);
}
function crewAlbaFollowJoint(r,key,fallback){
 const b=r?.j?.[key];
 return b?b.getWorldPosition(crewV()):fallback;
}
function crewAlbaFrameOf(a,x,y,z){
 return crewPoint(a,x,y,z,crewV());
}
function crewAlbaFilm(v,q,aspect,cinema){
 const w=q.alba,p=w.pose,h=crewLead(q),o=w.keeper;
 const t=w.moment,m=w.mode;
 const portrait=ss(1.377,.528,aspect);
 const wide=ss(1.819,2.694,aspect);
 const fit=clamp(.92/aspect,1,1.743);
 const eye=v.eye;
 const pan=(a,b,low,high)=>{
    const k=sat((t-a)/(b-a));
    return lerp(low,high,cinema?.53*ss(0,1,k)+.47*k:.48);
 };
 const flying=(x,y,z)=>crewAlbaTrack(p,x,y,z);
 const actor=(a,x,y,z)=>crewAlbaFrameOf(a,x,y,z);
 const iris=()=>crewAlbaFollowJoint(v.foes?.get(o),'head',actor(o,0,1.728,.047));
 const crane=()=>crewAlbaFollowJoint(v.alba,'crown',flying(0,6,-21));
 const atHand=()=>crewAlbaFollowJoint(v.foes?.get(o),'hand-1',actor(o,-.111,1.463,.508));
 let firstPerson=false;
 let center,camera,fov=39,bank=0,x=0,y=0,blur=.79;
 const over=(a,r,up,depth,height,field)=>{
    center=actor(a,0,height,0);
    camera=actor(a,r,up,depth);fov=field;
 };
 const face=(a,side,rise,d,field)=>{
    center=iris();
    camera=actor(a,side,0,d).sub(crewVec(a)).add(center);
    camera.y+=rise;
    center.y-=.044;fov=field;
 };
 if(m==='cover'){
    const sway=cinema?.379*Math.sin(t*.0036+.147):0;
    const f=actor(o,-.677+sway,1.067+.131*sway,2.587);
    camera=f;center=actor(o,0,1.469,.024);
    fov=35.9+portrait*5.4;
    w.azimuth=-p.yaw+.638-.243*sway;
    x=.198-.169*portrait;y=-.036-portrait*.211;blur=.486;
 }else if(m==='arrive'){
    if(t<364){
       const u=pan(0,364,0,1);
       camera=flying(-71+38*u,-3.1+14*u,44+16*u);
       center=flying(1,2.3+1.716*u,-5.7);
       fov=37.23+4*u;bank=.034-u*.07;x=.053;y=-.031;
       blur=.326;
    }else if(t<697){
       const u=pan(364,697,0,1);
       const head=crane();
       center=head.clone().addScaledVector(p.aft,-1.419);
       const off=flying(-18+3*u,2.861-2.779*u,-16+18.38*u).sub(crewVec(p));
       camera=head.clone().add(off);
       fov=35.82+u*2.65;x=-.075;y=-.057;bank=.037;
    }else if(t<1078){
       const u=pan(697,1078,0,1);
       const d=lerp(7.891,4.866,u),side=lerp(-.281,.307,u);
       const ref={...o,yaw:p.yaw};
       over(ref,d*Math.sin(side),1.371+.926*u,-d*Math.cos(side),1.456,44-u*3);
       x=.094*(.51-u);y=-.031;
    }else if(t<1412){
       const u=pan(1078,1412,0,1);
       face(o,lerp(-.744,.089,u),-.082+.184*u,lerp(1.51,1.12,u),34.5);
       x=-.085;y=-.062;
    }else if(t<1573){
       const u=pan(1412,1573,0,1);
       over(o,-1.396-.901*u,.67+.167*u,3.51+1.47*u,1.23,43);
       bank=-.084*(1-u);x=.06;
    }else{
       const u=cinema?ss(1573,1724,t):.871;
       camera=actor(h,lerp(2.87,.821,u),2.146+2.159*u,-4.894-.821*u);
       center=actor(h,.351,1.359,3.514);
       fov=lerp(45,53.7,u);
       blur=.217*(1-u);bank=.057*(1-u);
    }
 }else if(m==='change'){
    if(t<176){
       const u=pan(0,176,0,1);
       camera=actor(o,-1.416-1.351*u,5.329+2.957*u,2.763-2*u);
       center=actor(o,0,2.11,.136);bank=.966*u;fov=45;
    }else if(t<424){
       const u=pan(176,424,0,1);
       camera=flying(-13-19*u,93+35*u,21+14*u);center=flying(-1,17,-.26);
       fov=46;bank=lerp(.26,-.13,u);
       blur=.379;
    }else if(t<605){
       const u=pan(424,605,0,1);
       face(o,-1.122+1.812*u,-.579,2.397-.664*u,35);
       x=.065;y=-.04;
    }else{
       over(h,1.53,4.316,-5.97,1.71,51);
       center.lerp(actor(o,0,.981,0),.441);blur=.13;
    }
 }else if(m==='lift'){
    const u=ss(0,w.catch.fast?127:159,t),side=w.catch.x>0?-1:1;
    const dx=w.catch.x-w.catch.to.x,dz=w.catch.z-w.catch.to.z;
    const a={...h,yaw:p.yaw+Math.atan2(dx,dz)};
    const sway=Math.sin(Math.PI*u);
    over(a,side*(3.716+2.931*sway),2.617+3.731*u,-5.618-.837*sway,1.171,52);
    center.y-=.261*sway;bank=side*.097*sway;y=-.077;blur=.214;
 }else if(m==='quiet'){
    if(t<190){
       const u=pan(0,190,0,1);
       over(o,-2.486-1.93*u,2.387-1.33*u,2.933+.283*u,1.367-.221*u,37.6);
       x=-.046;bank=.099*(1-u);
    }else if(t<538){
       const u=pan(190,538,0,1);
       face(o,.89-.83*u,.179-.328*u,1.87-.267*u,35.4);
       x=.081;y=-.06;
    }else{
       const u=pan(538,925,0,1);
       center=actor(o,0,1.49,.016).lerp(actor(h,0,h.height*.814,0),.473);
       camera=actor(o,-4.71+.857*u,1.52+.151*u,3.19-u*3.839);
       fov=42.316;
       y=-.043;
    }
 }else if(m==='home'){
    if(t<398){
       const u=pan(0,398,0,1);
       face(o,-1.327+.688*u,-.367+.418*u,1.772-.836*u,35);
       center.lerp(atHand(),.39-.188*u);
       x=-.093;y=-.057;
    }else if(t<804){
       const u=pan(398,804,0,1);
       center=atHand();
       camera=actor(o,.381-.166*u,.227-.066*u,-.58+.133*u).sub(crewVec(o)).add(center);
       fov=34;y=-.064;
       if(v.cranePost?.mesh.visible){
          firstPerson=true;
          fov=crewAlbaMacro(v.cranePost,center,camera,u,aspect);
          y=-.036;
       }
    }else if(t<1119){
       const u=pan(804,1119,0,1);
       face(o,-.276-.613*u,.065-.136*u,.848+.349*u,33);
       x=-.09+.043*u;y=-.039;
    }else{
       const u=pan(1119,1632,0,1);
       camera=flying(28+58*u,.084+17*u,-41-8*u);
       center=flying(0,2.31,-9.21+u*4);
       bank=.051-.053*u;blur=.236;fov=39.4;
    }
 }else if(m==='lost'||m==='retry'){
    const u=m==='retry'?1:pan(68,474,0,1);
    over(o,-2.11-1.969*u,1.416+1.06*u,3.659-2.886*u,1.531-u*.417,43);
    center.lerp(actor(h,0,.611,0),.43*ss(61,171,t));y=-.079;
    if(m==='retry')x=.191;
 }else if(m==='won'){
    const u=cinema?.47*Math.sin(.0027*t):0;
    camera=actor(o,-5.853,1.441+.248*u,1.363+.592*u);
    center=actor(o,0,1.311,1.521);
    x=.187;fov=42.003;
    blur=.438;
 }else return false;
 const extra=firstPerson?1:1+(fit-1)*(fov>40?.918:.615);
 camera.sub(center).multiplyScalar(extra).add(center);
 fov+=portrait*3.218+wide*2.613;
 if(m==='won'||m==='retry'){
    camera.lerp(center,-portrait*.471);
    y-=portrait*.174;
 }
 x*=1-portrait*.811;
 v.cam.up.set(0,1,0);
 crewViewSet(v,center,camera,aspect,fov,x,y);
 if(cinema&&bank){v.cam.rotateZ(bank);v.cam.updateMatrixWorld();}
 eye.at.copy(center);eye.cut=blur;
 eye.yaw=crewYaw(h,o);eye.manual=0;
 return true;
}
