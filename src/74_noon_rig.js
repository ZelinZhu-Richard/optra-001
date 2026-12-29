/* A single skinned sheet carries the portrait, dial and floating
   hour. Its joints are the simulation joints, even in photo mode. */
let noonLion=null;
function orielPigment(){
 const m=LAMB({side:THREE.DoubleSide,shadowSide:THREE.DoubleSide});
 m.userData.u={uSight:{value:new THREE.Vector4()},uHours:{value:new THREE.Vector4()},uDeep:{value:new THREE.Color(0xff8b1e)},
    uGlass:{value:new THREE.Color(0x58fff3)}};
 return inject(m,
    'attribute vec3 aFinish,aDist;varying vec3 vHours,vBlock,vCuts;',
    'vHours=aFinish;vBlock=position;vCuts=aDist;',
    'uniform vec4 uSight,uHours;uniform vec3 uGlass,uDeep;varying vec3 vHours,vBlock,vCuts;',`
    // Preserve Tuck's outline through the very front of a striking paw.
    if(uSight.w>.0 && vViewPosition.z<uSight.z+.57){
       vec2 off=(-vViewPosition.xy/max(.01,vViewPosition.z)-uSight.xy)*uSight.z;
       float radius=length(off*vec2(1.,.651));
       float lift=1.-smoothstep(.09,1.08,vViewPosition.z-uSight.z+.71);
       float opacity=mix(1.,smoothstep(.414,1.17,radius/uSight.w),lift);
       float grainMask=fract(52.982*fract(dot(floor(gl_FragCoord.xy*.85),vec2(.06711056,.00583715))));
       if(grainMask>opacity || vViewPosition.z<.75)discard;
    }
    vec3 facet=max(fwidth(vCuts),vec3(.0006));
    vec3 edges=1.-smoothstep(.003+facet*.16,.006+facet*.82,vCuts);
    float knife=max(edges.x,max(edges.y,edges.z))*(1.-smoothstep(.04,.159,length(fwidth(vBlock))));
    vec3 view=normalize(vViewPosition),surf=normalize(vNormal);
    float graze=pow(1.-clamp(abs(dot(view,surf)),0.,1.),3.1);
    float gold=vHours.x,metal=clamp(gold,0.,1.);
    float mane=step(-1.4,vHours.z)*step(vHours.z,-.6);
    float star=step(vHours.z,-1.5);
    float grain=texture2D(uNoise,vBlock.xy*.691+vBlock.z*.15).g-.5;
    float skim=abs(dot(normalize(vec3(-.444,.709,.482)+view),surf));
    float shine=pow(skim,29.)*metal;
    vec3 ink=diffuseColor.rgb;
    float gray=dot(ink,vec3(.49,.39,.12));
    vec3 night=mix(vec3(.039,.004,.061),uDeep,pow(gray,1.19));
    vec3 enamel=mix(night,vec3(1.,.775,.64),smoothstep(.68,1.,gray));
    ink=mix(ink,enamel,uHours.x*mane);
    ink=mix(ink,uGlass*(.36+gray),star);
    diffuseColor.rgb=ink*(1.+.168*grain-.092*knife);
    `,`
    totalEmissiveRadiance+=ink*(.109+max(0.,gold-1.)*(.63+.17*uHours.w)+uHours.z*.286*metal);
    totalEmissiveRadiance+=vec3(1.,.76,.321)*(shine+.13*knife*metal);
    `,`
    outgoingLight+=graze*mix(vec3(.178,.238,.359),vec3(.94,.41,.121),.667*metal+.319*mane)*.61;
    outgoingLight+=vec3(.743,.418,.181)*uHours.y*(.19+.739*graze);
    `);
}
function orielBuild(g){
 g.joint(null,'root');g.joint('root','mask');
 orielFace(g);orielMane(g);orielHour(g);orielBody(g);orielThreads(g);
}
function orielRig(){
 const r=crewTailor('Lion of Flyleaf',orielBuild,0xffcd73);
 const m=orielPigment();r.mesh.material.dispose();r.mesh.material=m;
 r.u=m.userData.u;r.threads=orielFoldFrame();r.mesh.castShadow=false;scene.add(r.mesh);return r;
}
function orielPlay(r,n,b){
 const {j,mesh,u}=r;
 const t=b.t,scale=1,blink=ss(.133,.021,Math.abs(Math.sin(.784*t+.83))),breathe=Math.sin(t*1.689);
 mesh.visible=true;
 camera.updateMatrixWorld();
 S3.set(P.x,P.y+1.034,P.z).applyMatrix4(camera.matrixWorldInverse);
 const z=Math.max(.01,-S3.z);
 u.uSight.value.set(S3.x/z,S3.y/z,z,mode==='photo'||!noonActive(n)?0:1.147);
 const home=n.scene==='won'?ss(2.29,4.285,n.age):0;
 const c=n.scene==='turn'?ss(.46,2,n.age):0;
 const act=n.act+c;
 u.uHours.value.set(sat(act)*(1-home),Math.max(ss(0,.286,n.shock),.84*ss(.81,1,home)),b.jaw,.5+.5*breathe);
 u.uDeep.value.setHex(0xff3894).lerp(tmpA.setHex(0x3cbdea),ss(1,2,act));
 j.mask.position.set(b.x,b.y,b.z);j.mask.rotation.set(b.pitch,b.yaw,b.roll,'YXZ');
 j.mask.scale.setScalar(scale);orielStride(j,n,b);r.threads(j,b);
 // Ripple from the side that took the hit. The hour hand and clasp
 // remain pinned to noonPose so the arrow and its target always meet.
 const note=n.flecks.findLast(p=>p.kind==='white'||p.kind==='return');
 const rebound=note?edgeFlex(note.age)*(note.kind==='return'?1:.592):0;
 const side=Math.sin(b.angle);
 j.portrait.rotation.x=-.183*rebound;
 j.portrait.rotation.y=-.185*side*rebound;
 const hail=n.scene==='entry'?ss(1.61,2.45,n.age)*ss(4.31,3.044,n.age):0;
 j.mouth.rotation.x=.042+.631*hail+.014*breathe+.634*b.jaw+.318*b.paw+.649*b.twist;
 for(const d of [-1,1]){
    const eye=j['gaze'+d],ear=j['ear'+d],arch=j['arch'+d];
    eye.rotation.set(.021,.447*d,d*(.148-.093*b.jaw),'YXZ');
    eye.scale.y=Math.max(.036,1-.96*Math.max(blink,home)+.29*b.jaw-.29*b.hurt);
    arch.rotation.z=d*(.011+.134*b.hurt-.176*b.twist-.235*home);
    arch.position.y=.436+.282*b.jaw+.041*breathe-.072*blink;
    ear.rotation.set(-.043+.076*breathe-.273*b.reach,d*.267,-d*(.347-.15*b.twist+.131*b.hurt+rebound*.29));
 }
 for(let row=0;row<3;row++){
    const len=row===0?24:18;
    for(let i=0;i<len;i++){
       const bone=j['ray'+row+'p'+i],angle=(i+(row===1?.5:0))*TAU/len;
       const wave=Math.sin(t*2.25-angle*3+row*.728),snag=Math.cos(t*1.456+angle*4-row*.16);
       const shock=note?edgeFlex(note.age-row*.034)*(1+Math.cos(b.angle-angle))*.5:0;
       const depth=.568*b.twist+.15*b.reach+.164*b.hurt+.479*shock;
       bone.rotation.set(-.79*home+.031+.113*wave-.097*row*.5-depth*.573,.071*snag,-angle+.043*snag+.123*b.curl,'ZXY');
       bone.scale.y=1+.043*wave+depth*.181+.51*home;
    }
 }
 j.escapement.rotation.z=-b.angle*.169+t*.048;
 j.halo.rotation.z=-t*.106+b.twist*.31;
 const p=noonClasp(n,b);
 for(const bone of [j.hour,j.key]){
    bone.position.set(p.x,p.y,p.z);
    bone.quaternion.copy(j.mask.quaternion);
    bone.rotateZ(bone===j.key?-t*.845:t*.393);
 }
 j.hour.scale.setScalar(.86+.073*Math.sin(t*4.4)+b.hurt*.168);
 j.key.scale.setScalar((1.902+.114*Math.sin(t*4.4))*(1+.44*b.hurt));
 const mark=noonActive(n);j.hour.visible=j.key.visible=mark;
 if(!mark){j.hour.scale.setScalar(.0001);j.key.scale.setScalar(.0001);}
}
function drawNoon(){
 if(orielGlass)tideSheet.material=seaMat;
 const n=trip.noon;
 lateMail(n);coastPost(n);littleLion(n);
 if(n||hourBow||trip.road||nightFlying()||nacreFight())orielBow(n||nightNock(nacreFight()||nightFlying())||(trip.road&&solarHand()?solarNock():null));
 if(noonLion)noonLion.mesh.visible=false;
 if(!n||!['play','photo','pause','noonEcho'].includes(mode)){if(noonInk)noonFx(null);return;}
 const b=noonPose(n);
 orielPlay(noonLion??=orielRig(),n,b);
 reverseHour(noonLion,n,b);
 noonFx(n,b);
}
