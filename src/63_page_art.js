/* Two envelopes with the centre cut away. The narrow cut faces, stamp
   perforations and paper vanes are modelled on both sides of each rim. */
function framePaper(blue){
 const root=new THREE.Group(),s=new Sheet(false);
 const ink=blue?0x13778c:0xc54826,bright=blue?0x5bdeca:0xff8c52;
 const dark=blue?0x173a57:0x753539,cream=0xffefc8,gilt=0xe5a044;
 const w=facingHalf,h=facingTop,b=facingBevel;
 function line(a,b,t,d,z,col,side=col){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    const x=-dy*t*.5/len,y=dx*t*.5/len;
    const q=[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]];
    s.at(0,0,z).slab(q,d,col,side);
 }
 for(const k of [-1,1]){
    const border=[[w+.19,-1.12],[w+.19,h-b+.078],[w-b+.078,h+.19],[-.01,h+.19]];
    for(let j=1;j<border.length;j++){
       const [x0,y0]=border[j-1],[x1,y1]=border[j];
       const d=Math.hypot(x1-x0,y1-y0),x=(x1-x0)/d,y=(y1-y0)/d;
       const at=(u,r)=>[k*(x0+d*u*x+y*r),y0+d*u*y-x*r];
       line(at(0,0),at(1,0),.38,.32,0,ink,dark);
       for(const side of [-1,1]){
          line(at(0,-.163),at(1,-.163),.048,.024,side*.172,cream);
          line(at(0,.187),at(1,.187),.039,.023,side*.172,gilt);
          const span=Math.max(2,Math.round(d/.49));
          for(let n=0;n<span;n++){
             const u=(n+.5)/span;
             const a=at(u-.31/span,-.097),v=at(u+.01/span,.107),
                   f=at(u+.34/span,.107),c=at(u+.02/span,-.097);
             const vec=p=>[p[0],p[1],side*.166];
             s.at(0,0,0).quad(vec(a),vec(v),vec(f),vec(c),n%2?cream:bright);
             const u0=at(u,.24);
             s.box(u0[0],u0[1],side*.107,.083,.086,.09,cream);
          }
       }
    }
    s.at(0,0,0);
    s.box(k*(w+.19),.01,0,.49,1.35,.49,dark,gilt);
    for(const y of [.39,.56,h-b-.015])s.box(k*(w+.19),y,0,.533,.081,.53,gilt,cream);
    for(const sign of [-1,1]){
       const vec=(x,y,z)=>[k*x,y,sign*z];
       const m=vec(w+.2,h-b+.08,.314),p=vec(w-.125,h-.884,.166);
       s.tri(p,m,vec(w+.664,h-.912,.15),cream)
        .tri(m,vec(w+.664,h-.912,.15),vec(w+.628,h-.416,.201),bright)
        .tri(m,vec(w+.628,h-.416,.201),vec(w+.79,h+.435,.098),gilt)
        .tri(p,m,vec(w+.79,h+.435,.098),ink);
       const n=vec(w+.32,h-.53,.184),l=vec(w-b,h+.225,.162);
       s.tri(n,l,vec(w+.14,h+.177,.44),cream)
        .tri(n,vec(w+.14,h+.177,.44),vec(w+.57,h+.61,.15),bright)
        .tri(l,vec(w+.14,h+.177,.44),vec(w+.57,h+.61,.15),ink);
    }
 }
 // A stamped envelope clasp. Front and back read from the player's side.
 for(const side of [-1,1]){
    for(const k of [-1,1]){
       const vec=(x,y,z)=>[k*x,h+y,side*z];
       s.tri(vec(.4,.15,.21),vec(1.64,.775,.22),vec(1.12,.28,.31),gilt)
        .tri(vec(.4,.15,.21),vec(1.12,.28,.31),vec(1.32,.126,.25),cream)
        .tri(vec(.28,.02,.205),vec(1.377,.35,.26),vec(.881,-.035,.26),bright);
    }
    s.at(0,h+.19,side*.21,side<0?Math.PI:0);
    s.slab([[-.6,0],[0,.64],[.6,0],[0,-.64]],.134,ink,gilt);
    s.at(0,h+.19,side*.31,side<0?Math.PI:0);
    s.box(0,0,0,.65,.415,.046,cream);
    s.tri([-.316,.18,.025],[0,-.15,.037],[.316,.18,.025],gilt)
       .tri([-.31,.198,.036],[0,-.097,.044],[.31,.198,.036],0xfff6dc);
    s.box(0,-.032,.057,.093,.104,.051,ink);
 }
 const surround=model(s,{crease:.17,extra:'glow+=.215*c;'},root);
 surround.castShadow=false;
 const glow=gleam(bright,2.12,.51,root);glow.position.set(0,h+.27,0);
 const ribbons=[];
 for(const k of [-1,1]){
    const p=new Sheet(false);
    for(let i=0;i<9;i++){
       const u=i/9,v=(i+1)/9;
       const pt=(h,x)=>[x*(.117-.037*h)+h*.09,-h*1.64,Math.sin(h*8.42)*.065];
       p.quad(pt(u,-1),pt(v,-1),pt(v,1),pt(u,1),i===1||i===7?cream:i%2?ink:bright);
    }
    const pennant=model(p,{crease:.105,extra:'glow+=.17*c;'},root);
    pennant.castShadow=false;pennant.position.set(k*(w+.58),h-.816,0);
    ribbons.push(pennant);
 }
 const film=new THREE.ShaderMaterial({
    uniforms:{viewPage:{value:null},rect:{value:new THREE.Vector4()},lit:{value:0},
       ink:{value:new THREE.Color(bright)},t:{value:0}},
    side:THREE.DoubleSide,
    vertexShader:`varying vec4 projected;varying vec2 vP;
      void main(){vP=position.xy;projected=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position=projected;}`,
    fragmentShader:`uniform sampler2D viewPage;
      uniform vec4 rect;uniform vec3 ink;uniform float lit,t;
      varying vec4 projected;varying vec2 vP;
      void main(){
         vec2 uv=(projected.xy/projected.w-rect.xy)/rect.zw;
         float edge=min(3.28-abs(vP.x),min(6.48-vP.y,(8.73-vP.y-abs(vP.x))*.7071));
         float rim=1.-smoothstep(.0,.097,edge);
         float wash=1.-smoothstep(0.,.43,edge);
         vec3 view=texture2D(viewPage,clamp(uv,.0005,.9995)).rgb;
         vec3 linen=mix(vec3(.11,.16,.245),ink,.42+.08*sin(8.*vP.x+5.*vP.y+t));
         vec3 col=mix(linen,view,lit);
         col+=ink*(.094*wash+.69*rim)+vec3(.61,.448,.19)*rim*rim;
         gl_FragColor=vec4(col,1.);
         #include <colorspace_fragment>
      }`
 });
 const aperture=new THREE.BufferGeometry();
 const vertices=new THREE.BufferAttribute(new Float32Array(18),3);
 aperture.setAttribute('position',vertices);aperture.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);
 const window=new THREE.Mesh(aperture,film);window.frustumCulled=false;root.add(window);
 const mark=new THREE.Group();root.add(mark);mark.position.y=2.46;
 const emblem=new Sheet(false);
 for(const side of [-1,1]){
    emblem.at(0,0,side*.067,side===1?0:Math.PI);
    emblem.box(0,0,0,1.04,.72,.091,cream,gilt);
    emblem.tri([-.51,.35,.05],[0,-.184,.071],[.51,.35,.05],bright)
       .tri([-.51,.35,.061],[0,-.112,.093],[.51,.35,.061],ink);
    emblem.box(0,-.076,.092,.129,.151,.064,gilt);
 }
 model(emblem,{crease:.16},mark).castShadow=false;
 let last=null;
 function place(f,linked,t){
    if(f!==last){
       root.position.set(f.x,f.y,f.z);root.rotation.y=f.yaw;last=f;
       const pts=pageCutout(f.sky);
       for(const [i,[x,y]]of pts.entries())vertices.setXYZ(i,x,y,0);
       vertices.needsUpdate=true;
       aperture.computeBoundingSphere();
    }
    film.uniforms.t.value=t;
    window.visible=linked;mark.visible=!linked;
    mark.position.y=2.46+.13*Math.sin(t*2.12);
    mark.rotation.y=.48*Math.sin(t*1.07);
    glow.material.opacity=.51+.11*Math.cos(t*3);
    for(const [i,flag]of ribbons.entries()){
       flag.rotation.z=(i?1:-1)*.121+Math.sin(t*2+i)*.07;
       flag.rotation.x=.29*Math.cos(t*2.56+i);
    }
 }
 return {root,film,window,place,target:null,eye:new THREE.PerspectiveCamera()};
}
