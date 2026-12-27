/* At a bell we use the same world and skeletons as the fight. Only
   the lens and the idle poses advance. No running combat in a letter. */
function crewPortFrame(d,q,dt,aspect){
 const v=d.view,scene=q.port.dialog,[, ,shot]=crewPortLines(q,scene)[d.reading];
 const h=crewLead(q),n=scene.id;
 const t=CALM?0:d.introTime,k=ss(0,6.137,t),low=d.vertical;
 const end=scene.kind==='read';
 const face=shot==='self'||shot==='gift';
 const speaker=shot==='speaker'&&q.field.keepers[q.port.onBell];
 crewShowActors(v,q);
 v.stone.userData.u.sight.value.w=0;
 if(shot==='archiveReview'){
    const u=crewArchiveReview(v,q,t,aspect);
    crewArchiveScrub(d,u);
    crewExpose(v,q,{fade:u.fade,focus:v.eye.converge,blur:.08,bloom:.244});
    return;
 }
 if(shot.startsWith('archive'))return crewArchiveFilm(d,v,q,shot,t,aspect);
 if(end)crewEveningView(v,q,shot,d.reading,t);
 for(const r of v.folk||[])if(r)r.aperture.w=0;
 let at,from,fov=45,dx=0,dy=low?-.179:-.086;
 if(face){
    const i=scene.kind==='read'?3:scene.kind==='inked'?0:scene.kind==='clock'?crewRole(h):n%4;
    const role=q.roster[i],gift=shot==='gift',arm=gift?3:role.arm;
    crewHideParty(v);
    // Reverse shot. Keep the listener and the party out of the lens.
    for(const r of v.folk||[])if(r&&crewGap(r.o,h)<6)r.mesh.visible=false;
    const r=crewSeat(v,role,arm);
    r.mesh.visible=true;r.aperture.w=0;
    const read=!gift&&['letter','fifth','read'].includes(scene.kind);
    const page=read?{t:CALM?3.817:t,look:scene.kind==='read'&&d.reading>0}:null;
    const size=role.height,facing=scene.kind==='read'?.672:h.yaw-.34;
    const a={...role,x:h.x,y:h.y,z:h.z,yaw:facing,hp:1,stun:0,travel:null,climb:null,glide:false,swim:false,
       vx:0,vy:0,vz:0,fade:1,flash:0,fallen:0,arm,ground:true,action:null};
    const view=crewReadAngle(q,a,size,facing,k,gift,read,aspect);
    at=view.at;from=view.from;a.yaw=view.yaw;fov=view.fov;
    crewPose(r,a,d.age,{relax:gift?0:.727,display:gift,read:page,wind:q.climate.windX,
       talk:gift||t>3.7||read&&!page.look?0:.613*Math.max(0,Math.sin(t*20))});
    if(page)crewHoldPage(v,a,page);
 }else if(shot==='trade'){
    [at,from]=crewTradeScene(v,q,t,k);
    fov=32;
 }else if(speaker&&v.folk[speaker.town]){
    [at,from]=crewSpeaking(v,q,speaker,t,k);
    fov=40;
 }else if(shot==='sky'){
    at=crewV(-19+21*k,24-k*4,-39);
    from=crewV(52-84*k,113-54*k,197+24*k);fov=57;
 }else if(shot==='lamp'){
    at=crewV(.717-.63*k,24.17+1.097*k,-283.147);
    from=crewV(8.739-5.808*k,24.431+1.876*k,-270.292-3.732*k);fov=53;
 }else if(shot==='return'){
    [at,from,fov]=crewLastLook(v,q,t,aspect);
    dy=low?-.143:-.049;
 }else if(shot==='together'||shot==='friends'){
    const front=shot==='friends';
    [at,from,fov]=crewAllHome(v,q,CALM&&front?4.144:t,aspect,front);
    dy=front?(low?-.126:-.104):low?-.072:-.028;
 }else if(shot==='press'){
    at=crewV(0,58+9*k,-203);from=crewV(-22+19*k,43+10*k,-116-14*k);fov=53;
 }else if(shot==='far'){
    at=crewV(0,24.217,-282.776);from=crewV(14.73-20*k,58-21*k,-241-24*k);fov=47;
 }else if(shot==='ship'){
    at=crewV(1.3,38.62,255.92);from=crewV(14.014-5*k,37.257+4*k,240.47-3*k);fov=53;
    v.marigold.group.visible=true;crewFerryLife(v.marigold,q.clock*CREW_DT+t);
 }else if(shot==='ferry'||shot==='behind'){
    const near=shot==='behind';
    at=crewV(0,near?33.21:15,near?h.z:85);
    from=near?crewV(2.461-k*1.27,34.49,h.z+6.46-k):crewV(-14+27*k,52-15*k,214-47*k);
    fov=near?52:60;
 }else{
    const high=shot==='place',rescue=shot==='rescue';
    const bell=shot==='speaker'?q.field.stops[q.port.onBell]:null;
    const angle=bell?crewYaw(h,bell):h.yaw;
    const target=bell||h;
    at=crewV(target.x,target.y+(high?2.984:1.279),target.z);
    const dir=angle+(high?.77:.473)-.62*k;
    from=crewVec(crewPoint({...target,yaw:dir},-1.76,high?13.26:rescue?6.176:2.371,high?-19.812:-6.241));
    const f=q.field.clip(at,from,.19);
    if(f<1)from.lerp(at,1-f*.943);
    fov=high?49:41;
 }
 if(low)fov+=12;
 crewViewSet(v,at,from,aspect,fov,dx,dy);v.eye.cut=.81;
 if(end){
    crewNightLights(v,q,shot,t);
 }else if(face||speaker||shot==='trade'){
    const fx=v.fx;
    if(fx){fx.paint.begin(v.cam).end();fx.add.begin(v.cam).end();}
 }else crewFX(v,q);
 crewExpose(v,q,{fade:CALM?0:.252*ss(.41,0,t),bloom:end?.384:.276,blur:face||speaker?.474:end?.067:.21});
}
