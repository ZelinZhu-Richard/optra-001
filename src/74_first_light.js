/* Quire from the wrong side of the clouds. The gold foil is unlit so the
   openings remain legible against the sea and in the shadow of a sail. */
let sparkStage=null;
function sparkSeal(parent,blue=false){
 const root=branch(parent),ring=new Sheet(false),trim=new Sheet(false);
 const bright=blue?0xc4fffa:0xfff3ba,mid=blue?0x45ebee:0xffc345,edge=blue?0x2669ad:0xd6481b;
 const point=(a,r,z=0)=>[Math.cos(a)*r,Math.sin(a)*r,z];
 for(let i=0;i<72;i++){
    const a=i*TAU/72,b=(i+1)*TAU/72;
    ring.quad(point(a,4.523,-.02),point(a,4.949,-.02),point(b,4.949,-.02),point(b,4.523,-.02),blue?0x234465:0x8f2c18);
    ring.quad(point(a,4.61),point(a,4.79),point(b,4.79),point(b,4.61),i%9<4?bright:mid);
    ring.quad(point(a,4.79),point(a,4.87,.09),point(b,4.87,.09),point(b,4.79),edge);
    if(i%9!==8)ring.quad(point(a,5.13),point(a,5.173),point(b,5.173),point(b,5.13),bright);
    if(!(i%3)){
       const big=!(i%9);
       const p=point(a-.068,4.72),q=point(a+.068,4.72),u=point(a,big?6.34:5.48),v=point(a,big?4.063:4.4);
       trim.tri(p,u,v,mid).tri(q,v,u,bright);
       if(big){
          trim.tri(p,point(a-.153,5.48,.08),point(a-.047,4.883),edge);
          trim.tri(q,point(a+.153,5.48,.08),point(a+.047,4.883),mid);
       }
    }
 }
 const die=new Sheet(false);
 for(let i=0;i<8;i++){
    const a=i*TAU/8;
    const tip=point(a,i%2?.75:1.29);
    // A dark fold behind the foil keeps its four long points legible
    // against the same gold that lights the sails.
    const base=point(a,1.28,-.088),next=point(a+TAU/8,1.28,-.088);
    die.tri([0,0,-.088],base,next,i%2?0x182039:0x253058);
    die.quad(base,point(a,1.361,-.077),point(a+TAU/8,1.361,-.077),next,i%2?bright:mid);
    die.tri(point(a,i%2?.97:1.56,-.04),point(a-.46,.57,-.04),point(a+.46,.57,-.04),blue?0x163d7f:0xc64913);
    die.tri(tip,point(a-.384,.395),[0,0,.25],i%2?mid:bright);
    die.tri(tip,[0,0,.25],point(a+.384,.395),i%2?edge:mid);
 }
 const hoop=flatModel(ring,root),rays=flatModel(trim,root),star=flatModel(die,root);
 // Composite the central mark after the translucent banks. The real
 // ring still passes in and out of cloud and the letter occludes both.
 star.material.fog=false;star.material.transparent=true;star.renderOrder=1;
 const light=gleam(blue?0x8dfff9:0xffbd52,10.5,.89,root);
 return {root,hoop,rays,star,light};
}
function sparkJunk(){
 const s=new Sheet(false),navy=0x17233e,oar=0xbd4825,red=0xf84a14,amber=0xffaf2f,pale=0xffefbc;
 const rib=(a,b,r,c)=>spar(s,a,b,r,c,navy);
 for(const d of [-1,1]){
    // Wing-shaped gunwales and the underwing gold fan.
    for(let j=0;j<9;j++){
       const side=(u,h)=>[d*(1.6+h)*Math.sin(Math.PI*u),h*1.9+6.1*(u-.45)**2,12*u-6];
       const a=j/9,b=(j+1)/9;
       s.quad(side(a,-.8),side(b,-.8),side(b,.22),side(a,.22),j%3?navy:oar);
       s.quad(side(a,.18),side(b,.18),side(b,.31),side(a,.31),amber);
       s.quad(side(a,.31),side(b,.31),[0,side(b,.31)[1],12*b-6],[0,side(a,.31)[1],12*a-6],oar);
       if(j>1&&j<8){
          const p=side(b,.14);
          vane(s,p,[d*(5.4+.81*Math.sin(j*.72)),.27+j*.156,p[2]+1.83],.74,.251,j%2?amber:pale,red,pale);
          jewel(s,p[0],p[1]-.49,p[2],.138,.192,.16,pale,amber,6);
       }
    }
 }
 for(const [z,h,w] of [[-.92,8.24,4.83],[3.047,5.46,3.29]]){
    rib([0,0,z],[0,h,z],.084,navy);
    rib([0,h,z],[0,1.75,z-4],.022,oar);
    for(let k=0;k<8;k++){
       const pt=(u,x)=>[.23*Math.sin(u*3.14)+w*(x-.34)*(.47+.63*Math.sin(.4+u*2.42)),1.09+u*(h-1.53)+x*x*u, z-1.12*Math.sin(x*2.72+.16)];
       for(let j=0;j<6;j++){
          const a=pt(k/8,j/6),b=pt(k/8,(j+1)/6),c=pt((k+1)/8,(j+1)/6),e=pt((k+1)/8,j/6);
          const line=k===1||k===6;
          s.quad(a,b,c,e,line?amber:(j+k)%4===0?0xf75a1d:red);
          if(k%2===0)rib(a,b,.036,pale);
       }
       rib(pt(k/8,1),pt((k+1)/8,1),.048,navy);
    }
    s.tri([0,h,z],[0,h+.625,z],[2.74,h-.232,z+1.747],pale);
 }
 return s;
}
function sparkRibbon(parent,color,segments,transparent=false){
 const geo=new THREE.BufferGeometry(),p=new THREE.BufferAttribute(new Float32Array(6*(segments+1)),3),ix=[];
 for(let i=0;i<segments;i++){const k=i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3);}
 geo.setAttribute('position',p.setUsage(THREE.DynamicDrawUsage));geo.setIndex(ix);
 const ribbon=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,transparent,opacity:transparent?.63:1,
    depthWrite:!transparent,side:THREE.DoubleSide,blending:transparent?THREE.AdditiveBlending:THREE.NormalBlending}));
 ribbon.frustumCulled=false;parent.add(ribbon);
 return {ribbon,p,segments};
}
// Wind folds peel away from the side of the letter that needs a
// correction. Never pick a route for the pilot at the fork.
function sparkFolds(root){
 const paper=new Sheet(false);
 for(const s of [-1,1]){
    paper.tri([-.469,s*.492,0],[.643,0,0],[-.106,0,0],0x1b2144);
    paper.tri([-.323,s*.367,.016],[.454,0,.017],[-.033,0,.154],s===1?0xfffcce:0xff9a14);
    paper.tri([.138,s*.145,.021],[.457,0,.017],[-.033,0,.155],s===1?0xffce37:0xffdd69);
 }
 const pair=flatModel(paper,root);
 pair.material.fog=false;
 const tip=pair.clone();root.add(tip);
 return [pair,tip];
}
function sparkCorrection(q){
 if(!q.open||q.next===1||q.next>=sparkMarks.length)return 0;
 const [at,goal]=sparkMarks[q.next],left=at-q.t;
 const age=q.next?q.t-q.last-(q.next===2?.583:.303):q.t-q.opened-1;
 // Point to a release that can be held. Don't flash the opposite
 // direction as the last fraction of the current bank eases out.
 const dx=goal-q.x-.109*q.vx;
 return Math.sign(dx)*ss(2.63,5.31,Math.abs(dx))*ss(.142,.674,age)*ss(.08,.43,left);
}
function sparkSteer(q,a,p,guide=null){
 // A live pilot and the release cue use the same coast. A scrub of
 // a stored flight still uses the original position-only folds.
 let urge=guide?guide.urge:sparkCorrection(q);
 const dir=Math.sign(urge);
 if(guide&&dir){
    // The reply lens flies around the side of the pilot. Let the fold
    // rest while its destination is on the other side of the picture.
    const goal=sparkTarget(guide.i,guide.i===1?guide.side:q.side);
    const screen=crewV(goal.x,goal.y,goal.z).project(camera);
    urge*=ss(.004,.074,dir*screen.x*camera.aspect);
 }
 for(const [i,fold] of a.folds.entries()){
    fold.visible=!!urge;
    if(!urge)continue;
    const wave=CALM?.5:.5-.5*Math.cos(9.2*q.t-1.26*i);
    const slim=ss(1.32,.398,camera.aspect);
    // Keep both tips below the target and inside the narrowest viewport.
    const point=sparkPoint(p,0,1.61+.36*dir*q.bank,.061);
    sparkFloat(fold,point);
    const pos=fold.position.applyMatrix4(camera.matrixWorldInverse);
    const width=-pos.z/camera.projectionMatrix.elements[0],size=Math.min(1,width/4.183);
    const x=Math.min(2.784-.36*slim,.596*width)+(.607*i+.163*wave)*size;
    pos.x=dir*x;pos.applyMatrix4(camera.matrixWorld);
    fold.quaternion.copy(camera.quaternion);
    const k=Math.abs(urge)*(.576+(i?.096:0)+wave*.142)*size;
    fold.scale.set(dir*k,k,k);
 }
}
function sparkBuild(){
 const root=branch(scene);root.visible=false;
 const hawk=makeHawk();root.add(hawk.root);hawk.shadow.visible=false;
 hawk.seal=sparkSealingWax(hawk);
 const motes=new Sheet(false);
 motes.tri([-.72,0,0],[0,.84,0],[.72,0,0],0xffffc6).tri([0,-.84,0],[.72,0,0],[-.72,0,0],0xff8620);
 const glints=flock(motes,420,{shadow:false});glints.material.emissive.setHex(0xdf7821);root.add(glints);
 const sails=flock(sparkJunk(),14,{shadow:false});sails.material.emissive.setHex(0x401408);root.add(sails);
 const marks=[sparkSeal(root),sparkSeal(root),sparkSeal(root,true)];
 const rays=[1,3,5].map(id=>{
    const r=crewManta(id);root.add(r.mesh);r.mesh.visible=r.mesh.castShadow=false;return r;
 });
 const herald=crewManta(1);root.add(herald.mesh);herald.mesh.visible=herald.mesh.castShadow=false;
 const ribbons=[0,1,2].map(i=>sparkSpool(root,i));
 const thread=sparkSeal(root);thread.star.visible=false;
 const flare=gleam(0xffe2a3,10,0,root);
 return {root,cloud:sparkBanks(root),folds:sparkFolds(root),hawk,marks,glints,sails,rays,herald,ribbons,thread,flare,sparkQ:new THREE.Quaternion()};
}
function sparkFloat(m,p){m.position.set(p.x,p.y,p.z);}
function sparkPinions(m,q){
 // The high gate fans out at the same moment as the E cue. Pressing
 // makes both wings drive down with Tuck's, even on a near miss.
 if(!m.wings)m.wings=[-1,1].map(side=>{
    const s=new Sheet(false);
    for(let i=0;i<5;i++){
       const x=.27*i,h=-.462*i,z=.11*i;
       const root=[0,h*.31,z],edge=[1.7-x*.7,h,z+.45],tip=[4.78-x*1.89,h+1.91,z+.116];
       s.tri(root,tip,edge,0x172e64).tri(root,[1.77,h-.35,z],edge,0x12337a);
       const ridge=[1.87-x*.73,h+.231,z+.53];
       s.tri(root,tip,ridge,0x72f6fe).tri([1.625-x*.61,h+.682,z+.31],ridge,tip,0xfff7ce);
       s.tri(root,ridge,edge,i%2?0x1179df:0x3481d9);
    }
    const wing=flatModel(s,m.root);wing.scale.x=side;wing.position.set(side*4.812,0,.32);
    return wing;
 });
 const age=q.t-sparkLiftStart,furl=ss(-1.076,0,age),silver=age>=0&&q.t<sparkLiftEnd;
 if(!m.cue)m.cue=chaseInk(m.root,18,192);
 const c=m.cue,lit=ss(-1.183,-.897,age)*ss(20.44,sparkLiftEnd,q.t);
 c.clear();
 if(lit){
    const r=4.75+(1-furl)*3.639,w=silver?.316:.109;
    c.circle(0,0,.63,r,w+.116,0x122a4c,lit*.86,0,TAU,68);
    c.circle(0,0,.63,r,w,silver?0xf0ffff:0x93e9ff,lit,0,TAU,68);
    for(let i=0;i<4;i++){
       const a=(i+.5)*Math.PI/2;
       c.star(r*Math.cos(a),r*Math.sin(a),.744,.231,silver?.947:.586,0xebffff,lit,a);
    }
 }
 c.finish();
 for(const wing of m.wings){
    wing.visible=true;
    const s=wing.scale.x;
    wing.rotation.z=s*(.046+.388*furl-.784*q.flow);
    wing.rotation.y=s*.31*(1-furl);
    wing.material.color.setHex(silver?0xffffff:0xb5dce9);
 }
}
function sparkClocks(q,a){
 const t=q.t,lean=sparkLean(q);
 for(const m of a.marks){
    m.root.visible=false;
    if(m.wings)for(const wing of m.wings)wing.visible=false;
    if(m.cue)m.cue.mesh.visible=false;
 }
 let n=0;
 for(let i=Math.max(0,q.next-1);i<6;i++){
   const [at]=sparkMarks[i],left=at-t;
   if(left<-.34||left>4.94||i>1&&!q.side)continue;
   const fork=i===1,paths=fork?[-1,1]:[q.side],b=sparkBasis(at,q.side);
   for(const side of paths){
      const m=a.marks[fork&&side<0?2:n++];if(!m)continue;
      if(q.next>i&&fork&&side!==q.side)continue;
      const open=ss(4.94,3.78,left)*(fork?ss(4.95,5.89,t):i>=2?ss(i===2?.59:.32,i===2?1.226:.896,t-sparkMarks[i-1][0]):1),pass=ss(.095,-.375,left),miss=q.marks[i]===0;
      m.root.visible=true;
      sparkFloat(m.root,sparkTarget(i,side));
      m.root.rotation.set(Math.atan(b.slope)*.77,b.yaw,0,'YXZ');
      m.root.scale.setScalar(.0001+open*(1+(miss?-.81:1.626)*pass));
      if(i===0&&a.edda?.root.visible)eddaFirstStar(a.edda,m,q);
      if(i===4)sparkPinions(m,q);
      const chosen=fork&&side===lean?ss(5.67,6.041,t)*ss(.021,.42,left):0;
      m.hoop.rotation.z=-.183*t;
      m.rays.rotation.z=.264*t+pass*1.72;
      m.star.rotation.z=Math.sin(2.4*t)*.142+.66*ss(.962,.071,left);
      m.star.scale.setScalar((1-ss(.435,.075,left))*(1.016+.086*Math.sin(t*6)+.347*chosen+.344*ss(.664,2.613,left)));
      m.light.material.opacity=(.268+.352*chosen)*open*(1-pass);
   }
 }
}
// Stagger both courses in height as well as breadth. Beyond the bend
// the back of a red sail used to fill the third hoop on every heading.
const sparkFleetLanes=[49,34,35,49,42,37,66,37,62,54,78,69,91];
function sparkConvoy(q,a){
 const t=q.t,west=q.side===1,meet=ss(4.6,5.98,t)*ss(9.711,8.513,t);
 // Let each route introduce itself before the player has to choose. A
 // young ray and a pilot boat split to pass under the two gates.
 a.sails.visible=!!meet||west&&t<22.36;
 a.herald.mesh.visible=!!meet;
 if(a.sails.visible){
    let n=0;
    if(meet){
       const slim=1-ss(.48,1.4,camera.aspect),u=t-6.32;
       const across=24.6+u*4.3-11.2*slim,fore=-52+u*12.34,up=129.5+2.2*Math.cos(u*2.31);
       const lean=sparkLean(q);
       crewRayPose(a.herald,{x:across,y:up+1.76,z:fore,pitch:-.27+.16*Math.cos(t*2.04),yaw:-2.431,
          size:(.613-.23*slim)*meet,bank:.46*Math.cos(t*1.79),pulse:lean<0?.93:.14,fade:meet},t);
       const sail=(1.591-.579*slim)*meet;
       setInst(a.sails,n++,-across,up-5.5,fore,Q4.setFromEuler(E3.set(.085*Math.cos(t*2.04),2.412,
          -.173*Math.sin(t*2.07),'YXZ')),sail);
    }
    if(west)for(let i=0;i<13;i++){
       const at=11.76+i*.716+(t-13.7)*.154,b=sparkBasis(at,1),d=i%2?1:-1;
       const lift=ss(13.2,17.66,t);
       const rise=i>7&&i%2?13:i>=6&&!(i%2)?-8+(i===12?16:i===10?4:0)*lift:0;
       const ride=sparkPoint(b,d*sparkFleetLanes[i],rise-12+6.1*Math.sin(i*5.77+t*.48),0);
       const k=(i%4===0?2.14:1.29)*ss(0,1,(t-sparkParting)*.83)*ss(22.36,21.1,t);
       setInst(a.sails,n++,ride.x,ride.y,ride.z,Q4.setFromEuler(E3.set(.065*Math.sin(t*.63+i),b.yaw-.49*d,.112*d*Math.cos(t*.84+i),'YXZ')),k);
    }
    a.sails.count=n;a.sails.instanceMatrix.needsUpdate=true;
 }
 for(let i=0;i<a.rays.length;i++){
    const r=a.rays[i];
    if(q.side!==-1||t>=23.25){r.mesh.visible=false;continue;}
    const at=[13.57,15.666,18.024][i]+(t-14)*.274,b=sparkBasis(at,-1);
    const d=i===1?1:-1,phase=t*1.371+3.16*i;
    const dip=i===2?ss(16.841,19.452,t):0;
    const pos=sparkPoint(b,d*(i===2?18+8.41*dip:26)+8*Math.cos(phase*.45),-10+5*Math.sin(phase*.46)-7.811*dip,0);
    crewRayPose(r,{...pos,pitch:-.15+.08*Math.cos(phase),yaw:b.yaw-.75*d,
       size:[1.133,1.716,1.241][i],bank:.31*d+.26*Math.sin(phase*.62),pulse:.42+.23*Math.sin(phase),
       fade:ss(sparkParting,9.4,t)*ss(23.25,22,t)},t);
 }
}
function sparkSky(q){
 if(q.t<0){dispatchLight();return;}
 const t=q.t,u=1-ss(31.1,sparkLand,t);if(!u)return;
 const rescue=sparkClose(q);
 const shade=firstCloud(q,CALM,inkCloud.value).x;
 if(shade>0)U.uSunCol.value.multiplyScalar(1-.54*shade);
 const roll=ss(7.22,11.47,t)*ss(21.81,17,t);
 const cool=+(q.side<0)*roll,ink=ss(21,26.56,t)*ss(29.7,sparkStrike,t)*(q.save?ss(.59,.04,q.saveAge):1);
 const wash=(value,gold,blue,storm)=>value.lerp(tmpB.setHex(gold).lerp(tmpA.setHex(blue),cool).lerp(roundFilmTint.setHex(storm),ink),u);
 const az=rescue?q.side*1.055:lerp(Math.PI-.24,.399+.41*ss(7,11,t)*q.side,q.open?ss(.06,1.38,t-q.opened):0);
 U.uSun.value.lerp(roundFilm.ear.set(Math.sin(az),.173,-Math.cos(az+Math.PI)).normalize(),u).normalize();
 wash(U.uSky0.value,0xffd297,0xffccd2,0xd65864);
 wash(U.uSky1.value,0xf79575,0x659bd8,0x652851);
 wash(U.uSky2.value,0x26588e,0x102564,0x171134);
 wash(scene.fog.color,0xf6b58c,0x98b5e6,0x684270);
 wash(hemi.color,0xffe9dd,0xc3e7ff,0xaaaada);
 wash(hemi.groundColor,0xdcb997,0xaf8da1,0x85455a);
 wash(sun.color,0xffdeaa,0xffddb0,0xff8465);
 scene.fog.far=lerp(scene.fog.far,580-165*ink,u);
 hemi.intensity=lerp(hemi.intensity,2.25-.53*ink,u);
 sun.intensity=lerp(sun.intensity,3.95+q.hit*.39-ink*.965,u);
}
// Start with the actual canopy in the raised glove. The short folds go
// first. Each seam opens a little after the previous one, then lets go
// to the wind model. Cords still attach to the live corners of this mesh.
const sparkPalm=new THREE.Vector3();
function sparkUnseal(t,L,out){
 const p=sparkPalm.set(0,-.286,0);
 TK.j.eR.localToWorld(p);L.grp.worldToLocal(p);
 const rise=ss(.064,.364,t),loose=1-rise,arch=.089*Math.sin(Math.PI*rise);
 const pleat=ss(.048,.19,t),wave=ss(.342,.65,t);
 // Throw the packet clear of the brim before releasing its far corner.
 const cast=ss(0,.052,t)*ss(.279,.132,t);
 const b=1.414*ss(.135,.351,t),depth=Math.cos(1.414-b);
 for(let n=0,i=0;n<L.table.length;n++,i+=3){
    const k=L.table[n]/3,col=k%leafCols,row=Math.floor(k/leafCols);
    const f=Math.abs(col-6)*.018;
    const a=1.397*ss(.103+f,.367+f,t),hinge=Math.sin(1.397-a);
    const tail=(1-Math.abs(col%6-3)/3)*.367*hinge+(row%2)*.153*Math.sin(1.414-b);
    const curl=.138*f/.108*hinge*rise;
    out[i]=out[i]*Math.cos(1.397-a)+p.x*loose+.191*cast;
    out[i+1]=lerp(p.y+.043-.088*out[i+2],out[i+1],rise)+arch+tail*(.125+.875*pleat)+curl+
      .132*Math.sin((t-f-.204)*16.1)*ss(.238,.389,t)*(1-wave);
    out[i+2]=out[i+2]*depth+p.z*loose-.423*cast;
 }
}
const roundFilmTint=new THREE.Color();
// Look along the lane the courier is travelling in. On the tighter
// bends a tangent points to the far bank, so a straight-ahead target
// can otherwise look like a call to steer the wrong way.
function sparkSight(q,p,yaw){
 const i=q.next;
 if(i<2||i>=sparkMarks.length)return yaw;
 const at=sparkMarks[i][0],elapsed=q.t-sparkMarks[i-1][0];
 const mix=ss(.055,i===2?1.012:.722,elapsed)*ss(.107,.442,at-q.t);
 if(!mix)return yaw;
 const line=sparkPoint(sparkBasis(at,q.side),q.x,0,0);
 const forward=Math.atan2(p.x-line.x,p.z-line.z);
 return yaw+angDiff(forward,yaw)*mix;
}
// Leave a little air over the raised wing before diving in close.
// The first frame of the opening orbit inherits this exact radius.
function sparkArm(t,short){
 const show=CALM?0:.674*ss(1.171,.267,t)+.23*ss(.671,.414,camera.aspect);
 return 3.14+short*1.51+(CALM?.41:ss(0,3.6,t))*.93+show;
}
// As the lens turns about the glider, the swallow swings in an arc
// that still fits a tall phone. Keep its depth and its two hinges.
function sparkSlip(bird,dt){
 if(dt<=.046||dt>=1.447||CALM)return;
 const p=bird.position.clone().applyMatrix4(camera.matrixWorldInverse);
 const height=-p.z*Math.tan(camera.fov*Math.PI/360);
 if(height<=.1)return;
 const half=height*camera.aspect;
 const limit=Math.max(.318,.954-.973*bird.scale.x/half);
 const start=.59*limit,room=limit-start;
 const x=Math.abs(p.x)/half;
 if(x<=start)return;
 const aim=start+room*Math.tanh((x-start)/room);
 const u=ss(.046,.309,dt)*ss(1.447,1.197,dt);
 p.x=lerp(p.x,Math.sign(p.x)*aim*half,u);
 p.y+=.214*height*ss(.024,.691,x-aim)*u;
 bird.position.copy(p.applyMatrix4(camera.matrixWorld));
}
function sparkCamera(q,p,classic=false){
 const t=q.t,short=1-ss(.477,1.19,camera.aspect);
 if(sparkClose(q))return sparkCatchCamera(q,p,short,classic);
 if(!q.open){
    const tilt=CALM?.41:ss(0,3.6,t),angle=lerp(.089,.763,tilt),gap=sparkArm(t,short);
    const eye=sparkPoint(p,-gap*Math.sin(angle),.768+.51*tilt,gap*Math.cos(angle));
    sparkFloat(camera,eye);
    const look=sparkPoint(p,.091,1.025+.049*tilt,.773);
    camera.lookAt(look.x,look.y,look.z);
    camera.rotateZ(CALM?0:.123-.224*tilt);
    camera.fov=43.12+12.3*short+4*tilt;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    return;
 }
 const fall=1-ss(.03,1.447,t-q.opened),cut=ss(24.94,26.87,t)*ss(29.4,28.11,t);
 // Strike and thrust are instantaneous in the race. The boom takes a
 // tenth of a second to load, including a beat on top of a perfect gate.
 // Both pulses are functions of the stroke, so seeking the film or
 // rendering at a different frame rate leaves the lens in the same place.
 const approach=ss(3.18,4.175,t)*ss(26.63,25.817,t);
 const hit=q.hit*ss(1,.819,q.hit);
 const strike=hit*(q.marks[q.next-1]===2?1:.64);
 const stroke=ss(1.176,1.061,q.beat)*ss(.384,1.107,q.beat);
 const beat=CALM?0:lerp(q.rush,Math.max(strike,stroke),approach);
 const blast=CALM?0:ss(.21,.992,q.impact);
 const swoop=ss(6.13,10,t)*ss(21.42,15.76,t);
 const zoom=ss(0,.8,q.open?t-q.opened:0);
 const pull=fall*1.72+(CALM?0:hit*.21)+beat*.42;
 // The shoulder follows the lean of the coat through a reversal.
 // Keep the original freefall, reduced-motion and rescue shots.
 const shoulder=CALM?q.vx*.115:lerp(q.vx*.115,-q.bank*2.027,approach);
 const offset=fall*(1.859+1.3*short)+shoulder+cut*1.18;
 const length=(6.34+pull+.861*zoom+short*2.417-cut*.061)*Math.min(1.5,Math.max(1,.47/camera.aspect));
 const chase=ss(1.82,3.34,t)*ss(25.88,24.16,t);
 const lookDown=clamp((p.y-sparkSplice(t+1.56,q.side).y-sparkHeight(q))/35,0,.56);
 const y=3.222+zoom*.39+fall*1.391+short*.44+1.214*swoop+Math.max(-p.slope,0)*2.75-cut*.254+
    chase*(.927+short*.23+Math.max(0,lookDown*length*.91-1.197*swoop));
 const aim=sparkBasis(Math.min(t+.392,sparkLand),q.side),turn=angDiff(aim.yaw,p.yaw)*ss(sparkParting,sparkParting+.57,t);
 const smooth=sparkBasis(Math.max(t-.368,0),q.side),back=angDiff(smooth.yaw,p.yaw);
 const yaw=sparkSight(q,p,p.yaw+turn*.341+back*.29);
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 const jaws=ss(21.486,23.637,t)*ss(30.1,28.76,t);
 const dy=2.06+.802*jaws+short*.15+cut*.206+swoop*.091+.366*fall+.52*chase;
 const roll=CALM?0:.139*q.bank+.083*fall+.187*turn+blast*.058*Math.sin(31*q.impact);
 const fov=56.1+8.3*short+6.89*jaws+(CALM?0:6.62*fall+5.96*beat+1.452*swoop-2.23*cut+3.26*blast);
 // Orbit around the actual folds. Carry the last freefall lens into the
 // shot and come out on the live chase boom, even after a late unfold.
 const tilt=ss(0,3.6,q.opened);
 // On portrait screens a late fold must finish its orbit a fraction
 // earlier for the star to clear the shoulder at full right bank.
 const early=.157*short*ss(2.32,3.12,q.opened);
 const age=(t-q.opened)/(1.558-.287*tilt-early);
 if(!CALM&&age<1){
    const arc=ss(0,1,age),back=ss(.12,1,age),frame=ss(0,.81,age);
    const angle=lerp(lerp(.089,.763,tilt),Math.PI+Math.atan2(offset,length),arc);
    const gap=lerp(sparkArm(q.opened,short),Math.hypot(length,offset),back);
    const eye=sparkPoint(p,-gap*Math.sin(angle),lerp(.768+.51*tilt,y,ss(.244,1,age)),gap*Math.cos(angle));
    const lift=.252*Math.sin(Math.PI*ss(0,.59,age));
    const look=sparkPoint(p,lerp(.091,offset*.633,back),lerp(1.025+.049*tilt,dy,frame)+lift,lerp(.773,.341,arc));
    sparkFloat(camera,eye);camera.lookAt(look.x,look.y,look.z);
    camera.rotateZ(lerp(.123-.224*tilt,roll,back)-.156*Math.sin(Math.PI*arc));
    camera.fov=lerp(43.12+12.3*short+4*tilt,fov,frame)+9.1*Math.sin(Math.PI*frame);
 }else{
    camera.position.set(p.x-fx*length-fz*offset,p.y+y,p.z-fz*length+fx*offset);
    camera.lookAt(p.x-fz*offset*.633+fx*.341,p.y+dy,p.z+fx*offset*.633+fz*.341);
    if(!CALM)camera.rotateZ(roll);
    camera.fov=fov;
 }
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function sparkVesper(q,a,p){
 const t=q.t,hawk=a.hawk;
 hawk.root.visible=t>=12.6&&t<33.653;if(!hawk.root.visible)return;
 if(hawk.seal)hawk.seal.visible=!hillClassic&&!CALM;
 const across=ss(12.6,17.89,t),dive=ss(20.34,26.17,t),clash=ss(26,27.85,t);
 const soar=ss(sparkStrike,31.47,t),clear=ss(31.36,34.13,t),give=q.save<0?ss(27.67,28.281,t)*ss(30.1,28.86,t):0;
 const wing=q.side||1,slim=1-ss(.53,1.24,camera.aspect);
 const side=wing*((-1+2*across)*(39-28*across)-5.28*clash+3.44*soar+22*clear-3.2*give);
 const y=25-24*across+9.31*dive-5.44*clash+5.14*soar+21.41*clear-2.42*give;
 const ahead=42-32.71*across+18.34*dive-19.451*clash+9*soar+18*clear;
 const rim=clash*(1-ss(.002,.272,q.saveAge));
 const b=sparkPoint(p,side*(1-.24*slim-.208*slim*rim),y+Math.sin(3.713*t)*.41+rim*(.783+1.631*slim),ahead);
 const k=.041+1.54*ss(12.6,14.6,t)*ss(34.13,33,t);
 sparkFloat(hawk.root,b);
 const swing=ss(23.3,25.12,t)*ss(28.41,27.733,t);
 hawk.root.rotation.set(.19*dive-.39*clash+.5*soar,
    p.yaw-wing*(.834*(1-across)+Math.PI*swing+.32*clear),
    wing*(-.384+.73*dive-.346*soar+.18*Math.cos(t*2.03)),'YXZ');
 hawk.root.scale.setScalar(k*(1-.21*slim-.172*slim*rim));
 hawk.move({b:{phase:0,move:'stoop'}},t,{wind:.44*dive*(1-clash),attack:.34*clash*(1-soar),
    breakdown:0,charge:0,phase:0,release:0,intro:0});
 hawk.body.position.y-=2.09;
 sparkEscort(q,hawk,camera);
 if(sparkClose(q))sparkShield(q,hawk,p,slim);
 else if(q.saveAge>=2.184)sparkDragged(q,hawk,p);
 else sparkGuard(q,hawk,camera);
 hawk.watch(crewV(p.x,p.y+1.19,p.z));
 sparkBind(hawk,t,ss(.211,1.478,q.saveAge),0,false);
 // The barbs have reached the wrist. Keep the light on the moving
 // joints even through the reverse angle and the cut back to Tuck.
 if(q.saveAge>=.237&&!CALM){
    const glow=(.303+.687*ss(.683,.237,q.saveAge))*ss(33.65,32.51,t);
    for(const d of [-1,1])hawk.leaf.light(d,finHook(hawk,d),glow);
 }
}
function sparkSongbird(q,a,p){
 const t=q.t,cut=ss(23.44,26.81,t),catching=q.save?ss(1,.61,q.impact):0;
 const stow=ss(30,33.8,t),slim=1-ss(.47,1.3,camera.aspect);
 const s=roundFilm,flight=q.open?ss(.104,1.468,t-q.opened):0,drop=1-ss(0,1.32,t);
 const side=(q.side||1)*(Math.sin(t*1.813)*1.84*(1-cut)-1.73*(1-drop)-2.21*catching+4.47*stow);
 const y=4.12+Math.cos(t*2.78)*.347+cut*.334+catching*.31-stow*2.72;
 const dist=lerp(8.777,5.41,cut)-catching*2.44-4.49*stow;
 const bird=s.bird;bird.visible=true;
 if(flight<1){
    const follow=ss(0,1.045,t),wing=ss(0,.7,flight);
    const side0=(.77-.29*follow+.114*Math.cos(t*2.3))*(1-.329*slim);
    const pos=sparkPoint(p,lerp(side0,side*(1-.48*slim),flight),
       lerp(1.313+.096*Math.sin(3.91*t),y-drop*2.28,flight),lerp(1.127+.332*follow,dist-drop*10.61,flight));
    sparkFloat(bird,pos);
    bird.rotation.set(lerp(-.26*Math.sin(4*t),-.19*Math.sin(2.71*t),wing),
       p.yaw+lerp(2.451-.42*Math.cos(4.3*t),-.79*Math.cos(t*1.81),wing),
       lerp(.286*Math.sin(t*3.54),.41*Math.sin(t*2.112),wing),'YXZ');
    bird.scale.setScalar(lerp((.493+.061*Math.cos(3.71*t))*(1-.186*slim),1.821*(1-shortBird(t)),flight));
    if(q.open)sparkSlip(bird,t-q.opened);
    const k=lerp(.523+.742*Math.sin(t*12.36),.125+.68*Math.sin(t*13.212),wing);
    s.wings[0].rotation.z=-k;s.wings[1].rotation.z=k;s.halo.material.opacity=.451+.199*wing;
    a.thread.root.visible=a.flare.visible=false;
    for(const r of a.ribbons)r.ribbon.visible=false;
    return;
 }
 if(sparkClose(q))return sparkFree(q,p,a,s);
 a.flare.visible=true;
 sparkFloat(bird,sparkPoint(p,side*(1-.48*slim),y-drop*2.28,dist-drop*10.61));
 bird.rotation.set(-.19*Math.sin(2.71*t),p.yaw-.79*Math.cos(t*1.81)*(1-cut),.41*Math.sin(t*2.112),'YXZ');
 bird.scale.setScalar((1.821+cut*.345-stow*1.431)*(1-shortBird(t)));
 const flap=.125+.68*Math.sin(t*13.212);
 s.wings[0].rotation.z=-flap;s.wings[1].rotation.z=flap;
 s.halo.material.opacity=.65-cut*.127-.31*catching;
 const m=a.thread;
 m.root.visible=t>23.47&&t<29.1&&catching<.83&&q.saveAge<.057;
 const tear=q.save?ss(.002,.244,q.saveAge):0;
 if(m.root.visible){
    m.root.position.copy(bird.position);m.root.quaternion.copy(camera.quaternion);
    m.root.scale.setScalar(finAperture(t)+tear*.834);
    m.hoop.rotation.z=t*1.8;m.rays.rotation.z=-t*1.36;
    m.hoop.material.color.setHex(sparkWindow(q)===2?0xffffff:0xff5525);
    m.light.material.opacity=.361-.172*ss(24.687,26,t);
    finClock(q,m);
 }
 a.flare.position.copy(bird.position);
 a.flare.scale.setScalar(6.75+13.84*q.impact);
 a.flare.material.opacity=q.impact*q.impact*(.751-.542*ss(.013,.138,q.saveAge));
}
function shortBird(t){return .36*ss(0,.827,t)*ss(6.3,1.74,t);}
function sparkStreams(q,a,p){
 const t=q.t,art=a.glints;
 // A seek can jump straight to the folded letter and skip drawBridle.
 for(let i=0;i<3;i++)a.ribbons[i].ribbon.visible=false;
 let n=0;
 const view=camera.matrixWorldInverse.elements;
 const focal=Math.tan(camera.fov*DEG*.5);
 const mote=(pt,z,s,i,k=1)=>{
    const {x,y}=pt;
    const depth=-(view[2]*x+view[6]*y+view[10]*z+view[14]);
    if(depth<=.76)return;
    // The lens crosses the spray in the reverse. Keep a diamond
    // smaller than the courier's hand even on a very narrow screen.
    const span=focal*depth*Math.min(1,camera.aspect*1.42);
    s=Math.min(s,.027*span/k)*ss(.76,3.224,depth);
    if(s<=.0001)return;
    setInst(art,n++,x,y,z,a.sparkQ.copy(camera.quaternion).multiply(
       Q4.setFromEuler(E3.set(.381*Math.sin(3*i+t),.217,.54*Math.sin(7.43*i+3.32*t)))),s,s*k);
 };
 for(let i=0;i<112;i++){
    const f=(hash2(i,522)+t*.28)%1,d=hash2(i,142)*17.5+3.43,ang=i*2.4+t*.183;
    const u=sparkPoint(p,Math.cos(ang)*d,Math.sin(ang)*d+2.1,(1-f)*65-9.7);
    const k=(1-.679*f)*ss(0,.21,f)*ss(1,.945,f);
    mote(u,u.z,k*(.132+.061*Math.sin(i+t)),i,1.723+q.rush*.86);
 }
 const slot=q.next;
 if(slot<6){
    const [at,x,y]=sparkMarks[slot],start=slot?sparkMarks[slot-1][0]:1.45;
    for(const sign of slot===1?[-1,1]:[1]){
       const goal=x*sign,from=slot===0?0:slot===2?6*q.side:sparkMarks[slot-1][1];
       for(let i=0;i<30;i++){
          const tick=start+(at-start)*(i+.514)/30,f=ss(start,at,tick);
          if(tick-t<.16||tick-t>3.68)continue;
          const b=sparkBasis(tick,q.side),target=lerp(from,goal,f);
          const pt=sparkPoint(b,target+.31*Math.sin(3.1*tick+2.938*t),.52+.2*Math.cos(tick*6.17+3*t)+y*f,0);
          const k=ss(.16,.51,tick-t)*ss(3.68,2.674,tick-t);
          mote(pt,pt.z,k*(.145+.051*Math.sin(11*t-1.07*i)),i,1.525);
       }
    }
 }
 const flare=q.open?ss(.16,.364,t-q.opened)*ss(1.126,.364,t-q.opened):0;
 const smash=Math.max(q.hit,q.impact,flare);
 if(smash>0)for(let i=0;i<124;i++){
    const side=i*2.398,ray=hash2(i,71),phase=1-smash;
    const r=(.524+phase*(5.819+ray*7.177))*(1+.52*q.impact);
    const z=5.66+ray*8.43-phase*19;
    const pt=sparkPoint(p,Math.cos(side)*r,2.6+Math.sin(side)*r+q.impact*2,z);
    mote(pt,pt.z,smash*(.049+.193*ray),i,1.599);
 }
 art.count=n;art.instanceMatrix.needsUpdate=true;
}
function sparkPaint(q,dt,guide=null){
 finShut();packetStow();
 const a=sparkStage||(sparkStage=sparkBuild());
 a.root.visible=true;
 if(a.gift)a.gift.root.visible=false;
 for(const m of roundFilm.letters)m.visible=false;
 roundFilm.slips.visible=false;
 const p=sparkPlace(q),t=q.t;
 if(sparkFlight.dive)p.y+=diveLift(sparkFlight.dive,q.t);
 sparkCamera(q,p,hillClassic);eddaLens(q);
 if(sparkFlight.dive)diveAim(sparkFlight.dive,p,q.t);
 replyMove(a,sparkFlight,q,p);
 const poster=sparkFlight.board?.poster;
 const cover=poster&&sparkClose(q)&&morrowPilot(sparkFlight.board).kind==='film';
 if(poster&&!cover)morrowLens(q,p);
 a.cloud(q,camera);
 eddaDawnBank(a,sparkFlight,q);
 sparkClocks(q,a);sparkSteer(q,a,p,guide);sparkConvoy(q,a);sparkVesper(q,a,p);sparkWashout(q,a);
 sparkSongbird(q,a,p);pilotSilk(a,q,roundFilm,camera,guide);crescentWake(sparkFlight);sparkBlackfin(q,a,p);
 sparkSnatch(q,a,p,roundFilm,camera);sparkStreams(q,a,p);kindredDraw(q,a);
 morrowDraw(a,q,p,sparkFlight?.race);
 if(cover)morrowLens(q,p,true);
 const bill=sparkFlight.board?.viewer?.cover;
 if(bill)morrowFeatherLens(bill);
 const saved=P,beat=trip.beat;
 // Render through the same joint, scarf and cloth solvers as the climb.
 // Restore the real courier before any event or automatic save can see him.
 try{
    const yaw=p.yaw-q.vx*.023,angle=clamp(Math.max(.14,-p.slope*.61)+q.angle*.33,0,.87);
    const fly=sparkFlight.dive?1:ss(34.448,34.073,t);
    P={...saved,x:p.x,y:p.y,z:p.z,yaw,vx:p.fx*20-p.fz*q.vx,vy:p.slope*17+q.vh,vz:p.fz*20+p.fx*q.vx,
       state:q.open&&fly>0?'glide':'air',air:{...saved.air,x:p.fz*q.bank*6,z:-p.fx*q.bank*6},
       dive:angle*fly,flare:q.flow*.316,speed:19*fly,airT:t,bank:q.bank};
    trip.beat=q.beat;
    draw(dt);
 }finally{P=saved;trip.beat=beat;}
}

/* The camera meets Tuck on the way down. The right hand reaches for the
   swallow while the other shoulder trails and the knees tuck into the dive. */
function sparkDivePose(w,t){
 const S=Math.sin(t*5.73),reach=ss(.1,1.27,t),strain=ss(1.32,3.04,t);
 Object.assign(w,{
   bx:-.967-.164*reach+.077*S,bz:-.286+.431*reach,tx:-.064,
   ty:-.19-.08*reach,hx:.958+reach*.324-.04*S,hy:-.087-.144*reach+.041*S,
   aRx:2.576+.406*reach,aRz:.685-.369*reach+.066*S,eR:.461-.269*reach,
   aLx:.643+.29*S,aLz:-1.022-.256*strain,eL:.642-.134*S,
   lLx:-.178+.232*S,lRx:.338-.312*S,kL:-.436-.27*strain,kR:-1.029+.239*S
 });
}

/* The one reverse in the chase. The courier and Vesper travel on the same
   curve as the main shot. Her wingframes open over the recovered spark.
   On an assist, the spark first appears at the beak instead of the letter. */
function sparkClose(q){
 return (!CALM||q.stillCover===true)&&q.save&&q.saveAge>=.237&&q.saveAge<2.184;
}
function sparkCatchCamera(q,p,slim,classic=false){
 const u=(q.saveAge-.237)/1.947,w=q.side,k=ss(0,1,u);
 const contact=classic?0:q.save>0?ss(.694,.154,u):.771*ss(.073,.379,u)*ss(.862,.447,u);
 const glance=!classic&&q.save<0?ss(.431,.146,u):0;
 const angle=w*lerp(.866-.596*k-.432*glance,-.383+.251*u,contact);
 const len=lerp(5.93+1.037*u+slim*2.78-glance*1.31,2.341+.173*u+slim*1.733,contact);
 const eye=sparkPoint(p,len*Math.sin(angle),lerp(.491+.54*u,1.053,contact),len*Math.cos(angle));
 const look=sparkPoint(p,w*lerp((1.083-.21*k)*(1-.893*slim),.402-.063*slim,contact),
    lerp(1.793+.29*k,1.271,contact),lerp(-.32,.336,contact));
 sparkFloat(camera,eye);
 camera.lookAt(look.x,look.y,look.z);
 camera.rotateZ(w*(.103-.172*k));
 camera.fov=lerp(50.15+u*2.81+slim*11,34.91+slim*8.89,contact);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function sparkShield(q,h,p,slim){
 const u=(q.saveAge-.237)/1.947,k=ss(0,1,u),w=q.side;
 const reach=q.save<0?1-ss(0,.64,u):0;
 // Frame her on the far third in the reverse. Compose in camera space
 // to keep the expanding wings off the folded letter, then pose in world.
 const depth=14.21+3.58*k-1.238*reach,half=depth*Math.tan(camera.fov*DEG*.5);
 // Come under the letter on an assist. A line from above the
 // canopy to the glove would take the swallow behind the paper.
 const dip=q.save>0?ss(.711,.295,u):
    (.554+.446*ss(.031,.283,u))*ss(.658,.342,u);
 const x=-w*(.55-.106*k+.158*dip)*(1-.42*slim+.252*slim*dip)*Math.min(1.812,camera.aspect);
 const b=h.root.position.set(x*half,(.113+.302*k+.187*slim-dip*(.453+.409*slim))*half,-depth).applyMatrix4(camera.matrixWorld);
 const angle=Math.atan2(b.x-camera.position.x,b.z-camera.position.z);
 h.root.rotation.set(-.042-.061*k,angle+.219*w,w*(-.321+.639*k),'YXZ');
 h.root.scale.setScalar((1.116-.516*slim)*(1+.131*k-dip*(q.save>0?.506:.187)));
 h.body.rotation.x=.104+.188*k;
 sparkCover(q,h,camera);
}
function sparkFree(q,p,a,s){
 const u=(q.saveAge-.237)/1.947,k=ss(0,1,u),w=q.side,slim=1-ss(.49,1,camera.aspect);
 const {bird}=s,assist=q.save<0?1-ss(.153,.534,u):0;
 const dx=w*(1-.39*slim)*(.966+1.471*k),h=1.347+.221*Math.cos(u*TAU)+.05*u;
 const b=sparkPoint(p,dx,h,.453+.475*Math.sin(u*Math.PI));
 sparkFloat(bird,b);
 if(assist){
    const beak=sparkBeak(a.hawk);
    bird.position.lerp(beak,assist);
 }
 bird.rotation.set(-.224+.438*k,p.yaw+w*(k-.52),.385*Math.sin(u*6.47),'YXZ');
 bird.scale.setScalar(.732+.481*u);
 const flap=.14+.66*Math.sin(17.931*u-.619);
 s.wings[0].rotation.z=-flap;s.wings[1].rotation.z=flap;
 s.halo.material.opacity=.706;
 a.thread.root.visible=false;
 a.flare.visible=true;a.flare.position.copy(bird.position);
 const carry=q.save<0?ss(1.039,.567,q.saveAge):0;
 a.flare.scale.setScalar((6.39+2.41*(1-u))*(1-.694*carry));
 a.flare.material.opacity=ss(.61,.031,u)*.517*(1-.627*carry);
 sparkNest(a.hawk,q,bird.position);
}
