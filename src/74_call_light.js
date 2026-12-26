/* A tide post only starts singing when its story has come home.
   The advancing blue-to-gold wave and the birds are actual geometry. */
const returningLight=(()=>{
 const centre=new THREE.Group();scene.add(centre);
 const ripples=[],gleams=[];
 for(let j=0;j<3;j++){
    const g=new THREE.RingGeometry(.983,1,80,1);
    const mat=new THREE.MeshBasicMaterial({color:j===1?0xff812a:0xffdf79,transparent:true,
      side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
    const mesh=new THREE.Mesh(g,mat);mesh.rotation.x=-Math.PI*.5;
    centre.add(mesh);ripples.push(mesh);
    gleams.push(gleam(j===1?0xff8022:0xffc944,j===1?18:8,.67,centre));
 }
 const kite=new Sheet(false);
 for(let d of [-1,1]){
   kite.tri([0,0,-.482],[d*.407,.085,.14],[d*.039,.06,.61],d<0?0xffe4a0:0xfff5c6);
   kite.tri([.01*d,.01,-.26],[d*.467,.08,.24],[1.25*d,.296,-.439],d>0?0xffbd17:0xe4831d);
   kite.tri([1.25*d,.296,-.439],[d*.467,.08,.24],[d*.951,.14,-.477],0xfff1a6);
 }
 const wings=flock(kite,54,{shadow:false,crease:.01,extra:'glow+=c*.78;',wave:`
 transformed.y+=abs(position.x)*sin(uTime*7.12+aFx.w)*.318;`});
 const turn=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ');
 const bright=gleam(0xffb75d,12,.59);
 return t=>{
   const p=passage;
   const show=p&&p.id!=='hush'&&p.stage==='won'&&(mode==='tideCut'||mode==='callCard');
   const dt=show?p.filmT:0;
   const q=show?p.post:null,a=q?.chimePivot||q?.optic||q?.roost||q;
   const valid=!!(show&&a&&dt>.27&&dt<6.21&&!CALM);
   wings.visible=centre.visible=valid;
   const beam=ringing('bell')&&Math.hypot(camera.position.x-belfry.x,camera.position.z-belfry.z)<286;
   bright.visible=beam;
   if(beam){
      const b=belfry.chimePivot;
      bright.position.set(b.x,b.y-8.41,b.z);
      bright.material.opacity=(.24+U.uDusk.value*.42+Math.sin(t*1.63)*.067)*(CALM?.75:1);
   }
   if(!valid)return;
   const x=a.x,y=a.y+(q===belfry?-6.72:1.5),z=a.z;
   centre.position.set(x,y,z);
   for(let j=0;j<3;j++){
      const k=sat((dt-.437-.264*j)/2.53);
      ripples[j].visible=k>0&&k<1;
      ripples[j].scale.setScalar(1.93+55.6*k);
      ripples[j].material.opacity=ss(.01,.133,k)*(1-k)*.89;
      gleams[j].position.set(Math.sin(3*j)*3.85*k,-k*4.49,0);
      gleams[j].material.opacity=ss(.0,.094,k)*(1-ss(.13,.97,k))*.731;
   }
   let n=0;
   for(let j=0;j<(TOUCHY?32:54);j++){
      const u=sat((dt-.53-1.46*hash2(j,93))/3.82);
      if(u<.001||u>.999)continue;
      const m=hash2(j,63),r=2+u*(23+m*22),angle=j*2.398+u*(2.3+m*.33);
      const height=y+Math.sin(angle*3)*1.06+(hash2(j,35)-.33)*5+u*u*(11+hash2(j,72)*17);
      const scale=(.337+.522*hash2(j,41))*ss(0,.12,u)*(1-ss(.764,1,u));
      turn.setFromEuler(e.set(.12+u*.47,-angle-.982,-.37+.113*Math.sin(angle)));
      setInst(wings,n,x+r*Math.cos(angle),height,z+r*Math.sin(angle),turn,scale);
      wings.fx.setXYZW(n++,0,0,.221,7*hash2(j,914));
   }
   wings.count=n;wings.instanceMatrix.needsUpdate=wings.fx.needsUpdate=true;
 };
})();
function bellSwing(t){
 const b=belfry.chimeModel;
 if(!b)return;
 const q=isPassage('bell')&&passage.stage==='won'?passage.filmT:0;
 b.rotation.z=CALM?0:.038*Math.sin(t*1.11)+.48*Math.sin(q*4.92-.22)*Math.exp(-q*.514)*ss(.02,.28,q);
 b.material.userData.u.uFx.value.z=ringing('bell')?.162+(CALM?0:.481*(1-ss(.51,3.24,q||4))):0;
}
