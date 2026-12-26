/* The unclaimed seals are carried in a lantern the size of a house.
   The hoop gives the player a reliable sense of distance on the open sea. */
const wingFire=(()=>{
 const root=new THREE.Group();distantIsles.add(root);
 const bloom=roundTexture(2.37),gold=0xffc665,ivory=0xfff2c5,red=0xb94721;
 const work=wingLetters.map((q,j)=>{
    const r=q.r,ink=q.ink;
    const S=new Sheet(false);
    const at=(a,k,z=0)=>[Math.cos(a)*k,Math.sin(a)*k,z];
    for(let i=0;i<48;i++){
       const a=TAU*i/48,b=TAU*(i+1)/48;
       S.quad(at(a,r-.139),at(a,r),at(b,r),at(b,r-.139),i%4?gold:ink);
       if(i%4!==3)S.quad(at(a,r+.15),at(a,r+.203),at(b,r+.203),at(b,r+.15),ivory);
       if(!(i%4)){
          const u=.44+(i%12===0?.32:0),a1=at(a-.038,r+.147),a2=at(a+.038,r+.147);
          S.tri(a1,a2,at(a,r+u),ink);S.tri(a1,a2,at(a,r-.24),gold);
       }
    }
    for(let i=0;i<3;i++){
       const k=TAU*i/3;
       S.tri(at(k,2.1,.072),at(k+.56,1.3,.067),at(k-.03,1.61,.041),ivory);
    }
    const halo=model(S,{crease:0,extra:'glow+=c*1.36;'},root);halo.castShadow=false;
    const s=new Sheet(false);
    s.ring(8,.62,-1.2,1.24,-.71,ink,gold,.08)
     .ring(8,1.24,-.71,1.19,.69,ivory,ink,.043)
     .ring(8,1.19,.69,.63,1.14,gold,ivory,.06)
     .ring(8,.75,1.14,.29,1.39,ink,red)
     .ring(8,.38,1.39,.04,1.88,ivory,gold);
    for(let i=0;i<4;i++){
       const a=i*TAU/4;
       s.at(Math.cos(a)*1.21,-.01,Math.sin(a)*1.21,-a).box(0,0,0,.082,1.5,.144,red);
    }
    for(let k=0;k<=j;k++){
      const t=k-j/2;
      s.at(t*.327,-1,0,t*.14).ring(4,.05,-1.47,.189,-1.1,gold,ink).ring(4,.189,-1.1,.042,-.72,ink,gold)
       .ring(4,.026,-.72,.022,-.04,red);
    }
    const lantern=model(s,{crease:.28,extra:'glow+=c*(1.1+.16*sin(uTime*2.8));'},root);lantern.castShadow=false;
    const shine=new THREE.Sprite(new THREE.SpriteMaterial({map:bloom,blending:THREE.AdditiveBlending,
      opacity:.66,transparent:true,depthWrite:false,color:ink}));
    shine.scale.setScalar(13);root.add(shine);
    return {q,halo,lantern,shine};
 });
 const drop=new Sheet(false);
 for(let i=0;i<10;i++){
    const a=TAU*i/10,b=TAU*(i+1)/10;
    const p=(t,r,y)=>[r*Math.cos(t),y,r*Math.sin(t)];
    drop.quad(p(a,2.15,.14),p(b,2.15,.14),p(b,2.05,.13),p(a,2.05,.13),i%2?gold:ivory);
    drop.tri(p(a,.98,.03),p(a+.1,1.12,.93),p(a+.27,1.11,.11),i%2?gold:ivory);
 }
 const signal=model(drop,{crease:0,extra:'glow+=c*1.32;'},root);signal.castShadow=false;
 const face=new THREE.Quaternion();
 return function(t){
   const to=camera.position;
   root.visible=finchCut.active||Math.hypot(to.x-finch.x-58,to.z-finch.z-39)<261;
   if(!root.visible)return;
   if(CALM)t=0;
   for(const {q,halo,lantern,shine} of work){
      const active=!sealedWing(q);
      halo.visible=lantern.visible=shine.visible=active;
      if(!active)continue;
      const a=floatingLetter(q);
      halo.position.set(a.x,a.y,a.z);halo.quaternion.copy(camera.quaternion);
      face.setFromAxisAngle(new THREE.Vector3(0,0,1),t*.19*(q.side||1));halo.quaternion.multiply(face);
      lantern.position.copy(halo.position);lantern.position.y+=.225*Math.sin(t*1.932+q.bit);
      lantern.rotation.set(.071*Math.sin(t),t*.62,.096*Math.cos(t*1.8+q.bit));
      shine.position.copy(lantern.position);shine.material.opacity=.61+.181*Math.cos(t*2.03);
   }
   const q=wingLetter(unsent.intent);
   signal.visible=!!q&&isHeronZone()&&!sealedWing(q);
   if(signal.visible){
      const p=paperBird.byName[q.part],a=featherSpot(q),dist=distanceTo(a,P);
      signal.position.set(a.x,a.y+.072,a.z);
      signal.rotation.order='YZX';signal.rotation.y=-p.yaw;signal.rotation.z=Math.atan2(p.s,p.c);
      signal.rotation.x=0;signal.scale.setScalar(.57*ss(1.62,6.9,dist)*(1+.1*Math.cos(t*2.94)));
      signal.visible=dist>1.63;
   }
 };
})();
// Frame the sweep without taking the helm from the player. The extra
// orbit belongs only to the lens, leaving the input direction unchanged.
const wingLens={wide:0,high:0,arc:0,follow:0};
function frameHeron(dt){
 const l=wingLens,active=mode==='play'&&!CALM&&isHeronZone()&&!wantsAim();
 if(!active){l.wide=l.high=l.arc=l.follow=0;return;}
 const action=crease[unsent.side],busy=paperBird.turning&&!!action,still=ss(.07,.53,CAM.idle);
 const flying=P.state==='glide'||P.state==='air';
 const u=busy&&action?Math.abs(Math.sin(Math.PI*action.t)):0;
 const lean=P.speed<1.41&&!flying&&P.state!=='climb'?still:0;
 l.follow=damp(l.follow,busy?1:0,busy?4:1.55,dt);
 const reach=(.21+(flying?.36:0)+l.follow*(1.12+u*.81))*(.64+.36*still);
 l.wide=damp(l.wide,reach,4.35,dt);
 const high=clamp((P.y-21)/24,0,1);
 l.high=damp(l.high,still*(l.follow*(.165+.48*high)+(flying?.16:high*.18)),3.62,dt);
 const sign=unsent.side==='port'?-1:1;
 l.arc=damp(l.arc,lean&&unsent.side!=='tail'?sign*lean*l.follow*(1.1+.27*u):0,3.23,dt);
}
