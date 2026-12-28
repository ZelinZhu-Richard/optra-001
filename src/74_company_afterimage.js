/* The first courier belongs to the camera alone. Keep its joints off
   the court's collision list and fade the double where paths overlap. */
function crewAfterShow(v,r){
 const q=r.q,e=r.echo;
 const h=crewLead(q),a=q.alba?crewSkyDouble(q,e):crewLead(e);
 if(!a)return;
 const fade=r.draw&&!e.outcome?ss(.39,1.82,Math.hypot(h.x-a.x,h.y-a.y,h.z-a.z)):0;
 if(!v.afterimage){
    const pool=v.afterimage=new Map();
    v.live.push(()=>{for(const ghost of pool.values())crewDropRig(ghost);pool.clear();});
 }
 if(!fade)return;
 const key=crewRole(a)*8+a.arm;
 let ghost=v.afterimage.get(key);
 if(!ghost){
    ghost=crewRig(crewRole(a),a.arm,true);
    ghost.mesh.renderOrder=6;ghost.mesh.castShadow=false;
    ghost.mesh.material.userData.u.uSilk.value.set(0x62efee);
    v.afterimage.set(key,ghost);
    v.sc.add(ghost.mesh);
 }
 ghost.mesh.visible=true;
 crewPose(ghost,a,e.clock*CREW_DT,{floor:q.field.floor,wind:e.climate.windX});
 ghost.show.x*=fade*.661;
}
function crewAfterHide(v){
 if(v.afterimage)for(const ghost of v.afterimage.values())ghost.mesh.visible=false;
}
