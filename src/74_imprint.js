/* One transparent batch for both sole shadows, the receding tide
   and up to sixty-four remembered steps. No terrain texture writes,
   scene lights or footprint objects left behind when leaving home. */
function hillShoes(){
 const marks=[],limit=64,n=limit+2;
 const pos=new THREE.BufferAttribute(new Float32Array(12*n),3).setUsage(THREE.DynamicDrawUsage);
 const ink=new THREE.BufferAttribute(new Float32Array(16*n),4).setUsage(THREE.DynamicDrawUsage);
 const uv=[],index=[];
 for(let k=0;k<n;k++){
    uv.push(-1,-1,1,-1,1,1,-1,1);const s=k*4;
    index.push(s,s+1,s+2,s+2,s+3,s);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',pos);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setAttribute('ink',ink);g.setIndex(index);
 const material=new THREE.ShaderMaterial({
    depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`attribute vec4 ink;
    varying vec4 vInk;varying vec2 vP;
    void main(){
       vP=uv;vInk=ink;
       vec4 view=modelViewMatrix*vec4(position,1.);
       vInk.x*=1.-smoothstep(14.,25.,-view.z);
       gl_Position=projectionMatrix*view;
    }`,
    fragmentShader:`varying vec2 vP;varying vec4 vInk;
    void main(){
       float a=vInk.x;
       vec2 p=vP;
       vec3 col=vec3(.015,.009,.023);
       if(vInk.y<.5){
          a*=pow(max(0.,1.-dot(p,p)),2.45);
       }else if(vInk.y>1.5){
          float t=vInk.w;
          float d=length(p);
          float r=.14+.81*t;
          a*=max(0.,1.-smoothstep(.015,.11,abs(d-r)));
          col=vec3(.68,.944,.973);
       }else{
          p.y+=.01;
          float front=length(vec2(p.x/.653,(p.y-.26)/.531))-1.;
          vec2 heelp=abs(vec2(p.x/.515,(p.y+.503)/.311))-vec2(.446,.524);
          float heel=length(max(heelp,0.))+min(max(heelp.x,heelp.y),0.)-.415;
          float d=min(front,heel);
          float edge=clamp(fwidth(d)*.77,.044,.59)+.18*vInk.w;
          float sole=1.-smoothstep(-edge,edge,d);
          float rim=1.-smoothstep(.015,.205+edge,abs(d-.077));
          float light=clamp(-p.x+.73*p.y,.0,1.);
          float chevron=abs(p.y-.32-abs(p.x)*.49);
          float line=1.-smoothstep(.016,.044+edge*.31,chevron);
          float tread=1.-smoothstep(.004,.032+edge*.2,abs(p.y+.5));
          sole*=1.-max(line,tread)*.68*(1.-vInk.w);
          col=mix(vec3(.136,.042,.018),vec3(.027,.043,.058),vInk.z);
          col=mix(col,vec3(.983,.673,.349),rim*light*.84);
          a*=max(rim*.53,sole);
       }
       if(a<.009)discard;
       gl_FragColor=vec4(col,a);
       #include <colorspace_fragment>
    }`
 });
 const mesh=new THREE.Mesh(g,material);
 mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=2;
 scene.add(mesh);
 let batch=0,quiet=0;
 function stamp(m,w,h,opacity,kind,damp=0,f=0){
    const off=m.pos,r=m.right,l=m.ahead,b=m.normal;
    const rise=kind===1?.013:.026;
    for(let k=0;k<4;k++){
       const x=k===0||k===3?-w:w,y=k<2?-h:h;
       const i=batch*4+k;
       pos.setXYZ(i,off.x+x*r.x+y*l.x+b.x*rise,off.y+x*r.y+y*l.y+b.y*rise,off.z+x*r.z+y*l.z+b.z*rise);
       ink.setXYZW(i,opacity,kind,damp,f);
    }
    batch++;
 }
 function reset(){quiet=batch=marks.length=0;mesh.visible=false;}
 function strike(f){
    const mark=crewHillMark(P,f),p=mark.pos;
    const cell=cellOf(p.x,p.z),mat=cMat[cell];
    const water=waterAt(p.x,p.z);
    const wet=cWet[cell],sand=mat===M_SAND,soft=sand||mat===M_TURF||mat===M_STRAW;
    const sea=water>p.y+.037;
    const coast=water===0&&p.y<.54&&Math.hypot(p.x,p.z)>136;
    const soaked=P.wet;
    const sound=wet>.4||sea?'stepwet':soft?'stepsoft':'step';
    if(quiet<=0){
       sfx(sound,p.x,p.y,p.z,.6+P.speed*.06);
       if(P.speed>6.9)puff(p.x,p.y+.067,p.z,sea||sand?2:1,sea||wet>.66?'drop':'dust');
       quiet=.095;
    }else return;
    if(sea){
       p.y=water+.013;
       mark.normal=crewV(0,1,0);
       mark.ahead=crewV(0,0,-1);mark.right=crewV(1,0,0);
    }
    if(!sea&&Math.abs(quireFloor(p.x,p.z,p.y+.12)-p.y)>.071)return;
    const onLand=Math.abs(groundAt(p.x,p.z)-p.y)<.046;
    const m=crewHillPress(mark,wet,sand&&onLand,soft&&onLand,SKY.rain,soaked,sea);
    m.coast=coast;
    if(m.strength<.117)return;
    if(marks.length>=limit)marks.shift();
    marks.push(m);
 }
 function draw(dt,prior){
    mesh.visible=false;
    if(hillClassic||mode!=='play'&&mode!=='photo'&&mode!=='pause'&&mode!=='dispatch')return;
    if(mode==='play'&&dt>0){
       quiet=Math.max(0,quiet-dt);
       const tide=tideHeave(SKY.u,SKY.rain);
       for(const m of marks){
          if(!m.coast||m.water||m.age>.95*m.duration)continue;
          if(m.pos.y<beachWash(m.pos.x,m.pos.z,clock,tide)){
             m.age=Math.max(m.age,m.duration*.83);
          }
       }
       crewHillFade(marks,dt,SKY.rain);
       const step=crewHillBeat(P,hillStride,prior);
       if(step)strike(step.foot);
    }
    batch=0;
    for(const m of marks){
       const t=sat(m.age/m.duration);
       const opacity=m.strength*(1-ss(.19,1,t));
       if(m.water)stamp(m,.76,.76,opacity,2,0,t);
       else stamp(m,.138,.197,opacity,1,m.depth,t);
    }
    if(hillStride&&TK.root.visible){
       for(const f of hillStride.feet){
          if(f.lift>.29)continue;
          const m=crewHillMark(P,f);
          stamp(m,.235+f.lift,.296+f.lift,.74*(1-ss(0,.29,f.lift)),0);
       }
    }
    if(!batch)return;
    mesh.visible=pos.needsUpdate=ink.needsUpdate=true;
    g.setDrawRange(0,6*batch);
 }
 return {marks,mesh,reset,draw};
}
const hillPrints=hillShoes();
