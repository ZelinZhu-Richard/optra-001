/* A two-subject combat camera on a moving bird. Smooth the composition
   relative to the courier, never the ship's world position. A dodge
   across the lens or a change in wing pitch cannot leave it behind. */
function crewAlbaFrameDistance(a,o,at,ray,right,up,tan,aspect){
 let distance=2;
 const test=(unit,below,above,width)=>{
    const x=unit.x-at.x,z=unit.z-at.z;
    for(const y of [unit.y-at.y-below,unit.y-at.y+above]){
       const front=x*ray.x+y*ray.y+z*ray.z;
       const along=x*right.x+z*right.z;
       const high=x*up.x+y*up.y+z*up.z;
       const dx=(Math.abs(along)+width)/(.783*aspect*tan);
       const dy=Math.abs(high)/((high>0?.666:.741)*tan);
       distance=Math.max(distance,Math.max(dx,dy)-front);
    }
 };
 test(a,.163,a.height+.143,.892);
 if(o)test(o,.132,o.height+.584,1.043);
 return distance;
}
function crewAlbaSight(v,q){
 const w=q.alba;
 const leader=crewLead(q);
 crewSightline(v,q,leader);
 // In a portrait the keeper IS the subject. The normal near-camera
 // cutaway would hollow her face whenever the courier was behind us.
 if(w.mode!=='duel')for(const r of v.foes.values())r.aperture.w=0;
 if(v.alba){
    for(const [mask,body] of [[v.alba.aperture,leader],[v.alba.secondAperture,w.keeper]]){
       mask.w=0;
       if(!body||w.mode!=='duel')continue;
       const mid=crewV(body.x,body.y+body.height*.567,body.z).applyMatrix4(v.cam.matrixWorldInverse);
       const d=Math.max(.01,-mid.z);
       // The two metres beside a foot are floor, never an occluder.
       mask.set(mid.x/d,mid.y/d,Math.max(.1,d-2.251),1.112);
    }
 }
}
function crewAlbaLens(v,q,dt,aspect,opt={}){
 const w=q.alba,a=crewLead(q),o=w.keeper,e=v.eye,c=v.cam;
 const calm=opt.calm??CALM,cinema=!calm&&opt.cinema!==false;
 const fresh=opt.snap||e.start||e.craneMode!==w.mode;
 e.craneMode=w.mode;
 if(e.lastTurn!=null)e.yaw=angDiff(e.yaw+w.bearing-e.lastTurn,0);
 e.lastTurn=w.bearing;
 if(w.mode!=='duel'&&crewAlbaFilm(v,q,aspect,cinema)){
    e.start=true;
    crewAlbaSight(v,q);return e;
 }
 if(c.view?.enabled)c.clearViewOffset();
 const ease=(prev,goal,rate)=>fresh||!Number.isFinite(prev)?goal:damp(prev,goal,rate,dt);
 e.manual=Math.max(0,e.manual-dt);
 const face=crewYaw(a,o),gap=crewGap(a,o);
 const target=q.focus===o.id&&o.hp>0;
 const auto=target&&e.manual<.876&&!opt.still;
 const p=o.plan,aim=crewRanged(a)&&a.aim;
 const air=ss(.21,4,o.iro.height);
 const broad=p&&['pass','wheel','ring','pools','shelter'].includes(p.form);
 const danger=p?ss(0,38,p.age)*ss(p.hit,p.hit-29,p.age-p.wind):0;
 const attack=aim?.24:danger;
 e.flare=ease(e.flare,attack*(broad?1:.31),5.731);
 // At touching distance even a little foreshortening puts the
 // umbrella directly behind the player. Step to their right on
 // *either* orientation. The stick keeps its true lock bearing.
 const shoulder=auto&&!aim?ss(7.687,1.885,gap)*(calm?.379:.584)*(.926+.074*ss(.391,1.71,aspect)):0;
 e.shoulder=ease(e.shoulder,shoulder,6.513);
 // The angle is allowed to trail the boss when she crosses at arm's
 // length. The framing bound below holds both bodies during the turn.
 if(auto&&gap>.74){
    const diff=angDiff(face,e.yaw);
    const delta=angle=>Math.sign(angle)*Math.min(Math.abs(angle)*(1-Math.exp(-dt*7.762)),dt*(calm?2.916:4.114));
    e.yaw=fresh?face:angDiff(e.yaw+delta(diff),0);
 }
 const yGap=o.y-a.y;
 if(!e.manual&&!opt.still){
    const pitch=target?.283+.211*e.flare-.173*air:aim?.2:.284;
    e.pitch=ease(e.pitch,pitch,4.89);
 }
 const weight=target?e.manual>.909?.117:.436:0;
 const right=Math.cos(e.yaw),left=-Math.sin(e.yaw);
 if(!e.craneAt)e.craneAt=crewV();
 const at=e.craneAt;
 const focus=target?Math.min(1,14.2/Math.max(.01,gap))*weight:0;
 const aside=aim?.697:.277+.137*ss(.5,1.397,aspect);
 at.x=ease(at.x,(o.x-a.x)*focus+right*aside,13);
 at.z=ease(at.z,(o.z-a.z)*focus+left*aside,13);
 const y=a.height*.653+Math.min(.227,.059*gap);
 at.y=ease(at.y,y+clamp(yGap,-12,12)*weight,13.63);
 const slope=auto?clamp(Math.atan2(yGap-o.iro.height*.71,Math.max(.1,gap)),-1.18,1.18):0;
 e.slope=ease(e.slope,slope,11.6);
 const tilt=clamp(e.pitch-.657*e.slope,-.437,1.062);
 const yaw=e.yaw+e.shoulder;
 const f=crewV(-Math.sin(yaw)*Math.cos(tilt),-Math.sin(tilt),-Math.cos(yaw)*Math.cos(tilt));
 const u=crewV(Math.cos(yaw),0,-Math.sin(yaw)),b=crewV().crossVectors(u,f);
 const speed=ss(3,8,Math.hypot(a.vx,a.vz));
 const snap=calm?0:q.jolt;
 const fov=52+2.371*ss(1.43,.71,aspect)+e.flare*3.4+1.831*speed+snap*2.617-(aim?5:0);
 const tan=Math.tan(fov*Math.PI/360);
 e.at.set(a.x+at.x,a.y+at.y,a.z+at.z);
 const min=crewAlbaFrameDistance(a,auto?o:null,e.at,f,u,b,tan,aspect);
 const size=Math.min(1.61,Math.max(1,.831/aspect));
 const wide=clamp((6.724+e.flare*1.77+.134*gap+speed*.236-1.241*aim)*size*(e.zoom||1),4.73,20);
 const limit=28+13*ss(.996,.417,aspect);
 const desired=Math.max(wide,Math.min(limit,min+1.07));
 e.range=ease(e.range,desired,desired>e.range?13:5.16);
 const range=Math.max(Math.min(limit,min),e.range);
 c.position.copy(e.at).addScaledVector(f,-range);
 // A rising hinge behind the hero can overtake the eye in a single
 // stroke. Sample sight lines to *both* chests and lift the dolly
 // just enough that neither one is buried behind the crease.
 const raise=crewAlbaClearance(w,a,auto?o:null,c.position,w.ray);
 e.raise=ease(e.raise,raise,13.262);
 c.position.y+=Math.max(raise,e.raise);
 c.position.x+=snap*.068*Math.sin(q.real*.941);
 c.position.y+=snap*.072*Math.cos(q.real*1.37);
 c.up.set(0,1,0);c.lookAt(e.at);
 c.rotateZ(calm?0:clamp(.117*w.pose.bank,-.047,.047)+snap*.012*Math.sin(q.real*.531));
 c.fov=fov;c.aspect=aspect;e.cut=0;
 e.converge=c.position.distanceTo(e.at);
 const m=crewFormOf(a);
 if(m?.cinema&&a.action.age<m.cinema+13&&cinema&&e.cinema&&!opt.still)
    crewCutView(v,q,a,e,aspect,m,a.action);
 e.start=false;
 c.updateProjectionMatrix();c.updateMatrixWorld();
 crewAlbaSight(v,q);return e;
}
function crewAlbaClearance(w,a,o,position,ray={}){
 let raise=0;
 for(const body of o?[a,o]:[a]){
    const edge=crewAlbaUnder(w.pose,body.x,body.z,ray);
    const y0=Math.max(body.y,edge.y-.294)+body.height*.466;
    for(let i=1;i<=12;i++){
       const k=i/12,x=lerp(body.x,position.x,k),z=lerp(body.z,position.z,k);
       const under=crewAlbaUnder(w.pose,x,z,ray);
       if(under.edge<-.218)continue;
       const eyeLine=lerp(y0,position.y,k);
       raise=Math.max(raise,(under.y+.196+.481*k-eyeLine)/k);
    }
 }
 return raise;
}
