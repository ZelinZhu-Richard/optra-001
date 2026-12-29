/* Vermilion, the dragon who draws the Lantern Line.
   Length runs along +X, height along +Y. The last coordinate is
   measured from the centre of the carriage towards its right side. */
const vermInk={
  sumac:0x6c2032,ox:0x92202a,red:0xd4281e,scarlet:0xf44918,peach:0xff7941,
  gold:0xffb528,light:0xffe996,honey:0xc46111,dark:0x42192c,rose:0xf76955,
  navy:0x152442,black:0x151629,plum:0x3b1c3e,indigo:0x2b3360,
  pine:0x10474a,jade:0x0d9291,mint:0x56f5cb,milk:0xffefd2,cream:0xffcf87,
  wick:0xffe583,fire:0xff9243
};
// Flying below the train can put a wall, a wheel or the entire camera
// inside a moving car. Open a scalloped aperture in the painted layer
// only. The roof remains solid underfoot and still casts its own shadow.
const vermEyeLine={value:new THREE.Vector4()};
const vermMail={value:[new THREE.Vector4(),new THREE.Vector4()]};
function vermWindow(course){
 const openings=vermMail.value;
 for(const w of openings)w.set(0,0,0,0);
 const v=vermEyeLine.value;
 if(mode!=='play'||(P.state!=='glide'&&P.state!=='air')||caravan.rider||caravan.duty||caravan.call){v.w=0;return;}
 camera.updateMatrixWorld();
 v.set(P.x,P.y+1.47,P.z,1).applyMatrix4(camera.matrixWorldInverse);
 v.z=-v.z;
 v.w=P.state==='glide'?3.2:2.04;
 if(!course?.gates||course.end||P.state!=='glide')return;
 // Include the second seal before a crossing. Its aperture is already
 // travelling with the carriage when the nearer seal drops out.
 for(let i=0;i<2;i++){
    const g=course.gates[course.next+i];if(!g)continue;
    const x=g.x-P.x,y=g.y-P.y,z=g.z-P.z;
    const before=x*g.nx+y*g.ny+z*g.nz;
    if(before<=0||before>26)continue;
    const w=openings[i];
    w.set(g.x,g.y+1.234,g.z,1).applyMatrix4(camera.matrixWorldInverse);
    w.z=-w.z;
    const visible=Math.max(0,Math.min(1,(w.z-2.3)/5));
    const k=Math.min(1,before/3,(26-before)/8)*visible;
    w.w=(g.r+1.22)*k*k*(3-2*k);
 }
}
const vermSight=`
 float lip=0.;
 if(uCarEye.w>0. && carLayer && vViewPosition.z<max(uCarEye.z+6.7,max(uMailSeal[0].z,uMailSeal[1].z)+2.1)){
    float z=vViewPosition.z;
    vec2 across=-vViewPosition.xy-uCarEye.xy*(z/max(.113,uCarEye.z));
    vec2 oval=across*vec2(.802,1.);
    float angle=atan(oval.y,oval.x);
    float tail=max(0.,z-uCarEye.z);
    float radius=length(vec3(oval,tail*.841));
    float width=1.811+uCarEye.w*clamp(z/max(.21,uCarEye.z),0.,1.);
    float delta=radius-width+.078*abs(sin(angle*17.))+.057*(nB.r-.5);
    for(int lane=0;lane<2;lane++){
       vec4 seal=uMailSeal[lane];
       if(seal.w>.03 && z<seal.z+2.1){
          float f=z/max(.2,seal.z);
          vec2 rib=seal.xy*f-uCarEye.xy*(z/max(.113,uCarEye.z));
          float u=clamp(dot(across,rib)/max(.01,dot(rib,rib)),0.,1.);
          float end=max(0.,z-seal.z);
          float reach=seal.w*min(1.,f);
          float throat=width*clamp(1.-tail*.138,0.,1.);
          float span=mix(min(throat,reach+.831),reach,u);
          float gap=length(vec3(across-rib*u,end*3.6))-span;
          float blend=max(1.211-abs(gap-delta),0.);
          delta=mix(delta,min(gap,delta)-.206*blend*blend,smoothstep(.03,1.05,seal.w));
       }
    }
    if(delta<0.)discard;
    lip=(1.-smoothstep(.027,.076,delta))+.249*exp(-delta*3.1);
    lip+=.5*(1.-smoothstep(.012,.05,abs(delta-.24)));
 }
`;
function vermMaterial(inst=false,rolling=false){
 const m=paper({inst,crease:.174,fragment:'uniform vec4 uCarEye,uMailSeal[2];',extra:`
   bool carLayer=true;
   ${vermSight}
   vec3 ink=diffuseColor.rgb;
   float gilt=step(.82,ink.r)*step(.26,ink.g)*(1.-step(.175,ink.b));
   float candle=step(.9,ink.r)*step(.635,ink.g)*(1.-step(.33,ink.b));
   float ember=step(.92,ink.r)*step(.20,ink.g)*(1.-step(.32,ink.g));
   float jade=step(.59,ink.g)*step(.4,ink.b)*(1.-step(.26,ink.r));
   float sheen=.5+.5*sin(vL.x*2.4+vL.z*.73-uTime*2.6);
   float flame=.93+.07*sin(5.7*uTime-.6*vL.x+vFx.w*11.);
   c*=1.02+.07*(nW.a-.5);
   c+=gilt*vec3(.18,.069,.014)*sheen;
   glow+=(gilt*(.16+.17*uDusk)*vec3(1.,.493,.033)+candle*vec3(.57,.271,.061)
        +jade*vec3(.043,.51,.42)+ember*vec3(.26,.054,.018))*flame;
   glow+=vec3(.086,.015,.002)*ink.r*(.52+uDusk*.8)+lip*vec3(1.17,.443,.043);
 `});
 m.userData.u.uCarEye=rolling?vermEyeLine:{value:new THREE.Vector4()};
 m.userData.u.uMailSeal=vermMail;
 return m;
}
function vermCut(parent,mat,fn,x=0,y=0,z=0,shade=true){
 const s=new Sheet(false);
 fn(s);
 const m=new THREE.Mesh(sheetGeo(s),mat);
 m.castShadow=shade;m.receiveShadow=true;
 m.position.set(x,y,z);parent.add(m);return m;
}
function vermMatrix(m,q){
 m.set(q.ax,q.nx,q.rx,q.x,q.ay,q.ny,q.ry,q.y,q.az,q.nz,q.rz,q.z,0,0,0,1);
 return m;
}
function vermPlace(root,q){
 root.matrixAutoUpdate=false;
 vermMatrix(root.matrix,q);root.matrixWorldNeedsUpdate=true;
}
function vermBatch(parent,m,s,n,shade=false){
 const set=fxAttr(new THREE.InstancedMesh(sheetGeo(s),m,n),n);
 set.castShadow=shade;set.receiveShadow=true;set.frustumCulled=false;
 set.instanceMatrix.setUsage(THREE.DynamicDrawUsage);parent.add(set);
 for(let i=0;i<n;i++)set.fx.setXYZW(i,0,0,0,hash2(i,61));
 return set;
}
const vermV=p=>new THREE.Vector3(p[0],p[1],p[2]);
// Cut tapered sections perpendicular to the tangent. Project the old
// seam onto each new section, so a bent branch keeps its gold edge.
function vermRod(s,path,colors,sides=6,twist=0){
 const V=path.map(vermV);
 let seam,last;
 for(let i=0;i<V.length;i++){
    const d=V[Math.min(V.length-1,i+1)].clone().sub(V[Math.max(i-1,0)]).normalize();
    if(!seam)seam=Math.abs(d.y)>.84?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0);
    const right=new THREE.Vector3().crossVectors(d,seam).normalize();
    seam=new THREE.Vector3().crossVectors(right,d);
    const ring=[];
    for(let j=0;j<sides;j++){
       const a=j*TAU/sides+twist,r=path[i][3];
       ring.push(V[i].clone().addScaledVector(seam,r*Math.cos(a))
         .addScaledVector(right,(path[i][4]??r)*Math.sin(a)).toArray());
    }
    for(let j=0;j<sides;j++){
       const k=(j+1)%sides,ink=colors[j%colors.length];
       if(last){
          if(path[i][3]===0)s.tri(last[j],last[k],ring[j],ink);
          else if(path[i-1][3]===0)s.tri(last[j],ring[k],ring[j],ink);
          else s.quad(last[j],last[k],ring[k],ring[j],ink);
       }
       if(!i&&path[i][3]>0)s.tri(ring[k],ring[j],V[i].toArray(),ink);
       if(i===V.length-1&&path[i][3]>0)s.tri(ring[j],ring[k],V[i].toArray(),ink);
    }
    last=ring;
 }
}
// Paper plume. The three tips are cut along a raised midrib, with
// triangular returns that put a dark edge on the sunward side.
function vermPlume(s,base,bend,tip,width,fold,palette,side=[0,1,0]){
 const a=vermV(base),b=vermV(bend),c=vermV(tip),u=c.clone().sub(a).normalize();
 const n=u.clone().cross(vermV(side)).normalize(),v=n.clone().cross(u);
 const p=(t,k,h)=>t.clone().addScaledVector(v,k*width).addScaledVector(n,h*fold).toArray();
 const [lit,shade,edge,inner]=palette;
 const l=p(b,.98,0),r=p(b,-.86,-.1),j=p(b,.78,.15),k=p(b,-.67,.06),ridge=p(b,.08,1);
 const crest=p(b.clone().lerp(c,.37),.14,.74);
 s.tri(base,l,j,edge).tri(base,j,ridge,lit).tri(base,ridge,k,shade).tri(base,k,r,inner||edge);
 s.tri(j,l,tip,edge).tri(j,tip,crest,lit).tri(j,crest,ridge,edge);
 s.tri(ridge,crest,k,shade).tri(k,crest,tip,inner||shade).tri(r,k,tip,edge);
}
function vermBody(s,rings,colors,n=16){
 const hoop=([x,y,rz,ry])=>Array.from({length:n},(_,j)=>{
    const a=(j+.5)*TAU/n;return [x,y+ry*Math.cos(a),rz*Math.sin(a)];
 });
 const band=rings.map(hoop);
 for(let i=0;i<band.length;i++)for(let j=0;j<n;j++){
    const k=(j+1)%n,t=Math.min(j+1,n-1-j);
    const ink=colors[t%colors.length];
    if(i)s.quad(band[i-1][j],band[i-1][k],band[i][k],band[i][j],ink);
    if(i===0||i===band.length-1)s.tri(band[i][j],band[i][k],[rings[i][0],rings[i][1],0],ink);
 }
}
