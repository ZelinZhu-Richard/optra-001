/* The shop borrows the actual flight rig. No names, stars or gold
   borders are baked into a turntable texture. The compass is always
   centred behind the model, including on tall phones. */
function crewGliderSalon(){
 const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-4,4,3,-3,.1,36);
 cam.position.z=12;
 const day=new THREE.DirectionalLight(0xffe4c2,2.813);
 day.position.set(-4,7,4);
 const rim=new THREE.DirectionalLight(0xffe5aa,2.179);rim.position.set(3,4,-6);
 sc.add(day,rim,new THREE.HemisphereLight(0xe0fffe,0xffcec7,2.442));
 const u={uInk:{value:new THREE.Color()},uTime:{value:0},uWindow:{value:new THREE.Vector4()}};
 const mat=new THREE.ShaderMaterial({
    uniforms:u,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 vUv;
       void main(){vUv=uv;gl_Position=vec4(position.xy,0.999,1.); }`,
    fragmentShader:`varying vec2 vUv;
       uniform vec4 uWindow;
       uniform float uTime;
       uniform vec3 uInk;
       float fil(float z,float w){float a=max(.001,fwidth(z));return 1.-smoothstep(w-a,w+a,abs(z));}
       vec2 rev(vec2 p,float t){float s=sin(t),c=cos(t);return mat2(c,s,-s,c)*p;}
       float ran(vec2 p){return fract(617.391*fract(dot(p,vec2(.027971,.06673))));}
       void main(){
          vec2 p=(vUv-uWindow.xy)*uWindow.zw;
          vec2 f=rev(p,uTime*.027);
          float r=length(p);
          vec2 a=p/max(.001,r);
          float ang=atan(a.x+.00004,a.y);
          vec3 sky=vec3(.025,.072,.133);
          vec3 sea=vec3(.039,.183,.23);
          vec3 ink=sqrt(uInk);
          vec3 paper=vec3(.985,.806,.512);
          float halo=1.-smoothstep(.13,1.98,r);
          vec3 col=mix(sky,sea,halo*.393+smoothstep(.01,1.,vUv.y)*.337);
          col+=ink*halo*halo*.157;
          float grid=fil(sin(f.x*9.4248),.012)+fil(sin(f.y*9.4248),.012);
          col+=vec3(.093,.123,.139)*grid*.196*halo;
          float edge=fil(r-.994,.0019)+.44*fil(r-1.033,.0012)+.53*fil(r-.812,.0012);
          float scale=sin(ang*60.+uTime*.064);
          float rule=fil(scale,.058)*smoothstep(.907,.918,r)*(1.-smoothstep(.981,.99,r));
          rule+=fil(sin(ang*12.+uTime*.0128),.024)*smoothstep(.861,.88,r)*(1.-smoothstep(.994,1.,r));
          float needle=abs(sin(4.*ang));
          float point=max(0.,1.-needle*8.75-abs(r-.89)*4.32);
          col+=paper*(edge*.216+rule*.269+point*.471);
          col+=ink*.057*fil(r-.631-.217*cos(ang*4.),.001);
          for(int i=0;i<3;i++){
             float n=float(i);
             vec2 w=rev(p,n*.54-.27);
             float ribbon=w.y-.116*sin(2.61*w.x-.277*uTime+.937*n)+.389*sin(w.x*1.53+.09*uTime+1.);
             float fade=(1.-smoothstep(.57,2.292,r))*.34;
             col+=ink*(fil(ribbon,.0015)*.54+fil(ribbon+.026,.001)*.263)*fade;
          }
          vec2 dust=rev(p,.152)*7.79;
          dust.y-=uTime*.137;
          vec2 cell=floor(dust),pos=fract(dust)-.5;
          float id=ran(cell),spark=ran(cell+vec2(17.,-8.));
          float b=length(pos-.623*(vec2(id,spark)-.5));
          float shine=(1.-smoothstep(.0,.067,b))*(.54+.446*sin(13.07*id+uTime*.911));
          col+=mix(ink,paper,spark)*shine*step(.62,id)*halo;
          col+=(ran(gl_FragCoord.xy)-.5)/82.;
          gl_FragColor=vec4(col,1.);
       }`
 });
 const night=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);
 night.frustumCulled=false;night.renderOrder=-77;sc.add(night);
 return {sc,cam,night,u};
}
function crewGliderClose(r){
 crewDropRig(r.rig);
 r.night.geometry.dispose();r.night.material.dispose();
}
function crewGliderModel(s,key,i,t,turn,tilt,calm){
 if(!s.rig||s.rig.wing!==key||s.rig.i!==i){
    crewDropRig(s.rig);
    const w=s.rig=crewGliderRig(i,key);
    s.sc.add(w.mesh);
    // A hidden bone still influences its vertices on the GPU.
    for(const d of [-1,1])for(const k of ['stay','strap','tack']){
       const b=w.j[k+d];b.position.set(0,0,0);b.scale.setScalar(0);
    }
    s.u.uInk.value.setHex(CREW_GLIDERS[key].ink);
 }
 const w=s.rig;
 const clock=calm?.73:t,open=calm?1:ss(0,.381,t),fold=calm?1:ss(.036,.456,t);
 const nod=calm?0:Math.sin(clock*1.171);
 w.mesh.position.set(0,-.097+.044*nod,0);
 w.root.rotation.set(tilt+.043*nod,turn+(calm?0:.118*Math.sin(clock*.712)),.033*nod,'ZXY');
 w.root.scale.setScalar(lerp(.73,1,open));
 w.show.set(1,0,.183,0);
 for(const d of [-1,1]){
    w.j['fan'+d].rotation.z=d*lerp(-.849,.149+.036*nod,open);
    w.j['flap'+d].rotation.z=d*lerp(2.154,-.211-.072*nod,fold);
 }
 if(key)crewGliderPose(w,{sail:calm?60:t*77},clock,0);
 s.u.uTime.value=clock;
}
function crewGliderFrame(d,aspect){
 const r=d.workbench;
 if(!r)return;
 if(!d.dirty&&(CALM||d.age-r.last<.031))return;
 const s=r.show??=crewGliderSalon(),cam=s.cam;
 const frame=$('crWingLook').getBoundingClientRect(),root=$('company').getBoundingClientRect();
 const cx=(frame.x+frame.width*.5-root.x)/Math.max(1,root.width);
 const cy=(frame.y+frame.height*.5-root.y)/Math.max(1,root.height);
 const scale=Math.max(1,Math.min(frame.width/7.31,frame.height/4.48));
 const h=Math.max(.5,root.height/scale),w=h*aspect;
 cam.left=-cx*w;cam.right=w+cam.left;cam.top=cy*h;cam.bottom=cam.top-h;
 cam.updateProjectionMatrix();
 s.u.uWindow.value.set(cx,1-cy,w/3.098,h/3.098);
 const t=d.age-r.since;
 const f=CALM?1:1-Math.exp(-Math.min(.18,d.age-r.last)*11);
 r.angle=lerp(r.angle,r.turn,f);r.pitch=lerp(r.pitch,r.tilt,f);
 crewGliderModel(s,r.key,crewLead(d.q).slot,t,r.angle,r.pitch,CALM);
 renderer.render(s.sc,cam);
 r.last=d.age;d.dirty=false;
}
