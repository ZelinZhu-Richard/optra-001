/* Keep the silhouettes of the Night Library until the rider arrives.
   One fold target retracts the spires and rigging into the lintels.
   The same geometry feeds the depth pass and the lit pass. */
// A round cutout in the paper between the lens and the rider. Project
// each fragment into the rider's plane, so the opening stays the size
// of the coat on a close jump and in the wide view. The contact page
// behind the boots, the shadows and the solid roofs do not change.
const roofMask=`
uniform vec3 uBoot,uHat;
void clearRoof(vec3 v){
   if(v.z>=uBoot.z)return;
   vec2 line=uHat.xy-uBoot.xy;
   vec2 off=v.xy*(uBoot.z/max(.01,v.z))-uBoot.xy;
   float along=clamp(dot(off,line)/max(dot(line,line),.001),0.,1.);
   float depth=mix(uBoot.z,uHat.z,along)-v.z;
   float edge=length(off-line*along);
   float cut=smoothstep(.07,.48,depth)*(1.-smoothstep(.54,1.19,edge));
   if(cut>0.&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))<cut)discard;
}`;
function roofShutters(){
 const sections=new Map(),pieces=[];
 const uniforms={uBoot:{value:new THREE.Vector3()},uHat:{value:new THREE.Vector3()}};
 return {
    uniforms,fragment:roofMask,cut:'clearRoof(vViewPosition);',
    sight(p,at,lens){
       const low=uniforms.uBoot.value,high=uniforms.uHat.value;
       if(p.tick<roofMount-32||p.launch>39){low.z=-1;return;}
       low.copy(at);low.y+=.464;
       high.copy(at);high.y+=1.557;
       for(const q of [low,high])q.applyMatrix4(lens.matrixWorldInverse).negate();
       high.x*=low.z/high.z;high.y*=low.z/high.z;
    },
    mark(sheets,y,x,z){
       const from=sheets.map(s=>s.p.length/3);
       return ()=>{
          sheets.forEach((s,i)=>{
             if(!sections.has(s))sections.set(s,[]);
             sections.get(s).push([from[i],s.p.length/3,y,x,z]);
          });
       };
    },
    bind(sheet,mesh){
       const list=sections.get(sheet);
       if(!list)return;
       const g=mesh.geometry;
       const pos=g.attributes.position.clone();
       for(const [from,end,y,x,z] of list){
          for(let i=from;i<end;i++){
             pos.setY(i,y+(pos.getY(i)-y)*.004);
             if(x===undefined)continue;
             pos.setX(i,lerp(x,pos.getX(i),.708));
             pos.setZ(i,lerp(z,pos.getZ(i),.708));
          }
       }
       g.morphAttributes.position=[pos];
       mesh.updateMorphTargets();
       pieces.push(mesh);
    },
    fold(k){
       for(const m of pieces)m.morphTargetInfluences[0]=k;
    }
 };
}

const roofRed=0xc93b22,roofGold=0xffb822,roofNavy=0x0b2c5a,roofMint=0x028686;
function roofCover(parent,a,d,lofts){
 const s=new Sheet(false),col=[roofRed,roofNavy,roofMint,0x91314e][a.ink];
 const r=a.r,b=a.d,x=r*.499*d;
 const paper=d>0?0xffedc5:0xffe4a6;
 s.box(x,-.226,0,r+.051,.118,b*2+.044,col,roofGold);
 s.box(x,-.111,0,r*.966,.177,b*2-.121,0xdb923c,paper);
 // A slight curl over the fore edge, with the binder's two gold rules.
 for(const side of [-1,1]){
    s.box(x,-.169,b*.967*side,r*.929,.021,.018,0xffd94f);
    s.box(x,-.116,b*.967*side,r*.929,.023,.018,0xffeab3);
    s.box(x,-.003,b*.868*side,r*.837,.018,.031,col);
    s.box(x,-.006,b*.814*side,r*.837,.021,.014,col);
 }
 s.box(d*r*.064,-.011,0,r*.103,.028,b*1.943,0xdba84e);
 s.box(d*.043,-.006,0,.095,.046,b*2+.119,col);
 s.box(d*r*.922,-.005,0,.022,.013,b*1.73,col);
 const quad=(u,z,w,l,c,h=.007)=>{
    const p=(i,k)=>[d*r*i,h,b*k];
    s.quad(p(u,z),p(u+w,z),p(u+w,z+l),p(u,z+l),c);
 };
 // Typeset the left page and illuminate the right. A narrow bookmark
 // hangs over the near edge so the hinges read even from the ground.
 if(d>0){
    const tint=a.ink%2?roofRed:roofNavy;
    for(let i=0;i<13;i++){
       if(i===5||i===10)continue;
       const u=i<2?.397:.178;
       const len=(.866-u)*(.63+.37*hash2(a.id*17+i,718));
       quad(u,.64-.109*i,len,.024,i%5?tint:0xd87625);
    }
    quad(.176,.509,.168,.207,roofRed);quad(.23,.541,.052,.157,roofGold,.017);
    s.box(.22,-.003,-b*.922,.171,.031,b*.308,roofRed);
    const p=(u,h,z)=>[.22+u,h,-b-z];
    s.quad(p(-.087,-.008,.136),p(.087,-.008,.136),p(.077,-.584,.147),p(-.099,-.631,.147),roofRed);
    s.tri(p(-.099,-.631,.147),p(.077,-.584,.147),p(-.009,-.368,.154),roofGold);
 }else{
    const centre=0x224579;
    const m=(u,v,h=.009)=>[d*r*(u+.506),h,b*(v+.026)];
    const point=(i,r,h)=>m(Math.sin(i*TAU/16)*r,Math.cos(i*TAU/16)*r,h);
    for(let i=0;i<16;i++){
       s.quad(point(i,.288,.012),point(i+1,.288,.012),point(i+1,.261,.012),point(i,.261,.012),col);
       const ray=k=>point(k,k%2?.069:k%4?.183:.281,.023);
       s.tri(m(0,0,.024),ray(i),ray(i+1),i%2?centre:roofRed);
    }
    for(const side of [-1,1])for(let j=0;j<3;j++){
       const length=.379+.223*Math.sin(1.013+j);
       quad(.511-length/2,side*(.423+.111*j),length,.027,centre);
    }
 }
 const m=model(s,{crease:.075,fragment:lofts.fragment,extra:'glow+=c*.117;'+lofts.cut},parent);
 Object.assign(m.material.userData.u,lofts.uniforms);
 return m;
}
function roofBindings(root,lofts){
 return roofBooks.slice(0,15).map(a=>{
    const base=branch(root,a.x,a.y,a.z);
    const sides=[roofCover(base,a,-1,lofts),roofCover(base,a,1,lofts)];
    return {base,sides,a};
 });
}
function roofFold(v,p){
 const k=p.tick/roofMount;
 const u=ss(.145,.556,k)*ss(.647,.326,p.launch/roofLand);
 v.lofts.fold(u);
 for(const {base,sides,a} of v.books){
    const t=ss(.411,.899,k-.078*a.z/19)*ss(.433,.05,p.launch/roofLand);
    base.visible=t>0;
    if(!base.visible)continue;
    const hop=p.runner.last===a.id?p.runner.gather/24:0;
    const hinge=1.462*(1-t)+(CALM?0:.084*Math.sin(hop*Math.PI));
    base.scale.setScalar(.001+.999*ss(0,.481,t));
    sides[0].rotation.z=-hinge;
    sides[1].rotation.z=hinge;
 }
}
