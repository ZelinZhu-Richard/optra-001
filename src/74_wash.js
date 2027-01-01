/* A wake belongs to the water after the boat has passed. Record short
   lengths of both bow waves at sea level and let them widen and dissipate.
   The waves and the thrown scraps use bounded buffers, even on long trips. */
const drawWash=(()=>{
 const count=TOUCHY?54:78, life=2.33;
 const history=Array.from({length:count},()=>({time:-100}));
 let length=0,head=0,last=-100;
 const ribbon=new THREE.BufferGeometry();
 const positions=new THREE.BufferAttribute(new Float32Array(count*4*3),3).setUsage(THREE.DynamicDrawUsage);
 const wash=new THREE.BufferAttribute(new Float32Array(count*4*3),3).setUsage(THREE.DynamicDrawUsage);
 const ids=[];
 for(let i=1;i<count;i++)for(const k of [0,2]){
    const a=i*4+k;ids.push(a-4,a,a+1,a-4,a+1,a-3);
 }
 ribbon.setIndex(ids);ribbon.setAttribute('position',positions);ribbon.setAttribute('wash',wash);
 const cloth=new THREE.ShaderMaterial({
   uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-.5,
   vertexShader:`attribute vec3 wash;varying vec3 vA;varying vec2 vP;
   void main(){vA=wash;vP=position.xz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
   fragmentShader:GLSL+`varying vec3 vA;varying vec2 vP;
   void main(){
      float a=vA.x,age=vA.y;
      float flake=texture2D(uNoise,vP*.31+vec2(.12,-.24)*age).a;
      float grit=texture2D(uNoise,vP*.118+vec2(.007,-.021)*uTime).r;
      float foam=.43*flake+.57*grit;
      float outside=a+(foam-.5)*.59;
      float gap=abs(outside-.73);
      float threads=(1.-smoothstep(.02,.08+.07*age,gap))*.81;
      float grain=smoothstep(.35+.115*age,.57,foam);
      float band=1.-smoothstep(.12,.493,abs(outside-.616));
      float opacity=threads+grain*band+.22*band;
      opacity*=vA.z*smoothstep(0.,.185,a)*(1.-smoothstep(.83,1.,a));
      vec3 tint=mix(vec3(.76,.969,.907),vec3(.172,.75,1.04),uDusk);
      gl_FragColor=vec4(tint,clamp(opacity,0.,.932));
      #include <colorspace_fragment>
   }`
 });
 const wake=new THREE.Mesh(ribbon,cloth);wake.frustumCulled=false;wake.visible=false;wake.renderOrder=2;
 scene.add(wake);
 function sample(p,time,x,z,fx,fz,power){
   p.x=x+.735*fx;p.z=z+.735*fz;p.fx=fx;p.fz=fz;p.time=time;
   p.power=power;p.heel=skiff.heel;
 }
 const instant={};
 function stepTrails(boat,time,fx,fz,power){
   wake.visible=false;
   if(boat&&power>.038){
     sample(instant,time,P.x,P.z,fx,fz,power);
     const tip=history[head];
     const d=Math.hypot(instant.x-tip.x,instant.z-tip.z);
     if(!length||d>(TOUCHY?.898:.628)||time-tip.time>.092){
       if(d>7||time-tip.time>.43)length=0;
       head=(head+1)%count;
       sample(history[head],time,P.x,P.z,fx,fz,power);
       length=Math.min(length+1,count-1);
     }
   }
   if(!length)return;
   const live=boat&&power>.038;
   let n=0;
   for(let j=live?-1:0;j<length;j++){
      const p=j<0?instant:history[(head+count-j)%count];
      const age=(time-p.time)/life;
      if(age>=1){length=j;break;}
      const d=age*life;
      const fade=(1-ss(.069,1,age))*p.power;
      for(let k=0;k<4;k++){
         const sign=k<2?-1:1;
         const thrust=p.power*(1-sign*.48*p.heel);
         const width=1.09+4.96*d;
         const offset=sign*(.793+thrust*d*2.677+(k%2-.58)*width);
         const x=p.x-p.fz*offset,z=p.z+p.fx*offset;
         const height=seaLevel(x,z)+.043+.046*thrust;
         positions.setXYZ(n,x,height,z);
         wash.setXYZ(n++,k%2,age,fade*(n<=4&&!live?.04:1));
      }
   }
   if(n<8)return;
   wake.visible=true;ribbon.setDrawRange(0,(n/4-1)*12);
   positions.needsUpdate=wash.needsUpdate=true;
 }
 const cap=TOUCHY?62:104;
 const scraps=Array.from({length:cap},()=>({until:-100}));
 const jet=new THREE.BufferGeometry();
 const points=new THREE.BufferAttribute(new Float32Array(cap*9),3).setUsage(THREE.DynamicDrawUsage);
 jet.setAttribute('position',points);
 const foamMat=new THREE.MeshBasicMaterial({color:0xd8fbff,side:THREE.DoubleSide,transparent:true,opacity:.84,depthWrite:false});
 const foam=new THREE.Mesh(jet,foamMat);
 foam.renderOrder=3;foam.frustumCulled=false;foam.visible=false;scene.add(foam);
 let at=0,budget=0,serial=0;
 function jets(dt,time,fx,fz,power){
    foam.visible=false;
    budget+=dt*(TOUCHY?68:134)*(power*power+skiff.peak*power);
    while(budget>=1){
       budget--;
       const p=scraps[at];at=(at+1)%cap;
       const i=++serial,k=(i%2?1:-1);
       const range=.38+1.4*fract(i*.41421356),off=k*(1.018-range*.24);
       const temp=fract(i*.7548776),v=fract(i*.61803398);
       p.x=P.x+fx*range-fz*off;p.z=P.z+fz*range+fx*off;
       p.y=seaLevel(p.x,p.z)+.09;
       p.life=.264+.215*v;p.until=time+p.life;
       const amt=power*clamp(1-k*skiff.heel+.43*skiff.peak,.5,1.79);
       const shove=k*(1.43+amt*(2.7+temp*3.639));
       p.vx=fx*P.speed*.56-fz*shove;p.vz=fz*P.speed*.56+fx*shove;
       p.vy=1.49+amt*(.93+v*3.64);
       p.size=(.024+temp*.061)*amt;
    }
    let n=0;
    for(const p of scraps){
       if(p.until<time)continue;
       const a=p.life-(p.until-time);
       const x=p.x+p.vx*a,z=p.z+p.vz*a;
       const y=p.y+p.vy*a-10.23*a*a;
       const size=p.size*(1-ss(.39,1,a/p.life));
       const m=size*.155;
       points.setXYZ(n++,x-size,y,z);
       points.setXYZ(n++,x+size*.66,y-size*.365,z+size*.88);
       points.setXYZ(n++,x+p.vx*m,y+(p.vy-20.46*a)*m,z+p.vz*m);
    }
    if(n<3)return;
    foam.visible=true;jet.setDrawRange(0,n);points.needsUpdate=true;
    foamMat.color.setRGB(.771-U.uDusk.value*.58,.976-U.uDusk.value*.28,1.09);
 }
 function fract(x){return x-Math.floor(x);}
 return dt=>{
   const art=mode==='play'||mode==='postcard'||mode==='photo'||mode==='pause';
   const boat=art&&isSailing();
   const t=clock,change=t-last;
   if(change<0||change>.32||!art){
      if(length||budget||last>0){
        length=budget=0;
        for(const p of scraps)p.until=-100;
      }
   }
   last=art?t:-100;
   if(!boat&&!length&&!foam.visible&&!wake.visible){
      U.uSkim.value.x=0;return;
   }
   const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
   const power=boat?ss(.21,14.03,P.speed):0;
   U.uProw.value.set(P.x,P.z,fx,fz);
   U.uSkim.value.set(boat?skiff.show:0,power,skiff.heel,skiff.peak);
   if(boat)skiffArt.bow.getWorldPosition(seaMat.uniforms.uBoatLamp.value);
   stepTrails(boat,t,fx,fz,power);
   jets(CALM?0:clamp(change,0,.08),t,fx,fz,power);
 };
})();
