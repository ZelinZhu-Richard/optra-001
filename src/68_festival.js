/* The fire reflected in the sky is a second, three-dimensional print of the player's letter. */
const skyMail=flock(lanternShape(),920,{shadow:false});
skyMail.material.emissive.setHex(0xff8226).multiplyScalar(1.27);
skyMail.material.fog=false;skyMail.visible=false;
const printStars=(()=>{
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(920*3),3));
 g.setAttribute('radius',new THREE.BufferAttribute(new Float32Array(920),1));
 const m=new THREE.ShaderMaterial({
   uniforms:{px:{value:600}},transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
   vertexShader:`attribute float radius;
    uniform float px;
    void main(){
     vec4 pos=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*pos;
     gl_PointSize=clamp(radius*px/max(1.,-pos.z),1.,174.);
    }`,
   fragmentShader:`void main(){
     float r=length(gl_PointCoord-.5)*2.;
     float a=max(0.,1.-r);
     gl_FragColor=vec4(vec3(1.,.46,.09)*a*a+vec3(.8,.64,.32)*pow(a,6.),a*.79);
    }`
 });
 const points=new THREE.Points(g,m);points.frustumCulled=false;points.visible=false;scene.add(points);return points;
})();
const beaconCore=gleam(0xffbc58,28,0);
const skyRoute=[],skyCenter=new THREE.Vector3();
let skySpan=340;
/* Resample by travelled distance. No trail joins two points separated by a restart. */
function mapHeavens(){
 skyRoute.length=0;
 const path=STAT.track,segments=[];
 let length=0;
 const min=new THREE.Vector3(),max=new THREE.Vector3();
 min.set(Infinity,Infinity,Infinity);max.set(-Infinity,-Infinity,-Infinity);
 for(let j=1;j<path.length;j++){
   const p=path[j-1],q=path[j];
   if(breakInTrack(p,q))continue;
   const d=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
   if(d<.03)continue;
   segments.push({p,q,d,at:length});length+=d;
 }
 const n=Math.min(590,Math.ceil(length/2.2));
 let i=0;
 for(let j=0;j<n;j++){
   const u=length*j/Math.max(1,n-1);
   while(i<segments.length-1&&segments[i].at+segments[i].d<u)i++;
   const {p,q,d,at}=segments[i],v=clamp((u-at)/d,0,1);
   const pos=new THREE.Vector3(lerp(p[0],q[0],v),lerp(p[1],q[1],v)+15,lerp(p[2],q[2],v));
   pos.y=Math.max(pos.y,groundAt(pos.x,pos.z)+10);
   skyRoute.push(pos);min.min(pos);max.max(pos);
 }
 if(skyRoute.length){
   skyCenter.copy(min).add(max).multiplyScalar(.5);
   skySpan=Math.max(150,max.z-min.z,(max.x-min.x)/Math.max(.47,camera.aspect));
 }else{skyCenter.set(0,60,40);skySpan=280;}
}
function drawNight(t){
 if(mode==='minute'&&minuteDesk?.view===8){minuteLanterns(minuteDesk,t);return;}
 const inFilm=mode==='festival'||mode==='lastNote',inWorld=isAdventure()&&journal.seen&&mode!=='title';
 const wish=trip.wish&&(mode==='play'||mode==='photo');
 skyMail.visible=printStars.visible=inFilm||inWorld||!!wish;
 beaconCore.visible=!!STAT.done&&mode!=='title';
 if(beaconCore.visible){
   beaconCore.position.set(LAMP.x,LAMP.y+2.5,LAMP.z);
   beaconCore.material.opacity=.84+.12*Math.sin(t*5);
   beaconCore.scale.setScalar(25+12*U.uDusk.value);
 }
 if(!skyMail.visible)return;
 const g=printStars.geometry;
 let n=0;
 const place=(x,y,z,s,a,lit)=>{
    if(!Number.isFinite(s)||s<.015||n>=920)return;
    setInst(skyMail,n,x,y,z,Q4.setFromEuler(E3.set(.03*Math.cos(a),a,.12*Math.sin(a*.43))),s);
    g.attributes.position.setXYZ(n,x,y,z+.07);
    g.attributes.radius.setX(n,s*lit);n++;
 };
 const run=inFilm?filmT:clock*.42;
 const k=CALM?1:ss(0,2,run);
 if(wish)wishParade(trip.wish,place);
 // Each house sends a stream, the six different seals circling together.
 if(inFilm||inWorld)for(let i=0;i<6;i++){
   const home=MAIL[i],a=i*1.7,v=run-i*.23;
   for(let j=0;j<27;j++){
    const age=inFilm?(v-j*.22)/13:((t*.029+j/27+i*.041)%1);
    if(age<0||age>1)continue;
    const u=age,b=ss(0,.96,age),phase=2.4*j+a+t*.35;
    const drift=inFilm?b:.21*b;
    const x=lerp(home.x,LAMP.x,drift)+Math.cos(phase)*(3+9*u);
    const z=lerp(home.z,LAMP.z,drift)+Math.sin(phase)*(4+10*u);
    const y=home.y+3+u*168+Math.sin(b*Math.PI)*45;
    place(x,y,z,k*(1.06+.89*hash2(i,j))*ss(0,.09,u)*(1-ss(.87,1,u)),phase,8);
   }
 }
 if(inFilm){
   const fill=CALM?1:ss(3.35,11.65,run);
   for(let i=0;i<skyRoute.length;i++){
    const p=skyRoute[i],u=i/skyRoute.length;
    if(u>fill)break;
    const v=ss(u,u+.017,fill+.018),a=i*2.41+t*.65;
    const s=(1.37+.32*Math.sin(a+run*.4))*v;
    place(p.x,p.y+2*Math.sin(8*u+run)+ss(11,17,run)*24,p.z,s,a,7.3);
   }
   for(let i=0;i<120;i++){
      const a=hash2(i,19)*TAU+t*.043,h=hash2(i,21),r=16+hash2(i,20)*87;
      place(Math.cos(a)*r,LAMP.y-55+h*86+run*4,Math.sin(a)*r+LAMP.z,1.45*ss(7,14,run),a,7);
   }
 }
 skyMail.count=n;skyMail.instanceMatrix.needsUpdate=true;
 g.setDrawRange(0,n);g.attributes.radius.needsUpdate=g.attributes.position.needsUpdate=true;
 printStars.material.uniforms.px.value=renderer.domElement.height/(2*Math.tan(camera.fov*DEG*.5));
}
/* Three cuts, each composed in world space. In reduced motion there is one stationary wide shot. */
const filmFrom=new THREE.Vector3(),filmTo=new THREE.Vector3();
function cinemaCamera(){
 const t=filmT,fest=mode==='festival'||mode==='lastNote';
 const a=camera.aspect,narrow=a<.84;
 let focal=narrow?64:47;
 if(!fest&&mode==='ignite'&&isAdventure()&&!CALM)return summitCamera();
 if(!fest){
  const b=CALM?.91:.53+t*.14,r=CALM?33:lerp(14,47,ss(0,8,t));
  filmFrom.set(LAMP.x+Math.cos(b)*r,LAMP.y+lerp(1.75,16,CALM?1:ss(1,9,t)),LAMP.z+Math.sin(b)*r);
  filmTo.set(LAMP.x,LAMP.y+4,LAMP.z);
 }else if(readingReply()){
  portrait();focal=43;
 }else if(t<3.6&&!CALM){
  if(doorstep===LAMP){
    filmFrom.set(LAMP.x+23+t*6,LAMP.y+4+t*4,LAMP.z+19-t*2);
    filmTo.set(LAMP.x,LAMP.y+5,LAMP.z);
  }else festiveStart(t);
 }else if(t<13.7||CALM){
  const p=CALM?.95:ss(3.6,13.7,t),r=lerp(.78,1.58,p)*skySpan;
  const b=lerp(1.14,1.62,p),el=lerp(.41,1.25,p);
  filmTo.copy(skyCenter);filmTo.y+=16;
  filmFrom.copy(filmTo).add(V3.set(Math.cos(b)*r*Math.cos(el),r*Math.sin(el),Math.sin(b)*r*Math.cos(el)));
  focal=lerp(64,49,p)+(narrow?9:0);
 }else{
  const p=ss(13.7,20,t),b=-.75+.9*p,r=lerp(60,24,p);
  filmFrom.set(LAMP.x+Math.cos(b)*r,LAMP.y+lerp(19,4,p),LAMP.z+Math.sin(b)*r);
  filmTo.set(LAMP.x,LAMP.y+lerp(12,4,p),LAMP.z);
 }
 camera.fov=focal;camera.updateProjectionMatrix();
 camera.position.copy(filmFrom);camera.lookAt(filmTo);
}
function filmLighting(){
 const fest=mode==='festival'||mode==='lastNote';
 if(!fest){
    if(mode==='ignite'&&isAdventure()&&!CALM)summitDusk(filmT,journal.wick?.fall?.side);
    return;
 }
 const distance=camera.position.distanceTo(skyCenter),f=ss(0,3,filmT);
 scene.fog.near=Math.max(10,distance*.57);scene.fog.far=distance+504;
 scene.fog.color.lerp(tmpB.setHex(0x1e253d),.79*f);
 U.uSky0.value.lerp(tmpB.setHex(0x633658),.66*f);
 U.uSky1.value.lerp(tmpB.setHex(0x1a3160),.76*f);
 U.uSky2.value.lerp(tmpB.setHex(0x0d1733),.94*f);
 hemi.intensity*=1-.24*f;
}

/* Choose a short, clear camera move. Terrain, buildings, trees and paper roofs
   all count, including for a last delivery far away from the summit. */
let doorstep=null,nearAngle=0,nearHeight=0;
function setDoorstep(m){
 doorstep=m;
 let best=-Infinity;
 const initial=Math.atan2(m.z-MZ,m.x-MX);
 for(const v of [.43,.68,1.02])for(let k=0;k<24;k++){
  const a=initial+k*TAU/24;let score=7*Math.cos(a-initial)-10*v;
  for(const t of [0,.5,1]){
    const b=a+(t-.5)*.27,dx=Math.cos(b),dz=Math.sin(b),r=10+t*6;
    const x=m.x+dx*r,z=m.z+dz*r,y=m.y+2.5+v*r+t*3;
    const len=Math.hypot(r,y-m.y-2),h=rayHit(m.x,m.y+2,m.z,dx*r/len,(y-m.y-2)/len,dz*r/len,len+.25);
    if(h<len||groundAt(x,z)>y-1.4)score-=50;
    for(const [X,Y,Z,H] of COPSES){
       const d=(X-m.x)*dx+(Z-m.z)*dz;
       if(d<-.8||d>r+2||Math.abs((X-m.x)*dz-(Z-m.z)*dx)>H*.25+1.7)continue;
       if(m.y+2+d*v<Y+H+2)score-=10;
    }
  }
  if(score>best){nearAngle=a;nearHeight=v;best=score;}
 }
}
function festiveStart(t){
 const place=doorstep,u=ss(0,3.65,t),a=nearAngle+(u-.5)*.27,r=10+6*u;
 filmFrom.set(place.x+Math.cos(a)*r,place.y+2.5+nearHeight*r+u*3,place.z+Math.sin(a)*r);
 filmTo.set(place.x,place.y+2.6+u*5.6,place.z);
}


/* Delivery vignettes are skippable. They freeze the world, but let the paper unfold. */
const deliveryShots={
 thicket:[[-100,16,111],[-80,1.8,114],[-94,14,123]],
 parcel:[[91,31,105],[112,23,88],[94,28,93]],
 falls:[[126,25,-79],[118,16,-54],[134,23,-66]],
 tarn:[[97,30,-181],[87,15,-132],[82,29,-178]],
 spindle:[[-151,29,62],[-124,20,47],[-144,26,69]],
 loft:[[-46,20,-151],[-48,11,-127],[-39,19,-145]]
};
let waking=null;
function revealHome(m){
 waking=m;startFilm('delivery');
}
function deliveryFrame(dt){
 filmT+=dt;
 if(!CALM&&wishUnseal())wishUnfoldSound(filmT-exchangeLength,dt);
 if(filmT<exchangeLength){
   frameExchange();setText('captions','For the '+waking.recipient.toLowerCase()+' at '+waking.place+'.');
   $('captions').style.opacity=ss(0,.2,filmT)*ss(0,.22,exchangeLength-filmT);
   draw(dt);return;
 }
 const t=filmT-exchangeLength,m=waking,[a,b,c]=deliveryShots[m.id];
 const phase=ss(.05,m.id==='tarn'?3.3:2.7,t),end=m.id==='tarn'?4.35:3.72;
 foldProgress(m,phase);
 if(t>=end){finishFilm();return;}
 camera.fov=Math.min(99,2*Math.atan(.532*Math.max(1,1.03/camera.aspect))/DEG);camera.updateProjectionMatrix();
 camera.position.set(...a).lerp(V3.set(...c),ss(0,end+.15,t));
 camera.lookAt(...b);
 if(m.id==='parcel'&&journal.wick?.coast?.lit&&!CALM)starRiseLens(t,dt,journal.wick.coast);
 setText('captions',wishUnseal()?'“Carmine used to wave at every boat. Take him this.”':m.reply);
 $('captions').style.opacity=Math.min(ss(0,.23,t),ss(0,.4,end-t));draw(dt);
}

/* Final shot. The reply flies into Tuck's hands with a seal from every address. */
const answerLetter=(()=>{
 const s=new Sheet(false).at(0,0,0);
 s.box(0,0,0,.532,.312,.024,0xffe9bd,0xfffce2);
 s.tri([-.265,.154,-.015],[.265,.154,-.015],[0,-.029,-.021],0xfff8e4);
 s.tri([-.265,-.154,-.014],[.265,-.154,-.014],[0,.006,-.015],0xe9cb95);
 for(let i=0;i<6;i++){
   s.at((i-2.5)*.074,-.075,-.019,0,-Math.PI/2);
   s.ring(9,.034,0,.031,.012,MAIL[i].color).disc(9,.031,.012,MAIL[i].color);
   stampWax(s,MAIL[i].seal,.024,.013,0xffe184,true);
 }
 for(let i=0;i<17;i++)s.at((i-8)*.03,.145,-.018,0,0,-.4).box(0,0,0,.017,.019,.006,i%2?0xca3c26:0x1c485c);
 const m=model(s,{crease:.26},TK.j.torso);
 m.visible=false;return m;
})();
let finalBearing=0;
const readingReply=()=>mode==='festival'&&!CALM&&filmT>=17.7;
function findPortrait(){
 const floor=P.y+1.18,initial=Math.atan2(P.z-LAMP.z,P.x-LAMP.x);
 for(let i=0;i<15;i++){
    const a=initial+i*2.43,dx=Math.cos(a),dz=Math.sin(a);
    if(rayHit(P.x,floor,P.z,dx,-.031,dz,2.9)<2.8)continue;
    const shots=[0,.7,1.5,2.4].some(t=>MAIL.some(m=>Math.hypot(m.x-P.x-dx*t,m.z-P.z-dz*t)<.74||Math.hypot(m.x+1.62-P.x-dx*t,m.z-P.z-dz*t)<.66));
    if(shots)continue;
    finalBearing=a;return;
 }
 finalBearing=initial;
}
function portrait(){
 const u=ss(17.7,21.8,filmT),a=finalBearing-.16*(1-u),r=(camera.aspect<.8?3.1:2.57)-u*.4;
 filmFrom.set(P.x+Math.cos(a)*r,P.y+1.04+u*.09,P.z+Math.sin(a)*r);
 filmTo.set(P.x,P.y+1.205,P.z);
}
function takeLetter(){
 const m=answerLetter,read=readingReply();m.visible=read;
 if(!read)return;
 const J=TK.j,u=ss(17.65,19.4,filmT),w=ss(19.4,21.4,filmT);
 TK.root.rotation.y=Math.atan2(-Math.cos(finalBearing),-Math.sin(finalBearing))+.075;
 TK.body.rotation.set(0,0,0);TK.body.position.y=.76;TK.body.scale.set(1,1,1);
 J.torso.rotation.set(0,0,.01);
 J.head.rotation.set(.21-.57*u+.22*w,.16*(1-w),.038);
 J.aL.rotation.set(.36+.49*u,0,-.24+.3*u);J.aR.rotation.set(.36+.49*u,0,.24-.3*u);
 J.eL.rotation.x=J.eR.rotation.x=.24+u*.98;
 m.rotation.set(-.39*u,.45*(1-u),.77*(1-u));
 m.position.set((1-u)*.62,.297+(1-u)*.98-.064*w,-.443-(1-u)*.57);
 letter.grp.visible=false;
 keyLight.intensity=1.97;
}

