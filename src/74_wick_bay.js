/* Painted hills behind the last pier. A layer of reflected paper lies
   between the camera and the hills, broken by the incoming tide. */
function wickEvening(v){
 const t=v.tide={value:0},light=v.sunrise={value:0};
 const shader=new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{paper:{value:noiseTex},time:t,morning:light},
    vertexShader:`varying vec3 arc;
    void main(){arc=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
    fragmentShader:`varying vec3 arc;
    uniform float time,morning;
    uniform sampler2D paper;
    float grain(vec2 p){return texture2D(paper,p).a;}
    void main(){
       vec3 d=normalize(arc);
       float a=atan(d.z,d.x),y=d.y;
       vec2 uv=vec2(.318309886*a,y);
       float p=grain(uv*.89)+.37*grain(uv*4.13),h=grain(uv*vec2(1.41,3.)+.0008*time);
       vec3 top=vec3(.007,.009,.048);
       vec3 middle=mix(vec3(.027,.113,.317),vec3(.247,.128,.391),morning);
       vec3 rim=mix(vec3(.267,.281,.522),vec3(.942,.386,.19),morning);
       vec3 c=mix(rim,middle,smoothstep(-.05,.336,y+.08*h));
       c=mix(c,top,smoothstep(.189,.8,y));
       float k=sin(7.*a+.063*time)+.65*sin(11.*a+.09*time);
       float curtain=y-.227+.037*k+.036*(h-.5);
       c+=vec3(.012,.38,.312)*(.3+.7*sin(117.*a+133.*y+.1*time)*sin(14.*a+.82*y))
          *exp(-13.*abs(curtain))*smoothstep(.13,.68,p);
       vec2 g=uv*vec2(219.,136.);float ph=fract(sin(dot(floor(g),vec2(78.23,31.7)))*43871.);
       c+=vec3(.857,.937,1.)*(1.-smoothstep(.02,.136,length(fract(g)-.5)))*step(.961,ph)*(.69+.3*cos(1.25*time+281.*ph));
       float r=distance(normalize(vec3(-.571,.26,-1.)),d);
       c+=vec3(.57,.36,.216)*exp(-r*10.);
       c=mix(c,vec3(1.,.897,.635),1.-smoothstep(.081,.083,r));
       for(int i=0;i<4;i++){
          float j=float(i);
          float edge=.089-.044*j+.064*sin(a*7.+j)+.056*sin(a*18.+j*3.3)+.064*p*h;
          vec3 band=mix(vec3(.014,.043,.129),rim,.354-.086*j);
          c=mix(c,band,1.-smoothstep(edge,edge+.0021,y));
       }
       gl_FragColor=vec4(c+.029*(grain(uv*6.89)-.5),1.);
       #include <colorspace_fragment>
    }`
 });
 const sky=new THREE.Mesh(new THREE.SphereGeometry(48,42,18),shader);
 sky.frustumCulled=false;sky.renderOrder=9;v.sc.add(sky);
 const water=new THREE.ShaderMaterial({
    uniforms:{paper:{value:noiseTex},time:t,morning:light},
    vertexShader:`varying vec3 pos;
    void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}`,
    fragmentShader:`varying vec3 pos;uniform sampler2D paper;uniform float time,morning;
    void main(){
       vec3 dir=normalize(pos-cameraPosition);
       vec2 p=pos.xz*vec2(.107,.56);
       float h=texture2D(paper,p+vec2(.008*time,.027*time)).a;
       float k=texture2D(paper,p*2.7+vec2(-.018*time,.093*time)).g;
       float wave=sin(14.*p.y+2.*h-1.65*time)+k*1.912;
       vec3 color=mix(vec3(.009,.05,.109),vec3(.003,.151,.196),h);
       color+=.152*smoothstep(2.643,2.854,wave)*vec3(.23,.81,.86);
       float edge=abs(dir.x-dir.z*.571+.153*(k-.51));
       float glint=1.-smoothstep(.001,.111,edge);
       color+=vec3(.966,.664,.292)*glint*smoothstep(1.421,2.548,wave);
       color=mix(color,vec3(.017,.053,.149)+morning*vec3(.078,.032,.021),.79*smoothstep(-.232,.02,dir.y));
       gl_FragColor=vec4(color,1.);
       #include <colorspace_fragment>
    }`
 });
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(221,202),water);
 sea.position.set(0,-1.79,-6.8);sea.rotation.x=-Math.PI/2;v.sc.add(sea);
}
function wickShores(v){
 const s=new CrewClay(),rnd=rng(3872);
 for(let i=0;i<13;i++){
    const x=i%2?-22-12*rnd():16+25*rnd(),z=9-54*rnd(),y=5.216*rnd()-.719;
    s.at(x,0,z);
    folioBank(s,folioOval(6+8*rnd(),3+4*rnd(),i),-2.13,y,0x226376,0x2b3751);
    for(let j=0;j<7;j++){
       const a=j*TAU/7,r=2+2*rnd();
       s.at(x+Math.cos(a)*r,y,z+Math.sin(a)*r,j*1.285);
       if(j%2)folioTree(s,1.6+3.2*rnd(),0x14526b);
       else folioHouse(s,.81+.68*rnd(),wickCream,wickRoyal);
    }
 }
 s.at(-7.3,0,-24);
 folioBank(s,folioOval(5.47,3.724,48),-2.23,-.184,0x336856,0x40547a);
 s.lathe([[-.194,1.34],[.718,1.101],[1.793,1.014],[2.918,.919],[3.951,.84],[5.003,.743],
   [5.146,1.138],[5.429,1.139],[5.52,.73],[6.736,.67],[6.854,.953],[7.697,.109]],12,
   (i,k)=>k===9?crewGold:k>5?wickRoyal:k%2?wickCream:wickWood);
 s.rod([0,7.696,0],[0,8.431,0],.079,.038,crewGold);
 for(let j=0;j<7;j++){
    const a=j*TAU/7;
    s.rod([.71*Math.cos(a),5.385,.71*Math.sin(a)],[.71*Math.cos(a),6.831,.71*Math.sin(a)],.041,.046,wickRoyal);
 }
 for(let i=0;i<5;i++){
    s.at(-10.1+i*1.45,-.196,-22.634+.77*rnd(),rnd()*2);
    folioTree(s,1.649+rnd()*1.316,0x174561);
 }
 folioSculpt(v,s,v.sc,false);
}
