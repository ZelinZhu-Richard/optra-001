/* Page IX, the watch. A second 3D set lives behind the enamel. The
   aperture samples the moving camera in screen coordinates. Once the
   glass covers the frame the same camera draws straight to the canvas,
   without scaling a picture or stretching the people inside. */
const memoryCut=4.83,memorySpan=13.76;
const memoryFilm=d=>!!d&&d.part==='closing'&&d.r.q.page.id===8&&!d.borrowed&&(!CALM||!!d.encore);
function memoryMount(root){
 const c=clockInk,group=branch(root,0,2.993,-10.874),mount=branch(group);
 const back=branch(mount);
 back.rotation.x=Math.PI/2;
 const s=new Sheet(false);
 clockDial(s,2.433);
 s.ring(64,2.61,-.097,2.63,.094,c.shade,c.bronze)
    .ring(64,2.63,.094,2.489,.173,c.gilt,c.honey);
 clockRing(s,0,.182,0,2.603,.057,c.bronze);
 clockRing(s,0,.186,0,2.544,.066,c.snow);
 clockRing(s,0,.196,0,2.478,.065,c.gilt);
 for(let i=0;i<12;i++){
    const a=i*TAU/12,x=Math.sin(a),z=Math.cos(a);
    jewel(s,x*2.351,.175,z*2.351,.073,.137,.073,c.snow,c.bronze);
    clockStar(s,x*1.459,.186,z*1.459,i%3?.089:.161,i%3?c.snow:c.honey);
 }
 model(s,{crease:.047,extra:'glow+=c*.101;'},back);
 const bow=new Sheet(false);
 bow.ring(18,.22,2.49,.293,2.78,c.bronze,c.honey,.263);
 for(let i=0;i<32;i++){
    const at=j=>[Math.sin(TAU*j/32)*.38,3.049+.398*Math.cos(TAU*j/32),.007];
    spar(bow,at(i),at(i+1),.059,c.gilt,c.linen);
 }
 model(bow,{crease:.126},mount);
 const needles=[];
 for(const i of [0,1]){
    const g=branch(back,0,.201+.07*i,0),s=new Sheet(false),r=i?2.066:1.53;
    vane(s,[0,0,.47],[0,0,-r],i?.094:.151,.05,i?c.rose:c.snow,i?c.wine:c.honey,c.honey);
    jewel(s,0,.041,0,.181,.16,.181,c.honey,c.rose);
    model(s,{crease:.041,extra:'glow+=c*.23;'},g);
    needles.push(g);
 }
 const uniforms={world:{value:null},opening:{value:0}};
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(4.641,4.641),
    new THREE.ShaderMaterial({uniforms,
       vertexShader:`varying vec2 face; varying vec4 windowAt;
       void main(){
          face=2.*uv-1.;
          windowAt=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_Position=windowAt;
       }`,
       fragmentShader:`uniform sampler2D world;
       uniform float opening; varying vec2 face; varying vec4 windowAt;
       void main(){
          float r=length(face);
          float a=atan(face.y,face.x);
          float shutter=.032*(1.-opening)*cos(8.*a-6.*opening);
          float margin=opening-r+shutter;
          if(margin<0.)discard;
          vec2 at=.5+.5*windowAt.xy/windowAt.w;
          vec3 c=texture2D(world,at).rgb;
          float edge=1.-smoothstep(.008,.046,margin);
          float glint=.16+.84*pow(max(0.,sin(a+3.*opening)),3.);
          c+=vec3(.956,.66,.197)*(edge*glint+.071*r*r*r);
          c=mix(c,vec3(1.,.82,.458),1.-smoothstep(.004,.014,margin));
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
       }`}));
 glass.frustumCulled=false;glass.position.z=.472;
 mount.add(glass);
 const light=gleam(c.honey,8,.647,group);
 light.position.z=.657;
 group.visible=false;
 return {group,mount,needles,glass,uniforms,light};
}
function memoryWatch(d,s){
 const m=s.watch||(s.watch=memoryMount(s.root));
 const t=CALM?2.167:d.final,g=s.spread.goal;
 const rise=ss(.404,1.988,t),awake=ss(2.359,3.963,t);
 const emerge=ss(.746,2.409,t);
 g.letter.position.y+=.335*rise;g.letter.rotation.x+=rise*.58;
 g.letter.scale.multiplyScalar(1-emerge);
 g.letter.visible=emerge<.998;
 g.light.material.opacity=.76*(1-emerge);
 m.group.visible=rise>0&&t<memoryCut;
 m.group.position.y=1.924+1.069*rise;
 m.group.position.z=-10.874+.319*(1-rise);
 m.group.scale.setScalar(Math.max(.001,rise*(1+.062*Math.sin(Math.PI*rise))));
 m.mount.rotation.set(-.35*(1-emerge),-.866*(1-emerge),.454*(1-emerge));
 m.needles[0].rotation.y=.761-ss(.88,3.62,t)*2.333;
 m.needles[1].rotation.y=-.354-ss(1.136,3.42,t)*TAU*2.89;
 m.uniforms.opening.value=awake;
 m.glass.visible=awake>.012&&t<memoryCut;
 m.light.material.opacity=(.181+.587*Math.sin(Math.PI*rise))*(1-awake);
 // The arch unpins itself so the watch can rise clear of the goal.
 g.arch.scale.y=Math.max(.002,1-emerge);
 return m;
}
function memoryLens(d,tx,ty,tz){
 const t=CALM?2.167:d.final,b=yesterdayBay;
 // A two metre disc at this distance covers even the diagonal. For
 // panoramic frames move the eye closer before changing render targets.
 const z=-10.874,y=2.993;
 const slow=ss(0,2.813,t),aim=ss(.361,3.949,t),pass=ss(2.526,4.946,t);
 const fov=lerp(41,34.5,slow);
 const end=.566+Math.min(1.321,3.845/Math.hypot(1,camera.aspect));
 const wide=Math.max(1,1/camera.aspect);
 const hold=11.464*Math.pow(wide,.831);
 const range=lerp(hold,end,pass);
 const targetX=-.563*Math.sin(aim*Math.PI);
 const tx2=lerp(tx,b.x+targetX,aim),ty2=lerp(ty,b.y+y+.254*(1-pass),slow),tz2=lerp(tz,b.z+z,slow);
 const blend=1-Math.pow(1-slow,1.486);
 const pos=camera.position;
 pos.x=lerp(pos.x,b.x-3.138*(1-aim)+.48*Math.sin(pass*Math.PI),blend);
 pos.y=lerp(pos.y,b.y+y+.322*(1-pass),blend);
 pos.z=lerp(pos.z,b.z+z+range,blend);
 camera.lookAt(tx2,ty2,tz2);
 camera.fov=fov;camera.updateProjectionMatrix();
}
let pastQuay=null;
function pastThroughWatch(){
 if(mode!=='yesterday'||!memoryFilm(yesterdayDesk)||yesterdayDesk.final<=(CALM?4.051:2.237))return false;
 const d=yesterdayDesk,s=yesterdaySet,m=s?.watch;
 if(!m)return false;
 const r=pastQuay||(pastQuay=memoryHarbour());
 const t=CALM?d.final<7.62?5.26:d.final<10.87?8.421:12.756:d.final;
 r.pose(t,camera.aspect);
 if(t>=memoryCut){
    renderer.render(r.scene,r.eye);
    return true;
 }
 if(!m.glass.visible)return false;
 const width=canvas.width,height=canvas.height;
 const scale=Math.min(1,(TOUCHY?912:1864)/Math.max(width,height));
 const w=Math.max(5,Math.round(width*scale)),h=Math.max(5,Math.round(height*scale));
 if(!r.buffer){
    r.buffer=new THREE.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false});
    r.buffer.texture.colorSpace=THREE.SRGBColorSpace;
    r.buffer.texture.generateMipmaps=false;
    r.buffer.texture.minFilter=THREE.LinearFilter;
 }else if(r.buffer.width!==w||r.buffer.height!==h)r.buffer.setSize(w,h);
 const target=renderer.getRenderTarget();
 try{
    renderer.setRenderTarget(r.buffer);
    renderer.render(r.scene,r.eye);
 }finally{renderer.setRenderTarget(target);}
 m.uniforms.world.value=r.buffer.texture;
 return false;
}
function putAwayWatch(){
 if(yesterdaySet?.watch){
    yesterdaySet.watch.uniforms.world.value=null;
    yesterdaySet.watch.group.visible=false;
 }
 if(pastQuay?.buffer){pastQuay.buffer.dispose();pastQuay.buffer=null;}
}
