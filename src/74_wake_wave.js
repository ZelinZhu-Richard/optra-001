/* A sheet of carbon curls back over itself like a breaking wave.
   Give the crest its own geometry. The underside catches amber light.
   Both edges are vertical planes through the actual safe boundaries. */
function wakePaper(parent){
 const mat=new THREE.ShaderMaterial({
    uniforms:{t:{value:0},span:{value:new THREE.Vector2()},curl:{value:new THREE.Vector3()}},
    side:THREE.DoubleSide,
    vertexShader:`
    uniform float t;
    uniform vec2 span;
    uniform vec3 curl;
    varying vec2 page;
    varying vec2 breaking;
    void main(){
       float u=uv.x,v=uv.y,edge=1.-4.*u*(1.-u);
       float x=mix(span.x,span.y,u),low=curl.y;
       float a=x*.86+t*2.61;
       float r=.66*sin(a)+.29*sin(1.872*a-4.321*t)+.19*cos(4.8*x-3.1*t);
       float rip=(.78+.133*r)*mix(1.13,.84,low);
       float k=clamp((v-.54)/.46,0.,1.);
       float angle=3.574*k;
       float root=min(1.,v/.54);
       float crest=.38*edge+.42*r+.188*sin(x*2.044-t*4.1);
       float top=mix(7.36+crest*1.532,4.084+.432*crest,low);
       float y=mix(-1.36,top,root)+rip*sin(angle);
       float z=curl.x+.42*r*v+3.87*pow(1.-root,3.)-rip*.46*root+1.48*rip*(1.-cos(angle));
       vec3 p=vec3(x,y*curl.z,z);
       page=vec2(x,v);
       breaking=vec2(r,crest);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
    uniform float t;
    uniform vec2 span;
    varying vec2 page;
    varying vec2 breaking;
    void main(){
       float x=page.x,v=page.y;
       float a=sin(1.83*x+v*8.7+2.61*t)+.37*cos(x*.93-v*8.5-2.72*t);
       float tooth=abs(fract(x*1.31+.314*a)-.5);
       if(v>.94+.119*tooth+.018*a)discard;
       float depth=smoothstep(.02,.68,v+.056*a);
       vec3 colour=mix(vec3(.011,.008,.049),vec3(.37,.005,.063),depth);
       float split=v+.027*a+.038*breaking.x;
       colour*=.85+.134*floor(2.47*sin(x*1.284+v*5.69+t*2.437));
       colour+=vec3(.14,.041,.064)*smoothstep(.484,.5,abs(fract(4.35*split)-.5));
       colour=mix(colour,vec3(.918,.017,.07),smoothstep(.548,.657,split));
       if(v>.68){
          float curlInk=.5+.5*sin(41.*v+1.3*a+breaking.y);
          colour=mix(vec3(.47,.004,.043),vec3(1.,.127,.061),curlInk);
          if(v>.862+.038*a)colour=mix(colour,vec3(1.,.648,.349),.742);
       }
       float seam=min(abs(x-span.x),abs(x-span.y));
       if(seam<.119)colour=vec3(.962,.012,.019);
       if(seam<.04)colour=vec3(1.,.528,.164);
       gl_FragColor=vec4(colour,1.);
       #include <colorspace_fragment>
    }`
 });
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1,88,26),mat);
 mesh.frustumCulled=false;parent.add(mesh);
 return mesh;
}
