/* The model and its passengers share one Y-X-Z transform. Each freely
   swinging bone uses an instance matrix in world space, so no rotation
   of a hip or ankle can move the sole of its stamp. */
function crewArchiveModel(v,far,stock=null){
 const root=new THREE.Group(),hall=new THREE.Group(),mat=stock||crewBlockMat(v,0,false,0,v.stone?.userData.u.sight);
 v.sc.add(root);root.add(hall);
 const mesh=(S,host=hall)=>crewStack(v,S,{parent:host,mat,shadows:!far});
 const batch=(S,count=8)=>{
    const part=new THREE.InstancedMesh(crewClothGeometry(S,null),mat,count);
    part.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    part.receiveShadow=part.castShadow=!far;
    part.frustumCulled=false;root.add(part);
    return part;
 };
 const city=mesh(crewArchiveBuilding(far));
 const tall=mesh(crewArchiveBelfry(far)),bell=mesh(crewArchiveBell(far),tall);
 bell.position.set(0,13.388,0);
 const twin=tall.clone();hall.add(twin);
 tall.position.x=-CREW_BELFRY;twin.position.x=CREW_BELFRY;
 const arm=batch(crewArchiveArm(far)),nib=batch(crewArchiveNib(far)),well=batch(crewArchiveWell(far)),foot=batch(crewArchiveStampFoot(far));
 const pen=new THREE.Object3D();
 return {root,hall,city,pen,towers:[tall,twin],arm,nib,well,foot,far};
}
function crewArchiveDraw(v,q,b,range,hero,eye){
 const w=q.archive,m=w.pose,{hall,arm,well,nib,foot,pen,towers}=b;
 hall.position.copy(m);hall.rotation.set(m.pitch,m.yaw,m.roll,'YXZ');
 const time=w.t/CREW_ARCHIVE.stride*TAU;
 const above=hero.y>-.35&&Math.hypot(hero.x,hero.z)<16.25&&range<32;
 for(let j=0;j<2;j++){
    const tower=towers[j];
    tower.visible=!(above&&eye.x*(2*j-1)>12.021&&Math.abs(eye.z)<7.831);
    const bell=tower.children[0];
    bell.rotation.z=.482*Math.sin(time+(j===0?0:Math.PI));
    bell.rotation.x=.162*Math.cos(time+.487);
 }
 const step=(piece,id)=>{pen.updateMatrix();piece.setMatrixAt(id,pen.matrix);};
 for(let i=0;i<8;i++){
    const l=w.legs[i],{p,a,b:k}=crewArchiveKnee(m,l);
    crewPoseLink(pen,p,k,1,10.84,m.yaw);
    step(arm,i);
    crewPoseLink(pen,k,a,1,13.84,l.foot.yaw);
    step(nib,i);
    pen.scale.setScalar(1);
    pen.position.copy(k);
    pen.rotation.set(-.098,Math.atan2(k.x-m.x,k.z-m.z),-.099*l.lift*((i%2)*2-1),'YXZ');
    step(well,i);
    pen.position.copy(l.foot);
    pen.rotation.set(.187*l.lift*Math.sin(l.phase*TAU),l.foot.yaw,.063*l.lift);
    step(foot,i);
 }
 arm.instanceMatrix.needsUpdate=nib.instanceMatrix.needsUpdate=well.instanceMatrix.needsUpdate=foot.instanceMatrix.needsUpdate=true;
}
function crewArchiveWake(fx,q,b,range){
 const {add,paint}=fx,w=q.archive,m=w.pose,sea=q.field.sea;
 const light=q.climate.night,far=b.far;
 const W=(x,y,z)=>crewArchiveWorld(m,x,y,z,crewV());
 for(const s of [-1,1]){
    if(b.towers[(s+1)/2].visible){
       const x=CREW_BELFRY*s;
       if(range<310)crewArchiveSashes(fx,q,s,far);
       add.card(W(x,18.816,0),2.51,2.51,0xff7825,.679+light*.32,2);
       add.card(W(x,18.816,0),5.725,1.163,0xffb343,.56,5);
       if(!far)for(const h of [1.97,7.356]){
          for(let i=0;i<6;i++){
             const a=(i+.5)*TAU/6;
             if(h<3&&i===3)continue;
             const z=h<3?2.279:2.071;
             add.card(W(x+z*Math.sin(a),h,z*Math.cos(a)),2.331,2.41,0xff9827,.061+light*.221,2);
          }
       }
    }
    const eye=W(s*3.01,-5.353,-16.418);
    add.card(eye,3.832,3.832,0xff772a,.411+light*.2,2);
    add.card(eye,6.86,.717,0xffc64c,.226+light*.28,5);
 }
 if(range>211)return;
 // Soft contact beneath the suspended chassis. The sea is rendered
 // separately from the town and does not receive the street shadows.
 const pool=crewV(m.x,sea+.128,m.z);
 paint.card(pool,19.834,18.634,0x102334,.655,7,m.yaw,crewAside,crewBack);
 add.card(pool,6.862,6.862,0xff9032,.361,2,0,crewAside,crewBack);
 for(let i=0;i<8;i++){
    const l=w.legs[i],p=l.foot,d=crewV(p.x,sea+.179,p.z);
    paint.card(d,3.738,3.738,0x143444,.513*(1-l.lift*.684),7,0,crewAside,crewBack);
    if(far)continue;
    const u=sat(l.phase/.771),r=2.002+3.75*Math.sqrt(u),a=(1-u)**1.39;
    const splash=crewV(l.from.x,sea+.149,l.from.z);
    if(a>.015){
       crewArc3D(add,splash,r-.265,r,0x88fdff,a*.836,0,Math.PI,0,22);
       crewArc3D(paint,splash,r,r+.071,0xf0feff,a*.97,0,Math.PI,.016,22);
    }
    if(range>91)continue;
    if(l.plant){
       crewArc3D(paint,d,1.979,2.191,0xedffff,.736,.08*i+q.t*.016,2.21,.061,17);
       add.card(d,3.513,3.513,0x31dbff,.308,2,0,crewAside,crewBack);
    }
    const rise=sat(l.phase/.312);
    const cnt=fx.level===2?21:10;
    if(rise<1)for(let j=0;j<cnt;j++){
       const k=hash2(j,i+77),t=2.407*j+i;
       const x=1.783+(1.241+2.147*k)*rise;
       const up=Math.sin(Math.PI*rise)*(.511+2.032*hash2(i+2,j));
       const s=crewV(d.x+x*Math.sin(t),sea+.162+up,d.z+x*Math.cos(t));
       paint.card(s,.038+.117*k,.101+(.393-.106*k)*(1-rise),0xddffff,.93*(1-rise*rise),1,-t);
    }
    if(l.lift>.1)for(let j=0;j<6;j++){
       const k=(j*.381+q.t*.018)%1,angle=j*2.476;
       const pt=crewV(p.x+1.429*Math.cos(angle),lerp(p.y-.329,sea,k*k),p.z+1.429*Math.sin(angle));
       add.card(pt,.037,.216,0x9affff,.88*l.lift,1,0);
    }
 }
}
function crewArchiveInk(fx,v,q){
 const cache=v.walker||(v.walker={active:null,frustum:new THREE.Frustum(),vp:new THREE.Matrix4(),ball:new THREE.Sphere(crewV(),35)});
 if(!q.archive)return;
 const m=q.archive.pose,cam=v.cam,range=cam.position.distanceTo(m);
 if(range>Math.min(557,v.sc.fog.far+35))return;
 cache.ball.center.copy(m);
 if(range>42&&!cache.frustum.setFromProjectionMatrix(cache.vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    .intersectsSphere(cache.ball))return;
 const radius=v.level===2?154:83;
 const far=range>radius+(cache.active&&!cache.active.far?10:0),key=far?'far':'near';
 const b=cache.active=cache[key]||(cache[key]=crewArchiveModel(v,far));
 b.root.visible=true;
 crewArchiveDraw(v,q,b,range,crewArchiveLocal(m,crewLead(q)),crewArchiveLocal(m,cam.position));
 crewArchiveWake(fx,q,b,range);
 crewArchiveClaspInk(fx,v,q,b);
}
// The sashes trail the previous headings, so on a bend their tips
// sweep wide before following. March by rest length, or the ribbons
// would collapse where the inside finial barely moves at all.
function crewArchiveSashes(fx,q,s,far){
 const w=q.archive,m=w.pose,h=fx.time,paint=fx.paint;
 const n=far?11:26;
 const wind=q.climate.windX||0,along=q.climate.windZ||0;
 const pal=CREW_OCTAVO;
 const rows=far?1:2;
 for(let j=0;j<rows;j++){
    const reach=(j?13.19:21.827)*(s===1?1:.85);
    let p=crewArchiveWorld(m,s*CREW_BELFRY,17.779-.465*j,0,crewV()),la,lb,lc;
    const seed=5.415+j*1.689+s;
    for(let i=0;i<=n;i++){
       const t=i/n,u=t*reach;
       const a=crewArchiveCourse(w.t-12.735*u);
       const phase=t*9.481-h*4.146+seed;
       const sway=.261*Math.sin(phase*.74)+s*(.337+.103*j);
       if(i){
          const dy=.127-.481*t+.39*Math.cos(phase)+.166*Math.sin(2*phase)-.07*j;
          const D=crewV(a.s+a.c*sway+.052*wind,dy,a.c-a.s*sway+.052*along).normalize();
          p=p.clone().addScaledVector(D,reach/n);
       }
       const twist=.429*Math.sin(phase-.516)+s*.416*t;
       const span=(j?.329:.719)*(.119+.881*ss(0,.132,t))*(.092+.908*ss(1,.866,t));
       const up=crewV(a.c*Math.sin(twist),Math.cos(twist),-a.s*Math.sin(twist)).multiplyScalar(span);
       const top=p.clone().add(up),bottom=p.clone().sub(up),trim=p.clone().addScaledVector(up,.794);
       if(i){
          const col=j?pal.honey:i>=n-3?pal.vermilion:Math.cos(phase)<-.3?0xc7241e:0xf54020;
          paint.band(la,lb,trim,bottom,col,.984);
          paint.band(lb,lc,top,trim,crewGold,.98);
          if(i===n-4&&!far)fx.add.card(p,.424,.412,crewGold,.768,1);
       }
       la=bottom;lb=trim;lc=top;
    }
 }
}
