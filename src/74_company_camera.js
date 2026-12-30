/* Once a target is deliberately locked, only the ground bearing is
   shared with movement. Tilt, collision, shake and close-ups are lens
   operations and never feed back into the movement stick. */
function crewLens(a){
 return {yaw:a.yaw,pitch:.193,zoom:1,manual:0,bearing:0,start:true,angle:0,
    at:crewV(a.x,a.y+1.14,a.z),range:6.7,shake:0,cut:0,hero:0,
    converge:6.8,curl:0,cinema:1,soft:0,steady:0,tilt:0};
}
function crewPan(e,dx,dy){
 if(!(dx||dy))return;
 e.yaw=angDiff(e.yaw-dx,0);e.pitch=clamp(e.pitch+dy,-.556,1.216);
 e.manual=1.51;
}
function crewViewTrim(q,from,to,lens=false){
 if(q.field.key==='court')return;
 if(q.field.clip){
    const dist=from.distanceTo(to);
    const hit=lens?q.field.clip(from,to,.184,-1,true):q.field.clip(from,to,.184);
    if(hit<1)to.lerpVectors(from,to,Math.max(.006,hit-.066/(dist||1)));
    to.y=Math.max(crewWaterline(q,to.x,to.z)+.238,to.y);
    return;
 }
 const delta=to.clone().sub(from),d=delta.length(),n=Math.ceil(d/.4);
 if(!n)return;
 let i=1;
 for(;i<=n;i++){
    const t=i/n,x=from.x+delta.x*t,z=from.z+delta.z*t,y=from.y+delta.y*t;
    if(y<q.field.floor(x,z)+.316)break;
    let block=false;
    for(const w of crewWalls(q,x,z,.273)){
       if(w.broken||w.passCamera||y>w.top+.216||y<w.y||w.r<.42)continue;
       if((x-w.x)**2+(z-w.z)**2<(w.r+.162)**2){block=true;break;}
    }
    if(block)break;
 }
 if(i<=n)to.lerpVectors(from,to,Math.max(.29,(i-.829)/n));
 to.y=Math.max(to.y,q.field.sea+.332,q.field.floor(to.x,to.z)+.323);
}
function crewCutView(v,q,a,lens,aspect,m,u){
 const k=a.slot,hero=crewRole(a)===8?v.keeper:v.heroes[k],film=u.key==='chorus';
 const progress=sat(u.age/m.cinema),fall=ss(m.cinema-13,m.cinema+12,u.age);
 const twist=ss(0,.78,progress),unity=ss(0,7,u.age)*(1-fall);
 const dolly=lerp(2.597,1.781,twist)+ss(.73,1,progress)*1.736;
 const y=a.height*(.739+.021*Math.sin(progress*5));
 const portrait=ss(1.243,.642,aspect),role=crewRole(a);
 const extra=role===4?.131:role===5?.196:role===6?.071:0;
 const d=dolly*Math.max(1,1.067/aspect)*(k===3?1.244:1)*(1+portrait*extra);
 const side=k===1||k===3?-1:1;
 const angle=side*lerp(-.704,.553,twist);
 const eye=crewPoint(a,Math.sin(angle)*d,y+lerp(.21,-.436,twist),Math.cos(angle)*d);
 const camera=v.cam;
 const focus=crewV(a.x,y+a.y,a.z);
 if(hero?.mesh.visible){
    hero.mesh.updateMatrixWorld();
    focus.lerp(hero.j.head.getWorldPosition(crewV()),.523);
 }
 const center=role===5?.246:role===4?-.103:role===6?.132:role===7?-.154:0;
 const t=crewPoint(a,lerp(side*.243,center,portrait),0,0);focus.x+=t.x-a.x;focus.z+=t.z-a.z;
 const p=crewVec(eye);
 crewViewTrim(q,focus,p);
 if(u.age<m.cinema){
    let fov=film?47:38+4*(1-twist);
    if(u.eight){
       fov=crewEightMove(a,p,focus,aspect,u.age);
       if(q.field.clip)crewViewTrim(q,focus,p);
    }else if(film){
       // Reveal the crew with a single continuing move. They stand
       // half a pace behind the caster and close both wings of a V.
       const reveal=ss(.189,.633,progress),rise=ss(.859,1,progress);
       const range=Math.max(5.57,8.16/Math.max(.52,aspect));
       const bearing=lerp(-.283,.124,progress);
       p.lerp(crewPoint(a,.85+Math.sin(bearing)*range,1.214+.27*Math.sin(progress*6)+2.59*rise,
          Math.cos(bearing)*range),reveal);
       focus.lerp(crewPoint(a,.85,1.29+.165*rise,-.461),reveal);
       if(q.field.clip)crewViewTrim(q,focus,p);
    }
    camera.position.copy(p);camera.lookAt(focus);
    camera.rotateZ(side*(u.eight?.061*(1-ss(21,115,u.age)):film?.071-.127*twist:.121-.21*twist));
    camera.fov=fov;
    lens.converge=p.distanceTo(focus);
 }
 lens.cut=unity;
}
function crewFollow(v,q,dt,aspect,opt={}){
 const a=crewLead(q),camera=v.cam,e=v.eye||(v.eye=crewLens(a));
 if(q.alba?.keeper)return crewAlbaLens(v,q,dt,aspect,opt);
 if(q.plane)return crewWingLens(v,q,dt,aspect,opt);
 if(q.pleat?.bearing&&e.pleatAim!==q.pleat.bearing){
    e.pleatAim=q.pleat.bearing;e.yaw=e.pleatAim.yaw;e.pitch=.193;
    e.start=true;e.manual=e.tilt=e.slope=e.lift=0;
 }
 if(q.pleat?.active&&crewPleatTaskView(v,q,e,a,aspect,opt))return e;
 if(q.pleat?.arrival)return crewPleatApproachView(v,q,e,a,aspect,opt);
 if(q.thread)return crewPairLens(v,q,dt,aspect,opt);
 if(q.archive){
    const turn=q.archive.bearing;
    if(e.bearingOnDeck!=null)e.yaw=angDiff(e.yaw+turn-e.bearingOnDeck,0);
    e.bearingOnDeck=turn;
    const line=q.archive.line;
    if(line?.kind==='launch'&&!e.manual){
       const end=ss(.318,.976,line.age/line.span);
       e.yaw+=angDiff(crewYaw(a,q.archive.pose),e.yaw)*Math.min(1,dt*12.818*end+ss(.855,.986,line.age/line.span));
    }
 }
 const m=crewFormOf(a),u=a.action;
 const lock=crewFind(q,q.focus),soft=crewFind(q,q.soft);
 const busy=crewBusy(a)&&u.key!=='dodge';
 const crossing=q.threat&&q.foes.find(o=>o.hp>0&&!o.asleep&&!o.gone&&
    (o.boss||o.after==='pounce'||o.after==='soar')&&crewGap(o,a)<(o.boss?14:5.4)&&
    (o.plan?.dash||o.age<131));
 const recently=q.t-a.lastHit<110;
 const alongside=(e.shoulder||0)>.2&&soft&&crewGap(a,soft)<3.51&&q.t-a.lastHit<432;
 const followThrough=(recently||alongside)&&soft&&crewGap(a,soft)<7.48&&
    Math.cos(angDiff(e.yaw,crewYaw(a,soft)))>.423;
 const riding=!!q.stag?.on;
 const target=lock||(!riding&&(busy||a.aim||followThrough)?soft:null)||!riding&&crossing||null;
 const gap=target?crewGap(a,target):0,aim=a.aim&&crewRanged(a),small=aspect<1;
 const stag=q.field.key==='court'&&q.foes.find(o=>o.kind==='aster'&&o.hp&&!o.gone&&!o.asleep);
 const crown=stag&&!aim?ss(32,22,crewGap(a,stag)):0;
 const keeper=stag||(v.blocks||v.coast)&&q.foes.find(o=>o.boss&&!o.gone&&!o.asleep&&o.hp&&o.aware&&crewGap(o,a)<26);
 const plan=keeper?.plan;
 const towering=keeper&&(keeper===target||!target)&&!aim?ss(3.306,5.153,keeper.height)*ss(26,19,crewGap(a,keeper)):0;
 const tall=Math.max(towering,crown)*(small?.562:1);
 const clash=tall*ss(9,2.73,crewGap(a,keeper||a));
 const wideTell=!aim&&plan&&['shutter','rake','shell','print','spokes','wave'].includes(plan.form);
 const space=(wideTell?(plan.form==='shutter'?4.22:plan.form==='print'?2.96:2.36):keeper?1.714:0)+tall*1.561+clash*.737;
 const boss=!!target?.boss,dash=u?.key==='dodge';
 const calm=opt.calm??CALM;
 const w=clamp(aspect,.524,2.436);
 const hit=q.jolt*(calm?0:1),speed=ss(.7,7,Math.hypot(a.vx,a.vz));
 const h=q.real,force=opt.snap||e.start;
 const seat=e.saddle=damp(e.saddle||0,riding?1:0,force?999:9.76,force?1:dt);
 const rush=riding?q.stag.stance:0;
 e.manual=Math.max(0,e.manual-dt);
 const active=target&&!e.manual||lock&&e.manual<.893;
 const wing=e.canopy||q.book?.pleat?.wing?crewGliderTrack(e,q,a,dt,force,lock,calm,opt.still):0;
 const drop=e.column||0;
 const ward=q.rainward;
 // Follow the launch and the ground contact together. Keep the
 // movement bearing in e.yaw so midair tags retain their direction.
 const age=ward?.start?q.t-ward.start:-1;
 const storm=age>=0&&!aim&&!e.manual&&!opt.still?ss(0,24,age)*ss(175,103,age):0;
 const rise=storm?storm*clamp(a.y-ward.foot.y,0,7.17):0;
 if(active&&gap>.64){
    const face=crewYaw(a,target);
    const d=angDiff(face,e.yaw);
    e.yaw+=Math.sign(d)*Math.min(Math.abs(d)*(1-Math.exp(-dt*(lock?8.546:4.271))),dt*(lock?4.724:3.163));
 }
 if(!e.manual&&!opt.still){
    const delta=target?clamp(((target.y-a.y)*.693+(target.height-2)*.244)/(gap+5),-.36,.36):0;
    const pitch=riding?(lock?.299:.243)-delta*.63:crown?(wideTell?.311:.216)-delta*.66:(a.glide?.221:wideTell?.491:lock?.353:aim?.163:q.threat?.279:.193)-delta;
    e.pitch=damp(e.pitch,pitch,aim?4.83:2.06,dt);
 }
 e.yaw=angDiff(e.yaw,0);
 // Move the lens off the line of a close exchange. Keep the ground
 // bearing stable for movement and release the shoulder on manual aim.
 const grapple=target&&!riding&&!aim&&!dash&&!e.manual&&!opt.still&&!calm?
    ss(8.6,2.641,gap)*(1+.582*ss(3.144,1.313,gap))*(1-.806*towering):0;
 const pressed=grapple>.001;
 const side=pressed&&gap>.6?angDiff(e.yaw,crewYaw(a,target)):0;
 if(!e.shoulder&&pressed)e.wing=side<-.226?-1:1;
 e.shoulder=damp(e.shoulder||0,grapple,force?9999:pressed?6.417:4.252,force?1:dt);
 if(e.shoulder<.001)e.shoulder=0;
 const lead=target?Math.min((lock?.263:.179)*gap,1.873):seat*(1.07+speed*.859);
 const offset=aim?.617:.283+.426*clash+seat*(small?.698:1.073);
 const c=Math.cos(e.yaw),s=Math.sin(e.yaw);
 const x=a.x+c*offset-s*lead,z=a.z-s*offset-c*lead;
 const swim=e.swim=damp(e.swim||0,a.swim&&!q.focus?1:0,force?9999:8.81,force?1:dt);
 const y=a.y+a.height*(aim?.739:.798)-swim*.589+Math.min(.611,boss?.31:.067*lead)+tall*.615+clash*.133+seat*1.547+crown*(.519+.628*clash)-drop*.394-rise*.457-.188*storm;
 // A long fall can cover several metres inside the walking camera's
 // vertical lag. Finish the launch with the saddle in the frame.
 const held=q.spring;
 if(held)e.flyback=held.back?.25:.162;
 else e.flyback=Math.max(0,(e.flyback||0)-dt);
 const returning=!!e.flyback;
 const cast=returning||q.archive?.line?.kind==='launch';
 const spring=force?999:(returning?57:cast?44:a.glide?12:22)*dt;
 e.at.x=damp(e.at.x,x,1,spring);e.at.z=damp(e.at.z,z,1,spring);
 e.at.y=damp(e.at.y,y-(returning&&!aim?.342*ss(0,.154,e.flyback):0),force||cast||wing>.127?1:a.ground?.839:.546,spring);
 const framing=Math.max(1,1.011/Math.pow(w,.581));
 const behind=(aim?3.774:6.187+(a.slot===3?.553:0)+Math.max(space,boss?1.592:0)+crown*(.4161+.887*clash)+.124*lead+speed*.326+seat*2.38+(a.glide?.76:0));
 e.range=damp(e.range,(behind+(held&&!aim?1.16:0)-swim*1.133)*framing*e.zoom,keeper?3.821:8.41,force?1:dt);
 const cascade=crewBeastArc(q,a,e,calm||!!e.manual||opt.still||opt.cinema===false||!e.cinema||
    wideTell||!!plan||!!q.archive?.line||dash||!!m?.cinema||!!q.hart);
 const pressedIn=cascade*(small?.67:1);
 let p=e.pitch+.129*e.shoulder-.271*pressedIn,orbit=e.range*(1-.166*pressedIn);
 if(storm){
    p=lerp(p,.223,storm*(calm?.423:.972));
    orbit+=storm*.719+rise*.367;
 }
 if(wing||drop){
    const pitch=.399+Math.max(.447*ss(.12,8.561,drop),lock?.282*ss(4.12,9.37,gap):0);
    p=lerp(p,Math.max(p,pitch),wing);
    orbit+=(drop*.679+.567*wing+(small?wing*1.691:0))*framing;
 }
 if(q.pleat)[orbit,p]=crewPleatLiftView(e,q,a,orbit,p,dt,calm);
 const flat=Math.cos(p)*orbit;
 const view=e.yaw+(e.wing||1)*((small?.428:.494)*e.shoulder+pressedIn*.461+(!calm&&opt.cinema!==false?storm*(small?.123:.287):0))+seat*(small?.128:.189);
 camera.position.set(e.at.x+Math.sin(view)*flat,e.at.y+Math.sin(p)*orbit,e.at.z+Math.cos(view)*flat);
 const limit=q.field.key==='court'?.422:crewWaterline(q,camera.position.x,camera.position.z)+.314;
 camera.position.y=Math.max(limit,camera.position.y);
 if(q.archive)crewArchiveClearLens(q,e.at,camera.position);
 if(q.pleat?.active?.i===4)crewLumiFrame(q,e,a,camera.position,aspect,dt,force);
 if(q.pleat?.active?.i===1)crewWharfSight(q,e,a,camera.position,dt,force);
 if((wing>.026||e.overhang)&&q.port&&!e.manual&&!aim&&!riding&&(!q.archive||q.archive.mode==='idle')){
    crewGliderClearance(e,q,a,camera.position,dt,force,lock,aspect);
    if(wing<=.026&&e.overhang<=p+.001)e.overhang=0;
 }else e.overhang=0;
 crewViewTrim(q,e.at,camera.position,(returning||wing>.026)&&!!q.port);
 camera.position.y+=Math.sin(h*1.13)*.129*hit;
 camera.position.x+=Math.cos(h*.867)*.096*hit;
 camera.lookAt(e.at);
 e.tilt=damp(e.tilt,(dash?.031*Math.sin(u.heading-e.yaw):0)+hit*Math.cos(h*.516)*.018,18.71,dt);
 camera.rotateZ(calm?0:e.tilt+.034*pressedIn*(e.wing||1));
 e.converge=camera.position.distanceTo(e.at);
 camera.aspect=aspect;
 camera.fov=51.641+3.951*tall+3.056*crown+3.126*seat+(6.685*rush+speed*3.746+(dash?4.22:0)+hit*3.018)*(1-calm)-(aim?6.22:0)+(small?2.76:0);
 e.cut=0;
 if(q.archive?.line&&!calm&&opt.cinema!==false&&e.cinema)crewArchiveLens(v,q,a,e,aspect);
 else if(m?.cinema&&u.age<m.cinema+13&&!calm&&opt.cinema!==false&&e.cinema)crewCutView(v,q,a,e,aspect,m,u);
 else if(q.port&&!calm&&!e.manual&&!opt.still&&opt.cinema!==false&&e.cinema){
    crewCloseWarden(v,q,a,e,aspect);
 }
 else if(!calm&&!e.manual&&!opt.still&&opt.cinema!==false&&(q.field.key==='court'||v.coast)&&e.cinema){
    const leader=q.foes.find(o=>o.angry>0&&o.boss&&o.second&&o.hp>0);
    if(leader)crewFleetReveal(v,q,a,leader,e,aspect);
 }
 e.start=false;
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 crewSightline(v,q,a);
 return e;
}
function crewSightline(v,q,a=crewLead(q)){
 if(v.stag)v.stag.aperture.w=0;
 if(v.dawn)v.dawn.aperture.w=0;
 const center=crewV(a.x,a.y+a.height*.518+(q.stag?.on?1.894:0),a.z).applyMatrix4(v.cam.matrixWorldInverse);
 const z=Math.max(.1,-center.z);
 const carriage=v.vigil?.gear;
 if(carriage?.root.visible){
    carriage.aperture.set(center.x/z,center.y/z,z+.38,a.height*.91);
    // At macro distance, the rim alone can cover the full image.
    // Fade it only when its hub passes across the near sightline.
    const hub=carriage.root.position.clone().applyMatrix4(v.cam.matrixWorldInverse);
    const edge=Math.hypot(hub.x+center.x*hub.z/z,hub.y+center.y*hub.z/z);
    const screen=ss(3.16,1.85,-hub.z)*ss(.32,1.18,hub.z-center.z)*ss(2.86,1.64,edge);
    carriage.show.x=1-screen;
 }
 if(v.letterwing?.mesh.visible)v.letterwing.aperture.set(center.x/z,center.y/z,z,1.111);
 if(v.beasts)for(const r of v.beasts.values())if(r.mesh.visible)r.aperture.set(center.x/z,center.y/z,z,.856);
 if(v.soundSea)for(const r of v.soundSea.rays)if(r?.mesh.visible)r.aperture.set(center.x/z,center.y/z,z,v.eye.soundCut?0:4.91);
 const canopy=v.sails?.[a.slot];
 if(canopy?.wing&&canopy.mesh.visible)crewGliderSight(v,q,canopy);
 if(v.rainGuest?.mesh.visible)v.rainGuest.aperture.set(center.x/z,center.y/z,z,a.height*.61);
 if(v.returnBell?.mesh.visible)v.returnBell.aperture.set(center.x/z,center.y/z,z,.956);
 if(v.pleat?.seal?.mesh.visible)v.pleat.seal.aperture.set(center.x/z,center.y/z,z,q.pleat?.active?0:.799);
 if(q.pleat?.active?.i===4&&v.pleat?.mother){
    const m=q.pleat.active;
    const inPlay=m.mode==='play',focus=v.pleat.mother.aperture;
    focus.set(center.x/z,center.y/z,z,inPlay?2.642:0);
    const guard=v.pleat.cords.guard;
    if(inPlay)guard.copy(focus);
    else{
       const p=m.pose,eye=crewV(p.x-Math.sin(p.yaw)*3.57,p.y-1.676,p.z+Math.cos(p.yaw)*3.57).applyMatrix4(v.cam.matrixWorldInverse);
       const d=Math.max(.1,-eye.z);
       guard.set(eye.x/d,eye.y/d,d,1.948);
    }
 }
 if(v.index?.mesh.visible)v.index.aperture.set(center.x/z,center.y/z,z,v.eye.indexCut?0:3.612);
 if(v.stone?.userData.u.sight){
    const wing=q.pleat&&canopy?.mesh.visible&&a.glide;
    v.stone.userData.u.sight.value.set(center.x/z,(center.y+(wing?.439:0))/z,z,wing?2.319:Math.min(1.167,a.height*.583));
    for(const r of v.folk||[])if(r?.mesh.visible)r.aperture.set(center.x/z,center.y/z,z,.849);
 }
 if(v.stag?.mesh.visible&&!q.stag?.on){
    v.stag.aperture.set(center.x/z,center.y/z,z,1.229);
    if(v.dawn?.mesh.visible)v.dawn.aperture.copy(v.stag.aperture);
 }
 const peer=q.thread?crewThreadPlayer(q,1):null;
 const other=peer?crewV(peer.x,peer.y+peer.height*.518,peer.z).applyMatrix4(v.cam.matrixWorldInverse):null;
 if(other){
    const d=Math.max(.1,-other.z);
    if(v.letterwing?.mesh.visible)v.letterwing.secondAperture.set(other.x/d,other.y/d,d,peer.height*.644);
    if(v.beasts)for(const r of v.beasts.values())if(r.mesh.visible)r.secondAperture.set(other.x/d,other.y/d,d,.856);
 }
 for(const [o,r] of v.foes){
    if(other){
       const d=Math.max(.1,-other.z);
       r.secondAperture.set(other.x/d,other.y/d,d,peer.height*.644);
    }else if(r.secondAperture)r.secondAperture.w=0;
    const portrait=v.eye?.cut||0,wide=a.action?.key==='chorus';
    r.aperture.set(center.x/z,center.y/z,z+portrait*.84,a.height*.644+portrait*(wide?7:1.16));
 }
 for(const row of [v.heroes,v.reserve||[]])for(const r of row){
    if(!r)continue;
    if(r.role===crewRole(a))r.aperture.w=0;
    else if(v.fx?.tandem&&v.fx.pair?.source.role===r.role){
       // The prior blade can still be in contact while two torsos share
       // the same depth. Reveal the new lead until there is room to turn.
       const gap=crewGap(a,v.pair?.p||v.fx.pair.source);
       r.aperture.set(center.x/z,center.y/z,z+.897*ss(1.26,.304,gap),.782);
    }else r.aperture.set(center.x/z,center.y/z,z,.836);
 }
}

/* The change of watch is the one rest in the duel. Keep the lead in
   the foreground and open up to the line of hulls. The camera is back
   over their shoulder before Harrow can commit to his next stroke. */
function crewFleetReveal(v,q,a,o,e,w){
 const t=1-o.angry/160;
 const see=ss(0,.332,t)*ss(.989,.692,t);
 const c=v.cam;
 const gap=crewGap(a,o),mid=crewV(a.x,a.y+2.35,a.z).lerp(crewV(o.x,o.y+2.6,o.z),.526);
 const dir=gap>1.78?crewYaw(a,o):e.yaw;
 const reach=(8.291+Math.min(17,gap)*.52)*Math.max(1,Math.min(1.49,.816/w));
 const arc=dir+.588-.397*ss(.122,.9,t);
 const shoulder=mid.clone().add(crewV(Math.sin(arc)*reach,-1.519,Math.cos(arc)*reach));
 const focus=e.at.clone().lerp(mid,see);
 c.position.lerp(shoulder,see);c.lookAt(focus);
 c.rotateZ((t-.62)*.138*see);
 c.fov=lerp(c.fov,67.4,see);
 e.converge=c.position.distanceTo(focus);
 e.cut=see*.712;
}
