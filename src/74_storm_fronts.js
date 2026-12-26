/* A silk-screen warning at the exact cross section a front will hit.
   The geometry stays behind Tuck. Project its positions onto that plane
   along each ray from the eye, preserving edges on every field of view.
   The pale seam closes on the outer hem at the instant of impact. */
function stormWarnings(parent){
 const limit=18;
 const geo=new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2,2));
 const slot=name=>{
    const a=new THREE.InstancedBufferAttribute(new Float32Array(4*limit),4);
    a.setUsage(THREE.DynamicDrawUsage);geo.setAttribute(name,a);return a;
 };
 const band=slot('band'),tone=slot('tone'),stamp=slot('stamp');
 const eye=new THREE.Vector3();
 const mat=new THREE.ShaderMaterial({
    uniforms:{viewAt:{value:eye},small:{value:0}},
    transparent:true,depthWrite:false,side:THREE.FrontSide,forceSinglePass:true,
    vertexShader:`attribute vec4 band,tone,stamp;
    uniform vec3 viewAt;
    varying vec4 measure,ink;
    varying vec2 loc,point;
    void main(){
       float k=band.z;
       float r=tone.x;
       float radius=k<.5?band.w:k>4.5?band.w:k>2.5&&k<3.5?band.w+tone.y:34.;
       vec2 size=vec2(14.39,8.27);
       vec2 low=max(-size,band.xy-(radius+.94));
       vec2 high=min(size,band.xy+(radius+.94));
       point=mix(low,high,.5+.5*position.xy);
       vec2 p=point-band.xy;
       loc=vec2(p.x*cos(r)+p.y*sin(r),p.y*cos(r)-p.x*sin(r));
       measure=vec4(k,band.w,tone.y,tone.z);
       ink=stamp;
       vec3 v=vec3(point,0.);
       v+=(v-viewAt)*((k>4.5?1.86:2.06)/max(1.,viewAt.z));
       gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
    }`,
    fragmentShader:`varying vec4 measure,ink;
    varying vec2 loc,point;
    uniform float small;
    float line(float dist,float halfwidth,float px){
       return 1.-smoothstep(halfwidth,halfwidth+px,abs(dist));
    }
    void main(){
       float k=measure.x,w=measure.y,r=measure.z,count=measure.w;
       float age=ink.x,ready=ink.y;
       float px=clamp(length(fwidth(point))*.61,.014,.17);
       vec2 a=abs(loc);
       float arc=length(loc);
       float phase=atan(loc.y+.00014,loc.x+.00011);
       float d=arc-w,along=phase*w;
       if(k>.5&&k<2.5){
          d=k<1.5?a.y-w:r-a.y;
          along=loc.x;
       }else if(k>2.5&&k<4.5){
          d=k<3.5?abs(arc-r)-w:r-arc;
          along=phase*r;
       }
       if(d>.74+px)discard;
       // Small gaps in the hem show how quickly the interval is closing.
       float dash=1.-smoothstep(.313,.4,abs(fract(along*1.59-count*.24)-.5));
       float hurry=smoothstep(.22,.87,ready);
       float seal=1.-smoothstep(.043,.146,abs(count));
       float base=1.-smoothstep(-px,px,d);
       float edge=line(d,.042+.011*small+.02*seal,px);
       float offset=clamp(count/.91,0.,1.);
       float hem=line(d+.47*offset,.023+.014*small,px)*dash;
       float binding=line(d-.093,.047,px);
       float border=line(d+.109,.068,px);
       float glow=exp(-abs(d)*5.71);
       float design=abs(fract((point.x+.624*point.y)*.931)-.5);
       float thread=1.-smoothstep(.033,.034+px,design);
       vec2 outside=vec2(14.39,8.27)-abs(point);
       float cut=smoothstep(0.,.61,min(outside.x,outside.y));
       if(k>4.5){
          // A star's white seam remains open for the whole catch window.
          float catching=smoothstep(-.293,-.174,count)*(1.-smoothstep(.181,.32,count));
          vec3 warm=vec3(1.,.53,.035),mint=vec3(1.,.982,.55);
          float pulse=line(d+.724*max(-.04,offset),.031+.031*catching,px);
          float starSdf=pow(abs(loc.x)*2.91,.572)+pow(abs(loc.y)*1.817,.572);
          float glyph=1.-smoothstep(.878,1.09,starSdf);
          float rim=clamp(edge*.89+dash*border+.73*pulse+glyph,0.,1.);
          vec3 tint=mix(warm,mint,rim*.86);
          float under=line(d-.047,.134,px);
          float alpha=max(.105*base+.24*glow+rim,under*.745);
          tint=mix(tint,vec3(.41,.127,.012),under*(1.-rim)*.73);
          gl_FragColor=vec4(tint,min(1.,alpha)*age*cut);
       }else{
          float weight=.83+.17*hurry;
          float rim=clamp(edge+.82*hem,0.,1.);
          float alarm=smoothstep(.28,.93,ready);
          float fill=base*(.171+.177*alarm+.096*thread+.156*seal);
          vec3 scarlet=mix(vec3(.829,.008,.044),vec3(1.,.075,.019),hurry);
          vec3 warning=mix(scarlet,vec3(1.,.524,.071),seal*.6);
          vec3 chalk=mix(vec3(1.,.123,.046),vec3(1.,.782,.42),max(.146,alarm));
          float backing=clamp(binding+border,0.,1.);
          float soot=backing*(1.-rim)*.87;
          vec3 tint=mix(warning,vec3(.271,.004,.044),soot);
          tint=mix(tint,chalk,rim);
          float alpha=max(fill+.242*glow,rim);
          alpha=max(alpha,backing*.804);
          if(k<.5){
             float cross=max(line(loc.x-loc.y,.055,px),line(loc.x+loc.y,.055,px));
             float c=cross*(1.-smoothstep(.435,.502,arc));
             tint=mix(tint,chalk,c);
             alpha=max(alpha,c);
          }
          gl_FragColor=vec4(tint,min(1.,alpha)*age*cut*weight);
       }
       #include <colorspace_fragment>
    }`
 });
 const mesh=new THREE.Mesh(geo,mat);
 mesh.frustumCulled=false;mesh.renderOrder=11;parent.add(mesh);
 const type={dot:0,cut:1,door:2,ring:3,iris:4,star:5};
 return (q,on)=>{
    mesh.visible=on;
    if(!on)return;
    const t=q.t;
    parent.worldToLocal(eye.copy(camera.position));
    mat.uniforms.small.value=1-ss(345,779,innerHeight);
    let n=0;
    const paint=a=>{
       if(n>=limit||a.clear)return;
       const rem=a.at-t;
       const star=a.kind==='star';
       if(t<a.begin-.055||rem<(star?-.3:-.196))return;
       const age=ss(a.begin-.055,a.begin+.138,t)*(1-ss(star?.229:.061,star?.30:.196,-rem));
       const ready=1-sat((rem-.046)/1.06);
       band.setXYZW(n,a.x,a.y,type[a.kind],a.w);
       tone.setXYZW(n,scarAngle(a,t),a.gap,rem,a.id);
       stamp.setXYZW(n,age,ready,0,0);
       n++;
    };
    for(const a of q.incoming)paint(a);
    for(const a of q.stars)paint(a);
    mesh.visible=n>0;
    geo.instanceCount=n;
    band.needsUpdate=tone.needsUpdate=stamp.needsUpdate=true;
 };
}
