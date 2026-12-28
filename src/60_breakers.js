/* The ocean is a continuous sheet under the camera. Dense folds at the
   centre grade into distant haze. A uniform grid in world space at the bow
   keeps the hull and the painted surface in phase when the camera moves. */
// The ordinary tide shader follows the eye in XZ. When all four
// corner rays point along the same Z half-axis, the opposite half is
// behind the camera at every depth. Keep a whole extra row at the seam.
function tideRows(renderer,scene,lens,geometry,material){
 const count=geometry.index.count,row=geometry.userData.rowIndices;
 if(material===seaMat&&lens.isPerspectiveCamera){
    const p=lens.projectionMatrix.elements,m=lens.matrixWorld.elements;
    const spread=Math.abs(m[2]/p[0])+Math.abs(m[6]/p[5]);
    if(!p[8]&&!p[9]&&Math.abs(m[10])>spread+.001){
       const half=count/2;
       geometry.setDrawRange(m[10]>0?0:half-row,half+row);
       return;
    }
 }
 geometry.setDrawRange(0,count);
}
function seaGeometry(){
 const n=TOUCHY?62:78,inner=TOUCHY?27:41,spacing=TOUCHY?1.56:1.017;
 const knots=[];
 for(let j=-n;j<=n;j++){
   const a=Math.abs(j),f=Math.max(a-inner,0)/(n-inner);
   knots.push(Math.sign(j)*(a*spacing+97*f*f+1240*f**5));
 }
 const vertices=[],indices=[],width=knots.length;
 for(let j=0;j<width;j++)for(let i=0;i<width;i++){
    const k=vertices.length/3;
    vertices.push(knots[i],0,knots[j]);
    if(j>0&&i>0)indices.push(k-width-1,k-1,k,k-width-1,k,k-width);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.setIndex(indices);g.computeBoundingSphere();
 g.userData.rowIndices=6*(width-1);return g;
}
const glslSwell=`
 uniform float uTideClock,uTideScale;
 uniform sampler2D uDepth,uReef;
 float sounding(vec2 p){
   vec2 uv=(p+${HALF.toFixed(1)}+${(CELL/2).toFixed(2)})/${(NV*CELL).toFixed(2)};
   float ocean=texture2D(uReef,p/1024.+.5).r*17.-13.5;
   float local=texture2D(uDepth,uv).r;
   return mix(ocean,local,step(abs(p.x),${HALF.toFixed(1)})*step(abs(p.y),${HALF.toFixed(1)}));
 }
 vec3 swellAt(vec2 p){
   vec3 sum=vec3(0.);
   ${oceanSwell.map(([x,z,f,a,b])=>'{'+'vec2 q=vec2('+x.toFixed(4)+','+z.toFixed(4)+'); float angle=dot(q,p)-'+f.toFixed(4)+'*uTideClock+'+b.toFixed(3)+'; sum+=vec3(q*cos(angle),sin(angle))*'+a.toFixed(4)+';}').join('\n   ')}
   return sum;
 }`;
const tideShader=`
 varying vec3 vW;
 varying vec4 vSwell;
 ${glslSwell}
 void main(){
   vec4 w=modelMatrix*vec4(position,1.);
   vec2 p=w.xz+cameraPosition.xz;
   float range=length(position.xz);
   float depth=-sounding(p);
   float k=smoothstep(166.,214.,length(p))*smoothstep(.16,5.3,depth)*uTideScale;
   k*=1.-smoothstep(64.,172.,range);
   vSwell=vec4(swellAt(p)*k,k);
   w.xz=p;w.y+=vSwell.z;
   vW=w.xyz;
   gl_Position=projectionMatrix*viewMatrix*w;
 }`;
const saltLight=`
 // Angular glints on the crest of each swell and irregular ribbons of surf.
 float salt=smoothstep(157.,188.,length(vW.xz));
 float detail=1.-smoothstep(.23,2.5,px);
 vec2 surf=vW.xz;
 float streak=texture2D(uNoise,surf*vec2(.021,.132)+vec2(.011,.105)*uTime).g;
 float ripple=texture2D(uNoise,surf*vec2(.076,.21)-vec2(.031,.071)*uTime).r;
 float breakLine=vSwell.z+(rip-.5)*.16+(streak-.5)*.17;
 float tip=smoothstep(.262,.316,breakLine)*smoothstep(.49,.66,streak)*detail;
 float thread=1.-smoothstep(.01,.031+.051*px,abs(breakLine-.261));
 float roll=dep*.74+sin(n1*6.+uTime*1.28)*.18+uTime*.48+n2*.56;
 float margin=fract(roll);
 float lace=1.-smoothstep(.018,.092+.036*px,abs(margin-.143));
 float foamPattern=smoothstep(.336,.59,n1*.47+streak*.30+ripple*.23);
 lace*=smoothstep(.12,.41,dep)*(1.-smoothstep(1.,3.78,dep))*foamPattern;
 vec2 grainSlope=vec2(n2-.5,rip-.5)*vec2(.127,.287)+vec2(ripple-.5,streak-.5)*.127;
 vec2 slope=grainSlope-vSwell.xy;
 vec3 normal=normalize(vec3(slope.x,1.,slope.y));
 vec3 view=reflect(-V,normal);
 float flicker=pow(clamp(dot(normal,H),0.,1.),111.);
 float wash=pow(1.-clamp(dot(V,normal),0.,1.),3.);
 vec3 reflectSky=mix(uSky0,uSky1,smoothstep(.0,.35,view.y));
 vec3 blue=vec3(.005,.066,.138)+vec3(.004,.103,.118)*(streak*.41+n1*.27+.18);
 vec3 deep=blue*mix(vec3(1.,1.24,1.2),vec3(.33,.39,.6),uDusk);
 vec3 water=mix(lit,deep,smoothstep(2.3,10.4,dep)*.94);
 water=mix(water,reflectSky,.083+.27*wash);
 float facets=step(.47,grainSlope.y+vSwell.y+n1);
 water*=.935+facets*.091+vSwell.z*.21;
 water+=uSunCol*(.18*flicker+smoothstep(.47,.76,flicker)*1.38+smoothstep(.87,.93,flicker)*.53)*(1.-uDusk*.69);
 vec3 pearl=mix(vec3(.79,.97,.94),vec3(.15,.61,.82),uDusk);
 water+=pearl*(.087*wv+.34*thread*foamPattern*detail+.45*tip)*smoothstep(.68,3.,dep);
 water=mix(water,pearl,clamp(tip*.52+lace*.72*detail,0.,.85));
 // A soft keel shadow, lantern reflection and two sharp bow curls in
 // the plane of the water. They travel over the swell with the hull.
 if(uSkim.x>.02&&distance(vW.xz,uProw.xy)<8.1){
    vec2 delta=vW.xz-uProw.xy;
    vec2 f=uProw.zw;
    float fore=dot(delta,f);
    float side=dot(delta,vec2(-f.y,f.x));
    float knot=length(vec2(side,(fore-.48)*.44));
    float lean=side+.31*uSkim.z;
    float edge=knot+.064*(rip-.5)+vSwell.z*.25;
    float shadow=1.-smoothstep(.97,1.66,edge);
    float amber=length(vec2(lean-.82,(fore-1.41)*.77));
    float lamp=1.-smoothstep(.07,.87,amber+.21*(streak-.5));
    float swash=fract(edge*.96-uTime*.64);
    float rippleLine=(1.-smoothstep(.006,.043+.032*px,abs(swash-.51)))*(1.-smoothstep(.99,2.71,edge));
    float foam=1.-smoothstep(.022,.134+uSkim.y*.21,abs(edge-.895));
    float back=2.62-fore;
    float bow=abs(lean)-.252-.37*clamp(back,0.,7.);
    float purl=abs(bow+sin(back*3.02-8.*uTime)*.042+(rip-.5)*.176);
    float gap=smoothstep(-.01,.59,back)*(1.-smoothstep(2.4,7.13,back));
    float fringe=gap*(1.-smoothstep(.025,.26+max(0.,back)*.093,purl))*uSkim.y;
    float light=mix(.61,1.,foamPattern)*(.48*foam+.48*rippleLine+.92*fringe);
    light+=gap*uSkim.y*(1.-smoothstep(.028,.072+px*.06,purl))*.33;
    vec3 tone=water*(1.-shadow*.62)+lamp*vec3(.65,.289,.048)*(.24+uDusk*.64);
    tone=mix(tone,pearl,clamp(light,0.,1.));
    water=mix(water,tone,uSkim.x);
 }
 lit=mix(lit,water,salt);
`;

const shoreFront=`
uniform float uTideClock,uTideScale;
float beachWash(vec2 p) {
 float a=uTideClock;
 float coast=smoothstep(136.,176.,length(p));
 float wave=.5+.5*sin(dot(p,vec2(.133,.092))+a*1.27+.56*sin(a*.66-p.y*.35));
 float h=.291+.052*cos(a*.42+dot(p,vec2(.34,-.33)));
 return coast*(.009+h*(.61+.42*uTideScale)*wave*wave);
}
`;
