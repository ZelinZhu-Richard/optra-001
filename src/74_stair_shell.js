/* The top of a scale has the same camber as stairFoot. Two adjacent
   scales share an entire moving cross section, even on a hairpin. */
function stairScale(kind){
 const s=new Sheet(false).at(0,0,0);
 const belly=0xf3bf65,foil=0xffbd33,pale=0xffffc1;
 const jade=0x087e75,glass=0x9ef1c5,ink=0x101f40;
 const launch=kind===1,edge=kind===2,bridge=kind===3;
 const sea=launch?0x22b8af:bridge?0xa83726:0x07485d;
 for(const d of [-1,1]){
    const p=(x,y,u)=>[d*x,y,-u];
    const strip=(x,y,r,h,c)=>s.quad(p(x,y,0),p(x,y,1),p(r,h,1),p(r,h,0),c);
    if(kind===4){
       strip(0,-3.24,2.411,-4.615,0x771c30);
       strip(2.411,-4.615,0,-6.66,0x290f24);
       strip(.29,-3.226,.394,-3.271,0xffb733);
       // Fold the torn ends shut. An open tube would expose the
       // underside of the next row as a false floor over the gap.
       for(const u of [0,1]){
          const tip=p(0,-3.546,u);
          const contour=[[0,-.002],[1.535,-.002],[2.95,-.002],[3.633,.017],[3.938,.004],
             [4.091,-.113],[4.327,-.664],[3.717,-3.484],[2.649,-5.012],[0,-6.326]];
          for(let j=1;j<contour.length;j++){
             const a=contour[j-1],b=contour[j];
             s.tri(tip,p(...a,u),p(...b,u),j%2?0x092745:0x103154);
          }
          const f=u?.984:.016;
          const fold=(x,y)=>p(x,y,f);
          s.quad(fold(0,-.038),fold(3.955,-.038),fold(3.98,-.204),fold(0,-.178),foil);
          s.tri(fold(0,-.263),fold(1.746,-.296),fold(0,-1.694),jade);
          s.tri(fold(1.936,-.314),fold(3.848,-.279),fold(2.856,-1.039),0x026973);
          const gem=(x,y)=>p(x,y,u?.973:.027);
          s.tri(gem(2.287,-.314),gem(3.426,-.279),gem(2.856,-.715),glass);
          s.tri(gem(0,-.365),gem(.498,-.994),gem(0,-1.51),d<0?pale:foil);
       }
       continue;
    }
    // An ivory keel, lacquered flank and a double line of foil.
    strip(0,-6.326,2.649,-5.012,belly);
    strip(2.649,-5.012,3.717,-3.484,0xd48e3b);
    strip(3.717,-3.484,4.327,-.664,0x10455e);
    strip(4.327,-.664,4.091,-.113,jade);
    strip(4.091,-.113,3.938,.004,foil);
    strip(3.938,.004,3.847,.022,pale);
    strip(3.847,.022,3.695,.018,ink);
    strip(3.695,.018,3.633,.017,foil);
    strip(3.633,.017,2.95,-.002,launch?0xe6a326:0x094257);
    strip(2.95,-.002,1.535,-.002,sea);
    strip(1.535,-.002,0,-.002,sea);
    const tip=p(0,.054,.14),end=p(0,.023,.988);
    const side=p(2.947,.023,.609),rib=p(1.538,.057,.35);
    const fill=launch?0x79f5da:bridge?0xf49035:d>0?0x106371:0x08756e;
    const lip=bridge?0xffe382:launch?0xf0ffc8:0x47c2a6;
    s.tri(tip,rib,end,fill).tri(rib,side,end,bridge?0xe4611b:launch?0x45d5c4:0x0c9586);
    const rim=p(1.57,.067,.266);
    s.quad(tip,rib,rim,p(0,.053,.044),lip).quad(rib,side,p(3.01,.037,.526),rim,lip);
    const eye=p(2.878,.047,.571),pearl=p(2.337,.043,.531);
    s.tri(eye,pearl,p(2.127,.05,.384),launch?foil:glass);
    s.tri(eye,pearl,p(2.314,.059,.644),launch?pale:jade);
    // A second pleat, dyed indigo under the spine.
    s.tri(p(1.717,.084,.419),p(.651,.062,.803),p(.551,.09,.319),launch?lip:bridge?0x9b2613:0x14566b);
    s.tri(p(.229,.078,.724),p(.195,.09,.476),p(1.206,.09,.389),launch?pale:lip);
    s.tri(p(2.985,.026,.52),p(3.256,.028,.251),p(3.572,.021,.728),launch?pale:glass);
    s.tri(p(3.256,.028,.251),p(3.546,.021,.152),p(3.572,.021,.728),launch?foil:jade);
    // The paired sails grow from the side, below the running line.
    const fin=p(6.412,.916,-.397),flare=p(5.24,.367,.234),joint=p(4.093,-.17,.958);
    const jaw=p(4.15,-.463,.003),wing=p(5.628,.589,.332),beak=p(6.62,1.037,-.591);
    s.tri(wing,joint,flare,0x209c91).tri(wing,fin,flare,0x70dbb0);
    s.tri(jaw,flare,joint,0x0f6169).tri(fin,flare,jaw,0x06435b);
    s.tri(wing,joint,p(4.152,.034,.842),edge?foil:glass);
    s.tri(beak,wing,fin,pale).tri(beak,p(5.541,.627,.123),fin,foil);
    s.tri(wing,p(5.01,.372,.501),joint,0xff9f20);
    s.tri(p(4.183,-1.866,.98),p(5.662,-.914,.353),p(4.14,-.781,.22),jade);
    s.tri(p(4.183,-1.866,.98),p(5.662,-.914,.353),p(5.16,-2.254,-.021),0x08566a);
    if(edge||launch){
       const claw=p(5.135,3.671,.44),foot=p(3.91,-.174,.309),knee=p(4.49,1.549,.613);
       const toe=p(4.552,-.297,.786),heel=p(4.088,-.185,.966);
       const shin=p(4.801,1.053,.417),ridge=p(4.068,.886,.893);
       s.quad(foot,knee,shin,toe,0x9d3413).tri(foot,heel,knee,0xdd6316);
       s.quad(heel,ridge,knee,toe,0xb64418).tri(heel,toe,ridge,0x882213);
       s.tri(knee,foot,p(4.021,.65,.458),foil);
       s.tri(knee,claw,shin,0xf87714).tri(shin,claw,ridge,0xd55c14);
       s.tri(knee,claw,ridge,pale).tri(heel,p(4.413,1.187,.886),ridge,foil);
    }
    if(launch||bridge){
       s.quad(p(0,.064,.861),p(1.26,.051,.29),p(1.26,.053,.113),p(0,.068,.577),pale);
       s.tri(p(0,.071,.577),p(1.26,.054,.113),p(0,.076,.413),foil);
    }else{
       s.tri(p(0,.054,.688),p(.218,.046,.429),p(0,.061,.265),d>0?foil:pale);
    }
 }
 return s;
}
function stairSlice(parent,kind,n){
 const geo=new THREE.InstancedBufferGeometry().copy(sheetGeo(stairScale(kind)));
 const columns=['lo','hi','sideA','sideB'].map(name=>{
    const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);
    a.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute(name,a);return a;
 });
 const mat=new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,
    uniforms:{stamp:{value:0},stepAt:{value:new THREE.Vector4()}},vertexShader:`
       attribute vec4 lo,hi,sideA,sideB;
       uniform float stamp;
       uniform vec4 stepAt;
       varying vec3 ink;
       varying vec3 shade;
       void main(){
          float f=-position.z;
          vec4 b=mix(lo,hi,f),v=mix(sideA,sideB,f);
          float lane=position.x;
          shade=vec3((vec2(b.w,lane)-stepAt.xy)*vec2(1.,1.27)*stepAt.z,stepAt.w);
          float y=position.y-.023*lane*lane;
          float sail=clamp((abs(lane)-4.19)*.44,0.,1.);
          y+=sail*(.44+.531*sin(3.185*stamp-b.w*.336+sign(lane)));
          vec3 p=b.xyz+(lane*v.xyz+vec3(0.,y,0.))*v.w;
          float far=clamp(length(cameraPosition-p)/224.,0.,1.);
          float turn=dot(v.xz,vec2(-.82,.54));
          float gild=smoothstep(.51,1.,abs(turn));
          float hue=.86+.087*cos(b.w*.267)+.138*turn*sign(lane);
          vec3 lacquer=color*vec3(.811+.573*gild,1.,1.074-.224*gild)*hue;
          float rim=smoothstep(3.17,4.11,abs(lane));
          float beam=max(0.,cos(b.w*.56-stamp*5.4));
          float flash=beam*beam;
          flash*=flash;
          lacquer+=vec3(.51,.288,.056)*rim*flash*flash*.69;
          ink=mix(lacquer,vec3(.641,.77,.831),far*far*.639);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       }`,
    fragmentShader:`varying vec3 ink;
       varying vec3 shade;
       void main(){
          float contact=clamp(1.-dot(shade.xy,shade.xy),0.,1.);
          gl_FragColor=vec4(ink*(1.-shade.z*contact*contact),1.);
          #include <colorspace_fragment>
       }`});
 const mesh=new THREE.Mesh(geo,mat);parent.add(mesh);
 geo.instanceCount=0;mesh.frustumCulled=false;
 return {mesh,columns,kind,n};
}
function stairShell(root){
 const parts=[];
 const divide=(lo,hi,kind)=>{
    const n=Math.ceil((hi-lo)/2.173);
    for(let j=0;j<n;j++){
       const start=lerp(lo,hi,j/n),end=lerp(lo,hi,(j+1)/n);
       parts.push({start,end,kind:kind===0&&parts.length%8===0?2:kind});
    }
 };
 let start=0;
 for(let j=0;j<6;j++){
    const b=stairBells[j],near=b.at-b.half;
    divide(start,b.at-9.158,0);
    divide(b.at-9.158,near,1);
    start=b.at+b.half;
    parts.push({start:near,end:start,kind:4,i:j});
 }
 divide(start,stairHead,0);
 const bins=[0,1,2,3,4].map(kind=>stairSlice(root,kind,kind===3?6:parts.filter(b=>b.kind===kind).length));
 return {bins,parts};
}
function stairGrow(s,n){
 // The leading edge of the fold travels faster than a runner.
 return ss(s*.962,99+s*.962,n);
}
function stairPaintShell(shell,q,front,depart=0){
 const {bins,parts}=shell;
 const t=q.tick*STEP;
 for(const b of bins)b.mesh.geometry.instanceCount=0;
 const cross=(s,k,side,at,i)=>{
    const p=stairAxis(s,t);
    const close=depart?ss(0,1,depart-Math.min(.911,Math.abs(s-q.s)*.052)):0;
    at.setXYZW(i,p.x,p.y-4.271*close,p.z,s);
    side.setXYZW(i,p.dx,p.camber,p.dz,k*(1-close));
 };
 for(const a of parts){
    const head=stairGrow(a.start,q.tick);
    if(!head||a.start>=front)break;
    const bridge=a.i===q.next&&q.tries>=2&&(!q.slip||q.slip>139);
    const b=bins[bridge?3:a.kind],i=b.mesh.geometry.instanceCount++;
    const [lo,hi,left,right]=b.columns;
    cross(a.start,head,left,lo,i);
    const fold=bridge&&q.slip?ss(139,209,q.slip):1;
    const end=Math.min(front,lerp(a.start,a.end,fold));
    cross(end,stairGrow(end,q.tick),right,hi,i);
 }
 const lift=stairJump(q),contact=depart||q.slip?0:ss(73,stairMount,q.tick)*.74/(1+lift);
 for(const b of bins){
    b.mesh.visible=b.mesh.geometry.instanceCount>0;
    b.mesh.material.uniforms.stepAt.value.set(q.s-.069,q.x,1.038/(1+.281*lift),contact);
    b.mesh.material.uniforms.stamp.value=CALM?0:t;
    for(const a of b.columns)a.needsUpdate=true;
 }
}
