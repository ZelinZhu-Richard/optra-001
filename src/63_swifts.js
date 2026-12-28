/* The Reply. One folded swift and one instanced draw for the whole sky.
   Positions and velocities come from the neighbour solver. The two creases
   in each wing flex on the GPU, out of phase with the shoulder. */
function swiftGeometry(){
 const pos=[],paper=[];
 function tri(a,b,c,ink=0,light=1){
    pos.push(...a,...b,...c);
    for(let i=0;i<3;i++)paper.push(ink,light);
 }
 const top=[.3,.149,0],nose=[.789,-.019,0],keel=[-.123,-.131,0];
 const back=[-.452,.085,0],chest=[.347,-.086,0];
 for(const s of [-1,1]){
    const neck=[.311,.03,s*.096],tail=[-.372,.012,s*.111];
    tri(nose,top,neck,.97,1.15);
    tri(nose,neck,chest,.68,.7);
    tri(top,neck,tail,.13,1.1);
    tri(top,tail,back,.81,.907);
    tri(neck,keel,tail,.88,.632);
    tri(neck,chest,keel,.4,.89);
    const fork=[-.906,.137,.381*s],split=[-.63,.032,.242*s];
    tri(keel,fork,tail,.95,.777);tri(split,back,tail,.09,1.24);
    tri(back,fork,split,.94,.95);
    // A scythe-shaped leading edge and two small flight feathers.
    const a=[.261,.044,.054*s],b=[.357,.138,.571*s],c=[-.293,.021,1.206*s];
    const d=[-.264,.009,.774*s],e=[-.291,-.053,.089*s],f=[-.052,.123,.551*s];
    const g=[-.246,-.03,.49*s],bar=[.221,.141,.75*s],tine=[-.306,.02,1.055*s];
    tri(a,b,f,.12,1.071);tri(a,f,e,.79,.844);tri(f,g,e,.36,.837);
    tri(b,bar,f,.79,1.076);
    tri(bar,c,f,.09,1.151);tri(f,c,tine,.96,.873);
    tri(f,tine,d,.97,.903);tri(f,d,g,.14,.937);
 }
 const g=new THREE.InstancedBufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('paper',new THREE.Float32BufferAttribute(paper,2));
 return g;
}
function swiftPrint(){
 const g=swiftGeometry(),capacity=swiftTotal+6;
 function attr(name){
    const a=new THREE.InstancedBufferAttribute(new Float32Array(capacity*4),4);
    a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(name,a);
    return a;
 }
 const p=attr('flight'),v=attr('bearing'),col=attr('plume'),gloss=attr('silk');
 const uniform={uSun:U.uSun,uMist:{value:new THREE.Color()},uNight:U.uDusk,uFar:{value:662}};
 const material=new THREE.ShaderMaterial({
   uniforms:uniform,side:THREE.DoubleSide,
   vertexShader:`
     attribute vec2 paper;
     attribute vec4 flight;
     attribute vec4 bearing;
     attribute vec4 plume;
     attribute vec4 silk;
     uniform vec3 uSun;
     uniform float uNight;
     varying vec3 colour;
     varying float depth;
     void main(){
       vec3 f=normalize(bearing.xyz+vec3(.00001,.00001,.00001));
       f.y=clamp(f.y,-.992,.992);
       vec3 right=normalize(vec3(-f.z,0.,f.x));
       f=normalize(f);
       vec3 up=cross(right,f);
       vec3 side=right*cos(bearing.w)-up*sin(bearing.w);
       up=cross(side,f);
       float w=abs(position.z);
       float dir=sign(position.z);
       float inner=max(0.,min(w,.57)-.11);
       float outer=max(0.,w-.57);
       float a=plume.w;
       float b=silk.y;
       float sweep=min(.11,w)+inner*cos(a)+outer*cos(b);
       float h=position.y+inner*sin(a)+outer*sin(b);
       float fold=silk.z*smoothstep(.16,.58,w);
       float x=position.x-fold*(inner*.44+outer*.75);
       h=mix(h,position.y*.75-.152*w,fold);
       sweep*=1.-fold*.881;
       vec3 pos=flight.xyz+flight.w*(f*x+side*dir*sweep+up*h);
       vec3 normal=normalize(up*max(.07,cos(a))-side*(dir*sin(a)));
       float light=.712+.29*max(0.,dot(normal,uSun))+.151*normal.y;
       vec3 base=mix(vec3(1.,.955,.809),plume.xyz,paper.x);
       float bright=silk.x;
       base=mix(base,vec3(1.,.842,.464),bright*.26);
       colour=base*(paper.y*light+bright*.38+.048*uNight)+vec3(.19,.137,.069)*bright;
       vec4 view=viewMatrix*vec4(pos,1.);
       depth=-view.z;
       gl_Position=projectionMatrix*view;
     }`,
   fragmentShader:`
     uniform vec3 uMist;
     uniform float uFar;
     varying float depth;
     varying vec3 colour;
     void main(){
       float m=smoothstep(186.,uFar,depth);
       gl_FragColor=vec4(mix(colour,uMist,m*.93),1.);
     }`
 });
 const mesh=new THREE.Mesh(g,material);
 mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
 let count=0;
 function write(x,y,z,size,dx,dy,dz,roll,ink,beat,glow=0,force=1,fold=0){
    const i=count++;
    p.setXYZW(i,x,y,z,size);
    v.setXYZW(i,dx,dy,dz,roll);
    col.setXYZW(i,ink.r,ink.g,ink.b,.147+.653*Math.sin(beat)*force);
    gloss.setXYZW(i,glow,-.138+.893*Math.sin(beat-.677)*force,fold,0);
 }
 function flush(){
    g.instanceCount=count;mesh.visible=!!count;
    if(!count)return;
    uniform.uMist.value.copy(scene.fog.color).convertLinearToSRGB();
    uniform.uFar.value=scene.fog.far;
    for(const a of [p,v,col,gloss]){
       a.clearUpdateRanges();a.addUpdateRange(0,count*4);a.needsUpdate=true;
    }
    count=0;
 }
 return {write,flush};
}
const flockInk=lostFlocks.map(q=>new THREE.Color(q.ink).convertLinearToSRGB());
const sableInk=new THREE.Color(.068,.171,.264);
const pinionGold=new THREE.Color(1,.584,.057);
const skySwifts=(()=>{
 const ink=swiftPrint();
 let mural=null;
 function fly(b){
    if(!b||b.relay||b.age<riseSpan-.58){
       if(mural)mural.update(null);
       swiftExposure(null);
       ink.flush();return;
    }
    if(!mural)mural=makeSwarm();
    mural.update(b);
    swiftExposure(b,mural);
    const t=b.age,emerge=ss(riseSpan-.58,riseSpan+1.77,t);
    const near=nearestSwift(b);
    for(const a of mural.list){
       const family=a.family,leader=b.leads[family],known=swiftWon(leader.flock);
       const dark=a.n%7===0||(known&&a.n%5===1&&!mural.twin);
       const k=dark?sableInk:flockInk[family];
       const shade=known?.08:near===leader?.21:0;
       const beat=a.phase+t*(5.8+2.15*a.factor);
       const force=CALM?.24:lerp(.97,.33,ss(-.66,.92,Math.sin(t*1.37+a.phase)));
       ink.write(a.x,a.y,a.z,emerge*a.size,a.dx,a.dy,a.dz,a.bank,k,beat,a.glow+shade,force);
    }
    for(const k of b.leads){
       if(swiftWon(k.flock))continue;
       const light=near===k?.84:.41;
       ink.write(k.x,k.y,k.z,emerge*6.11,k.vx,k.vy,k.vz,.236,pinionGold,t*4.76,light,CALM?.31:.93);
    }
    ink.flush();
 }
 return {fly,get swarm(){return mural;}};
})();
