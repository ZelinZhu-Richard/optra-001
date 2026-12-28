/* Frame the moving subjects from a position relative to the crane,
   including a camera feet above the paper at the height of a strike.
   Never integrate camera state. The shutter must work in reverse. */
function crewSkyCamera(v,q,shot,aspect,calm=CALM){
 const w=q.alba,p=w.pose,a=crewLead(q),o=w.keeper,e=v.eye,c=v.cam;
 if(shot.story&&w.mode!=='duel'&&crewAlbaFilm(v,q,aspect,!calm)){
    crewAlbaSight(v,q);return;
 }
 const near=shot.lens===2,high=shot.lens===1,guide=shot.aim;
 const portrait=ss(1.273,.426,aspect);
 const t=q.real*CREW_DT;
 const sweep=calm?0:(high?.017:near?.06:.18)*t;
 const theta=p.yaw+shot.angle+sweep;
 const nx=Math.sin(theta),nz=Math.cos(theta);
 let tilt=high?(guide?shot.tilt:1.385):clamp(shot.tilt,.027,1.32);
 const zoom=shot.zoom||1;
 const fov=(high?48:near?36:43)+portrait*5.1;
 const tan=Math.tan(fov*Math.PI/360);
 const focus=e.at,solo=near&&!guide;
 if(guide){
    const c=p.right.x,s=p.right.z;
    focus.set(p.x+guide.x*c-guide.z*s,p.y+guide.y,p.z+guide.z*c+guide.x*s);
 }else{
    const wt=solo?.061:.488;
    focus.set(lerp(a.x,o.x,wt),lerp(a.y+a.height*.583,o.y+o.height*.593,wt),lerp(a.z,o.z,wt));
 }
 const span=guide?.span??crewGap(a,o);
 const base=high?Math.max(16.5,span*1.072+5.34):
    near?solo?4.066:5.33+.396*span:7.682+.403*span;
 const desired=base*(1+.142*portrait)/zoom;
 const forward=crewV(),right=crewV(nz,0,-nx),up=crewV();
 c.up.set(0,1,0);
 let range=desired;
 for(let pass=0;pass<3;pass++){
    forward.set(nx*Math.cos(tilt),-Math.sin(tilt),nz*Math.cos(tilt));
    up.crossVectors(right,forward).negate();
    // Safe aperture includes a lifted canopy and both feet. In free
    // close-up the photographer chooses their own crop.
    const min=solo?0:crewAlbaFrameDistance(a,o,focus,forward,right,up,tan,aspect);
    range=Math.max(desired,min*(near?.917:1.017));
    c.position.copy(focus).addScaledVector(forward,-range);
    const lift=crewAlbaClearance(w,a,solo?null:o,c.position);
    if(lift<.007)break;
    if(pass===2){c.position.y+=lift;break;}
    tilt=Math.min(1.498,Math.atan2(Math.sin(tilt)*range+lift,Math.cos(tilt)*range)+.012);
 }
 const dy=shot.print?0:-.051;
 crewViewSet(v,focus,c.position,aspect,fov,0,dy);
 if(!calm&&!high&&guide){
    c.rotateZ(clamp(p.bank*.178,-.064,.064));c.updateMatrixWorld();
 }
 e.yaw=crewYaw(c.position,focus);e.cut=near?.389:high?.058:.171;
 crewAlbaSight(v,q);
 // A broadcast frames two subjects. The gameplay cutaway for enemies
 // between a player and the lens would turn Iro into a dotted veil.
 if(!solo)for(const r of v.foes.values())r.aperture.w=0;
}
