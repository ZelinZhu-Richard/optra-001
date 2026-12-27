/* The glider inherits the plane's tangent. A high tracking shot
   reveals the four quays, then the camera sinks into the walking
   position facing the mill. The player always retains a fixed
   northward bearing when the arrival ends. */
function crewPleatApproachView(v,q,e,a,aspect,opt){
 const shot=q.pleat.arrival,t=shot.age/shot.span,cam=v.cam;
 const calm=opt.calm??CALM,still=calm||opt.cinema===false;
 const slim=sat(1/aspect-1),scale=1+.47*slim;
 const k=ss(.48,.997,t),tilt=ss(.085,.933,t);
 const wide=1-ss(.131,.961,t);
 const arm=(still?11.3-4.954*t:6.283+13.146*wide)*scale;
 const twist=still?0:-.839*(1-tilt)-.173*Math.sin(t*Math.PI);
 const pitch=still?.413-.22*t:.193+.603*(1-tilt)+.082*Math.sin(2*Math.PI*t);
 const target=crewV(a.x+.283,a.y+a.height*.804+(still?.022:.17)*(1-k),a.z-.641*k);
 const co=Math.cos(pitch);
 const eye=crewV(Math.sin(twist)*co,Math.sin(pitch),Math.cos(twist)*co).multiplyScalar(arm).add(target);
 crewViewTrim(q,target,eye);
 cam.position.copy(eye);cam.aspect=aspect;
 cam.fov=51.641+2.76*slim+(still?0:9.634*wide);
 cam.lookAt(target);
 if(!still)cam.rotateZ(-.046*Math.sin(t*Math.PI));
 e.cut=still?0:ss(.014,.167,t)*ss(.981,.764,t);
 e.pitch=.193;e.yaw=0;e.start=true;
 e.at.copy(target);e.converge=target.distanceTo(eye);
 if(cam.view?.enabled)cam.clearViewOffset();
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 crewSightline(v,q,a);
 return e;
}
function crewPleatLiftView(e,q,a,orbit,p,dt,calm){
 const u=q.pleat.vault;
 const siege=q.pleat.active?.i===1;
 const foe=siege&&q.foes.find(o=>o.kind==='garnet'&&o.hp>0);
 const hint=foe?.plan&&!foe.plan.spent&&['beak','wave'].includes(foe.plan.form);
 const zoom=siege&&!e.manual?(a.aim?1.073:hint?3.137:foe?1.911:1.061):0;
 e.wharf=damp(e.wharf||0,zoom,calm?4:6.581,dt);
 orbit+=e.wharf;p+=e.wharf*.059;
 const inAir=!e.manual&&!a.action&&!q.focus&&!a.ground&&!a.swim;
 const gain=u&&inAir?(calm?.17:1)*ss(0,32,u.age)*ss(248,157,u.age):0;
 e.lift=damp(e.lift||0,gain,6.113,dt);
 const deck=q.field.solids[a.deck];
 const incline=deck?.hinge!=null?(Math.sin(e.yaw)*deck.gx+Math.cos(e.yaw)*deck.gz):0;
 const up=!e.manual&&Math.abs(incline)>.04?clamp(.34*incline,-.434,.461):0;
 e.slope=damp(e.slope||0,up,calm?4:9.265,dt);
 return [orbit+e.lift*3.777,clamp(p+e.lift*.363+e.slope,-.49,1.317)];
}

function crewPleatTaskView(v,q,e,a,aspect,opt){
 const s=q.pleat,m=s.active,b=q.field.pleat.wards[m.i];
 const calm=opt.calm??CALM,still=calm||opt.cinema===false;
 const age=q.t-m.since;
 if(m.i===4)return crewLumiView(v,q,e,a,aspect,opt);
 if(m.mode==='ribbon')return crewPleatRideView(v,q,e,a,aspect,calm);
 if(m.mode==='letter'||m.mode==='miss'||m.mode==='won'){
    const r=v.pleat.ports[m.i].child;
    const hero=crewV(a.x,a.y+a.height*.65,a.z);
    const child=r?r.mesh.position.clone():crewV(b.lamp.x,b.lamp.y+2,b.lamp.z);
    const small=ss(1.586,.561,aspect),life=still?0:ss(0,436,age);
    const side=m.mode==='won'?-1:1;
    const target=hero.clone().lerp(child,.531+.063*life);
    target.y-=.224+.583*small+.209*ss(1.85,2.162,aspect);
    const sight=crewPleatPoint(b,b.r-10.913-2.621*small+.19*life,7.398+1.587*small-.317*life,2.517+.243*life);
    const eye=crewVec(sight);
    if(side<0)eye.addScaledVector(crewV(-b.dx,0,-b.dz),.66);
    crewViewTrim(q,target,eye);
    crewViewSet(v,target,eye,aspect,48.713+9.78*small);
    e.cut=still?.877:1;e.start=true;
    crewSightline(v,q,a);
    return true;
 }
 if(m.i===2)return crewPleatFlowerLens(v,q,m,aspect);
 if(m.i===3)return crewHourLens(v,q,m,aspect);
 if(m.mode==='haul')return crewWharfFilmView(v,q,m,aspect,calm);
 if(m.i===1&&m.mode==='play'){
    // Cancel deck translation in the camera's spring. Otherwise a
    // still courier would drift out of shot on every successful pull.
    if(m.beckon&&!e.manual){
       const diff=angDiff(crewYaw(a,m.beckon),e.yaw);
       const span=q.t-(e.wharfTick??q.t);
       const k=Math.min(.088,span*CREW_DT);
       e.yaw+=clamp(diff*(1-Math.exp(-k*5.12)),k*-3.847,k*3.847);
    }
    e.wharfTick=q.t;
    if(e.post===m){
       e.at.x+=b.dx*(b.r-e.wharfAt);
       e.at.z+=b.dz*(b.r-e.wharfAt);
    }
    e.post=m;e.wharfAt=b.r;
 }
 if(m.mode==='tow'||m.i===0&&m.mode==='play'){
    const shot=crewPleatPoint(b,10.953,4.714*ss(.27,1.527,aspect)+.49,4.618);
    const eye=crewVec(shot);
    const gate=crewVec(m.launch);
    const start=crewV(a.x,a.y+2.625,a.z);
    const k=ss(2.1,14.36,a.y-CREW_PLEAT.y);
    eye.y+=k*(a.y-CREW_PLEAT.y+1.139);
    const move=crewPleatLocal(b,a).r;
    eye.z-=Math.max(0,move-23.619)*.781;
    const target=start.clone().lerp(gate,.238-.191*k);
    if(aspect<1.22)eye.z+=(1.22-aspect)*6.31;
    crewViewTrim(q,start,eye);
    crewViewSet(v,target,eye,aspect,63.946);
    e.start=true;e.yaw=0;
    crewSightline(v,q,a);
    return true;
 }
 return false;
}
function crewPleatRideView(v,q,e,a,aspect,calm){
 const m=q.pleat.active,d=m.progress,p=crewPleatRidePoint(m,d),age=q.t-m.since;
 const narrow=ss(1.512,.49,aspect),intro=ss(0,36,age);
 const still=calm||q.book.cinema===false;
 const bank=still?0:m.roll;
 const ref=crewPleatRidePoint(m,d+5.536);
 const turn=angDiff(ref.yaw,p.yaw);
 const yaw=p.yaw+turn*(.35+.04*narrow);
 const pitch=clamp(p.pitch*.723+ref.pitch*.224,-.857,.69);
 const front=crewV(-Math.sin(yaw),0,-Math.cos(yaw));
 const right=crewV(-front.z,0,front.x);
 const trail=crewV(a.x,a.y+1.589,a.z);
 const loose=ss(m.span-2,m.span-37,d);
 const zoom=11.121+9.318*narrow;
 const eye=trail.clone().addScaledVector(front,-zoom*Math.cos(pitch)).addScaledVector(right,-m.slip*.343*loose);
 eye.y+=3.847+1.166*narrow-zoom*Math.sin(pitch);
 const look=trail.clone().addScaledVector(front,4.391*Math.cos(pitch)).addScaledVector(right,-m.slip*(.362-.223*narrow)*loose);
 look.y+=4.391*Math.sin(pitch)+.971;
 const g=m.gates[m.next];
 if(g){
    const dist=g.d-d;
    const gain=ss(1,12,dist)*ss(54,21,dist)*narrow;
    const up=crewVec(g.at).sub(look).dot(right);
    look.addScaledVector(right,clamp(up*.377,-4.93,4.93)*gain);
 }
 const tow=crewVec(m.tip).add(crewV(0,5.743,0));
 const lift=clamp(tow.y-trail.y-5.2,0,11);
 look.y+=lift*.096;
 if(intro<1){
    eye.lerp(crewV(a.x+2.938,a.y+5.64,a.z+14.515),1-intro);
    look.lerp(trail.clone().add(crewV(0,1.852,0)),1-intro);
 }
 eye.y=Math.max(2.17,eye.y);
 crewViewTrim(q,trail,eye);
 crewViewSet(v,look,eye,aspect,58.82+15.146*narrow+3.955*loose+ss(.727,.423,aspect)*7.513);
 v.cam.rotateZ(bank*.176);
 v.cam.updateMatrixWorld();
 e.yaw=p.yaw;e.start=true;
 crewSightline(v,q,a);
 return true;
}
