/* Short-lived layouts own their lighting, camera and geometry. Rigs
   borrow immutable patterns. Inactive camps do not allocate skeletons. */
function crewStage(field,level=2){
 const v=crewStageBase(field,level);
 if(field.key==='bellwater'&&field.stops)crewTownCloth(v);
 if(field.key==='sound')crewSoundScene(v);
 v.heroes=[null,null,null,null];v.reserve=[null,null,null,null];v.foes=new Map();v.pool=new Map();
 if(field.loom)crewLoomStage(v);
 else if(field.key==='court'){
    crewClockFace(v,field.radius);crewCourtRails(v,field.radius);
    crewFarTown(v);crewClockBell(v,-2.771,16.068,-50.621,1.617);
 }
 return v;
}
function crewFoeCache(v,q){
 for(const [o,r] of v.foes){
    if(!o.gone&&!o.asleep&&q.foes.includes(o)&&crewGap(o,crewLead(q))<(o.boss?126:66))continue;
    v.foes.delete(o);r.mesh.visible=false;
    if(!v.pool.has(o.kind))v.pool.set(o.kind,[]);
    v.pool.get(o.kind).push(r);
 }
 for(const o of q.foes){
    if(o.archiveSeal||o.gone||o.asleep||v.foes.has(o)||crewGap(o,crewLead(q))>(o.boss?122:60))continue;
    const r=v.pool.get(o.kind)?.pop()||crewEnemyRig(o.kind);
    v.sc.add(r.mesh);v.foes.set(o,r);
 }
}
function crewHideParty(v){
 v.pair=null;
 if(v.outingActors?.length){
    for(const {rig,wing} of v.outingActors){
       rig.aperture.w=0;
       if(wing){wing.aperture.w=0;wing.mesh.visible=false;}
    }
    v.outingActors.length=0;
 }
 if(v.benches)crewBenchHide(v);
 if(v.letterwing)v.letterwing.mesh.visible=false;
 if(v.beasts)for(const r of v.beasts.values())r.mesh.visible=false;
 if(v.moths)for(const r of v.moths)r.mesh.visible=false;
 if(v.library)v.library.root.visible=false;
 if(v.index)v.index.mesh.visible=false;
 if(v.lark)v.lark.mesh.visible=false;
 if(v.runner)v.runner.mesh.visible=false;
 if(v.airHoops)for(const gate of v.airHoops)gate.visible=false;
 if(v.stag)v.stag.mesh.visible=false;
 if(v.alba)v.alba.mesh.visible=false;
 if(v.kinCrane)v.kinCrane.mesh.visible=false;
 if(v.dawn)v.dawn.mesh.visible=false;
 if(v.keeper)v.keeper.mesh.visible=false;
 for(const seats of [v.heroes,v.reserve||[]])for(const r of seats)if(r)r.mesh.visible=false;
}
/* These are seats in the scene, not save slots. A reverse shot can
   borrow the original actor for a story line while both meshes remain
   bound. Switching back costs no geometry upload. */
function crewSeat(v,a,arm=a.arm,back=false){
 if(crewRole(a)===8){
    if(!v.keeper){v.keeper=crewRig(8,arm);v.sc.add(v.keeper.mesh);}
    v.keeper.arm=arm;
    return v.keeper;
 }
 const list=back?v.reserve:v.heroes,other=back?v.heroes:v.reserve;
 const slot=a.slot,role=crewRole(a);
 let r=list[slot];
 if(r?.role!==role&&(other[slot]?.role===role||r&&!other[slot])){
    list[slot]=other[slot];other[slot]=r;r=list[slot];
 }
 if(!r||r.role!==role||r.arm!==arm){
    crewDropRig(r);
    r=list[slot]=crewRig(role,arm);v.sc.add(r.mesh);
 }
 return r;
}
function crewShowActors(v,q,options={}){
 const time=q.clock*CREW_DT;v.naming=null;
 if(v.kin)for(const r of Object.values(v.kin))r.mesh.visible=false;
 if(v.script)v.script.root.visible=false;
 crewHideParty(v);
 crewRaiseLibrary(v,q);
 if(q.alba)crewAfterHide(v);
 if(q.alba||v.alba)crewAlbaShow(v,q);
 if(q.vigil)crewVigilShow(v,q);
 crewRaiseIndex(v,q);
 if(v.fx?.q===q){
    v.fx.tandem=!!(options.tandem&&q.carbon);
    if(v.fx.tandem)v.pair=crewTandemPose(v.fx,q,CALM);
 }
 for(const actor of q.people||q.roster){
    const a=actor===v.pair?.source?v.pair.p:actor;
    if(!a.fade)continue;
    const r=crewSeat(v,a,a.arm,actor!==q.heroes[a.slot]);
    r.mesh.visible=true;
    const lift=q.pleat?.active?.spring||q.spring;
    const spring=lift&&a===crewLead(q)?{time:q.t-lift.at,dash:lift.dash?sat((q.t-lift.dash.at+1)/lift.dash.span):lift.back?lift.back.age/lift.back.span:0}:null;
    if(!q.plane||a!==crewLead(q))crewPose(r,a,time,{floor:q.field.floor,wind:q.climate.windX,relax:options.relax,display:options.display,spring:a.glide?null:spring});
 }
 if(q.rainward||v.rainGuest)crewRainShow(v,q);
 if(q.beasts?.length)crewBeastShow(v,q);
 if(q.ninth)crewNinthShow(v,q);
 if(q.port||q.carbon)crewBenchShow(v,q);
 if(q.stag&&!q.port?.dialog&&!q.carbon?.dialog)crewSaddleView(v,q,time);
 if(q.plane||q.glideExit)crewSkylarkPose(v,q,time);
 if(q.plane?.sky.foes.length)crewMothFlight(v,q);
 crewShowWings(v,q);crewFleet(v,q);
 crewFoeCache(v,q);
 for(const [o,r] of v.foes)crewEnemyPose(r,o,time,q.field.floor,q);
 if(q.alba||v.cranePost)crewAlbaLetter(v,q);
 if(q.alba||v.shower)crewAlbaDownpour(v,q,CALM);
 if(v.flood&&q.thread)crewLoomLife(v,q);
 if(v.bell)v.bell.rotation.z=.067*Math.sin(time*.91);
 if(v.blocks){crewTownTick(v,q);crewSkating(v,q);crewCivilians(v,q);crewTraders(v,q);}
 if(v.coast){crewSkating(v,q);crewMorningTick(v,q);}
 else if(q.plane?.sky.mission?.index)crewIndexLight(v,q,q.plane.sky.mission.index);
 else crewTone(v,crewLead(q),time,q.climate);
 if(q.pod||q.pleat)crewSoundLife(v,q);
 if(q.spring||v.returnBell)crewSpringBell(v,q);
 if(q.plane?.runway||v.skyBell)crewShowBeacon(v,q);
}
function crewCloseStage(v){
 if(v.benches)crewBenchHide(v,true);
 if(v.letterwing)crewDropRig(v.letterwing);
 if(v.beasts)for(const r of v.beasts.values())crewDropRig(r);
 if(v.cameo)crewDropRig(v.cameo.r);

 if(v.moths)for(const r of v.moths)crewDropRig(r);
 if(v.lark)crewDropRig(v.lark);
 if(v.soundSea?.rays)for(const r of v.soundSea.rays)crewDropRig(r);
 if(v.index)crewDropRig(v.index);
 if(v.runner)crewDropRig(v.runner);
 if(v.stag)crewDropRig(v.stag);
 if(v.alba)crewDropRig(v.alba);
 if(v.rainGuest)crewDropRig(v.rainGuest);
 if(v.keeper)crewDropRig(v.keeper);
 if(v.sails)for(const r of v.sails)crewDropRig(r);
 for(const r of v.heroes)crewDropRig(r);
 for(const r of v.reserve)crewDropRig(r);
 for(const g of v.pool.values())for(const r of g)crewDropRig(r);
 for(const r of v.foes.values())crewDropRig(r);
 for(const cleanup of v.live)cleanup();
 const freed=new Set();
 const release=k=>{if(k&&!freed.has(k)&&!v.shared.has(k)){k.dispose?.();freed.add(k);}};
 v.sc.traverse(o=>{
    release(o.geometry);release(o.shadow);
    if(Array.isArray(o.material))o.material.forEach(release);else release(o.material);
    if(o.isInstancedMesh)release(o);
 });
 if(v.coast)v.sc.removeFromParent();
 v.sc.clear();v.foes.clear();v.pool.clear();
}
