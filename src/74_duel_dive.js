/* The wing carries the weight on the way up. Separate at the crest.
   The boots and the last quill sweep reach floor level on the very
   tick the contest tests the distance to the seal. */
function courtDiveAir(age){
 const up=ss(.037,.359,age),down=ss(.392,SWORD_MOVES.dive.wind,age);
 const spring=ss(.317,.448,age)*ss(.69,.448,age);
 return (CALM?1.274:3.638)*(up*(1-down)+.143*spring);
}
function courtDiveShape(d,f){
 const {dive,p}=d,{stroke,side}=dive;
 const t=p.age,high=ss(.011,.219,t)*ss(.694,.481,t);
 const leap=ss(.303,.463,t)*ss(.691,.463,t);
 const slam=stroke?.text==='heavy',gold=stroke?.k===2;
 const k=CALM?.268:1;
 f.over=!!slam;
 f.dive={high,leap,slam,gold,side};
 f.force=slam?1:gold?.82:.73;
 f.angle=lerp(f.angle,slam?.331:2.49,high);
 f.roll=lerp(f.roll,slam?1.22:1.352,high);
 f.pitch=lerp(f.pitch,slam?1.374:.291,high);
 f.waist-=.27*high;
 f.bank+=k*side*(.463*high-.578*leap);
 f.tilt+=.084*high-.318*leap;
 // Do not show a full cut for a rider who never drew the blade.
 if(!stroke)f.weight*=ss(.739,.532,t);
 else if(!slam)f.spin=-side*.317*k*leap;
}
function courtDivePose(a,d,f){
 const {j,root,body}=a;
 const {high,leap,slam,side}=f.dive;
 const t=d.p.age;
 const spring=ss(.018,.141,t)*ss(.383,.141,t);
 const weight=ss(.529,.709,t)*ss(.994,.734,t);
 root.position.y=courtDiveAir(t);
 body.position.y+=.078*high-.097*spring-.141*weight;
 body.rotation.x+=.211*leap;
 j.head.rotation.x-=.347*high;
 if(!slam){
    j.aL.rotation.x=lerp(j.aL.rotation.x,1.184+.247*leap,high);
    j.aL.rotation.y=-.385*high;
    j.aL.rotation.z=lerp(j.aL.rotation.z,-.793,high);
    j.eL.rotation.x-=.387*high;
 }
 for(const s of [-1,1]){
    const leg=j[s<0?'lL':'lR'],knee=j[s<0?'kL':'kR'];
    leg.rotation.x+=.481*spring+(s===side?.723:-.268)*leap;
    knee.rotation.x-=.683*spring+(s===side?.941:.478)*leap;
 }
}
function courtDiveLens(d,fov){
 if(CALM)return fov;
 const {p,b,dive}=d;
 const age=p.age,side=dive.side;
 const k=ss(.003,.263,age)*ss(1.123,.682,age);
 const narrow=ss(1.113,.451,camera.aspect);
 const apex=ss(.062,.312,age)*ss(.71,.479,age);
 const reach=betweenDuelists(d);
 const high=courtDiveAir(age);
 const a=dive.jump.yaw+side*(1.154+.731*apex-.627*narrow);
 const radius=7.554+1.142*narrow+Math.max(0,reach-3.51)*.143;
 // Keep the two subjects separated horizontally as we rise. A phone
 // gets a more end-on view with the rider above the guardian instead.
 const x=lerp(p.x,b.x,.44),z=lerp(p.z,b.z,.44);
 courtEye.lerp(crewV(x+Math.sin(a)*radius,1.381+high*.434+1.633*narrow,z+Math.cos(a)*radius),k);
 courtLook.lerp(crewV(x,1.479+.602*high,z),k);
 return lerp(fov,45.11+8.512*narrow+3.843*apex,k);
}
/* Bring in the same animal that led the courier through the clouds.
   Pin the real skin on the brow of the carp or the crown of
   the ray to the rider's soles. The mount peels away at push-off. */
function courtDiveWing(d,t,call){
 const {p,dive}=d,side=dive?.side||call;
 const a=dive?.jump?p.age:0;
 const invite=d.events.findLast(e=>e.type==='perfect');
 const from=invite?ss(.023,.309,t-invite.t):1;
 const catchUp=ss(.004,.152,a),loose=ss(.316,.689,a);
 const yaw=dive?.jump?dive.jump.yaw+angDiff(p.yaw,dive.jump.yaw)*.814:p.yaw;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const f=CALM?.341:1;
 const reach=side*((1.687+1.101*f*(1-from))*(1-catchUp)-f*4.651*loose);
 const back=(-.414+.261*Math.sin(t*6.32)*f)*(1-catchUp)+6.618*loose;
 const ride=courtDiveAir(a);
 const slip=ss(.329,.449,a);
 const height=ride-.027*catchUp+1.271*(1-catchUp)-.92*slip+loose*(1.016+1.914*f);
 const at=crewV(p.x+c*reach+s*back,height,p.z-s*reach+c*back);
 const scale=(.334+.666*from)*ss(.683,.487,a)*lerp(2.154,side<0?4.963:4.563,catchUp);
 const angle=yaw+side*(.924*(1-catchUp)-.28*catchUp+2.514*loose);
 const pitch=f*(.213*(1-catchUp)+.219*Math.sin(a*8.293)-.347*slip+.681*loose);
 const bank=side*f*(.37*(1-catchUp)-.126*catchUp+.049*Math.sin(t*3.157)+.964*loose);
 return {at,scale,side,angle,pitch,bank,catchUp,loose,a};
}
function courtDiveCrown(r,side){
 return side<0?r.root.localToWorld(crewV(...crewRayPoint(1,0,.436))):
    r.mesh.localToWorld(crewV(...carpRibs(18,0,.123)).setZ(0).applyMatrix4(r.bones[6]));
}
function courtDiveRide(v,d,m,t){
 const {root,lines,shine}=v,{side,at,angle,pitch,bank,a,scale}=m;
 const i=+(side<0);
 if(v.pair[1-i])v.pair[1-i].mesh.visible=false;
 const r=v.pair[i]??=replySchool(root,side);
 const ready=!!d.dive?.jump&&starDiveGrade(a)===2;
 const wave=.331+.653*ss(.006,.18,a);
 replyGuide(r,side,at,angle,pitch,bank,scale,t,wave,ready?.762:.121,side*.133,CALM);
 if(!r.mesh.visible)return;
 const anchor=root.worldToLocal(courtDiveCrown(r,side));
 r.mesh.position.addScaledVector(at.clone().sub(anchor),m.catchUp);
 r.mesh.updateMatrixWorld(true);
 if(CALM)return;
 const k=ss(0,.147,a)*ss(.667,.387,a);
 const hot=d.dive?.stroke?.k===2||ready;
 for(const u of [-1,1]){
    const start=root.worldToLocal(replyCheek(r,side,u));
    const hue=hot?edgeGold:edgePearl;
    const flight=(f,p)=>{
       const curl=side*f*f*(1.407+.31*m.loose),twist=1.418*f*Math.sin(2.88*f+t*4.33);
       const x=u*f*.77+curl+.119*twist;
       const z=2.186*f;
       p.x=start.x+Math.sin(angle)*z+Math.cos(angle)*x;
       p.z=start.z+Math.cos(angle)*z-Math.sin(angle)*x;
       p.y=start.y+twist*.264-f*(1.23+.831*m.loose);
    };
    lines.trail(flight,17,.077*k,hue[0],k*.761);
    lines.trail(flight,17,.048*k,hue[2],k);
    shine.dot(start.x,start.y,start.z,1.182,hue[2],.473*k);
 }
}
function courtDiveHalo(v,d,t){
 const {dive,p}=d;
 if(!dive?.jump||p.spent)return;
 const a=p.age,drew=dive.stroke;
 const weight=ss(.023,.116,a)*ss(.555,.417,a);
 if(!weight)return;
 const {lines,shine}=v;
 const hot=drew?drew.k===2:starDiveGrade(a)===2;
 const hue=hot?edgeGold:edgePearl;
 const y=courtDiveAir(a)+1.041;
 const plane=edgePlane(lines,p.x,y,p.z,1);
 const gap=CALM?0:.813*ss(starDiveOpen,0,a);
 const size=1.372+gap;
 const fade=weight*(drew?.169:1);
 for(let j=0;j<4;j++){
    const theta=j*Math.PI/2+(CALM?0:.429*dive.side*a);
    const point=(angle,r=size)=>plane(r*Math.cos(angle),r*Math.sin(angle),.429);
    const head=point(theta,size-.239);
    for(const s of [-1,1]){
       for(let i=0;i<7;i++){
          const k=i/7,ang=theta+s*(.067+.593*k);
          const from=point(ang),to=point(ang+s*.081);
          const r=(.077+.043*Number(hot))*(1-k*.913)*weight;
          lines.line(...from,...to,r,r*.78,hue[0],fade);
          lines.line(...from,...to,r*.57,r*.41,hue[2],fade);
       }
       const corner=point(theta+s*.097),base=point(theta,size+.239);
       lines.line(...head,...corner,0,.081,hue[0],fade);
       lines.line(...corner,...base,.081,0,hue[0],fade);
       lines.line(...corner,...head,.047,0,hue[3],fade);
       lines.line(...corner,...base,.047,0,hue[3],fade);
    }
    if(hot){
       lines.star(...point(theta),.091,.314,hue[3],fade,theta);
       shine.dot(...point(theta),1.891,hue[2],.31*fade);
    }
 }
}
function courtDivePrint(d,t,offer){
 const v=rallyWings??=rallyRig(court.root);
 v.root.visible=true;
 v.lines.clear();v.shine.clear();
 const m=courtDiveWing(d,t,offer);
 courtDiveRide(v,d,m,t);
 courtDiveHalo(v,d,t);
 courtDiveStars(v,d,t);
 v.lines.finish();v.shine.finish();
}

/* Let the eye and the leading shoulder follow the crest before
   the blade lands. Use only axes set by poseGuardian on every draw. */
function courtDiveAnswer(d,t,h){
 const {p,dive,b}=d;
 if(b.state==='free'||b.state==='change')return;
 const watch=ss(.059,.293,p.age)*ss(.693,.43,p.age);
 const turn=clamp(angDiff(toward(b,p),b.yaw),-.707,.707);
 const e=d.events.findLast(e=>e.dive===dive.jump.id);
 const age=e?t-e.t:-1;
 const hard=e?.stroke==='heavy';
 const hit=e?(e.gold?1:.61)*edgeFlex(age):0;
 const side=dive.side;
 const sink=hit*(hard?.614:.206);
 const sweep=side*hit*(hard?.183:.439);
 if(d.index===0){
    h.body.position.y+=.214*watch-sink;
    h.head.rotation.x+=.61*watch-sink*.618;
    h.head.rotation.y+=watch*turn+sweep;
    h.body.rotation.z+=sweep*.717;
    for(const {wing,arm,d:s} of h.feathers){
       arm.rotation.z+=s*(.188*watch+.37*sink);
       arm.rotation.y-=s*.257*watch;
       wing.rotation.z+=s*(.099*watch-.954*edgeFlex(age-.122)*(s===side?1:.471));
    }
 }else if(d.index===1){
    h.body.rotation.x+=.231*watch-sink*.49;
    h.body.rotation.z+=.673*sweep;
    h.body.position.y-=sink*.53;
    for(const {arm,claw,s,thumb} of h.arms){
       const lead=s===side?1:.48;
       arm.rotation.z+=s*lead*(.733*watch-.663*hit);
       thumb.rotation.z+=s*(.368*watch-.452*edgeFlex(age-.124));
       claw.rotation.y+=lead*sweep*.422;
    }
 }else{
    h.body.position.y+=.291*watch-sink;
    h.skull.rotation.y+=turn*watch+sweep;
    h.skull.rotation.x+=.438*watch-sink*.62;
    h.mane.rotation.copy(h.skull.rotation);
    h.jaw.rotation.x-=.216*watch+.366*edgeFlex(age-.077);
 }
}

/* The stars stamped on the letter at dawn catch the light again on
   a gold stroke. Pin them to the player on the way down and release
   them from the frozen point of contact, even on a reversed frame. */
function courtDiveStamps(root){
 const pin=new THREE.InstancedMesh(sheetGeo(sparkDie()),
    new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),6);
 pin.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 pin.frustumCulled=false;
 root.add(pin);
 return {pin,stamp:new THREE.Object3D(),dies:[pin.geometry,sheetGeo(sparkDie(true))]};
}
function courtDiveStars(v,d,t){
 const dawn=journal.wick?.fall,air=d.dive;
 if(CALM||!air?.jump||air.stroke?.k!==2||!dawn?.caught)return;
 const b=dawn.side<0;
 const hit=d.events.findLast(e=>e.dive===air.jump.id);
 const since=hit?t-hit.t:0,cut=air.stroke.text==='cut';
 const birth=ss(0,.086,t-air.stroke.t);
 const fold=ss(.533,.709,d.p.age);
 const k=birth*ss(.302,.171,since);
 if(k<.002)return;
 const {pin,stamp,dies}=v.stars??=courtDiveStamps(v.root);
 pin.geometry=dies[+b];
 const {p}=d;
 const at=hit?crewV(hit.x,1.208,hit.z):
    crewV(p.x,courtDiveAir(p.age)+1.016,p.z);
 if(!hit){
    const q=fightingTuck.blade.root;
    const tip=v.root.worldToLocal(q.localToWorld(crewV(.16,.013,-1.91)));
    at.lerp(tip,fold);
 }
 const plane=edgePlane(v.lines,at.x,at.y,at.z,1);
 const fly=1-(1-sat(since/.326))**3;
 const count=pin.count=Math.min(6,dawn.caught);
 pin.visible=true;
 for(let j=0;j<count;j++){
    const s=(j%2?-1:1)*air.side,row=j>>1;
    const wedge=1.54+row*.146;
    const alpha=.672-row*.536+(1-birth)*.297;
    const x=s*lerp(wedge*Math.cos(alpha),.212+row*.152,fold);
    const y=lerp(wedge*Math.sin(alpha),.373-row*.284,fold);
    const reach=(cut?4.17-row*.653:2.16+row*.621)*fly;
    const lift=(cut?(1-row)*1.311+.803*s:1.142-row*1.293)*fly;
    const pt=f=>plane(x+s*reach*f,y+lift*f,.37+.388*f);
    const pos=hit?pt(1):plane(x,y,.287);
    const turn=hit?since:t-air.stroke.t;
    stamp.position.set(...pos);
    stamp.quaternion.copy(camera.quaternion);
    stamp.rotateY(s*.64*Math.sin(14.724*turn));
    stamp.rotateZ(s*(.13+turn*2.39+row*.143));
    stamp.scale.setScalar(k*(.139+.056*fly+.022*Math.cos(t*41+j)));
    stamp.updateMatrix();pin.setMatrixAt(j,stamp.matrix);
    if(hit&&fly){
       const c=b?edgePearl:edgeGold;
       v.lines.line(...pt(.113),...pos,0,.146*k,c[0],0,k);
       v.lines.line(...pt(.148),...pos,0,.11*k,c[2],0,k);
       v.lines.line(...pt(.173),...pos,0,.043*k,c[3],0,k);
       v.shine.dot(...pos,1.922,c[2],.68*k);
    }
 }
 pin.instanceMatrix.needsUpdate=true;
}
