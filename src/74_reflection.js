/* Project the live, bending map onto its reflection in the sea.
   The two surfaces use the same swell, depth field and tide clock. */
const drawMirror=(()=>{
 const level={value:0},intensity={value:0},beat={value:0};
 const project=`${glslSwell}
   uniform float water;
   varying vec2 coords;
   vec4 surface(vec2 p,float bias){
      float depth=-sounding(p);
      float k=smoothstep(166.,214.,length(p))*smoothstep(.16,5.3,depth)*uTideScale;
      float y=water+bias+swellAt(p).z*k;
      return projectionMatrix*viewMatrix*vec4(p.x,y,p.y,1.);
   }`;
 const uniform={...U,water:level,ink:intensity,perfect:beat,page:{value:pageTex}};
 const page=new THREE.Mesh(letter.mesh.geometry,new THREE.ShaderMaterial({
   uniforms:uniform,
   transparent:true,depthWrite:false,side:THREE.DoubleSide,
   vertexShader:project+`
      void main(){
         vec3 point=(modelMatrix*vec4(position,1.)).xyz;
         float h=max(.16,point.y-water);
         vec2 p=point.xz+clamp(h/(max(.43,cameraPosition.y-water)+h),0.,.458)*(cameraPosition.xz-point.xz);
         coords=uv;
         gl_Position=surface(p,.085);
      }`,
   fragmentShader:`varying vec2 coords;uniform sampler2D page;uniform float ink,perfect;
      void main(){
         vec3 m=texture2D(page,coords).rgb;
         float edge=1.-smoothstep(.005,.078,min(min(coords.x,1.-coords.x),min(coords.y,1.-coords.y)));
         vec3 colour=m*vec3(.45,.86,1.)+vec3(.08,.18,.33);
         gl_FragColor=vec4(mix(colour,mix(vec3(.5,.94,1.),vec3(1.,.93,.63),perfect),edge),ink*(.48+.41*edge));
      }`
 }));
 page.matrixAutoUpdate=false;page.frustumCulled=false;scene.add(page);
 const circles=[];
 for(let i=0;i<3;i++){
    const age={value:0},geo=new THREE.RingGeometry(.989-.046*i,1,96,1);
    const wave=new THREE.Mesh(geo,new THREE.ShaderMaterial({
       transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
       uniforms:{...uniform,age},
       vertexShader:project+`
          void main(){vec2 p=(modelMatrix*vec4(position.x,0.,position.y,1.)).xz;
            coords=position.xy;gl_Position=surface(p,.106);
          }`,
       fragmentShader:`varying vec2 coords;uniform float age,perfect;
          void main(){
             float arcs=.72+.28*sin(atan(coords.y,coords.x)*16.-age*13.);
             vec3 tint=mix(vec3(.17,.87,1.),vec3(1.,.97,.57),perfect);
             gl_FragColor=vec4(tint,arcs*(1.-age)*.91);
          }`
    }));
    wave.frustumCulled=false;scene.add(wave);circles.push({wave,age});
 }
 const shine=[0,1].map(()=>gleam(0xa0ffff,2,.72,letter.grp));
 const shade=gleam(0x9dfff7,8,.76);
 return t=>{
    const ok=knowsSkip()&&(mode==='play'||mode==='photo');
    const h=ok?mirrorHeight():Infinity;
    const origin=ok&&trip.wake;
    page.visible=Number.isFinite(h)&&letter.open>.05;
    if(page.visible){
       level.value=waterAt(P.x,P.z);
       intensity.value=letter.open*(.76+.21*ss(0,6,6.28-h));
       beat.value=+(h<=1.86);
       letter.mesh.updateWorldMatrix(true,false);
       page.matrix.copy(letter.mesh.matrixWorld);page.matrixWorldNeedsUpdate=true;
    }
    for(let j=0;j<2;j++){
       const a=shine[j];
       a.visible=!!(ok&&letter.grp.visible&&(page.visible||trip.reflection>.025));
       if(!a.visible)continue;
       const perfect=page.visible?h<=1.86:trip.skimming;
       const k=page.visible?ss(0,6.15,6.28-h):ss(.025,.81,trip.reflection);
       const attr=letter.mesh.geometry.attributes.position.array;
       const v=emberMargins.row[j][4];
       a.position.set(attr[v],attr[v+1]+.073,attr[v+2]);
       a.material.color.setHex(perfect?0xffe077:0x87f0ff);
       a.material.opacity=(.29+k*(perfect?.84:.42))*(CALM?.48:1);
       a.scale.setScalar(.98+k*(perfect?1.97:1.37));
    }
    const d=origin?clock-origin.t:3;
    const water=origin?waterAt(origin.x,origin.z):0;
    shade.visible=!!(origin&&d>=0&&d<.92&&!CALM);
    if(shade.visible){
       shade.position.set(origin.x,origin.y+.29,origin.z);
       shade.material.color.setHex(origin.perfect?0xffea76:0x91f6ff);
       shade.material.opacity=1.06*(1-ss(0,.92,d));
    }
    for(let j=0;j<3;j++){
       const {age,wave}=circles[j];
       const k=(d-j*.146)/1.85;
       wave.visible=!!(origin&&k>=0&&k<1&&(!CALM||j===0));
       if(!wave.visible)continue;
       age.value=k;beat.value=+origin.perfect;level.value=water;
       wave.position.set(origin.x,water,origin.z);
       wave.scale.setScalar(1.56+(origin.perfect?10.4:7.43)*k*(2-k));
    }
 };
})();
onMirror=o=>{
 if(!AC||muted)return;
 const pitch=o.perfect?587.33:440;
 tine(pitch,.075,.01,1.36);tine(pitch*2.01,.041,.17,1.29);
 noise(.453,.066,'bandpass',382,4160,.87,0);
};
