/* Short-lived layouts own their lighting, camera and geometry. Rigs
   borrow immutable patterns. Inactive camps do not allocate skeletons. */
function crewStage(field,level=2){
 const v=crewStageBase(field,level);
 if(field.key==='bellwater'&&field.stops)crewTownCloth(v);
 v.heroes=[null,null,null,null];v.foes=new Map();v.pool=new Map();
 if(field.key==='court'){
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
    if(o.gone||o.asleep||v.foes.has(o)||crewGap(o,crewLead(q))>(o.boss?122:60))continue;
    const r=v.pool.get(o.kind)?.pop()||crewEnemyRig(o.kind);
    v.sc.add(r.mesh);v.foes.set(o,r);
 }
}
function crewShowActors(v,q,options={}){
 const time=q.clock*CREW_DT;v.naming=null;
 if(v.script)v.script.root.visible=false;
 for(const a of q.heroes){
    const i=a.slot;
    let r=v.heroes[i];
    if(!a.fade){if(r)r.mesh.visible=false;continue;}
    if(!r||r.arm!==a.arm){
       crewDropRig(r);
       r=v.heroes[i]=crewRig(i,a.arm);v.sc.add(r.mesh);
    }
    r.mesh.visible=true;
    crewPose(r,a,time,{floor:q.field.floor,wind:q.climate.windX,relax:options.relax,display:options.display});
 }
 crewShowWings(v,q);crewFleet(v,q);
 crewFoeCache(v,q);
 for(const [o,r] of v.foes)crewEnemyPose(r,o,time);
 if(v.bell)v.bell.rotation.z=.067*Math.sin(time*.91);
 if(v.blocks){crewTownTick(v,q);crewSkating(v,q);crewCivilians(v,q);crewTraders(v,q);}
 if(v.coast){crewSkating(v,q);crewMorningTick(v,q);}
 else crewTone(v,crewLead(q),time,q.climate);
}
function crewCloseStage(v){
 if(v.sails)for(const r of v.sails)crewDropRig(r);
 for(const r of v.heroes)crewDropRig(r);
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
