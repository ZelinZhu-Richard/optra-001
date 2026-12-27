/* Steering belongs to the hull. Both hands track the rotating yoke
   in its own frame, independently of the pilot's hip height. */
function crewAviator(r,craft,q,a,time,seat){
 const f=q.plane,j=r.j,dims=crewCuttings[crewRole(a)],speed=f.thrust;
 const quiet={...a,ground:true,action:null,vx:0,vy:0,vz:0,stun:0,tagged:0};
 crewPose(r,quiet,time,{relax:1,wind:4.51+speed*3.8});
 const at=craft.root.localToWorld(crewV(0,.345,.059));
 // At full size the rig lives at the scene origin. A pop-up
 // mounts both skins on a scaled hinge, in its own coordinate frame.
 if(r.mesh.parent?.isGroup)r.mesh.parent.worldToLocal(at);
 const root=r.root,hip=dims.hip;
 const bank=f.bank,pitch=f.pitch;
 const look=clamp(f.turn*.248,-.34,.34);
 const breathe=Math.cos(time*2.369)*.009;
 root.quaternion.slerp(craft.root.quaternion,seat);
 at.add(crewV(0,-hip,0).applyQuaternion(root.quaternion));
 r.mesh.position.lerp(at,seat);
 r.mesh.updateMatrixWorld(true);
 j.hip.position.set(0,hip,0);
 j.hip.rotation.set(-.014,0,0);
 j.chest.position.copy(j.hip.position);
 j.chest.rotation.set(-.126-.157*speed+.182*pitch+breathe,look*.417,.104*bank,'YXZ');
 j.neck.rotation.set(.154+.099*speed-.274*pitch+2*breathe,look,-.217*bank,'YXZ');
 j.skirt.rotation.set(.361,0,.083*bank);
 for(const d of [-1,1]){
    const leg=crewV(d*dims.stance,0,0).add(j.hip.position);
    const delta=.064*bank*d+.021*f.climb/22;
    const pedal=craft.root.localToWorld(crewV(d*(craft.living?.491:.204),craft.living?.038:-.168,-.451+delta));
    const foot=j['foot'+d],p=root.worldToLocal(pedal);
    p.y+=dims.sole;
    foot.position.lerp(p,seat);foot.rotation.set(-.466,-d*.071,.056*d);
    crewChain(j,d,false,leg,foot.position,crewV(d*.541,.619,-1.106),dims.thigh,dims.shin,dims.leg,-.076*d);
    const start=crewV(d*dims.span,dims.shoulder,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
    const grip=craft.j.stick.localToWorld(crewV(d*.207,.047,0));
    const hand=j['hand'+d];
    hand.position.lerp(root.worldToLocal(grip),seat);
    hand.rotation.set(-1.477,d*.061,d*1.697);
    crewChain(j,d,true,start,hand.position,crewV(d*.81,-.601,.431),
       dims.upper,dims.lower,dims.arm,d*.083);
    const weapon=j['weapon'+d];
    if(weapon)weapon.scale.setScalar(.00001);
 }
 crewStream(r,time,.84+speed*.16,.72,.36*bank,7.643+speed*4.786);
}
const crewWingSpin=(f,calm=CALM)=>calm||!f?.roll?0:-ss(80,0,f.roll)*f.side*TAU;
function crewSkylarkPose(v,q,time){
 const a=crewLead(q),f=q.plane;
 const lift=q.glideExit,after=f?0:lift?q.t-lift.at:999;
 if(!f&&after>83)return;
 const paint=v.samplePaint??q.book.air.paint;
 const gilt=paint===CREW_PIPER&&q.book.air.sound.gold===CREW_SOUND_FULL;
 if(!v.lark||v.lark.paint!==paint||gilt!==!!v.lark.gilt){
    if(v.lark)crewDropRig(v.lark);
    const r=v.lark=crewSkylarkRig(false,paint,gilt);
    r.paint=paint;
    v.sc.add(r.mesh);
 }
 const r=v.lark,j=r.j;
 const state=f||lift.from;
 const age=f?.age||146;
 const fade=f?ss(0,16,age):ss(83,41,after);
 const turn=f?(f.air?21:57):51;
 const seat=ss(0,turn,age);
 const extend=(f?f.open:ss(67,0,after))*ss(5,turn+18,age);
 const lean=state.bank+crewWingSpin(f);
 const pitch=state.pitch;
 r.mesh.visible=fade>.003;
 r.mesh.position.copy(crewVec(f?a:state));
 if(!f){
    const dt=after/120;
    r.mesh.position.add(crewV(state.vx*dt*.596,-dt*7.926,state.vz*dt*.596));
 }
 r.root.rotation.set(pitch*seat,state.yaw,lean*seat+(f?0:after*.009),'YXZ');
 r.root.scale.setScalar(lerp(.157,1,seat)*(f?1:ss(82,0,after)));
 r.show.set(fade,f?.hurt?ss(0,29,f.hurt):0,f?.roll?.436:.117,0);
 r.mesh.castShadow=fade>.33;
 j.gloves.scale.setScalar(.00001);
 // Airspeed, rate of climb and altitude above the nearest surface.
 j['dial-1'].rotation.z=1.973-3.946*sat(((state.speed??Math.hypot(state.vx,state.vz))-6)/38);
 j.dial0.rotation.z=-1.972*clamp((state.climb??state.vy)/23,-1,1);
 j.dial1.rotation.z=1.973-3.946*sat((a.y-(state.ground??a.y))/165);
 j.stick.rotation.z=state.bank*.813;
 j.stick.rotation.x=pitch*.267;
 if(r.living){
    crewPiperBeat(r,state,time,1-extend);
    if(f)crewAviator(v.heroes[q.front],r,q,a,time,seat);
    return;
 }
 j.prop.rotation.z=(f?.airflow||time*21)*1.847;
 const flap=(f?.brake||0)*.282;
 for(const d of [-1,1]){
    const bend=(1-extend)*1.032;
    j['wing'+d].rotation.set(.015+flap*.126,d*bend*.431,d*(bend+.017*Math.sin(time*3.794+d)),'YXZ');
    j['tip'+d].rotation.set(.019*Math.sin(4.21*time),-d*bend*.327,-d*(bend*2.263-.102));
    j['flap'+d].rotation.x=flap-.26*state.bank*d;
    j['engine'+d].position.z=-.653+(f?.shot>3?.104:0);
    j['fin'+d].rotation.y=state.bank*.411;
    j['stabiliser'+d].rotation.x=pitch*.473;
 }
 if(f)crewAviator(v.heroes[q.front],r,q,a,time,seat);
}
