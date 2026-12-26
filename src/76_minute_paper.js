/* A wet print comes off the glass at each cut. Use arc length along
   the paper, not a time-based squeeze. Beyond pi*r it runs flat on
   the return side again. Only one outgoing colour buffer is retained. */
const minuteLeafSpan=81;
function minuteFold(){
 const c=new THREE.Camera(),stage=new THREE.Scene(),floor=new THREE.Scene();
 const size=new THREE.Vector2(),origin=new THREE.Vector2();
 const u={ink:{value:null},grain:{value:noiseTex},axis:{value:new THREE.Vector2()},
    aspect:{value:1},hinge:{value:0},radius:{value:.14},shade:{value:1}};
 const paper=new THREE.ShaderMaterial({
   side:THREE.DoubleSide,uniforms:u,
   vertexShader:`
    uniform vec2 axis;
    uniform float aspect,hinge,radius;
    varying vec2 coord;
    varying float arc,under;
    void main(){
       coord=uv;
       vec2 span=vec2(aspect,1.);
       vec2 p=span*(uv-.5);
       float k=dot(p,axis)-hinge;
       arc=clamp(k/radius,0.,3.14159265);
       float roll=radius*sin(arc)-max(0.,k-3.14159265*radius);
       float z=radius*(1.-cos(arc))+.032*max(0.,k-3.14159265*radius);
       p+=axis*(roll-max(0.,k));
       under=k/radius;
       gl_Position=vec4(2.*p/span,.6-z,1.-z*.27);
    }`,
   fragmentShader:`
    uniform sampler2D ink,grain;
    uniform float aspect;
    varying vec2 coord;
    varying float arc,under;
    void main(){
       float nx=sin(arc),nz=cos(arc);
       vec2 p=vec2(coord.x*aspect,coord.y);
       float fibre=texture2D(grain,p*vec2(2.43,3.86)).r-.5;
       vec3 col;
       if(gl_FrontFacing){
          col=texture2D(ink,coord).rgb;
          col*=1.-.23*exp(-abs(under+.23)*1.7);
          col+=.13*nx+.021*fibre*nx;
       }else{
          vec2 delta=min(coord,1.-coord)*vec2(aspect,1.);
          float edge=min(delta.x,delta.y);
          vec3 stock=vec3(1.,.934,.802)+.081*fibre;
          col=stock;
          vec2 t=vec2((p.x+.057*p.y)*.71,p.y);
          float rule=abs(fract(13.*t.y+.06*sin(t.x*27.))-.5);
          col-=vec3(.077,.036,.012)*(1.-smoothstep(.003,.021,rule));
          float band=fract((p.x+.67*p.y)*6.57);
          vec3 stripe=mix(vec3(.057,.32,.43),vec3(.883,.225,.143),step(.5,band));
          float k=step(edge,.036)*step(.085,fract(band*2.));
          col=mix(col,stripe,k);
          col=mix(col,vec3(.738,.422,.176),1.-smoothstep(.0004,.0025,abs(edge-.054)));
          col*=.982-.29*nx;
          col+=vec3(.072,.058,.03)*pow(nx,5.);
       }
       gl_FragColor=vec4(col,1.);
    }`
 });
 const shadow=new THREE.ShaderMaterial({
   transparent:true,depthTest:false,depthWrite:false,uniforms:u,
   vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy*2.,0.,1.);}`,
   fragmentShader:`
    uniform vec2 axis;
    uniform float aspect,hinge,radius,shade;
    varying vec2 coord;
    void main(){
       float pen=dot(axis,(coord-.5)*vec2(aspect,1.))-hinge-radius*.91;
       float k=.54*exp(-9.*max(0.,pen))*(1.-smoothstep(.07,.64,pen));
       gl_FragColor=vec4(.052,.096,.154,k*shade);
    }`
 });
 const leaf=new THREE.Mesh(new THREE.PlaneGeometry(1,1,160,44),paper);
 const dark=new THREE.Mesh(new THREE.PlaneGeometry(1,1),shadow);
 leaf.frustumCulled=dark.frustumCulled=false;
 stage.add(leaf);floor.add(dark);
 let w=0,h=0,key=-1;
 function take(id){
    renderer.getDrawingBufferSize(size);
    if(w!==size.x||h!==size.y||!u.ink.value){
       u.ink.value?.dispose();
       w=size.x;h=size.y;
       const tex=new THREE.FramebufferTexture(w,h);
       tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=false;
       u.ink.value=tex;
    }
    renderer.copyFramebufferToTexture(origin,u.ink.value);key=id;
 }
 function paint(id,t){
    if(id!==key||t<0||t>=1||CALM||!u.ink.value)return;
    const a=u.aspect.value=w/Math.max(1,h),dir=u.axis.value;
    const beta=(id%2?.161:-.209)+.105*Math.cos(t*3.21+id);
    dir.set(Math.cos(beta),Math.sin(beta)).normalize();
    const r=u.radius.value=Math.min(.123,a*.177)*(.86+.14*Math.sin(t*3.14));
    const edge=(Math.abs(dir.x*a)+Math.abs(dir.y))/2;
    u.hinge.value=lerp(edge+.012,-edge-r-.39,ss(-.09,1.02,t));
    u.shade.value=ss(1,.78,t);
    const clear=renderer.autoClear;
    try{
       renderer.autoClear=false;
       renderer.render(floor,c);renderer.clearDepth();renderer.render(stage,c);
    }finally{renderer.autoClear=clear;}
 }
 function clear(){
    u.ink.value?.dispose();u.ink.value=null;key=-1;
 }
 return {take,paint,clear,get key(){return key;}};
}
