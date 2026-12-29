/* The little bird that carried the light out into the world can now
   fit through the moon window. Its streamers keep the three postmarks. */
function wickLights(v,f){
 v.flame=wickSwiftRig();v.flame.mesh.castShadow=false;
 v.sc.add(v.flame.mesh);
 v.colors=f.q.names.map(id=>wickVoice(id).color);
 const rnd=rng(652336);
 v.orbit=Array.from({length:journal.seen?79:52},(_,i)=>{
    const shore=i%3===0,side=i%2?-1:1;
    return {
       x:side*(shore?3.963+2.614*rnd():4.73+13.275*rnd())+.683,
       z:shore?-.046+2.97*rnd():-4.476-13.481*rnd(),
       phase:i<6?i*.543:rnd()*11.9,speed:.527+.381*rnd(),
       scale:shore?.135+.194*rnd():.316+.463*rnd(),side
    };
 });
 const fleet=v.fleet=new THREE.InstancedMesh(sheetGeo(lanternShape()),
    new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),v.orbit.length);
 fleet.frustumCulled=false;fleet.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 v.sc.add(fleet);
}
function wickWindow(t){
 const rise=ss(1.552,3.143,t),read=ss(3.121,5.653,t),go=ss(6.05,7.643,t);
 const y=1.234+rise*.039+.012*read+.039*Math.sin(t*5.183);
 return crewV(lerp(-.038-.107*rise+.105*read,.859,go)+.194*Math.sin(go*TAU),
    lerp(y,2.914,go)+.156*Math.sin(go*Math.PI),
    lerp(.319-.19*rise-.069*read,-1.253,go)+.16*Math.sin(go*TAU));
}
function wickLark(v,o,quiet){
 const g=o.g,r=v.flame;
 const a=ss(1.641,2.287,g)*ss(7.869,7.274,g);
 r.mesh.visible=a>.001&&!quiet;
 if(!r.mesh.visible)return;
 const p=wickWindow(g),send=ss(6.073,7.013,g);
 wickSwiftPose(r,{time:g*2.535,calm:false,turn:.1,tail:1,wing:0,strike:0},{pitch:0,bank:0});
 r.mesh.position.copy(p);r.mesh.scale.setScalar((.025+.034*send)*a);
 r.mesh.rotation.set(.224+.176*Math.sin(g*4.598)+send*.43,
    1.25-2.68*ss(2.346,4.212,g)+1.383*send,.136*Math.sin(g*3.147)-.422*send,'YXZ');
 r.show.set(1,.593,.833,0);
 v.shine.dot(p.x,p.y,p.z+.083,.418+.273*send,0xffbe45,.626*a);
 for(let i=-1;i<=1;i++){
    let start=p;
    for(let j=1;j<=17;j++){
       const k=j/17,age=g-k*(.351+.42*send);
       const b=wickWindow(age),wave=age*9.176+k*1.424;
       b.x+=i*.07*Math.sin(wave)*k;
       b.y+=(-.146+i*.058*Math.cos(wave))*k;
       b.z+=.026*Math.cos(wave);
       wickStitch(v,start,b,.0046*(1-k),.0037*(1-k),v.colors[i+1],a*.926*(1-k));
       start=b;
    }
 }
}
function wickRising(v,o,quiet,after){
 const w=v.lines,shine=v.shine,g=o.g;
 const kindle=ss(1.328,2.32,g),rise=ss(5.753,7.776,g);
 const t=quiet?0:o.t;
 w.clear();wickLark(v,o,quiet);
 const flash=ss(7.041,7.758,g)*ss(9.616,7.774,g);
 if(flash>.001&&!quiet){
    const x=.859,y=2.914,z=-1.163;
    shine.dot(x,y,z,6.613,0xffcd64,.924*flash);
    w.star(x,y,z,.076*flash,1.179*flash,0xfff4ba,.961*flash,1.642,4);
    w.circle(x,y,z,.464+ss(7.392,9.129,g)*1.35,.017,0xffd35b,.671*flash);
 }
 const fleet=v.fleet,rot=new THREE.Quaternion();
 let n=0;
 if(rise>.001&&!quiet){
    const age=g-5.75+after;
    for(const light of v.orbit){
       const {side,phase,speed,scale,z}=light;
       const beat=age*speed+phase,f=(beat%12)/12;
       const h=ss(.002,.087,f)*ss(.983,.84,f);
       const size=scale*h*rise;
       if(size<.006)continue;
       const x=light.x+side*(Math.sin(.381*beat+phase)*.526+.126*Math.sin(age*.273));
       const y=-1.361+f*(z<0?14.47:8.291);
       rot.setFromAxisAngle(crewUp,beat*.356);
       setInst(fleet,n++,x,y,z,rot,size);
       shine.dot(x,y,z+size*.46,size*5.481,0xffa23f,.684*rise*h);
    }
 }
 fleet.count=n;fleet.visible=n>0;
 if(n)fleet.instanceMatrix.needsUpdate=true;
 if(!quiet)for(let i=0;i<93;i++){
    const seed=12.253*i,near=i<30,ash=i%4;
    const f=(.133*seed+(.086+.013*ash)*t)%1;
    const a=ss(.012,.27,f)*ss(.989,.741,f);
    const x=near?.348*Math.cos(seed+f*3.283)*f+.124*Math.sin(t*1.372+seed):4.718*Math.cos(seed+.293*f)+.416*f;
    const y=near?.826+1.164*f:-.291+4.772*f;
    const z=near?.24+.205*Math.cos(seed):.236+1.442*Math.sin(i*11.673);
    const k=a*(near?kindle:1)*(.516+.447*Math.sin(4.733*t+seed));
    if(k<.096)continue;
    const c=ash?wickGold:v.colors[i%3],s=k*(near?.013:.036);
    w.star(x,y,z,s*.195,s,c,k,.239*t+seed);
    shine.dot(x,y,z,.115+s*4.31,c,k*.624);
 }
 w.finish();
}
