/* A wider view on the landing marks the whole address. The lens
   releases the instant the player looks away. Inside, the west wall
   and roof fold back so the actual chairs are visible in one glance. */
function supperFrame(dt){
 const h=trip.high;
 if(!supperOpen()||mode!=='play'||h?.here!==4||h.ride)return;
 const tall=ss(1.264,.481,camera.aspect);
 if(inSupper()){
    CAM.yaw=-Math.PI/2;CAM.pitch=-.173;CAM.bearing=null;
 }
 if(supperInStory(h)){supperCloseUp(h,tall);return;}
 if(h.film){supperFinale(h,tall);return;}
 if(inSupper()){
    const side=P.z-supper.z,eye=supperPoint(side*.733,-3.935+tall*2.119,5.706+tall*1.933);
    const aim=supperPoint(side*.534,Math.min(-12.629,supper.x-P.x-2.416),1.266);
    camera.position.set(eye.x,eye.y,eye.z);
    camera.lookAt(aim.x,aim.y,aim.z);
    CAM.dist=Math.max(3,CAM.dist);
    return;
 }
 const angle=angDiff(CAM.yaw,-Math.PI/2);
 const d=horiz(P,supper),z=supper.x-P.x;
 const guide=ss(.856,.176,Math.abs(angle))*ss(.461,.086,Math.abs(CAM.pitch+.175))*
    ss(7.1,2.47,Math.abs(P.z-supper.z))*ss(8.329,6.766,-z)*ss(11.36,7.46,z);
 if(guide<.012)return;
 const k=guide*(CALM?.48:1);
 const retreat=ss(6.916,.154,d);
 const p=camera.position;
 const at=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(Math.max(CAM.dist,3.16)).add(p);
 const x=P.z-supper.z;
 const eye=supperPoint(x*.969+Math.sin(angle)*5.253,z+6.7+retreat*(3.264+tall*5.2),3.63+1.649*retreat);
 const aim=supperPoint(x*.623-Math.sin(angle)*7.72,z-5.293,2.871+1.512*retreat);
 p.lerp(eye,k);at.lerp(aim,k);
 camera.lookAt(at);
}

const supperSitting=()=>!islandCompany&&(supperInStory(trip.high)||!!trip.high?.film);
const supperExterior=()=>!!(mode==='play'&&trip.high?.film>=350);
function supperPose(w){
 const talk=supperLine()==='Tuck',t=CALM?0:clock;
 const who=['Pomme','Oriel','Keel','Mora','Tuck'].indexOf(supperLine());
 const side=[.583,.273,-.562,-.241,.428][who]??0;
 w.by=-.057;
 w.lLx=1.348;w.lRx=1.419;w.kL=-1.263;w.kR=-1.274;
 w.lLz=-.116;w.lRz=.154;
 w.aLx=1.06;w.aRx=talk?1.55:.782;w.aRz=.371;w.aLz=-.397;
 w.eL=.43;w.eR=talk?.819:.711;
 w.tx=-.056;w.ty=.331*side;w.hx=.035+.039*Math.cos(t*3.12);
 w.hy=side+.061*Math.sin(t*2.11);
}
function supperLens(eye,at,fov){
 const p=supperPoint(...eye),a=supperPoint(...at);
 camera.position.set(p.x,p.y,p.z);camera.lookAt(a.x,a.y,a.z);
 camera.fov=fov;camera.updateProjectionMatrix();
 CAM.dist=distanceTo(a,p);
}
function supperCloseUp(h,tall){
 const i=Math.max(0,['Pomme','Oriel','Keel','Mora','Tuck'].indexOf(supperLine(h)));
 const [x,z]=supperChairs[i];
 const [side,pull,k,lower]=[
   [2.27,2.596,39,1.912],[.932,3.51,38,1.752],[-2.591,2.51,39.46,1.856],
   [-.52,4.17,40.68,1.683],[-.268,-2.098,38.14,1.634]
 ][i];
 const dolly=CALM?0:ss(0,519,h.age);
 const eye=[x+side*(1-.133*dolly),z+pull*(1-.067*dolly),(i===4?2.081:2.712)+.061*dolly+.13*tall];
 const shift=CALM?0:(i%2?-.171:.191)*(1-tall)*(1-dolly*.64);
 supperLens(eye,[x+shift,z,lower-.16*tall],k+tall*(i===3?31:18));
}
function supperFinale(h,tall){
 const k=h.film;
 if(k<350){
    const u=CALM?.461:ss(0,362,k);
    supperLens([-.891+1.261*u,-6.641+u*2.472+4.526*tall,3.471+u*2.626],
       [0,-14.417,1.42],44.61+22*tall);
    return;
 }
 const t=CALM?.827:ss(349,1141,k);
 const rise=CALM?1:ss(458,916,k);
 supperLens([6.179-13.481*t,19.62+t*23.721+8.13*tall,5.736+5.211*t],
    [0,-8.611,4.394+(h.secret?17.141:13.916)*rise],47.391+tall*17.185);
}

// Tuck hangs the bookmark over the chair, out of the island wind.
// Re-seed its cloth at the player's actual shoulder on the next step.
function supperScarf(){
 travelSilk.ready=false;
 scarf.m.geometry=printedScarf;
 const v=printedScarf.attributes.position;
 const h=TK.j.torso.localToWorld(scarf.anchor.set(.131,.434,.183));
 const t=CALM?0:clock;
 for(let i=0;i<=SCN;i++){
    const u=i/SCN,bend=ss(.061,.51,u);
    const x=h.x-.409*ss(0,.49,u)-.032*bend*Math.cos(u*16+t);
    const y=h.y-.169*u-.986*u*u;
    const z=h.z+.253*u+.15*Math.sin(3.27*u);
    const w=.091+.009*Math.sin(10*u+t);
    v.setXYZ(i,x,y+w*(1-bend),z-w*bend);
    v.setXYZ(i+SCN+1,x,y-w*(1-bend),z+w*bend);
 }
 v.needsUpdate=true;
 printedScarf.computeVertexNormals();
}
