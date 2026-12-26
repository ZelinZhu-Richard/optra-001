/* The Night Library is built only on its first visit. The dawn scenes and
   the main game do not pay for a single line of its geometry. */
function polarLight(crossing){
 U.uSky0.value.setHex(crossing?0x748fb9:0x94a5c9);
 U.uSky1.value.setHex(0x183169);
 U.uSky2.value.setHex(0x060d34);
 U.uSun.value.set(.423,.388,-.82).normalize();
 U.uSunCol.value.setHex(0xdee8ff);
 scene.fog.color.setHex(crossing?0x415588:0x6776a0);
 scene.fog.near=crossing?119:49;scene.fog.far=crossing?639:530;
 hemi.color.setHex(0xc7deff);hemi.groundColor.setHex(0x908fca);
 hemi.intensity=crossing?1.245:1.5;
 sun.color.setHex(0xffdea5);sun.intensity=crossing?2.02:1.64;
 if(crossing)U.uRain.value=0;
}
function libraryArrival(u){
 const home=libraryWay(0);
 const k=ss(.5,11.38,u),r=ss(.12,6.44,u),wave=Math.sin(Math.PI*ss(1.12,10.35,u));
 return {...home,x:home.x-69*(1-k),z:home.z-6.4*(1-k),
          y:lerp(-29.44,-4,r)+62*ss(3.2,11.38,u),
          pitch:.073*(k-1)+home.pitch+.498*wave,roll:-.103*k-.073*wave};
}
function reunion(u){
 // Blot has been asleep on this single shore since the first day.
 // Leave just enough room for the little whale to breathe.
 const k=ss(.16,7.55,u),t=CALM?0:u;
 const nuzzle=Math.sin(Math.PI*ss(5.14,8.91,u));
 return {x:WHALE.x+52.718+25.91*(1-k)-1.46*nuzzle,z:WHALE.z+7.592-13*(1-k),
   y:6.283+.432*Math.sin(t*1.17)+17.31*(1-k)-2.557*nuzzle,
   yaw:-Math.PI*.5-.09+.215*(1-k),pitch:-.077-.124*(1-k)+.014*Math.sin(t*1.17),roll:-.047*Math.sin(.681*t)};
}
function showEdda(p){
 if(p.stage==='won')return reunion(p.filmT);
 if(mode==='tideCut')return libraryArrival(p.filmT);
 return p.body;
}
function parkEdda(o,q){
 o.position.set(q.x,q.y,q.z);
 o.rotation.set(-q.pitch,q.yaw,q.roll,'YXZ');
}
function foldedStar(gold=false){
 const shape=new Sheet(false),c=gold?0xff9a18:0x1ebfdd,b=gold?0xffda4c:0x72fff0;
 const p=(i,r)=>[Math.cos(i*TAU/16)*r,Math.sin(i*TAU/16)*r,0];
 for(let i=0;i<16;i++){
   const tip=a=>p(a,a%2===1?1.38:a%4===2?2.51:a%8?5.94:4.16);
   for(const d of [-1,1]){
      const t=[0,0,d*1.349];
      shape.tri(t,tip(i),tip(i+1),i%2?i%4===1?c:b:0xfff6db);
   }
 }
 return shape;
}
function libraryStars(){
 const root=new THREE.Group();scene.add(root);
 const assets=[0,1].map(gold=>sheetGeo(foldedStar(gold)));
 const ink=paper({crease:.052,extra:'glow+=c*1.296;'});
 const ringMesh=(radius,width,tone,additive=true)=>{
    const g=new THREE.RingGeometry(radius-width,radius,64);
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:tone,side:THREE.DoubleSide,
       transparent:true,depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending}));
    return m;
 };
 const stars=nightStars.map(q=>{
   const at=libraryWay(q.t,q.x,q.y),centre=libraryPoint(at,...libraryLamp);
   const group=branch(root,centre.x,centre.y,centre.z);
   group.rotation.y=at.yaw;
   const core=new THREE.Mesh(assets[+!!q.seal],ink);
   const hue=q.seal?0xffaa12:0x6cfff5;
   const edge=ringMesh(12.86,.398,hue),margin=ringMesh(13.29,.749,0x0d2044,false);
   const pulse=ringMesh(9.13,.193,hue);
   group.add(core,edge,margin,pulse);
   const aura=gleam(hue,31.4,.698,group);
   return {at,centre,group,edge,core,pulse,margin,aura};
 });
 const rings=[];
 for(let i=0;i<4;i++){
    const wave=ringMesh(1,.034,i%2?0xffae48:0x83efff);
    root.add(wave);rings.push(wave);
 }
 return (p,t)=>{
   root.visible=!!p;
   if(!p)return;
   for(let i=0;i<nightStars.length;i++){
      const def=nightStars[i],{at,centre,group,edge,core,pulse,margin,aura}=stars[i];
      const focus=p.stamp===i,since=p.elapsed-def.t,passed=since>=0;
      group.visible=since>-9.18&&since<1.11;
      if(!group.visible)continue;
      const alive=!!(p.lit&(1<<i));
      const open=ss(-9.18,-6.4,since)*(1-ss(0,.91,since));
      const phase=CALM?.53:(t*.7)%1;
      group.scale.setScalar(open);
      const f=alive?ss(0,.68,since):0;
      const meet=libraryPoint(p.body,...libraryLamp);
      group.position.set(lerp(centre.x,meet.x,f),lerp(centre.y,meet.y,f)+9*f*(1-f),lerp(centre.z,meet.z,f));
      if(!CALM)core.rotation.y=t*1.83;
      core.scale.setScalar(focus?1:.675);
      pulse.scale.setScalar(1+phase*.74);
      pulse.material.opacity=ss(.01,.34,phase)*(1-phase)*open;
      edge.material.opacity=focus?.961:.213;margin.material.opacity=focus?.421:.122;
      aura.material.opacity=(alive?.88:focus?.68:.39)*open;
      if(passed){
         edge.scale.setScalar(1+since*1.81);
         edge.material.opacity=alive?(1-since)*.7:.073;
         margin.material.opacity=0;
      }
   }
   for(let i=0;i<rings.length;i++){
      const wave=rings[i],age=(1.684-p.echo)-i*.177;
      wave.visible=p.echo>0&&age>=0&&age<1.06&&(!CALM||i===0);
      if(!wave.visible)continue;
      const o=libraryPoint(p.body,0,16.21,32.7+age*29);
      wave.position.set(o.x,o.y,o.z);wave.rotation.y=p.body.yaw;
      wave.scale.setScalar(3.18+26.1*age);
      wave.material.opacity=(1-age/1.06)*.752;
   }
 };
}
function makeLibrary(){
 const root=branch(scene),flap=bindEdda(root),light=bindLibrary(root),stars=libraryStars(),wake=libraryWake();
 const landing=contact(root,1.34,.82,.572);
 landing.position.set(libraryDeck[0],libraryDeck[1]+.067,libraryDeck[2]);
 return (p,t)=>{
    root.visible=!!p;
    const flying=mode==='play'||mode==='photo'||p?.card==='paused';
    stars(p&&p.stage==='run'&&flying?p:null,t);
    if(!p){wake(null,null);return;}
    const q=showEdda(p);wake(p,q);
    const rider=libraryPoint(q,...libraryDeck);
    const step=p.stage==='run'&&mode==='tideCut';
    TK.root.visible=!step||p.filmT>=6.18;
    TK.root.position.set(rider.x,rider.y-.018,rider.z);
    TK.root.rotation.y=q.yaw-Math.PI;
    parkEdda(root,q);
    flap(t);
    light(t,p.lit,p.echo<=0,p.echo);
 };
}
const drawLibrary=(()=>{
 let picture;
 return t=>{
   const p=isPassage('hush')&&passage.stage!=='offer'?passage:null;
   if(p&&!picture)picture=makeLibrary();
   if(picture)picture(p,t);
 };
})();
