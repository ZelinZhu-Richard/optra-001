/* The gate is a line of festival flags between two floating lanterns.
   One geometry per detail, shared by all twelve gates, including at night. */
function lanternSpar(){
 const s=new Sheet(false),red=0xdc3317,pale=0xffedc1,dk=0x462d39,ochre=0xd37a1e,gilt=0xffb51f;
 s.ring(8,.71,-1.6,1.6,-.19,dk,0x22405b).ring(8,1.6,-.19,1.49,.63,red,0xb8291a,.06);
 s.ring(8,1.55,.57,1.57,.76,gilt,ochre).ring(8,1.57,.76,.96,1.22,red,0x881d16);
 s.ring(8,.96,1.22,.38,1.31,dk,0x603333);
 s.ring(7,.253,1.15,.16,14.66,0x361e2c,0x8d4920);
 for(let i=0;i<3;i++){
    const h=1.46+i*2.19;
    s.ring(6,.286,h,.286,h+.773,i===1?red:pale).ring(6,.297,h+.773,.281,h+1.24,gilt,ochre);
 }
 // A ribbed paper lantern, with two distinct wax rims.
 for(const h of [3.29,11.98]){
   s.ring(8,.321,h-.95,.638,h-.84,dk).ring(8,.621,h-.84,.625,h-.716,gilt,ochre);
   for(let i=0;i<5;i++){
     const r=j=>.565+.469*Math.sin(Math.PI*j/5);
     s.ring(8,r(i),h-.716+i*.33,r(i+1),h-.716+(i+1)*.33,
       i<2?0xff9820:0xffc746,i<2?0xff7516:0xffaa37,.12);
   }
   s.ring(8,.634,h+.929,.645,h+1.07,dk).ring(8,.71,h+1.07,.241,h+1.19,ochre,gilt);
 }
 s.ring(6,.174,14.03,.44,14.43,ochre,gilt).ring(6,.44,14.43,.017,15.18,gilt,pale);
 // The swallowtail points into the course. The yarn on its long side
 // is broken into facets so that the breeze can run through it.
 for(let i=0;i<8;i++){
   const edge=(j,top)=>{
     const u=j/8;
     const h=top?10.489-u*.685:6.435-u*1.97;
     return [.12+2.079*u,h,.161*Math.sin(4*u)];
   };
   const a=edge(i,1),b=edge(i+1,1),c=edge(i+1,0),d=edge(i,0);
   s.quad(a,b,c,d,i===0?gilt:i===7?pale:i%2?red:0xcd3119);
 }
 const v=[.15,6.36,.1],w=[2.21,4.48,-.15];
 s.tri(v,w,[.06,4.94,.09],0xad2613);
 s.tri([.08,10.64,0],[.08,11.61,0],[4.295,9.74,-.33],gilt);
 s.tri([.08,11.61,0],[3.30,11.24,.14],[4.295,9.74,-.33],red);
 for(let side of [-1,1]){
   const z=side*.232;
   s.tri([.48,6.09,z],[2.68,7.21,z],[.48,8.61,z],pale);
   s.tri([.43,6.638,z*1.04],[1.576,7.223,z*1.04],[.43,8.064,z*1.04],red);
 }
 return s;
}
function festivalLine(){
 const s=new Sheet(false);
 const n=16;
 const rope=i=>{
   const x=2*i/n-1;
   return [11.34*x,11.68+1.96*x*x,.23*(1-x*x)];
 };
 for(let i=0;i<n;i++){
    const a=rope(i),b=rope(i+1);
    spar(s,a,b,.048,0x81331d,0xffc352);
    const c=rope(i+.5);c[1]-=i%2?.95:1.47;c[2]-=.16+.22*Math.cos(2*i);
    s.tri(a,b,c,[0xffad28,0xffecbf,0xde2d15,0xf6b427][i%4]);
 }
 s.ring(6,.071,9.22,.071,11.74,0xe0a224);
 for(const d of [-1,1]){
    const z=d*.145;
    s.quad([0,11.09,z],[1.317,9.62,z],[0,8.32,z],[-1.317,9.62,z],0xffc92e);
    s.quad([0,10.77,2*z],[.995,9.64,2*z],[0,8.665,2*z],[-.995,9.64,2*z],0xb93413);
    s.tri([-.62,9.91,3*z],[.62,9.91,3*z],[0,9.22,3*z],0xfff0b0);
 }
 return s;
}
function sealInFlight(){
 const s=new Sheet(false);
 s.at(0,0,0,0,TAU*.25);
 s.ring(12,1.37,-.17,1.37,.174,0xc06422,0x9d2c0e).ring(12,1.37,.174,1.23,.264,0xffb82f,0xf7940d);
 for(const d of [-1,1]){
   s.disc(12,1.262,.246*d,0xef5419,d);
   formHoop(s,12,1.305,.21*d,.112,.144,seaGold,0xffd128);
   const y=d*.408;
   s.quad([-.917,y,-.632],[.917,y,-.632],[.917,y,.637],[-.917,y,.637],0xffea9d);
   s.tri([-.941,y*1.02,-.64],[.941,y*1.02,-.64],[0,y*1.02,.32],0xb83915);
   s.tri([-.941,y*1.04,-.63],[.941,y*1.04,-.63],[0,y*1.04,.082],0xfffbc9);
 }
 s.m=null;
 for(let j=0;j<3;j++){
   const y=.715-.441*j;
   for(const d of [1,-1]){
      const x=(3.29-j*.267)*d;
      s.tri([1.2*d,y+.211,0],[x,y+.56,-.16],[1.58*d,y-.26,.13],j===1?0xffbf2c:0xffe492);
      s.tri([1.578*d,y-.26,.13],[x,y+.56,-.16],[(2.21-j*.127)*d,y-.056,-.24],0xf5760e);
   }
 }
 return s;
}
const drawRegatta=(()=>{
 const warm=0xffd047,cream=0xfff4bf;
 const size=bellCourse.length;
 const wave=`float l=smoothstep(.29,3.65,abs(position.x))*step(4.92,position.y);
   transformed.z+=l*.54*sin(.9*position.x+position.y*.71+uTime*3.+aFx.w);
   transformed.y+=l*.21*sin(uTime*5.+position.x*1.87+aFx.w);`;
 const extra=`float lit=smoothstep(.41,.82,vFx.z);
   vec3 unlit=mix(vec3(.015,.143,.223),vec3(.25,.73,.77),c.g+c.b*.55);
   unlit=mix(unlit,c,.39*step(.37,c.g));
   c=mix(unlit,c,lit);
   glow+=c*vec3(.295,.189,.081)*lit;`;
 const poles=flock(lanternSpar(),size*2,{crease:.31,shadow:false,wave,extra});
 const cords=flock(festivalLine(),size,{crease:.37,shadow:false,extra});
 const medals=flock(sealInFlight(),3,{crease:.14,shadow:false,extra:'glow+=c*.48;'});
 const tick=new Sheet(false);
 for(let d of [-1,1]){
    tick.quad([0,.093,-.714],[d*.84,.01,.141],[d*.78,.01,.611],[0,.078,.028],d>0?warm:cream);
    tick.tri([0,.083,.183],[d*.277,.022,.481],[0,.04,.647],0xff8d16);
 }
 const path=flock(tick,12,{shadow:false,crease:.12,extra:'glow+=c*.91;'});
 const gateGlow=[gleam(0xff7f1a,6.6,.72),gleam(0xff7f1a,6.6,.72),gleam(0xffb42b,9.87,.56)];
 const all=[poles,cords,medals,path];
 const gates=bellCourse.map(()=>({}));
 const rot=(x,y,z)=>Q4.setFromEuler(E3.set(x,y,z,'YXZ'));
 const step=(m,x,y,z,yaw,k,light,r=0,pitch=0,sy=k)=>{
    const i=m.count++;m.fx.setXYZW(i,0,0,light,i*3.428);
    setInst(m,i,x,y,z,rot(pitch,yaw,r),k,sy);
 };
 return t=>{
   const p=passage,active=p?.id==='bell'&&p.stage==='run';
   for(const m of all)m.visible=active;
   for(const l of gateGlow)l.visible=false;
   if(!active)return;
   for(const m of all)m.count=0;
   const time=p.elapsed;
   for(let i=Math.max(0,p.stamp-1);i<size;i++){
     const current=i===p.stamp,last=i===p.stamp-1;
     const pi=bellCourse[i],a=bellGate(i,time,gates[i]);
     const near=mode==='tideCut'||Math.hypot(camera.position.x-a.x,camera.position.z-a.z)<137;
     if(!near&&i>p.stamp+2||last&&p.flash<.078)continue;
     const clear=last?1-ss(.11,.85,p.flash):0;
     const glow=current?.94:last?.74:.015;
     const edge=a.r+.421+clear*6.4;
     for(const d of [-1,1]){
        const x=a.x-pi.dz*edge*d,z=a.z+pi.dx*edge*d,y=seaLevel(x,z);
        const lean=CALM?0:d*.029*Math.sin(t*1.9+i*3);
        step(poles,x,y-.15-2.26*clear,z,a.yaw+(d>0?Math.PI:0),1-.73*clear,glow,lean+.58*clear);
        if(current){
           const l=gateGlow[d>0?1:0];l.visible=true;
           l.position.set(x,y+3.12,z);
        }
     }
     // Lift the yarn clear of the chase camera as the skiff passes.
     step(cords,a.x,a.y-.116+clear*17.1,a.z,a.yaw,edge/11.34,glow,0,0,1);
     if(a.medal&&!last){
        const y=a.y+3.84+(CALM?0:Math.sin(t*3.75)*.22);
        step(medals,a.x,y,a.z,a.yaw+(CALM?0:.48*Math.sin(t*2.44)),1,current?.46:.13);
        if(current){
           gateGlow[2].visible=true;gateGlow[2].position.set(a.x,y,a.z);
        }
     }
   }
   const prev=p.stamp?gates[p.stamp-1]:p.from,next=gates[p.stamp];
   const dx=next.x-prev.x,dz=next.z-prev.z,yaw=Math.atan2(-dx,-dz);
   for(let j=0;j<11;j++){
      const f=(j+.5)/11.64;
      const x=prev.x+f*dx,z=prev.z+f*dz;
      const crest=CALM?.62:ss(0,.7,Math.cos(f*4.72-t*4.74));
      step(path,x,seaLevel(x,z)+.13,z,yaw,.64+crest*.47,.067+.26*crest);
   }
   for(const m of all){
      m.visible=m.count>0;m.instanceMatrix.needsUpdate=m.fx.needsUpdate=true;
   }
 };
})();
