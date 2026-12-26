/* Wingtip vortices. Lay the ink down at the moving corner, let it drift
   in the ocean breeze, then roll it off the edge into two lighter threads.
   A tapped wingbeat is visible behind the whole 140 metre span. */
const skySilk=(()=>{
 const count=73,period=1/36,life=(count-2)*period;
 const strips=6,g=new THREE.BufferGeometry(),quads=(count-1)*strips;
 const pos=new Float32Array(count*strips*6),pigment=new Float32Array(count*strips*8);
 const ids=new Uint16Array(quads*6);
 const lanes=Array.from({length:strips},(_,j)=>{
    const side=j<3?-1:1,band=j%3;
    const edge=paperBird.byName[side===-1?'port3':'starboard3'];
    const base=new THREE.Color(side===-1?0x55e3c0:0xff7849),gold=new THREE.Color(0xffe5ad);
    let v=j*count*2;
    for(let i=0;i<count;i++){
       const t=i/(count-1),ink=base.clone().lerp(gold,band===0?t*.97:.96);
       const alpha=(band===0?.712:.6)*(1-ss(.18,1,t));
       for(let k=0;k<2;k++)pigment.set([ink.r,ink.g,ink.b,alpha],(v+k)*4);
       if(i<count-1)ids.set([v,v+1,v+2,v+1,v+3,v+2],(j*(count-1)+i)*6);
       v+=2;
    }
    return {edge,side,band,head:0,length:0,list:Array.from({length:count},()=>({x:0,y:0,z:0,t:0,k:0})),a:{},b:{}};
 });
 const location=new THREE.BufferAttribute(pos,3);
 location.setUsage(THREE.DynamicDrawUsage);
 g.setAttribute('position',location);
 g.setAttribute('color',new THREE.BufferAttribute(pigment,4));
 g.setIndex(new THREE.BufferAttribute(ids,1));
 const silk=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,
    transparent:true,vertexColors:true,depthWrite:false,toneMapped:false}));
 silk.frustumCulled=false;silk.visible=false;silk.renderOrder=4;scene.add(silk);
 let before=-8,instance=null;
 return function(b){
    silk.visible=!!b&&!CALM&&b.age>2.08;
    if(!silk.visible){instance=null;return;}
    const t=b.age;
    if(instance!==b||t-before>life||t<before){
       instance=b;before=-8;
       for(const q of lanes)q.length=0;
    }
    const record=t-before>=period;
    if(record)before=t;
    let at=0;
    for(const lane of lanes){
      const {edge,side,band,list}=lane,u=band===0?1:band===1?.977:.896;
      const v=(edge.sweep*u+side*lerp(edge.b0,edge.b1,u)*(band===0?.79:band===1?.519:.962));
      const origin=sheetSpot(edge,edge.span*u,0,v,lane.a);
      if(record){
         lane.head=(lane.head+count-1)%count;lane.length=Math.min(count,lane.length+1);
         const k=list[lane.head];
         k.x=origin.x;k.y=origin.y;k.z=origin.z;k.t=t;k.k=b.burst;
      }
      for(let i=0;i<count;i++){
         const k=i===0?origin:list[(lane.head+Math.min(lane.length-1,i-1))%count];
         const age=i===0?0:t-k.t,spin=age*3.71+band*1.993;
         const curve=(band===0?2.76:3.8)*ss(0,1.88,age);
         const curl=Math.cos(spin)*curve;
         const x=k.x+SKY.dx*SKY.u*age*.6+edge.ax*curl;
         const y=k.y+curve*Math.sin(spin)-age*1.65;
         const z=k.z+SKY.dz*SKY.u*age*.6+edge.az*curl;
         const r=(band===0?.352:.145)*(1+1.43*(i===0?b.burst:k.k))*(1-ss(.01,life,age));
         const dx=.78*edge.ax*r,dy=r*(.48+.19*Math.cos(spin)),dz=.78*edge.az*r;
         pos[at++]=x-dx;pos[at++]=y-dy;pos[at++]=z-dz;
         pos[at++]=x+dx;pos[at++]=y+dy;pos[at++]=z+dz;
      }
    }
    location.needsUpdate=true;
 };
})();
