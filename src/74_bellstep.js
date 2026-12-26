/* One sheet for the sounding, shared across casts. The grid diagonal
   matches echoTravel. Give the outward ripples a second, broken edge.
   The return runs through the small brass compass at the courier's feet. */
const drawBellstep=(()=>{
 let mesh,sheet,positions,delay,sent;
 function make(){
    const g=new THREE.BufferGeometry();
    positions=new THREE.BufferAttribute(new Float32Array(bellN*3),3).setUsage(THREE.DynamicDrawUsage);
    delay=new THREE.BufferAttribute(new Float32Array(bellN),1).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position',positions);g.setAttribute('pathLength',delay);
    const ids=[];
    for(let j=0;j<bellSide-1;j++)for(let k=0;k<bellSide-1;k++){
       const a=j*bellSide+k;
       ids.push(a,a+bellSide,a+1,a+1,a+bellSide,a+bellSide+1);
    }
    g.setIndex(ids);
    sheet={radius:{value:0},gold:{value:0},power:{value:0},strike:{value:0},foot:{value:new THREE.Vector2()}};
    const mat=new THREE.ShaderMaterial({
       uniforms:sheet,transparent:true,side:THREE.DoubleSide,depthWrite:false,
       polygonOffset:true,polygonOffsetFactor:-1.5,polygonOffsetUnits:-1,
       vertexShader:`attribute float pathLength;
          varying float path;varying vec2 local;
          void main(){
             path=pathLength;local=position.xz;
             gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,
       fragmentShader:`uniform float radius,gold,power,strike;
          uniform vec2 foot;
          varying vec2 local;varying float path;
          float stroke(float x,float w){return 1.-smoothstep(w,w+clamp(fwidth(x),.022,.22),abs(x));}
          void main(){
             float d=path-radius;
             vec2 f=local-foot;
             float r=length(f);
             float a=atan(f.y,f.x+.00001);
             float notch=smoothstep(.45,.62,cos(a*12.));
             float dots=smoothstep(.05,.14,sin(4.*local.x+3.*local.y));
             float line=stroke(d,.077);
             float tail=stroke(d-mix(-.46,.46,gold),.024)*(.18+.63*dots);
             float band=(1.-smoothstep(.014,1.45,abs(d)))*.33;
             float crest=stroke(r-.77-.21*strike,.027)+notch*stroke(r-.923-.21*strike,.065);
             float rays=strike*(.63+.37*cos(a*8.))*(1.-smoothstep(.2,1.8,r));
             vec3 tint=mix(vec3(.024,.85,.989),vec3(.712,.986,.931),gold);
             tint=mix(tint,vec3(1.24,.446,.008),strike);
             tint=mix(tint,vec3(1.,1.,.763),clamp(.53*line+.2*tail+.78*rays,0.,1.));
             float ink=clamp(line+tail+band+crest*(.68+.32*strike)+rays*.62,0.,1.);
             gl_FragColor=vec4(tint,ink*power);
             #include <colorspace_fragment>
          }`
    });
    mat.forceSinglePass=true;
    mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=6;
    scene.add(mesh);
 }
 return live=>{
    const b=trip.chord;
    if(!live||!b?.field||!knowsBell()||b.tick>=bellReturn+bellLate){
       if(mesh)mesh.visible=false;
       sent=null;return;
    }
    if(!mesh)make();
    mesh.visible=true;
    if(sent!==b.field){
       sent=b.field;
       mesh.position.set(b.x,0,b.z);
       for(let i=0;i<bellN;i++){
          positions.setXYZ(i,(i%bellSide-bellCentre)*bellPitch,sent.height[i]+.09,
             (Math.floor(i/bellSide)-bellCentre)*bellPitch);
       }
       delay.array.set(sent.distance);delay.needsUpdate=positions.needsUpdate=true;
    }
    const t=b.tick;
    sheet.radius.value=Math.max(0,Math.min(t,bellReturn-t)*bellSpeed/120);
    sheet.power.value=ss(bellReturn+bellLate,bellReturn,t)*(b.spent?.38:1);
    sheet.gold.value=ss(bellReturn*.5-4,bellReturn*.5+5,t);
    sheet.foot.value.set(P.x-b.x,P.z-b.z);
    sheet.strike.value=bellInTune(bellPhase())?1:0;
 };
})();
