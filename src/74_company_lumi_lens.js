/* Keep the sea, four working streets and eight lines on stage during
   the reveal. The camera crosses the cords only on cuts. */
function crewLumiView(v,q,e,a,aspect,opt){
 const m=q.pleat.active,p=m.pose,c=CREW_PLEAT,age=q.t-m.since;
 if(m.mode==='play')return false;
 const calm=opt.calm??CALM,portrait=ss(1.593,.553,aspect);
 const lean=ss(1.036,.476,aspect);
 const wide=ss(1.93,2.571,aspect);
 const southTop=c.y+Math.sin(q.field.pleat.wards[2].theta)*c.span;
 const frame=(base,x,y,z)=>crewV(base.x+x,base.y+y,base.z+z);
 const sea=(x,y,z)=>frame(c,x,y-c.y,z);
 let fov=51,eye,target;
 const unit=(a,b)=>calm?.379:ss(a,b,age);
 const orbit=(p,dx,dy,dz,r,y,angle)=>{
    target=frame(p,dx,dy,dz);
    const arm=r*(1+lean*.553);
    eye=frame(target,Math.sin(angle)*arm,y,Math.cos(angle)*arm);
 };
 if(m.mode==='call'){
    if(age<155){
       const u=unit(0,155);
       const swell=sea(-33.9,.417,31.48);
       orbit(swell,0,.386+u*.496,0,15.7-5.7*u,2.63-u*1.26,.886-.29*u);
       fov=52;
    }else if(age<372){
       const u=unit(155,372);
       const height=Math.max(2.351,p.y+2.337);
       target=crewV(p.x,height,p.z);
       const dist=(18.745+u*9.34)*(1+.656*lean);
       // Pull back down the channel. A portrait frame needs up to
       // 18 m more room, but the pier can be folded in beside us.
       const side=10.92-3.746*u;
       eye=frame(target,side,3.857+.841*u-height,Math.sqrt(dist*dist-side*side));
       fov=58.5;
    }else if(age<527){
       const u=unit(372,527);
       orbit(p,0,-1.814,1.161,15.11+u*.831,-4.851-.96*u,-p.yaw+.067-.164*u);
       fov=47;
    }else if(age<706){
       const u=unit(527,706);
       const to=crewVec(c).lerp(crewVec(p),.41);
       orbit(to,0,0,0,45-u*7.941,28-13*u,1.354-.517*u);
       fov=56;
    }else{
       const u=unit(706,844);
       const rise=13.41+2.585*u;
       orbit(c,p.x-c.x,rise,0,27.104-u*4.137,5.653-rise,-.382+.291*u);
       eye.y=Math.max(eye.y,southTop+3.414-.769*u);
       fov=60+portrait*7;
    }
 }else if(m.mode==='out'){
    if(age<204){
       const u=unit(0,204);
       const last=m.last.point;
       const to=crewVec(last).lerp(crewVec(p),.217+.493*u);
       orbit(to,0,0,0,17.91+u*8.882,8.12-13.61*u,1.31+.577*u);
       fov=58;
    }else if(age<514){
       const u=unit(204,514);
       orbit(p,0,-2.841,0,26.82+4.914*u,4.351-8.812*u,-1.661+1.648*u);
       fov=53;
    }else if(age<874){
       const u=unit(514,874);
       orbit(p,0,-1.944,0,17.317+2.598*u+8.317*lean,-5.133+u, -p.yaw-.073+.142*u);
       fov=44;
    }else if(age<1209){
       const u=unit(874,1209);
       orbit(c,0,14.741,0,65.11+u*9.66,27.81+u*9.145,-.87+.497*u);
       fov=52;
    }else if(age<1521){
       const u=unit(1209,1521);
       orbit(c,0,1.327,0,9.641-3.013*u,3.441+4.627*u,.456+.274*u);
       fov=43;
    }else if(age<1843){
       const u=unit(1521,1843);
       orbit(p,0,-3.796,1.216,22.991-1.213*u,-4.384-u, .104-.216*u);
       fov=49;
    }else{
       const u=unit(1843,2205);
       orbit(c,0,18.758,0,51.773+6.717*u,-8.127+5.144*u,.573+.361*u);
       fov=61;
    }
 }else if(m.mode==='won'){
    const u=unit(0,627);
    orbit(c,0,1.936+.14*portrait,2.779,11.177+.731*u,1.547,.119-.271*u);
    fov=46+portrait*6;
 }else{
    const u=unit(0,572);
    orbit(p,0,-4.414-portrait*.943-wide*1.133,0,20.19+u*1.338,-3.747,-p.yaw+.073-.141*u);
    // The invitation may stay up indefinitely. Its sightline must
    // clear the tallest fold even at the bottom of a breathing cycle.
    eye.y=Math.max(eye.y,southTop+2.371);
    fov=49+portrait*6;
 }
 crewViewSet(v,target,eye,aspect,fov);
 e.cut=calm?.651:1;e.start=true;
 e.at.copy(target);e.pitch=.24;e.yaw=0;e.manual=e.tilt=0;
 crewSightline(v,q,a);
 return true;
}

/* Preserve look input and perspective. Work backwards from the
   camera's horizontal and vertical field of view to find the
   nearest point on its boom that contains both the courier and
   the upcoming cut. The boom can extend instantly and settles back
   gradually. Turning the view by hand releases the second subject. */
function crewLumiFrame(q,e,a,eye,aspect,dt,force){
 const m=q.pleat.active,s=m.spring;
 const direction=eye.clone().sub(e.at);
 const orbit=direction.length()||1;
 direction.normalize();
 const right=crewV(direction.z,0,-direction.x).normalize();
 const up=direction.clone().cross(right);
 const angle=a.aim?.416:.468;
 let range=orbit+1.116;
 function fit(x,y,z,margin){
    const offset=crewV(x-e.at.x,y-e.at.y,z-e.at.z);
    const u=(Math.abs(offset.dot(right))+margin)/(angle*aspect*.888);
    const v=(Math.abs(offset.dot(up))+margin)/(angle*.844);
    return Math.max(u,v)+offset.dot(direction);
 }
 if(s&&!e.manual){
    const g=crewLumiPoint(m.lines[s.i],crewLumiAimY(q,m,a));
    const weight=(1-Math.exp(-13.01*Math.max(0,dt)))*ss(0,18,q.t-s.at);
    e.at.y=lerp(e.at.y,(g.y+a.y+a.height*.571)*.5,weight);
    e.at.x+=clamp((g.x-e.at.x)*weight,-1.876,1.876);
    e.at.z+=clamp((g.z-e.at.z)*weight,-1.876,1.876);
    range=Math.max(range,Math.min(orbit+4.717,fit(g.x,g.y,g.z,.346)));
 }
 range=Math.max(range,fit(a.x,a.y,a.z,.143),fit(a.x,a.y+a.height,a.z,.221));
 const slow=damp(e.cordRange||orbit,range,5.69,force?1:dt);
 e.cordRange=Math.max(range,slow);
 eye.copy(e.at).addScaledVector(direction,e.cordRange);
}
