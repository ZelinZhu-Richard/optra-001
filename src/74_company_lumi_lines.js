/* Sweep an octagonal braid down each simulated line. Transport the
   section frame along the curve. A changing tangent near vertical
   must never spin the braid through half a turn. All eight share a
   buffer and a material. Omit the torn link from the index stream. */
function crewLumiLoom(v){
 const around=8,count=8*(CREW_CORD+1)*around,g=new THREE.BufferGeometry();
 const dynamic=(n,d)=>new THREE.BufferAttribute(new Float32Array(n*d),d).setUsage(THREE.DynamicDrawUsage);
 const pos=dynamic(count,3),ink=dynamic(count,3);
 g.setAttribute('position',pos);g.setAttribute('color',ink);
 const index=new THREE.BufferAttribute(new Uint16Array(8*CREW_CORD*around*6),1).setUsage(THREE.DynamicDrawUsage);
 g.setIndex(index);
 const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
 const guard=new THREE.Vector4();
 mat.onBeforeCompile=s=>{
    s.uniforms.cordEye={value:guard};
    s.vertexShader='varying vec3 toLine;\n'+s.vertexShader.replace('#include <project_vertex>',
       '#include <project_vertex>\n toLine=mvPosition.xyz;');
    s.fragmentShader='varying vec3 toLine; uniform vec4 cordEye;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float d=max(.001,-toLine.z);
    vec2 foot=(toLine.xy/d-cordEye.xy)*cordEye.z;
    float gate=length(foot*vec2(1.,.742))/max(cordEye.w,.001);
    float cover=smoothstep(.166,1.781,cordEye.z-d)*(1.-smoothstep(.59,1.31,gate));
    float veil=smoothstep(.721,2.979,d)*(1.-.969*cover);
    vec2 seed=floor(gl_FragCoord.xy*.71);
    if(veil<.999&&fract(52.982*fract(dot(seed,vec2(.06711056,.00583715))))>veil)discard;
    #include <opaque_fragment>`);
 };
 const mesh=new THREE.Mesh(g,mat);
 mesh.name='the-eight-moorings';mesh.frustumCulled=false;
 v.sc.add(mesh);
 v.live.push(()=>{mesh.removeFromParent();g.dispose();mat.dispose();});
 return {around,mesh,pos,ink,index,g,guard};
}
function crewLumiBraid(loom,q,m){
 const {around,mesh,pos,ink,index,g}=loom;
 mesh.visible=true;
 const side=crewV(),dir=crewV(),other=crewV(),right=crewV(1,0,0),tip=crewV(0,0,1);
 const light=crewV(-.219,.641,.764).normalize(),rim=new THREE.Color(),dark=new THREE.Color(),tone=new THREE.Color();
 let v=0,out=0;
 for(const l of m.lines){
    const o=crewFind(q,l.foe),loose=l.cut>=0,dt=q.t-l.start;
    const ward=q.field.pleat.wards[l.i>>1];
    const phase=m.pose.t*1.421+l.i*3.429;
    const active=!!o||m.mode==='letter'&&l.i<2;
    const focus=m.spring?.i===l.i;
    const hot=focus&&crewLumiGold(q,m);
    if(loose){
       rim.setHex(crewFoil);dark.setHex(ward.trim);
    }else if(active){
       rim.setHex(hot?0xffffcd:0xffd262);dark.setHex(focus?hot?0xf69213:0x17a59e:0xc5282f);
    }else{rim.setHex(0xdeaa77);dark.setHex(0x35355c);}
    const n=l.nodes;
    for(let i=0;i<=CREW_CORD;i++){
       const p=n[i],begin=i===l.cut+1;
       const a=begin||i===0?p:n[i-1],b=i===l.cut||i===CREW_CORD?p:n[i+1];
       dir.set(b.x-a.x,b.y-a.y,b.z-a.z);
       if(dir.lengthSq()<1e-9)dir.set(0,-1,0);else dir.normalize();
       if(i===0||begin)side.copy(Math.abs(dir.x)<.871?right:tip);
       if(Math.abs(dir.dot(side))>.999)side.copy(Math.abs(dir.x)<.871?right:tip);
       side.addScaledVector(dir,-dir.dot(side)).normalize();
       other.crossVectors(dir,side);
       const top=loose&&i<=l.cut,fade=top?1:loose?ss(87,7,dt):1;
       const pulse=.5+.5*Math.cos(phase*4.6-i*.921);
       const size=fade*(top?.137:active?.164:.093)*(1+.234*+!(i%3)+.321*l.thrum);
       const pulseAt=o?.plan?sat(o.plan.age/o.plan.wind):0;
       const mark=active&&o?.plan&&Math.abs(pulseAt*CREW_CORD-i)<1.41;
       const glow=active?.31+.63*l.thrum+.456*pulse+(mark?1.22:0):top?.61+.564*pulse:.009;
       const show=i!==0&&!begin&&fade>.0001;
       const off=v;
       for(let j=0;j<around;j++){
          const ang=TAU*j/around+.864*i+.119*Math.sin(phase);
          const ca=Math.cos(ang),sa=Math.sin(ang);
          const x=side.x*ca+other.x*sa,y=side.y*ca+other.y*sa,z=side.z*ca+other.z*sa;
          const lambert=sat(x*light.x+y*light.y+z*light.z);
          const h=(j%4===0?.723:.118)+.166*lambert;
          const w=(j%4===0?1.128:.989)*size;
          pos.setXYZ(v,p.x+w*x,p.y+w*y,p.z+w*z);
          tone.copy(dark).lerp(rim,h).multiplyScalar(.27+.471*lambert+glow);
          ink.setXYZ(v,tone.r,tone.g,tone.b);
          if(show){
             const r=off+(j+1)%around;
             index.array[out++]=v;index.array[out++]=r;index.array[out++]=v-around;
             index.array[out++]=r;index.array[out++]=r-around;index.array[out++]=v-around;
          }
          v++;
       }
    }
 }
 pos.needsUpdate=ink.needsUpdate=index.needsUpdate=true;
 g.setDrawRange(0,out);
}
