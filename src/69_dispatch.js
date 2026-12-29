/* The keeper's last round. All three shots use the island, six hand-stamped
   letters and the trail guide. The camera borrows the guide, never its target.
   Nothing here can advance the weather, put a letter in the bag or cost time. */
const dispatchCut=2.92,dispatchBeach=5.714,dispatchEnd=9.017;
const roundFilm=(()=>{
 const letters=letterMeshes.map(m=>{
   const l=new THREE.Mesh(m.geometry,m.material);l.visible=false;scene.add(l);return l;
 });
 const bird=swallow.root.clone();bird.visible=false;scene.add(bird);
 const wings=bird.children.slice(0,2),halo=bird.children.find(o=>o.isSprite);
 halo.material=halo.material.clone();halo.material.depthTest=true;
 const corners=[[-.54,.23],[-.19,.58],[.49,.42],[.65,-.19],[-.36,-.36],[.16,-.04]];
 const gleams=new Sheet(false).at(0,0,0);
 gleams.tri([-.53,0,0],[0,.21,0],[.53,0,0],0xffe97d).tri([0,-.23,0],[.53,0,0],[-.53,0,0],0xffb935);
 const slips=flock(gleams,144,{shadow:false});slips.material.emissive.setHex(0xb36817);slips.visible=false;
 return {letters,bird,wings,halo,homeStar:new THREE.Vector3(),corners,slips,ear:new THREE.Vector3(),home:new THREE.Vector3(),back:new THREE.Quaternion(),beat:-1,rustled:false};
})();
function finishDispatch(){
 if(mode!=='dispatch')return;
 if(finchCut.active){endFinchApproach();return;}
 if(trip.kind==='dispatchReel'){
    for(const m of roundFilm.letters)m.visible=false;
    roundFilm.slips.visible=roundFilm.bird.visible=false;hillQuiet();hillSong.score=null;goHome();return;
 }
 if(filmT<dispatchEnd-.06)hillQuiet();hillSong.score=null;
 switchTo('play');
 if(everLocked&&!locked)dragLook=true;
 camera.position.copy(roundFilm.home);camera.quaternion.copy(roundFilm.back);
 camera.fov=58;camera.updateProjectionMatrix();
 // An immediate photo, journal or pause after skipping must see the beach.
 for(const m of roundFilm.letters)m.visible=false;
 roundFilm.slips.visible=roundFilm.bird.visible=false;
 draw(0);guidance(0);drawBag();drawVane(0);drawStrip(0);
}
function startDispatch(){
 const r=roundFilm;beginHillScore();filmT=0;r.beat=-1;r.rustled=false;
 moveCamera(1);r.home.copy(camera.position);r.back.copy(camera.quaternion);
 switchTo('dispatch');canvas.focus({preventScroll:true});
 dispatchFrame(0);
}
function dispatchFrame(dt,bookend=false,poseDt=dt){
 if(finchCut.active){approachFrame(dt);return;}
 filmT+=dt;
 if(filmT>=dispatchEnd){finishDispatch();return;}
 const t=filmT,cut=t<dispatchCut?0:t<dispatchBeach?1:2,r=roundFilm;
 if(!bookend||cut===0)hillDownbeat(t);
 if(r.beat!==cut){
  r.beat=cut;
  if(AC&&!muted){
   if(cut===0){
     const s=scaleFor();tine(s(0),.081,0,3);tine(s(8),.056,.112,2.64);
     noise(1.5,.17,'bandpass',450,1450,.69);
   }else if(cut===1){
     noise(.91,.19,'bandpass',325,1080,.84);sfx('open');
     const s=scaleFor();tine(s(3),.086,0,2.6);tine(s(9),.052,.183,2.4);
   }else{
     sfx('sail');const s=scaleFor();tine(s(5),.066,0,3.12);tine(s(10),.045,.339,2.4);
   }
  }
 }
 if(!r.rustled&&t>.469&&t<dispatchCut){
   r.rustled=true;
   if(AC&&!muted){
     for(let j=0;j<6;j++)noise(.112,.136,'bandpass',980+j*247,3360,1.34,j*.081);
     noise(1.69,.082,'lowpass',873,178,.78,.184);
   }
 }
 if(!bookend){
    const second=t>3.58;
    setText('captions',second?'Will you carry the light back to the summit?':'Dear Tuck, the wind took all six letters.');
    $('captions').style.opacity=second?ss(3.58,4,t)*(1-ss(8.064,8.841,t)):ss(0,.36,t)*(1-ss(3.26,3.58,t));
 }
 const slim=1-ss(.53,1.24,camera.aspect);
 if(cut===0){
   const f=t/dispatchCut,k=.23*f+.77*ss(.06,1.02,f);
   camera.position.set(4.36+2.2*k,LAMP.y+1.74+6.8*k,LAMP.z+10.5+15.4*k);
   camera.lookAt(LAMP.x,LAMP.y+3.44+2.43*k,LAMP.z);
   camera.rotateZ(-.084+.137*k);
   camera.fov=39+7*k+slim*8;
 }else if(cut===1){
   const f=(t-dispatchCut)/(dispatchBeach-dispatchCut);
   camera.position.set(-106+f*79,152-95*f,213-43*f);
   camera.lookAt(-7+f*28,68-27*f,-31+f*46);
   camera.rotateZ(.071-.141*f-.061*Math.sin(f*TAU));camera.fov=46+(12+3.2*slim)*f;
 }else{
   // The real match prompt can lead straight into play. Already be in
   // position when it appears, while the bird is still free to fly.
   const f=bookend&&!sparkFlight.rehearsal?sparkBeachLens(sparkFlight.q.t):(t-dispatchBeach)/(dispatchEnd-dispatchBeach);
   if(bookend&&plumeLanding()){
      plumeOrbit(sparkBeachLens(sparkFlight.q.t),r,camera,P);
      plumeSound(sparkFlight,sparkFlight.q.t-sparkLand);
   }
   else dispatchOrbit(bookend&&CALM?1:f,r,camera,P);
 }
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 const h=Math.tan(camera.fov*DEG*.5),w=h*Math.min(1.57,camera.aspect);
 let n=0;
 const fleck=(x,y,z,size,i)=>{
   const p=r.ear.set(x,y,z).applyMatrix4(camera.matrixWorld);
   setInst(r.slips,n++,p.x,p.y,p.z,Q4.setFromEuler(E3.set(i+t*3,i*2,t*2+i*.01)),size);
 };
 for(let i=0;i<6;i++){
   const m=r.letters[i];
   showEnvelope(m,i,t,true);
   m.visible=cut!==2;
   if(!m.visible)continue;
   const [a,b]=r.corners[i],j=5-i,phase=t*3.7+i*4.31;
   let x,y,d,pitch,yaw,roll,scale=1;
   if(cut===0){
     const lift=ss(.092,1.99,t),q=ss(.08+.103*j,1.74+.084*j,t),rush=ss(2.25+.045*j,3.29,t);
     d=(1.61*(1+.664*slim)+.321*j+lift*(2.4+.471*j))*(1-rush*.875);
     x=lerp(-.009-.054*j,a,q)+q*.091*Math.sin(phase*.77)+rush*(i===5?-.51:a*1.63);
     y=.064+.066*j+(b-.066*j)*q+q*.11*Math.cos(phase)+rush*.29;
     pitch=-.24+.05*j+q*(Math.sin(phase)*.71-.05)+rush*1.2;
     yaw=-.21+.09*j+q*Math.sin(phase*.94)*.48+ss(.86,1.98,t)*(i===0||i===3?TAU:0);
     roll=-.135+.097*j+q*(a*1.02+Math.sin(phase)*.29)-rush*.7;
     if(i===5){
        const off=ss(2.359,2.956,t);
        x+=1.021*off;y-=.371*off;d+=(3.096+2.64*slim)*off;
     }
   }else{
     const f=(t-dispatchCut)/(dispatchBeach-dispatchCut),q=f*f;
     d=2.26+.84*j+f*(10+j*4)+q*(33+4*j);
     x=a*(1+1.18*q)+Math.cos(phase*.61)*.119;
     y=.13+b*(1+q)+Math.sin(phase*.78)*.146-f*.32;
     pitch=phase*(i%2?1:-1)*.6;yaw=.4+Math.cos(phase*.71)*.73;roll=phase*.42;
     scale=1+f*2.5;
     if(i===5){
        const off=1-ss(0,.544,f);
        x+=.589*off;y-=.304*off;d+=1.584*off;
     }
   }
   m.position.set(x*d*w,y*d*h,-d).applyMatrix4(camera.matrixWorld);
   m.quaternion.copy(camera.quaternion).multiply(Q4.setFromEuler(E3.set(pitch,yaw,roll)));
   m.scale.setScalar(scale);
   for(let j=0;j<14;j++){
     const c=(t*1.22+j/14)%1,u=(cut?-.38:.23)*c;
     const dx=.145*Math.sin(j*7.1+i)*c,dy=.216*Math.cos(j*2.71+i)*c;
     const z=d*(1+u);
     fleck((x-a*c*.45+dx)*z*w,(y-b*c*.43+dy)*z*h,-z,z*.0136*Math.sin(c*Math.PI),i*14+j);
   }
 }
 if(bookend&&!cut){finShore(t/dispatchCut);packetShow(r.letters[5],t,slim);}
 dispatchBirth(t,cut,r,h,w,slim,fleck);
 if(bookend&&!cut)crescentShow(sparkFlight,r.letters[5],t);
 pocketRise(r,bookend&&!cut?sparkFlight:null,camera);
 r.slips.visible=!!n;r.slips.count=n;r.slips.instanceMatrix.needsUpdate=true;
 draw(poseDt);
}
function dispatchLight(){
 if(finchCut.active){approachLight();return;}
 const u=1-ss(dispatchBeach-.4,dispatchBeach+.55,filmT);
 if(!u)return;
 const az=filmT<dispatchCut?-.033:.874;
 U.uSun.value.lerp(roundFilm.ear.set(Math.sin(az),.212,-Math.cos(az)).normalize(),u).normalize();
 U.uSky0.value.lerp(tmpB.setHex(0xffba6e),u);
 U.uSky1.value.lerp(tmpB.setHex(0xf58361),u);
 U.uSky2.value.lerp(tmpB.setHex(0x214b78),u);
 scene.fog.color.lerp(tmpB.setHex(0xf2b198),u*.862);
 scene.fog.far=lerp(scene.fog.far,642,u);
 hemi.intensity=lerp(hemi.intensity,1.93,u);sun.intensity=lerp(sun.intensity,4.3,u);
}
