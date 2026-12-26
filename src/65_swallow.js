/* A folded guide skims along the trail only when asked. The wingtips hinge on
   the spine. Small flecks of gilt mark the direction of travel at blind bends. */
const swallow=(()=>{
 const root=new THREE.Group(),body=new Sheet(false).at(0,0,0);
 const gold=0xf5a735,cream=0xfff2bb,orange=0xde4b1a;
 const beak=[0,.068,-.45],back=[0,.106,-.018],tail=[0,.035,.28],keel=[0,-.125,-.092];
 const wings=[];
 for(const d of [-1,1]){
   const p=[.117*d,.003,-.076];
   body.tri(beak,p,back,cream).tri(beak,p,keel,gold).tri(keel,p,tail,orange).tri(p,tail,back,gold);
   body.plate([.109*d,.012,.066],[.277*d,.105,.551],[0,.024,.243],.016,gold,orange);
   body.tri([.105*d,.05,.21],[.277*d,.105,.56],[.124*d,.068,.392],0xb72e22);
   const s=new Sheet(false).at(0,0,0),tip=[.77*d,.015,.395],elbow=[.417*d,.042,-.116];
   s.plate([0,0,-.15],elbow,tip,.014,gold,0xed7835);
   s.plate([0,0,-.15],[0,0,.1],tip,.017,cream,gold);
   s.tri(elbow,[.66*d,.029,.26],[.53*d,.028,.187],orange);
   const w=model(s,{crease:.15},root);
   w.position.set(.066*d,.039,-.038);w.material.emissive.setHex(0x703318);wings.push(w);
 }
 model(body,{crease:.12},root).material.emissive.setHex(0x913e0b);
 const glint=gleam(0xffb522,3.55,.69,root);
 // Light can still peek through a pine when the bird goes around a bend.
 glint.material.depthTest=false;
 const mote=new Sheet(false).at(0,0,0);
 mote.tri([-.73,0,0],[0,.48,0],[.73,0,0],cream).tri([-.75,0,0],[0,-.48,0],[.73,0,0],gold);
 const bits=flock(mote,17,{shadow:false});bits.material.emissive.setHex(0xe2660a);
 root.visible=bits.visible=false;scene.add(root);
 return {root,wings,glint,bits,target:null};
})();
function flyGuide(t,dt){
 const {root,wings,bits,glint}=swallow;
 const live=trip.focus==='road'&&(mode==='play'||mode==='photo'||mode==='course');
 const fresh=!root.visible;
 if(!live){root.visible=bits.visible=false;return;}
 const q=swallow.target=roadGuide(P);
 root.visible=q.total-q.at>5;bits.visible=root.visible&&!CALM;
 if(!root.visible)return;
 const phase=CALM?0:t*8.5;
 const speed=CALM?.11:Math.sin(phase)*.45+.3;
 wings[0].rotation.z=-speed;wings[1].rotation.z=speed;
 const high=1-ss(10,23,q.d);
 const level=q.y+2.27+high*1.48+(CALM?0:Math.sin(t*2.4)*.195);
 const a=1-Math.exp(-dt*7);
 if(fresh||Math.hypot(root.position.x-q.x,root.position.z-q.z)>14){
    root.position.set(q.x,level,q.z);root.rotation.y=q.yaw;
 }else{
    root.position.lerp(V3.set(q.x,level,q.z),a);
    root.rotation.y+=angDiff(q.yaw,root.rotation.y)*a;
 }
 root.rotation.x=CALM?.15:.15+.065*Math.sin(phase);
 root.scale.setScalar(1+.32*high);
 glint.material.opacity=(.59+.16*Math.sin(phase))*(1-ss(19,30,q.behind));
 if(bits.visible){
   for(let i=0;i<17;i++){
    const u=(i/17+t*.72)%1,loc=roadPoint(Math.max(0,q.d-u*4)),w=Math.sin(i*7.529);
    setInst(bits,i,loc.x+.34*w,loc.y+(2.15+high*1.48)*(1-u)+.25*Math.cos(i+t*4),loc.z+.32*w,Q4.setFromEuler(E3.set(t*i,w*t,i)),.129*Math.sin(Math.PI*u));
   }
   bits.instanceMatrix.needsUpdate=true;
 }
}
/* Screen-printed takeoff arrows. Terracotta and ivory stay distinct in rain. */
{
 const s=new Sheet(false);
 const arrow=(x,y,z,yaw)=>{
   s.at(x,y,z,yaw);
   for(let i=0;i<3;i++){
     const k=i*.48-.2;
     for(const dir of [1,-1]){
       s.quad([0,.002,-k],[dir*.955,.002,.394-k],[dir*.955,.002,.698-k],[0,.002,.289-k],0x9b2717);
       s.quad([0,.009,.048-k],[dir*.91,.009,.435-k],[dir*.91,.009,.614-k],[0,.009,.207-k],i===2?0xffc949:0xfff1ce);
     }
   }
 };
 const p=roadPoint(bridgeAt+4.85);
 arrow(p.x,15.689,p.z,p.yaw);
 arrow(-.34,62.068,-94.7,Math.PI/2);
 model(s,{crease:.03});
}
