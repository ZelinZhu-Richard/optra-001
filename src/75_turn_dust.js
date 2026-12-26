/* Specks of paper take their three-dimensional positions from a
   repeating field. They drift in world space as the camera banks and
   turn into little rings of air as the light changes. */
function turnMotes(stage){
 const n=1638,seed=rng(9054);
 const aim=new Float32Array(n*4);
 for(let i=0;i<n;i++){
    aim[4*i]=seed();aim[4*i+1]=seed();aim[4*i+2]=seed();aim[4*i+3]=seed();
 }
 const g=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1,1));
 const data=new THREE.InstancedBufferAttribute(aim,4);
 g.setAttribute('drift',data);g.instanceCount=n;
 const m=new THREE.ShaderMaterial({
    uniforms:stage.u,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    vertexShader:letterAir+`
       attribute vec4 drift;
       varying vec2 pt;
       varying vec4 mote;
       void main(){
          float key=drift.w;
          float time=fNow*(.339+.661*key);
          vec3 v=vec3(sin(time*1.674+key*41.),cos(time*1.873+drift.x*11.),sin(time+key*5.));
          vec3 seed=drift.xyz+v*.01+time*vec3(.00412,.0063,-.00471);
          vec3 p=(fract(seed-fEye/178.)-.5)*178.;
          float d=length(p);
          float alpha=smoothstep(3.7,14.5,d)*(1.-smoothstep(49.,89.,d));
          float flare=.48+.433*sin(fNow*3.5+key*100.);
          vec3 c=mix(vec3(1.,.773,.415),vec3(.43,.889,1.),fSea);
          if(key>.873)c=mix(c,vec3(1.,.795,.359),.866);
          mote=vec4(c,alpha*(.33+.56*flare+.24*fSea));
          pt=2.*position.xy;
          vec4 u=viewMatrix*vec4(p+fEye,1.);
          float scale=mix(.049,.216,key*key)+d*.00173;
          u.xy+=position.xy*scale*(1.45+fSea*1.73);
          u.xy+=normalize(u.xy+vec2(.001))*position.y*scale*fGlide*2.;
          gl_Position=projectionMatrix*u;
       }`,
    fragmentShader:letterAir+`
       varying vec2 pt;varying vec4 mote;
       void main(){
          float r=length(pt);
          float dotty=pow(max(0.,1.-r),1.66);
          float ring=.65*exp(-86.*(r-.655)*(r-.655));
          float shape=mix(dotty,.64*dotty+ring*(.68-.4*pt.y),fSea);
          gl_FragColor=vec4(mote.rgb,shape*mote.a);
       }
    `
 });
 const flecks=new THREE.Mesh(g,m);
 flecks.renderOrder=10;flecks.frustumCulled=false;
 stage.scene.add(flecks);
 const splash=chaseInk(stage.scene,10,296,false,stage.lens);
 const halo=chaseGlows(stage.scene,11,128);
 const p=new THREE.Vector3(),b=new THREE.Vector3();
 const wave=t=>{
    const {fPool,fView}=stage.u;
    const a=fPool.value;
    flecks.visible=fView.value<.14&&!CALM;
    g.instanceCount=TOUCHY||Q.far<.81?776:n;
    splash.clear();halo.clear();
    if(a.w>.012&&!CALM){
       const d=a.y+TURN_SPAN;
       for(let j=0;j<226;j++){
          const u=(hash2(j,7112)+t*.94)%1;
          const dir=j*2.39996,spread=6+u*(7+16*hash2(j,111));
          const h=4*u*(1-u)*(6+18*hash2(j,112));
          const r=Math.cos(dir),k=Math.sin(dir);
          const x=a.x+spread*r,s=d+spread*k;
          const width=.052+.165*hash2(j,113);
          turnWorld(s,x,TURN_SKIN+h,p);
          turnWorld(s-.617*k,x-.617*r,TURN_SKIN+h-2.48*(.5-u),b);
          const alpha=a.w*4*u*(1-u);
          const c=j%3?0xfff7d6:0x7bffff;
          splash.line(p.x,p.y,p.z,b.x,b.y,b.z,width,.017,c,alpha,.25*alpha);
          if(j%3)halo.dot(p.x,p.y,p.z,1.89,c,alpha*.83);
       }
    }
    splash.finish();halo.finish();
 };
 return wave;
}
