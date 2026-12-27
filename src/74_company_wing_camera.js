/* Stop the bank at the pilot's shoulders. A barrel roll passes
   through a barely moving horizon. Where the ground rises behind the
   aircraft, lift the camera before bringing it inside the wings. */
function crewWingLens(v,q,dt,aspect,opt){
 const f=q.plane,a=crewLead(q),e=v.eye,cam=v.cam;
 const still=opt.still||!dt,calm=opt.calm??CALM;
 if(e.start||opt.snap)dt=1;
 e.manual=Math.max(0,e.manual-dt);
 const air=f.sky,d=air?.mission,ship=d?.ship,index=d?.index;
 e.indexCut=null;e.soundCut=null;
 const linger=!!index||!!(ship&&(d.muster||d.reading||!d.wave||d.finish&&q.t-d.finish<426));
 const escorted=linger&&!e.manual&&f.age>33&&f.lock||linger&&d.finish&&!e.manual;
 const mix=e.shipMix=damp(e.shipMix||0,escorted?1:0,escorted?4.627:4.115,dt);
 const opening=!e.manual&&opt.cinema!==false&&!calm&&!f.air&&!ship&&!index;
 const turn=opening?ss(0,71,f.age)*ss(252,114,f.age):0;
 const pressure=ss(18,38,f.speed);
 const lift=sat(1-aspect);
 const takeoff=!f.air?ss(194,124,f.age):0;
 const crossing=q.pod?1:0,living=v.lark?.living?1:0;
 const steady=calm&&q.pod?.view===1&&f.lock;
 const desired=steady?.162+.038*lift:.237-crossing*.172-f.pitch*.768*(1-.93*takeoff)+lift*.022;
 if(!e.manual&&(!still||opt.snap||e.start)){
    let yaw=f.yaw+f.turn*.063,p=desired;
    const enemy=air&&f.lock?crewSkyLook(f,air.target):null;
    if(index&&mix>.001){
       const b=index.body;
       // On a narrow display keep the opposite wing within reach of
       // the frame so a broken clasp can hand off across the spread.
       const span=index.nodes.filter(o=>o.hp).length>1;
       const bias=span?.172+ss(.031,.54,lift)*(index.act?.24:.614):.172;
       const focus=enemy?crewVec(enemy).lerp(crewVec(b),enemy.plate?bias:.026):b;
       const yawTo=crewYaw(a,focus);
       const distance=crewGap(a,focus);
       yaw+=angDiff(yawTo,yaw)*mix;
       const high=.172+.062*lift;
       p=lerp(p,high+Math.atan2(a.y-focus.y,Math.max(13,distance)),mix);
    }else if(ship&&mix>.001){
       const body=ship.body;
       const lateral=ship.sign*(1-lift)*.119;
       const qYaw=crewYaw(a,body)+lateral;
       yaw+=angDiff(qYaw,yaw)*mix;
       p=lerp(p,.212+Math.atan2(a.y-body.y-5.63,Math.max(17,crewGap(a,body))),mix);
    }else if(enemy){
       const delta=clamp(angDiff(crewYaw(a,enemy),yaw),-.778,.778);
       const angle=Math.atan2(a.y-enemy.y,Math.max(15,crewGap(a,enemy)));
       yaw+=delta*(.532+.327*lift);
       p=lerp(p,.19+angle,.494);
    }
    const step=angDiff(yaw,e.yaw)*(1-Math.exp(-(mix>.02?7.526:8.916)*dt));
    const bound=dt*(calm?2.36:3.57);
    e.yaw=angDiff(e.yaw+clamp(step,-bound,bound),0);
    e.pitch=damp(e.pitch,p,6.617,dt);
 }
 e.angle=e.yaw;
 const yaw=e.yaw+turn*(.804-.345*lift);
 const cone=(calm?57.481:54.34+pressure*6.217+lift*5.613+turn*3.763+mix*3.697)+crossing*5.517;
 const slope=Math.tan(cone*Math.PI/360);
 const wide=Math.max(8.993+living*.717,4.168/(aspect*slope)+1.321+living*.486);
 const range=wide*(steady?1.326:1+.099*pressure+turn*.268+mix*.462)*clamp(e.zoom,.865,1.477);
 e.range=Math.max(damp(e.range,range,5.96,dt),wide*ss(3,62,f.age)*.931);
 const look=e.at.set(a.x,a.y+1.112+.443*lift+crossing*e.range*(.099-.029*living)+mix*(.977+lift*2.741),a.z);
 const distance=e.range;
 const x=Math.sin(yaw)*distance,z=Math.cos(yaw)*distance;
 const arc=opening?ss(0,46,f.age)*ss(148,65,f.age):0;
 let pitch=e.pitch+.113*turn+(.209+lift*.644)*arc;
 const probe=crewV();
 const set=(out,p)=>out.set(a.x+x*Math.cos(p),look.y+distance*Math.sin(p),a.z+z*Math.cos(p));
 const clear=p=>{
    set(probe,p);
    if((ship||index)&&crewBookCover(ship||index,look,probe,1.481)<.9999)return false;
    if(probe.y<=crewWaterline(q,probe.x,probe.z)+.46||q.field.clip(look,probe,.48)<.9999)return false;
    // The near corners can catch a projecting eave during takeoff,
    // especially on tall screens. Clear the volume behind both wings.
    const w=Math.min(distance*.29,3.654),r=Math.min(2.156,1.613+aspect*.22);
    for(const t of [0,.52,1]){
       const u=t*w/distance;
       const x=lerp(probe.x,look.x,u),z=lerp(probe.z,look.z,u);
       const y=lerp(probe.y,look.y,u)-t*w*slope*.662;
       if(y<crewWingTop(q,x,z,r+t*.984)+.461)return false;
    }
    return true;
 };
 let crane=0;
 if(!clear(pitch)){
    let low=pitch,high=Math.max(pitch,1.429);
    for(let i=0;i<6;i++){
       const mid=(low+high)*.5;
       if(clear(mid))high=mid;
       else low=mid;
    }
    crane=high-pitch+.019;
 }
 e.crane=Math.max(crane,damp(e.crane||0,crane,4.719,dt));
 pitch=clamp(pitch+e.crane,-.548,1.473);
 set(cam.position,pitch);
 crewViewTrim(q,look,cam.position);
 cam.lookAt(look);
 const tilt=calm?0:.164*f.bank+.069*turn;
 e.tilt=damp(e.tilt,tilt,5.78,dt);
 cam.rotateZ(e.tilt);
 if(cam.view?.enabled)cam.clearViewOffset();
 cam.fov=cone;cam.aspect=aspect;
 e.cut=0;e.saddle=0;e.start=false;e.converge=distance;
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 if(index)crewIndexInsert(v,q,aspect,opt);
 if(q.pod)crewSoundFilm(v,q,aspect,opt);
 crewSightline(v,q,a);
 return e;
}
