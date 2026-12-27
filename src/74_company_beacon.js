/* The outline of a stamp pressed in midair. Set the inner face
   normal along the passenger route. The same marks work at night. */
function crewSignalHoop(city){
 const s=new CrewClay(),brass=0xf5a64b,pale=0xfff4c5;
 const col=city?0x069e96:0xdf4b23,ink=0x213653;
 const axis=[1,0,0],mid=[0,0,0];
 const knot=(t,r,h=0)=>[h,Math.cos(t)*r,Math.sin(t)*r];
 s.gilt(.634).hoop(mid,axis,1,.041,(i,j)=>i%16<5?ink:i%16<7?brass:col,96,6);
 s.gilt(1.889).hoop(mid,axis,.953,.013,pale,96,4);
 s.gilt(.876).hoop(mid,axis,1.066,.014,crewGold,96,4);
 for(let i=0;i<32;i++){
    const t=i*TAU/32;
    const a=knot(t-.028,.963),b=knot(t+.028,.963),c=knot(t,i%4?1.071:1.294);
    s.gilt(.964).tri(a,b,c,i%4?pale:brass);
    if(i%4)continue;
    const p=knot(t,1.017,.088),u=knot(t,1.017,-.088),h=knot(t,1.194),low=knot(t,.827);
    const l=knot(t-.116,1.022),r=knot(t+.116,1.022);
    for(const tip of [p,u]){
       s.gilt(.382).tri(l,h,tip,brass).tri(h,r,tip,crewFoil).tri(l,low,tip,col).tri(low,r,tip,ink);
    }
    s.gilt(2.419).jewel(0,c[1],c[2],.04,.04,.04,pale,8,3);
 }
 for(const d of [-1,1]){
    const p=(r,h,z=0)=>[z,h,r*d];
    for(let i=0;i<4;i++){
       const t=.114*i;
       const a=p(1.11,.226-t),b=p(1.137,.118-t);
       const c=p(1.774-.123*i,.521-t*.652),j=p(1.566-.088*i,.279-t*.863);
       const ridge=p(1.375-.039*i,.183-t,.047);
       s.gilt(.58).tri(a,b,ridge,col).tri(a,c,ridge,i===3?ink:pale)
          .tri(c,j,ridge,col).tri(b,j,ridge,brass);
    }
 }
 const mesh=new THREE.Mesh(crewClothGeometry(s,null),crewActorMat(col));
 mesh.name=city?'Bellwater light':'Quire light';
 return mesh;
}
function crewShowBeacon(v,q){
 const g=q.plane?.runway;
 if(!g){if(v.skyBell)v.skyBell.visible=false;return;}
 if(!v.skyBell){
    v.skyBell=crewSignalHoop(!g.city);
    v.sc.add(v.skyBell);
 }
 const bell=v.skyBell;
 bell.visible=true;
 bell.position.copy(g);bell.scale.setScalar(g.r);
 const a=crewLead(q);
 // Turn the entrance into the wind as the pilot comes round.
 bell.rotation.y=-Math.atan2(a.z-g.z,a.x-g.x);
}
function crewSignalCloud(v,q){
 const opacity=v.postCloud??crewSoundCloud(q);
 if(!opacity){
    if(v.soundCloud)v.soundCloud.visible=false;
    return;
 }
 if(!v.soundCloud){
    const mat=new THREE.ShaderMaterial({
       uniforms:{fogStep:{value:0},screen:{value:1},paper:{value:noiseTex}},
       transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
       vertexShader:`varying vec2 glass;
         void main(){
            glass=position.xy;
            gl_Position=vec4(glass,0.,1.);
         }`,
       fragmentShader:`uniform float fogStep,screen; uniform sampler2D paper;
         varying vec2 glass;
         void main(){
            vec2 p=glass*vec2(screen,1.)+vec2(.143,-.179);
            float r=length(p);
            vec2 u=p*(.793-.39*fogStep);
            vec4 clouds=texture2D(paper,u*.277+vec2(fogStep*.063,.33));
            vec4 detail=texture2D(paper,u*1.06+clouds.bg*.171);
            float flow=.784*clouds.a+.216*detail.g-.51;
            float a=smoothstep(.038,.898,fogStep+.34*flow+.161*(r-.7));
            vec3 sky=mix(vec3(.471,.599,.709),vec3(1.187,1.044,.854),clamp(.573+flow+.233*p.y,0.,1.));
            sky+=detail.b*.027;
            gl_FragColor=vec4(sky,mix(a*smoothstep(0.,.253,fogStep),1.,smoothstep(.85,1.,fogStep)));
            #include <colorspace_fragment>
         }`
    });
    const m=v.soundCloud=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat);
    m.renderOrder=10012;m.frustumCulled=false;m.name='Coastal mist';
    v.sc.add(m);
 }
 const m=v.soundCloud;
 m.visible=true;
 m.material.uniforms.fogStep.value=opacity;
 m.material.uniforms.screen.value=v.cam.aspect;
}
