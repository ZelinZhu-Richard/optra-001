/* A moving, three-dimensional postmark. The only input is the walk that made
   the card. Looking back never advances the simulation or moves the courier. */
const routeFilm={
 group:new THREE.Group(),path:null,line:null,u:0,running:false,beat:-1,tilt:0,aspect:0
};
routeFilm.group.visible=false;
scene.add(routeFilm.group);

/* Trim the last segment at the playhead. Each segment is a little round-ended
   strip in screen space. This keeps the line legible at island scale. */
function inkGeometry(path){
 const pos=[],other=[],meter=[],corner=[],index=[];
 for(const {a,b,start,d} of path.legs){
   const base=pos.length/3;
   for(let i=0;i<4;i++){
     pos.push(a[0],a[1]+4,a[2]);other.push(b[0],b[1]+4,b[2]);
     meter.push(start,d);corner.push(i>>1,i%2?1:-1);
   }
   index.push(base,base+1,base+2,base+1,base+2,base+3);
 }
 const geometry=new THREE.BufferGeometry();
 for(const [k,arr,size] of [['position',pos,3],['other',other,3],['meters',meter,2],['corner',corner,2]]){
   geometry.setAttribute(k,new THREE.Float32BufferAttribute(arr,size));
 }
 geometry.setIndex(index);return geometry;
}
const inkUniforms={uMeters:{value:0},uScreen:{value:new THREE.Vector2()},uSize:{value:4}};
function traceLayer(border){
 return new THREE.ShaderMaterial({
 uniforms:{...inkUniforms,uBorder:{value:border?1:0}},
 depthWrite:false,depthTest:false,side:THREE.DoubleSide,transparent:true,
 vertexShader:`
  attribute vec3 other;
  attribute vec2 corner,meters;
  uniform float uMeters,uSize,uBorder;
  uniform vec2 uScreen;
  varying vec2 pt;
  varying float len;
  void main(){
    if(meters.x>uMeters){gl_Position=vec4(2.,2.,0.,1.);pt=vec2(0.);len=0.;return;}
    float k=clamp((uMeters-meters.x)/meters.y,0.,1.);
    vec4 A=projectionMatrix*modelViewMatrix*vec4(position,1.);
    vec4 B=projectionMatrix*modelViewMatrix*vec4(mix(position,other,k),1.);
    vec2 a=A.xy/A.w*uScreen*.5,b=B.xy/B.w*uScreen*.5;
    float n=length(b-a);
    vec2 forward=n>.0001?(b-a)/n:vec2(1.,0.);
    vec2 offset=vec2(corner.x*2.-1.,corner.y);
    float width=uSize*mix(.61,1.,uBorder);
    pt=vec2(corner.x*(n/width)+offset.x,offset.y);
    len=n/width;
    vec2 P=a+(pt.x*forward+pt.y*vec2(-forward.y,forward.x))*width;
    gl_Position=vec4(2.*P/uScreen,0.,1.);
  }`,
 fragmentShader:`
  uniform float uBorder;
  varying vec2 pt;
  varying float len;
  void main(){
    float d=length(vec2(pt.x-clamp(pt.x,0.,len),pt.y));
    float aa=clamp(fwidth(d),.05,.35);
    if(d>1.)discard;
    vec3 c=mix(vec3(.82,.122,.068),vec3(1.,.928,.71),uBorder);
    gl_FragColor=vec4(c,1.-smoothstep(1.-aa,1.,d));
  }`
});
}
const archiveInk=traceLayer(false),archiveHalo=traceLayer(true);
/* The nose points down local -Z. The undersides of both wings are red. */
const routePlane=(()=>{
 const S=new Sheet(false),tip=[0,.12,-1.35],back=[0,-.25,.79];
 for(const side of [-1,1]){
   const tail=[.17*side,0,.81],point=[1.04*side,.23,1.03];
   const mid=tail.map((v,i)=>lerp(v,tip[i],.11));
   const edge=point.map((v,i)=>lerp(v,tip[i],.11));
   S.tri(tip,tail,back,side>0?0x943419:0xd47236);
   S.tri(tip,mid,edge,side>0?0xffefb4:0xfffcdf);
   S.quad(mid,tail,point,edge,side>0?0xd4321b:0xf05324);
   S.tri(tip,point,[side*.68,-.087,.41],0xd68b55);
   S.tri(tip,[.04*side,0,.8],back,0x863326);
 }
 const m=model(S,{crease:.14},routeFilm.group);
 m.castShadow=m.receiveShadow=false;m.renderOrder=90;
 m.material.fog=false;m.material.transparent=true;m.material.depthTest=false;m.material.depthWrite=false;
 m.material.emissive.setHex(0x422712);
 return m;
})();
const routeGilt=gleam(0xffaa34,10,.55,routeFilm.group);
routeGilt.material.depthTest=false;routeGilt.renderOrder=82;
function beginRouteFilm(){
 const path=readTrace(STAT.track);if(!path||!journal.summit)return;
 const R=routeFilm;
 if(R.line){R.group.remove(R.line,R.halo);R.line.geometry.dispose();}
 const line=R.line=new THREE.Mesh(inkGeometry(path),archiveInk);line.frustumCulled=false;line.renderOrder=80;
 const halo=R.halo=new THREE.Mesh(line.geometry,archiveHalo);halo.frustumCulled=false;halo.renderOrder=79;
 R.group.add(line,halo);R.group.visible=true;
 distantIsles.visible=false;camera.far=3200;
 R.path=path;R.u=0;R.running=true;R.beat=-1;
 R.duration=clamp(path.total/36,16,36);R.tone=tuneLine();
 switchTo('route');sfx('open');$('roll').focus({preventScroll:true});
 setText('postDate','Mount Quire  ·  '+journal.summit.day.label);
 R.snap=true;routeFrame(0);
}
function endRouteFilm(){
 routeFilm.running=false;routeFilm.group.visible=false;
 distantIsles.visible=true;camera.far=1400;camera.updateProjectionMatrix();
 showEnd(true);$('watchRoute').focus({preventScroll:true});
}
function routeLight(){
 const depth=camera.position.distanceTo(filmTo);
 scene.fog.near=.76*depth;scene.fog.far=depth+510;
}
function routeFrame(dt){
 const R=routeFilm,{path}=R;
 if(R.running)R.u=Math.min(1,R.u+dt/R.duration);
 const u=R.u,narrow=camera.aspect<.93,home=CALM?1:ss(.75,1,u);
 // Interpolate by distance rather than the time spent waiting for rain.
 const s=path.total*u,p=onTrace(path,s),forward=traceFacing(path,s,p);
 const focal=narrow?56:47;
 camera.fov=focal;camera.updateProjectionMatrix();
 const near=traceCenter(path,s+6,54);
 const distance=Math.max(410,path.span[2]+path.span[1]*.23,420/camera.aspect);
 const far=distance*(innerHeight<500?.79:.69)/Math.tan(focal*DEG/2)+path.span[1]*.36;
 const scale=Math.min(2.4,1/Math.min(1,camera.aspect));
 const range=lerp((150+ss(700,3400,path.total)*74)*Math.sqrt(scale),far,home);
 const bearing=CALM?0:.36*Math.cos(u*4.25)*(1-home);
 const height=lerp(.86+.18*ss(.08,.57,u),1.34,home);
 filmTo.set(near.x,Math.max(near.y+2,groundAt(near.x,near.z))+4,near.z);
 filmTo.lerp(V3.set(path.mid[0]*.1,45,(innerHeight<500?72:39)+path.mid[2]*.1),home);
 filmFrom.set(Math.sin(bearing)*range*Math.cos(height),range*Math.sin(height),Math.cos(bearing)*range*Math.cos(height)).add(filmTo);
 camera.position.copy(filmFrom);camera.lookAt(filmTo);
 // The plane points along the route, banking gently at a bend.
 const rot=routePlane.rotation,turn=angDiff(forward.yaw,rot.y);
 const f=R.snap||CALM?1:1-Math.exp(-dt*7);
 rot.set(lerp(rot.x,forward.pitch,f),rot.y+turn*f,lerp(rot.z,CALM?0:-clamp(turn*.42,-.52,.52),f),'YXZ');
 R.snap=false;
 routePlane.position.set(p.x,p.y+5.7,p.z);
 const size=Math.max(3.3,range*Math.tan(focal*DEG/2)*lerp(.071,.051,home)*Math.min(1,camera.aspect));
 routePlane.scale.setScalar(size);routeGilt.position.copy(routePlane.position);routeGilt.scale.setScalar(size*4.42);
 inkUniforms.uMeters.value=s;
 inkUniforms.uScreen.value.set(canvas.width,canvas.height);
 inkUniforms.uSize.value=canvas.width/innerWidth*clamp(Math.min(innerWidth,innerHeight)*.0053,2.6,5.2)*lerp(1,.81,home);
 const meter=Math.round(s)+' / '+Math.round(path.total)+' m';
 const verb=MODE[p.kind].n;
 setText('rollDistance',meter);
 setText('postLeg',u===1?'Lamp lit in '+fmtTime(journal.summit.time):verb[0].toUpperCase()+verb.slice(1));
 setText('postRegion',u===1?'Mount Quire':REGION(p.x,p.y,p.z).replace(/^the /,'The '));
 if(R.running){
   const beat=Math.floor(u*48);
   if(beat!==R.beat){
     R.beat=beat;const d=R.tone[beat%14];
     if(d!==null&&beat%3!==2)paperVoice(p.kind==='g'||p.kind==='h'?2:1,d,0,1.6,.049,0);
     if(beat%8===0)paperVoice(3,beat%16?-2:0,0,3.12,.064,0);
   }
   if(u>=1){R.running=false;sfx('letter');}
 }
 $('seek').value=Math.round(u*1000);$('seek').setAttribute('aria-valuetext',meter);
 setText('roll',R.running?'Pause':u>=1?'Replay':'Play');
 draw(dt);
}
function toggleReel(){
 const R=routeFilm;
 if(R.u>=1){R.u=0;R.snap=true;R.beat=-1;}
 R.running=!R.running;routeFrame(0);
}
function seekRoute(value){
 routeFilm.u=sat(value);routeFilm.snap=true;routeFilm.running=false;
 routeFrame(0);
}
