/* A quill leaves two hairlines at the point and a wash behind the vanes.
   Follow the actual stroke, including a turning body and changes in reach.
   Stored poses belong to this one drawing. They never enter a duel tape. */
function courtRibbon(parent){
 const count=46,geo=new THREE.BufferGeometry(),tri=[];
 const pos=new THREE.BufferAttribute(new Float32Array(6*count),3);
 const tex=new THREE.BufferAttribute(new Float32Array(4*count),2);
 for(let i=1;i<count;i++){
    const k=i*2;
    tri.push(k-2,k-1,k,k,k-1,k+1);
 }
 geo.setAttribute('position',pos);geo.setAttribute('uv',tex);geo.setIndex(tri);
 const paper=new THREE.ShaderMaterial({
    uniforms:{uTone:{value:new THREE.Color(0xffae29)}},
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`varying vec2 v;
       void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform vec3 uTone;
       float fibre(float r,float w,float aa){
          return 1.-smoothstep(max(0.,w-aa),w+aa,abs(r));
       }
       void main(){
          float t=clamp(v.x,0.,1.),life=1.-t;
          float width=.03+.97*life*life;
          float z=(1.-v.y)/width;
          float aa=clamp(fwidth(v.y)*.586,.003,.075);
          float ray=fibre(1.-v.y-.026*width,.024*width,aa);
          float nib=fibre(1.-v.y-.149*width,.012*width,aa);
          float line=fibre(1.-v.y-.431*width,.016*width,aa);
          float edge=smoothstep(.49,.89,v.y);
          float wash=(1.-smoothstep(.15,.82,z))*(.25+.25*edge);
          float slit=fibre(1.-v.y-.082*width,.022*width,aa);
          vec3 stain=mix(.28*uTone*uTone,uTone,smoothstep(.07,.49,z));
          stain=mix(stain,vec3(1.,.95,.704),ray+.61*nib);
          float alpha=max(max(ray,.76*nib),max(.62*line,wash*(1.-slit)));
          gl_FragColor=vec4(stain,alpha*smoothstep(.013,.74,life));
          #include <colorspace_fragment>
       }`
 });
 paper.forceSinglePass=true;
 const mesh=new THREE.Mesh(geo,paper);parent.add(mesh);
 mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=15;
 const origin=new THREE.Vector3(),scale=new THREE.Vector3(),turn=new THREE.Quaternion();
 const from=new THREE.Quaternion();
 const basis=new THREE.Matrix4(),point=new THREE.Vector3(),rotation=new THREE.Quaternion();
 const rows=Array.from({length:count},()=>({a:new THREE.Vector3(),b:new THREE.Vector3(),at:0}));
 let head=0,size=0,start=-1,last=-1,life=.148,stroke='';
 const clear=()=>{size=0;mesh.visible=false;stroke='';last=-1;};
 function draw(blade,t,live,hue,key,age){
    if(CALM){clear();return;}
    const next=t-age;
    if(t<last||t-last>.205||live&&(stroke!==key||Math.abs(next-start)>.002||t-last>.102))clear();
    if(live&&t>last){
       paper.uniforms.uTone.value.setHex(hue);
       life=key==='finish'||key==='heavy'?.188:.148;
       blade.updateWorldMatrix(true,false);
       basis.copy(parent.matrixWorld).invert().multiply(blade.matrixWorld);
       basis.decompose(origin,turn,scale);
       // Interpolating the two corners separately slices straight through
       // the centre of a fast cut at low frame rates. Sweep the whole blade.
       const steps=size?Math.ceil(Math.max(1,(t-last)*120,rotation.angleTo(turn)/.215)):1;
       const old=rows[head],oldScale=size?old.scale:scale.x;
       from.copy(rotation);
       for(let i=1;i<=steps;i++){
          const u=i/steps;
          head=(head+1)%count;size=Math.min(size+1,count);
          const e=rows[head],length=e.scale=lerp(oldScale,scale.x,u);
          e.at=i===steps?t:lerp(last,t,u);
          rotation.slerpQuaternions(from,turn,u);
          e.a.lerpVectors(old.a,origin,u);
          e.b.copy(e.a).add(point.set(.16,.013,-1.91).multiplyScalar(length).applyQuaternion(rotation));
       }
       stroke=key;start=next;last=t;
    }
    for(let j=0;j<size;j++){
       const {a,b,at}=rows[(head+count-j)%count],k=(t-at)/life;
       if(k>1){size=j;break;}
       pos.setXYZ(2*j,a.x,a.y,a.z);pos.setXYZ(2*j+1,b.x,b.y,b.z);
       tex.setXY(2*j,k,0);tex.setXY(2*j+1,k,1);
    }
    mesh.visible=size>1;
    geo.setDrawRange(0,Math.max(0,size-1)*6);
    pos.needsUpdate=tex.needsUpdate=true;
 }
 return {mesh,clear,sample:draw};
}
