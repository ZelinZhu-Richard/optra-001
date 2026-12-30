/* The party and the original adventure share one outfit. Keep the
   miniature Tuck for the time echoes, paper puppets and the old coat. */
let hillRig=null,hillClassic=false,hillPost=null;
function wearHillCoat(t){
 if(hillRig)hillRig.lamp.uNearBird.value.w=0;
 if(!TK.root.visible)return;
 const used=mode==='title'||!hillClassic;
 if(used&&!hillRig){
    hillRig=crewHillRig();
    gazeLamp(hillRig);
    TK.body.add(hillRig.mesh);
 }
 if(!hillRig)return;
 if(hillRig.plunge?.mesh.visible)plungeStow(hillRig);
 if(hillRig.worn!==used){
    for(const m of TK.pieces)m.visible=!used;
    hillRig.mesh.visible=hillRig.worn=used;
 }
 if(!used)return;
 const still=mode==='title',frozen=CALM&&still;
 const time=still?(frozen?4.23:titleT):t;
 const pace=still?0:clamp(P.speed/7,0,1);
 const strain=still?0:P.stun||P.burning||P.tired?1:P.state==='climb'?.68:.24*pace;
 crewHillPose(hillRig,TK.j,time,pace,strain);
 if(still)hillWatch(hillRig,time);
 else{
    if(hillStride)crewHillStand(hillRig,hillStride);
    if(mode==='firstLight'&&!sparkFlight.q.open&&P.state==='air'){
       if(CALM)crewHillGaze(hillRig,roundFilm.bird.position,1);
       else plungeChase(hillRig,sparkFlight.q,roundFilm.bird.position,camera);
    }else if(mode==='firstLight'&&!CALM&&P.state==='glide'&&sparkFlight.q.t-sparkFlight.q.opened<1.142){
       const q=sparkFlight.q;
       if(q.t-q.opened<.093)plungeChase(hillRig,q,roundFilm.bird.position,camera,ss(0,.093,q.t-q.opened));
       else laceLook(hillRig,q,roundFilm.bird.position);
    }else if(mode==='firstLight'&&sparkClose(sparkFlight.q)&&P.state==='glide'){
       sparkCup(hillRig,sparkFlight.q,roundFilm,sparkStage);
    }
    if(mode==='firstLight'&&!CALM)gazeFall(hillRig,sparkFlight.q,roundFilm,camera);
    if(trip.classRun)wingmateLook(hillRig);
    if(unsent.crossing&&!unsent.crossing.boat)otherLook(hillRig,unsent.crossing);
    if(plumeLanding()){
       const age=sparkFlight.q.t-sparkLand;
       hillRig.j.head.rotation.z+=.155*Math.sin(age*6.17)*ss(1.217,.541,age);
    }else if((mode==='dispatch'||mode==='firstLight')&&!finchCut.active&&filmT>=dispatchBeach)dispatchPerch(hillRig);
 }
}
function hillWatch(r,t){
 const take=crewHillStory(t);
 crewHillWatch(r,take);
 if(!hillPost){
    const pet=crewBeastRig(0);
    hillPost={pet,shadow:contact(coverRig,1.34,1.08,.81)};
    coverRig.add(pet.mesh);
 }
 const {pet,shadow}=hillPost;
 crewHillFriend(pet,take);
 shadow.position.set(pet.mesh.position.x,.031,pet.mesh.position.z);
 shadow.visible=pet.mesh.visible;
 shadow.material.opacity=take.fold*(1-ss(.4,1.24,pet.mesh.position.y))*.79;
 const {perch,beat}=take,swift=getPip();
 const where=r.j.hand1.localToWorld(crewV(0,0,0)).add(crewV(0,.046,0));
 const main=coverRig.worldToLocal(where);
 const air=crewHillPip(main,take);
 const landing=coverRig.localToWorld(air.position);
 const fwd=crewV(Math.cos(air.yaw),air.pitch,Math.sin(air.yaw)).applyQuaternion(coverStage.quaternion);
 swift.pose(landing,fwd,crewUp,air.scale,beat,perch,air.look,air.bank);
 const target=landing.clone().add(crewV(0,.19,0));
 if(pet.mesh.visible){
    const down=pet.j.face.localToWorld(crewV(0,.147,-.103));
    target.lerp(down,take.dawn);
 }
 crewHillGaze(r,target,air.scale);
}

let hillStride=null;
function hillFooting(){
 const free=(mode==='play'||mode==='photo'||mode==='pause'||mode==='dispatch'&&!finchCut.active||sparkAshore());
 if(!free||hillClassic||supperSitting()||P.state!=='ground'||P.tumble||P.stun||POSE.sq>.11||
    P.on||caravan.rider||airborneShoal||isSailing()||loftedSkiff()||inMinuteFight()||
    trip.cut||wildEngaged()||trip.kind==='minute'||isHeronZone()){
    hillStride=null;
    return;
 }
 const h=TK.root.position.y+TK.body.position.y;
 hillStride=crewHillWalk(P,POSE.ph,quireFloor,h,hillStride);
 TK.body.position.y=hillStride.y-TK.root.position.y;
 TK.j.torso.rotation.x+=hillStride.pitch;
}
