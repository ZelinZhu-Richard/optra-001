/* Postal stations, currents, and the mechanics they make visible. */
function lanternShape(){
 const s=new Sheet(false).at(0,0,0);
 s.ring(8,.27,-.47,.4,-.12,0xff7d25,0xdf4d1b,.12);
 s.ring(8,.4,-.12,.34,.46,0xffcb64,0xffaf34,.12).disc(8,.34,.46,0xffc469);
 s.ring(8,.29,-.54,.29,-.45,0x902717).disc(8,.29,-.54,0xffb940,-1);
 s.ring(8,.355,.42,.355,.5,0xb02d10);
 return s;
}
const courierBoxes=MAIL.map((m,index)=>{
 const post=new THREE.Group();post.position.set(m.x,m.y,m.z);scene.add(post);
 const S=new Sheet(false).at(0,0,0);
 S.ring(8,.76,-.45,.62,.21,0x433834,0x62392b).disc(8,.62,.21,0xa37242);
 S.ring(8,.42,.21,.4,1.92,0xd2321e,0xb4261b,.02);
 S.ring(8,.53,.4,.53,.5,0x783423).ring(8,.5,1.8,.54,2,0xfaa845);
 S.ring(8,.65,2,.2,2.43,0xf1371e,0xc2221b).ring(6,.12,2.42,.01,2.65,0xd99732);
 for(let i=0;i<4;i++){
   S.at(0,0,0,i*Math.PI/2).box(0,1.55,.414,.45,.12,.065,0x2d1f2b);
   S.box(0,1,.425,.52,.42,.044,0xfff7cf);
   S.tri([-.26,1.22,.45],[.26,1.22,.45],[0,.97,.453],0xce9b65);
   const a=i*Math.PI/2;
   S.at(.467*Math.sin(a),.99,.467*Math.cos(a),a,Math.PI/2).disc(10,.14,0,m.color);
   stampWax(S,m.seal,.102,.003);
 }
 model(S,{crease:.25},post);contact(post,3.6,3.6);
 const lamp=model(lanternShape(),{},post);lamp.position.y=3.48;lamp.scale.setScalar(.85);
 const glow=gleam(0xff8422,7,0,post);glow.position.y=3.5;
 return {m,post,lamp,glow,...makeHost(post,m,index)};
});
const postPaths=pathParts.map(part=>{
 const S=new Sheet(false);
 if(part.cross){
   const crane=part.id==='tarn',mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
   const origin=part.cross[0][0];
   S.at(-origin[0],-origin[1],-origin[2]);
   for(let i=1;i<part.cross.length;i++){
     const [A,B]=part.cross[i-1],[C,D]=part.cross[i];
     const edge=(a,b,n)=>{const p=mix(a,b,n/10);p[1]+=n%2?.085:0;return p;};
     for(let n=0;n<10;n++){
       const a=edge(A,C,n),b=edge(B,D,n),c=edge(B,D,n+1),d=edge(A,C,n+1);
       S.quad(a,b,c,d,crane?(n%2?0xfff3cc:0xe8e2e1):(n%2?0xb58232:0xdca643));
       for(const [p,q,t] of [[a,d,-1],[b,c,1]]){
         const flap=[...q];flap[2]+=t*(crane?1.6:.32);flap[1]-=.73;
         S.tri(p,q,flap,crane?0xfcf3d9:0x949846);
       }
     }
     for(const [p,q] of [[A,C],[B,D]]){
       const a=[...p],b=[...q];a[1]-=.24;b[1]-=.24;
       S.quad(p,q,b,a,crane?0xc38e5f:0x64492f);
     }
   }
   const mesh=model(S,{crease:.45});mesh.position.set(...origin);
   return {mesh,part,bridge:true};
 }
 S.at(0,0,0);
 S.ring(6,.19,-5,.08,.51,0x476c4c).ring(14,4.6,0,.15,.86,0x449677,0x74b271,.09);
 const mesh=model(S,{crease:.6});mesh.position.set(part.x,part.y,part.z);
 return {mesh,part};
});
/* A second fan connects the crane's folded shoulder to the start of the wing. */
const wingFan=(()=>{
 const S=new Sheet(false);
 for(let i=0;i<18;i++){
   const p=k=>[-7.65+(k%2?.26:0),-6.8+.21*(k%2),k*.29+1.39];
   S.tri([0,0,0],p(i),p(i+1),i%2?0xe7dace:0xfff3d8);
 }
 const m=model(S);m.position.set(CRANE.x,CRANE.y+7,CRANE.z);return m;
})();
const postLights=(()=>{
 const a=flock(lanternShape(),22,{shadow:false});a.material.emissive.setHex(0xd6511c);return a;
})();
const hearth=new Sheet(false);
for(const v of currents){
 const {x,y,z}=v.site;
 if(!v.unlock&&v.site===GRATE){
  hearth.at(x,y,z).ring(12,1.54,-.58,1.4,.18,0x754032,0xaa4b24,.04).disc(12,1.41,.18,0x332b2b);
  hearth.ring(12,1.46,.16,1.46,.3,0xe59b3a,0xac5729);
  for(let k=-5;k<=5;k++)hearth.box(k*.25,.24,0,.12,.12,2*Math.sqrt(1.82-(k*.25)**2),0x342c2e,0x965632);
 }
 v.glow=gleam(0xff7716,7,0);v.glow.position.set(x,y+.78,z);
 const limit=88,p=new THREE.BufferGeometry(),pos=new Float32Array(limit*3);
 p.setAttribute('position',new THREE.BufferAttribute(pos,3));
 v.spirals=new THREE.Points(p,new THREE.PointsMaterial({size:.43,map:spotTex,color:v.unlock?0xffef97:0xffbb42,depthWrite:false,transparent:true,opacity:.86,blending:THREE.AdditiveBlending}));
 v.spirals.frustumCulled=false;scene.add(v.spirals);
}
model(hearth);
const fireSilhouette=(()=>{
 const S=new Sheet(false).at(0,0,0);
 S.tri([-.23,0,0],[.25,0,0],[0,1,.09],0xff6f16).tri([0,0,-.17],[0,0,.17],[0,1,.09],0xffb713);
 const m=flock(S,40,{shadow:false});m.material.emissive.setHex(0xf5690a);return m;
})();
const breezes=(()=>{
 const S=new Sheet(false).at(0,0,0);
 S.tri([-.16,0,.09],[.18,0,-.03],[.1,.21,0],0xffdf8f).tri([-.16,0,.09],[.1,.21,0],[-.18,.15,.12],0xfff7d9);
 return flock(S,200,{shadow:false});
})();
const ventLamp=new THREE.PointLight(0xff6b17,0,13,1.7);scene.add(ventLamp);
// When the pilot walks through the launch fire, bend the strips out
// of the line of sight. The heat and wind still come from the grate.
function flyleafFireLens(eye,p,site){
 const x=p.x-eye.x,z=p.z-eye.z,length=Math.hypot(x,z);
 if(length<.06)return 0;
 const dx=x/length,dz=z/length;
 const u=site.x-eye.x,v=site.z-eye.z;
 const along=u*dx+v*dz,side=v*dx-u*dz;
 const front=ss(-1.16,-.01,along)*ss(-1.37,.16,length-along);
 if(!front||Math.abs(side)>2.24)return 0;
 const y=lerp(eye.y,p.y+.96,sat(along/length))-site.y;
 const open=front*ss(2.24,.96,Math.abs(side))*ss(3.716,1.83,y)*ss(-1.16,.12,y);
 if(!open)return 0;
 return {dx,dz,side,open,near:ss(4.4,.91,along)*open};
}
// The slips still rise in a cold grate. Let the current divide
// around the shoulder shot even when there is no flame to part.
function flyleafBreeze(lens,eye,x,y,z){
 if(!lens)return;
 const {dx,dz,open}=lens;
 const u=x-eye.x,v=z-eye.z;
 const along=u*dx+v*dz,side=v*dx-u*dz;
 const near=ss(4.38,1.47,along)*ss(-1.36,-.17,along);
 const across=open*near*ss(1.593,.673,Math.abs(side))*ss(2.623,.913,Math.abs(y-eye.y));
 if(!across)return;
 // Fold each scrap as it crosses from one stream to the other.
 const bank=Math.tanh(5.41*side),slide=bank*across*.914;
 const clear=ss(.137,.753,Math.abs(side+slide));
 const width=1-across*(1-clear);
 return {x:x-dz*slide,z:z+dx*slide,width};
}
const ventLean=new THREE.Quaternion(),ventAxis=new THREE.Vector3();
function drawCurrents(t){
 drawFlyleaf(t);
 let flames=0,scraps=0,light=0;
 for(const v of currents){
  const {x,y,z}=v.site,k=currentStrength(v),idle=v.site===GRATE&&!k,visible=mode!=='title'&&(idle||k);
  v.spirals.material.opacity=idle?.52:.84;v.spirals.visible=!!visible;v.glow.visible=!!visible;
  if(!visible)continue;
  const lens=v.site===GRATE&&trip.trial<0&&(mode==='play'||k&&['pause','photo'].includes(mode))?
    flyleafFireLens(camera.position,P,v.site):0;
  v.glow.material.opacity=idle?.25*(1-.84*(lens?.open||0)):k*(lens ? .86-.774*lens.open:.86);
  if(!v.unlock&&k){
    if(distanceTo(P,v.site)<15){ventLamp.position.set(x,y+1.4,z);light=36*k*(.9+.1*Math.sin(t*13));}
    for(let i=0;i<20;i++){
      const a=i*2.4,r=.91*Math.sqrt(hash2(i,5)),h=(1.8-r)*(.86+.34*Math.sin(i+10.4*t));
      let u=Math.cos(a)*r,w=Math.sin(a)*r,height=h*k;
      Q4.setFromEuler(E3.set(.08*Math.sin(i*2+t),a,.12*Math.cos(t*8+i)));
      if(lens){
        const {dx,dz,side,open,near}=lens;
        const cross=side+w*dx-u*dz,dir=Math.tanh(cross*6.3);
        const part=open*ss(1.27,.09,Math.abs(cross));
        const slide=dir*part*.761;
        u-=dz*slide;w+=dx*slide;
        height*=1-.873*part*(1-.848*Math.abs(dir))-.11*near;
        ventAxis.set(dx,0,dz);
        Q4.premultiply(ventLean.setFromAxisAngle(ventAxis,dir*(.604*part+.246*open)));
      }
      setInst(fireSilhouette,flames++,x+u,y+.28,z+w,Q4,1,height);
    }
  }
  const arr=v.spirals.geometry.attributes.position;
  for(let i=0;i<arr.count;i++){
    const f=(i/arr.count+t*(idle?.32:.15))%1,a=t*1.32+i*1.31+f*1.8,r=(idle?1.1:1.5+f*3)*(.3+.7*hash2(i,18));
    const X=x+r*Math.cos(a),Z=z+r*Math.sin(a),Y=y+.41+(idle?2.9:v.high*.84)*f;
    arr.setXYZ(i,X,Y,Z);
    if(i%4===0){
       const slip=flyleafBreeze(lens,camera.position,X,Y,Z);
       if(slip&&slip.width<.001)continue;
       setInst(breezes,scraps++,slip?.x??X,Y,slip?.z??Z,Q4.setFromEuler(E3.set(t+i,a,i+t*3)),
          (idle?.76:1.27)*Math.sin(Math.PI*f)*(slip?.width??1));
    }
  }
  arr.needsUpdate=true;
 }
 fireSilhouette.count=flames;fireSilhouette.instanceMatrix.needsUpdate=true;
 breezes.count=scraps;breezes.instanceMatrix.needsUpdate=true;
 ventLamp.intensity=light;
}
function drawMail(t){
 let n=0;
 for(const host of courierBoxes){
  const {m,post,lamp,glow}=host;
  post.visible=trip.trial<0;
  const v=m.openness;
  greet(host,t);postGreet(host,t);
  lamp.position.y=3.4+Math.sin(t*1.88+m.x)*.12+v*.5;
  lamp.rotation.y=t*.26;
  lamp.material.emissive.setHex(0xffa322).multiplyScalar(v*.85+.13);
  glow.material.opacity=v*.73+(inBag(m.id)?.72:.09);
 }
 for(const {mesh,part,bridge} of postPaths){
  const k=mailFor(part.id).openness;mesh.visible=k>0;
  if(bridge){
    const progress=ss(0,1,k);
    mesh.scale.set(progress,k,k);
    mesh.rotation.z=-.68*Math.sin(Math.PI*k);
  }else mesh.scale.set(k,1,k);
 }
 const w=mailFor('tarn').openness;
 wingFan.visible=w>0;wingFan.scale.set(w,w,w);wingFan.rotation.z=-1.15*Math.sin(Math.PI*w);
 const sail=mailFor('spindle').openness;
 sails.scale.setScalar(.52+.94*sail);
 const k=mailFor('parcel').openness;
 if(k>0)for(let i=0;i<10;i++){
  const a=i*2.4+t*.47,h=(t*.088+i*.1)%1;
  const x=111+3*Math.cos(a),y=16+h*39,z=89+3*Math.sin(a);
  const open=trip.north&&trip.north.tick<318?northClear(x,y,z,2.64):
      trip.wish&&trip.wish.tick<273?wishClear(x,y,z):1;
  setInst(postLights,n++,x,y,z,Q4.setFromAxisAngle(UPV,a),1.65*k*Math.sin(h*Math.PI)**.33*open);
 }
 const o=mailFor('loft').openness;
 if(o>0)for(let i=0;i<11;i++){const x=-59+i*3,z=-125+Math.sin(i)*2;
   setInst(postLights,n++,x,groundAt(x,z)+3.5+Math.sin(i+t)*.37,z,Q4.setFromAxisAngle(UPV,t*.4+i),1.6*o);
 }
 postLights.count=n;postLights.instanceMatrix.needsUpdate=true;
 drawCurrents(t);
}
const gateFrames=TRIALS.map((trial,index)=>{
 const parent=new THREE.Group();scene.add(parent);
 if(index===1){
   const s=new Sheet(false);
   for(const [x,y,z] of trialFloors){
     s.at(x,y,z).box(0,-.18,0,2.58,.36,2.58,0x2e715b,0x85b94e);
     s.disc(10,1.1,.024,0xc6d579);
   }
   model(s,{},parent);
 }
 if(trial.fold){
   return {parent,gates:trial.fold==='sky'?trial.gates.map((q,i)=>makeSkySeal(q,i,parent)):[]};
 }
 const gates=trial.gates.map(([x,y,z])=>{
   const g=new THREE.TorusGeometry(index===0?5.2:index===1?.9:1.15,index===0?.15:.088,6,24);
   const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffb329}));parent.add(m);
   m.position.set(x,y+(index===1?.15:0),z);
   if(!index)m.rotation.y=Math.PI/2;else m.rotation.x=Math.PI/2;
   return m;
 });
 return {parent,gates};
});
function drawTrial(t){
 gateFrames.forEach(({parent,gates},i)=>{
  parent.visible=trip.trial===i;
  if(!parent.visible)return;
  if(TRIALS[i].fold){gates.forEach((g,k)=>lightSkySeal(g,k,t));return;}
  gates.forEach((g,k)=>{g.visible=k>=trip.gate;g.material.color.setHex(k===trip.gate?0xffc13e:0xfff3ca);g.scale.setScalar(1+.025*Math.sin(t*4+k));});
 });
}

// The facade lifts away like the front of a paper theatre as Tuck rises up the flue.
const insidePost=()=>Math.abs(P.x-POST.x)<1.77&&P.z>POST.z-1.83&&P.z<POST.z+1.89&&P.y<POST.y+16.2;
const shutterMesh=model(shutter);
{
 const s=new Sheet(false).at(POST.x,POST.y,POST.z),top=new Sheet(false).at(POST.x,POST.y,POST.z);
 for(const dir of [-1,1]){
  s.box(dir*1.9,8,1.7,.25,16.2,.35,0xb0783f);
  s.box(dir*1.7,8,-1.78,.17,16,.19,0x924a2d);
  for(let i=0;i<7;i++){
   const y=i*2.15+1.32;
   s.box(dir*1.71,y,-1.69,.27,.13,.3,0xf0b443);
   s.box(dir*1.71,y+.27,-1.69,.19,.39,.21,0xffe58b);
   s.box(dir*1.71,y+.5,-1.69,.33,.12,.27,0xc7782b);
  }
 }
 for(let i=0;i<4;i++){
   const y=1.7+i*3.4;
   for(const dir of [-1,1])s.at(POST.x,POST.y+y,POST.z-1.81,0,0,dir*-.57).box(dir*.38,0,0,.78,.075,.05,0xffde89);
 }
 s.at(POST.x,POST.y,POST.z).box(0,15.9,-1.75,4.8,.44,.75,0x773824,0xedb549);
 model(s,{crease:.18});
 for(const dir of [-1,1]){
   top.box(dir*2.28,8.15,2.31,.19,16.42,.24,0x7c3828);
   for(const y of [6.4,10.45,14.5]){
    top.box(dir*1.16,y,2.35,1.24,1.93,.17,0xbb814b);
    top.box(dir*1.16,y,2.45,.98,1.62,.06,0xffc763);
    top.box(dir*1.16,y,2.5,.13,1.62,.11,0x703c31);
    top.box(dir*1.16,y,2.5,.98,.1,.11,0x703c31);
    top.box(dir*1.16,y-.98,2.51,1.51,.18,.52,0x834324);
   }
 }
 const decoration=model(top);
 shutterMesh.add(decoration);
}
