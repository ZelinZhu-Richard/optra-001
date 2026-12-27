/* First contact belongs to the guardian. Stop physics and the
   local clock at the seam. Any action returns to the very same input
   tick. The two subsequent reversals run inside the actual fight. */
const CREW_REVEALS={
 orla:[-.89,.37,1.66,.618,.491,1.33],
 cinder:[-.879,.376,1.59,.57,.437,1.18],
 winder:[.774,-.373,2.37,.532,.62,1.63],
 lacquer:[-.63,.197,1.86,.604,.51,1.117],
 toll:[.726,-.424,1.849,.592,.391,1.43],
 errata:[-.741,.232,1.842,.621,.277,1.479]
};
function crewEntrance(d,q,dt,control,calm=CALM){
 const c=q?.port;
 if(!c||calm||!d.book.cinema||c.dialog||c.reward||q.outcome){d.entrance=null;return false;}
 const a=crewLead(q),o=c.boss;
 if(!o||!o.hp||o.angry||o.archiveGuard||o.boss<2){d.entrance=null;return false;}
 const id=o.boss-2,bit=1<<id;
 if(!(c.log.faced&bit)){
    c.log.faced|=bit;c.save=true;
    // Open on the quiet approach. Never stop a courier in the middle
    // of committing to a move or reacting to a live threat.
    if(!o.plan&&!a.action&&!a.stun&&!a.travel&&a.hp>0&&c.threat===1&&
       !q.shots.some(b=>b.foe)&&o.hp===o.max&&crewGap(a,o)>4){
       d.entrance={o,id,age:0,span:o.boss===6?2.73:2.19};
    }
 }
 const cut=d.entrance;
 if(!cut)return false;
 cut.age+=dt;
 if(cut.o!==o||cut.age>=cut.span||cut.skip||control.tap||control.held){
    d.entrance=null;d.view.eye.start=true;
    return false;
 }
 d.carry=0;
 return true;
}
function crewOpenWarden(v,q,cut,aspect){
 const {o,age,span}=cut,t=age/span;
 v.naming=cut;
 const [begin,end,start,focus,rise,finish]=CREW_REVEALS[o.kind];
 const r=v.foes.get(o),actor={...o};
 const turn=ss(-.17,1.29,t),impact=ss(.253,.492,t)*ss(.863,.51,t);
 const h=o.height;
 const facing=crewYaw(o,crewLead(q));
 actor.yaw=facing+begin*.451*(1-ss(.073,.419,t));
 actor.oyaw=actor.yaw;
 actor.plan=null;actor.vx=actor.vz=0;
 actor.salute=impact;
 crewEnemyPose(r,actor,q.clock*CREW_DT+age*.786);
 r.aperture.w=0;
 crewHideParty(v);
 for(const [b,r] of v.foes)if(b!==o)r.mesh.visible=false;
 v.stone.userData.u.sight.value.w=0;
 const angle=facing+lerp(begin,end,turn);
 const radius=h*lerp(start,finish,ss(-.18,.946,t))*
    clamp(Math.pow(1.247/aspect,.671),1,1.941);
 // Errata rears almost half a body length. Rise with the jaw so
 // the audience still has sight of the eyes when the halo turns.
 const roar=o.kind==='errata'?impact:0;
 const y=lerp(rise,focus-.187,turn)-.052*impact+.277*roar;
 const camera=v.cam;
 const at=crewV(o.x,o.y+h*(focus+impact*.059+roar*.126),o.z);
 const from=crewVec(crewPoint({...o,yaw:angle},0,h*y,radius));
 crewViewTrim(q,at,from);
 camera.position.copy(from);camera.lookAt(at);
 camera.rotateZ(.041*(1-2*t)*Math.sign(begin));
 camera.fov=48.61+3.148*impact;
 v.eye.cut=1;v.eye.converge=at.distanceTo(from);
 camera.updateMatrixWorld();camera.updateProjectionMatrix();
}
function crewCloseWarden(v,q,a,e,aspect){
 const o=q.port.boss;
 const change=o?.angry>72&&q.port.threat===1&&!o.writ;
 const end=q.port.reward&&!q.port.threat;
 if(!change&&!end)return;
 const b=change?o:q.foes.find(o=>o.boss&&!o.hp&&o.fallen<=85&&!o.gone);
 if(!b||crewGap(a,b)>32||Math.abs(b.y-a.y)>11)return;
 const t=change?(160-b.angry)/88:b.fallen/84;
 const see=ss(0,.207,t)*(change?ss(.965,.657,t):1);
 if(see<.001)return;
 const cam=v.cam,h=b.height,r=CREW_REVEALS[b.kind];
 const yaw=crewYaw(b,a),angle=change?-.776+.973*t:.876-.417*t;
 const dist=h*(change?1.852+.422*t:2.277+.137*t)*clamp(Math.pow(1.091/aspect,.687),1,1.991);
 const from=crewVec(crewPoint({...b,yaw:yaw+angle},0,h*(change?.337:.779),dist));
 const focus=crewV(b.x,b.y+(change?r[3]+.058:.57-.371*t)*h,b.z);
 const f=q.field.clip(focus,from,.18);
 if(f<.691)return;
 if(f<1)from.lerp(focus,1-f*.964);
 const center=e.at.clone().lerp(focus,see);
 cam.position.lerp(from,see);cam.lookAt(center);
 cam.rotateZ(.078*(t-.548)*see);
 cam.fov=lerp(cam.fov,change?48.712:53.683,see);
 e.cut=see*(change?.821:.72);
 e.converge=center.distanceTo(cam.position);
}


/* A warden folds loose addresses into its coat. The ribbons on the
   ring converge on the same wax colour as the first interrupt. */
function crewWardenFlurry(fx,v,q,cut){
 const {o,id,age,span}=cut;
 const t=age/span,h=o.height;
 const shade=crewDyeFor(crewSigilWeak(o));
 const count=fx.level?31:17;
 const a=ss(0,.233,t)*ss(1,.717,t);
 const {add,paint}=fx;
 const pose=ss(.091,.583,t);
 const radius=h*(.909+.11*pose);
 const center=crewV(o.x,o.y+h*.543,o.z);
 const glow=center.clone().addScaledVector(v.cam.getWorldDirection(crewV()),.72*h);
 add.card(glow,h*3.546,h*2.887,shade,a*.606);
 const ground=crewV(o.x,o.y+.029,o.z);
 if(!o.flying)crewMarkArc(fx,add,ground,radius*.748,radius*.766,shade,a,.42+age*.153,Math.PI,.091,58);
 for(let j=0;j<count;j++){
    const p=j/count,b=(p*33.813+age*.62)*(id%2?1:-1);
    const u=(p*4.123+age*.317)%1;
    const k=ss(.006,.283,u)*ss(1,.791,u)*a;
    if(k<.017)continue;
    const width=(.622+.431*hash2(j,id)+.473*ss(.571,.043,t))*radius;
    const alpha=j%4?.71:.965;
    const dx=Math.cos(b)*width,dz=Math.sin(b)*width;
    const pos=crewV(o.x+dx,o.y+(.092+1.096*u)*h,o.z+dz);
    if(j%4===0)crewPaintLetter(fx,pos.x,pos.z,pos.y,h*.043,b+.88*age,shade,k*.889);
    else{
       const tail=crewV(pos.x-.211*dz,pos.y-.057*h,pos.z+.211*dx);
       paint.dash(tail,pos,.043,j%2?crewBlank:shade,.12*k,.816*k*alpha);
       add.dash(tail,pos,.033,j%2?crewGold:shade,.03*k,.792*k*alpha);
       add.card(pos,.143,.179,crewGold,k*.843,5,b);
    }
 }
 for(let j=0;j<5;j++){
    const turn=(age*.374+TAU*j/5);
    const p=glow.clone().addScaledVector(paint.across,Math.cos(turn)*h*.619)
       .addScaledVector(paint.up,Math.sin(turn)*h*.43);
    add.card(p,.242,.273,crewGold,a,5,turn*2);
 }
}
