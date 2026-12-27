/* Cut paper over an armature. All pieces use bone-local coordinates.
   There is no mesh per button, strand, bevel or eyelid. Once bound,
   a figure with its clothes and weapons takes one colour draw call. */
const crewMetal=[0xffd779,0xfff2b9,0xdb8841,0x925122,0x533041,0xba5727,0x7e4844,
  0x9db5c9,0xd0e9ee,0xeff8f4,0x506784,0x34445d,0x785e4b,0xb79769];
const crewGold=crewMetal[0],crewFoil=crewMetal[1],crewOld=crewMetal[2],crewBronze=crewMetal[3];
const crewEdge=0x252336,crewPaper=0xffebc3,crewShine=0xfffbe5;
const crewV=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
function crewXYZ(a){return Array.isArray(a)?a:[a.x,a.y,a.z];}
const crewVec=a=>new THREE.Vector3(...crewXYZ(a));
const crewLerp3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function crewPaint(hex,weight){
 const r=Math.min(255,Math.round((hex>>16)*weight));
 const g=Math.min(255,Math.round((hex>>8&255)*weight));
 const b=Math.min(255,Math.round((hex&255)*weight));
 return r<<16|g<<8|b;
}
class CrewClay extends Sheet{
 constructor(){super(false);this.kind=[];this.gleam=0;this.soft=0;this.shade=1;}
 tri(a,b,c,col,hide=0){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
    if((y*w-z*v)**2+(z*u-x*w)**2+(x*v-y*u)**2<1e-22)return this;
    super.tri(a,b,c,col,hide);
    this.kind.push(this.gleam||(+crewMetal.includes(col))*.82,this.soft,this.shade);
    return this;
 }
 satin(n=.4){this.soft=n;return this;}
 gilt(n=1){this.gleam=n;return this;}
 wash(n=1){this.shade=n;return this;}
 reset(){this.at(0,0,0);this.gleam=0;this.soft=0;this.shade=1;return this;}
 // Each row is [height, radius across, radius in depth, centre x,
 // centre z, colour to next row]. A colour function may print pleats.
 lathe(rows,n,paint,angle=0,crease=0,cap=true){
    let prev;
    for(let j=0;j<rows.length;j++){
       const [y,x,z=x,cx=0,cz=0]=rows[j];
       const pts=[];
       for(let i=0;i<n;i++){
          const t=i*TAU/n+angle,fold=i%2?1-crease:1;
          pts.push([cx+Math.sin(t)*x*fold,y,cz-Math.cos(t)*z*fold]);
       }
       const hue=rows[Math.max(0,j-1)][5]??paint;
       for(let i=0;i<n;i++){
          const k=(i+1)%n,c=typeof hue==='function'?hue(i,j,n):hue;
          if(j>0){
             if(!x&&!z)this.tri(prev[i],pts[i],prev[k],c);
             else if(!rows[j-1][1])this.tri(prev[i],pts[i],pts[k],c);
             else this.quad(prev[i],pts[i],pts[k],prev[k],c);
          }
          if(cap&&x&&z&&(!j||j===rows.length-1)){
             this.tri([cx,y,cz],pts[j?k:i],pts[j?i:k],c,6);
          }
       }
       prev=pts;
    }
    return this;
 }
 jewel(x,y,z,rx,ry,rz,c,n=8,steps=5){
    const band=[];
    for(let j=0;j<=steps;j++){
       const u=Math.PI*(j/steps-.5),r=!j||j===steps?0:Math.cos(u);
       band.push([y+Math.sin(u)*ry,rx*r,rz*r,x,z]);
    }
    return this.lathe(band,n,c,Math.PI/n);
 }
 // A tapered rod whose cross section starts in an arbitrary plane.
 rod(a,b,ra,rb,c,n=6,cap=true){
    if(!(ra||rb))return this;
    a=crewXYZ(a);b=crewXYZ(b);
    const v=crewVec(b).sub(crewVec(a));if(v.lengthSq()<1e-10)return this;
    v.normalize();
    const r=crewV().crossVectors(v,Math.abs(v.y)>.92?crewV(1):crewV(0,1)).normalize();
    const s=crewV().crossVectors(r,v);
    let f,g;
    for(let j=0;j<=n;j++){
       const k=TAU*j/n;
       const delta=r.clone().multiplyScalar(Math.cos(k)).addScaledVector(s,Math.sin(k));
       const p=crewVec(a).addScaledVector(delta,ra).toArray(),q=crewVec(b).addScaledVector(delta,rb).toArray();
       if(j){
          const color=typeof c==='function'?c(j-1):c;
          if(ra&&rb)this.quad(f,g,q,p,color);
          else if(rb)this.tri(f,g,q,color);
          else this.tri(f,g,p,color);
          if(cap&&ra)this.tri(a,f,p,color,6);
          if(cap&&rb)this.tri(b,q,g,color,6);
       }
       f=p;g=q;
    }
    return this;
 }
 line(points,r,c,n=5){
    for(let i=1;i<points.length;i++)this.rod(points[i-1],points[i],
       Array.isArray(r)?r[i-1]:r,Array.isArray(r)?r[i]:r,c,n,false);
    return this;
 }
 hoop(center,normal,R,r,c,n=14,k=5,start=0,end=TAU){
    const up=crewVec(normal).normalize(),basis=crewV().crossVectors(up,Math.abs(up.y)>.89?crewV(1):crewV(0,1)).normalize();
    const axis=crewV().crossVectors(up,basis);let last;
    for(let i=0;i<=n;i++){
       const angle=lerp(start,end,i/n);
       const radial=basis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(axis,Math.sin(angle));
       const pts=[];
       for(let j=0;j<k;j++){
          const t=TAU*j/k;
          pts.push(crewVec(center).addScaledVector(radial,R+r*Math.cos(t)).addScaledVector(up,r*Math.sin(t)).toArray());
       }
       if(last)for(let j=0;j<k;j++){
          const h=(j+1)%k;
          this.quad(last[j],pts[j],pts[h],last[h],typeof c==='function'?c(i,j):c);
       }
       last=pts;
    }
    return this;
 }
 // A folded strip running through a set of circles. Useful for bent
 // recurves, plumes, curved knives, hair locks and sharp lapels.
 strip(spine,widths,depths,normal,c,dark,bright=null){
    let prev;
    const N=crewVec(normal).normalize();
    for(let j=0;j<spine.length;j++){
       const p=crewVec(spine[j]);
       const axis=crewVec(spine[Math.min(spine.length-1,j+1)]).sub(crewVec(spine[Math.max(0,j-1)])).normalize();
       const side=crewV().crossVectors(axis,N).normalize();
       const tilt=crewV().crossVectors(side,axis);
       const thick=Array.isArray(depths)?depths[j]:depths;
       const w=Array.isArray(widths)?widths[j]:widths;
       const row=[p.clone().addScaledVector(side,-w),p.clone().addScaledVector(tilt,thick),
          p.clone().addScaledVector(side,w),p.clone().addScaledVector(tilt,-thick*.76)].map(a=>a.toArray());
       if(j){
          const tone=Array.isArray(c)?c[j-1]:c;
          for(let k=0;k<4;k++){
             const f=(k+1)%4;
             const col=k===0?tone:k===1?(bright||tone):dark;
             if(!w&&!thick)this.tri(prev[k],row[k],prev[f],col);
             else this.quad(prev[k],row[k],row[f],prev[f],col);
          }
       }
       prev=row;
    }
    return this;
 }
 badge(x,y,z,rx,ry,depth,c,shade=crewOld){
    const u=[x,y+ry,z],v=[x+rx,y,z],w=[x,y-ry,z],t=[x-rx,y,z],tip=[x,y,z+depth];
    this.tri(u,v,tip,c).tri(v,w,tip,shade).tri(w,t,tip,c).tri(t,u,tip,shade);
    return this;
 }
}
function crewActorMat(tone,ghost=false){
 const m=LAMB({side:THREE.DoubleSide,shadowSide:THREE.DoubleSide,
    transparent:ghost,depthWrite:!ghost});
 if(ghost)m.forceSinglePass=true;
 m.userData.u={uGuard:{value:new THREE.Vector4(0,0,0,0)},uCompanion:{value:new THREE.Vector4(0,0,0,0)},uShow:{value:new THREE.Vector4(1,0,0,+ghost)},uSilk:{value:new THREE.Color(tone)}};
 return inject(m,
    'attribute vec3 aFinish;attribute vec3 aDist;varying vec3 vTrim,vPlace,vLine;',
    'vTrim=aFinish;vPlace=position;vLine=aDist;',
    `uniform vec4 uGuard,uCompanion,uShow;uniform vec3 uSilk;varying vec3 vTrim,vPlace,vLine;
    float clearCourier(vec4 gate,vec3 eye){
       // Cut only the part of a nearer foe blocking each courier.
       if(gate.w<=0. || eye.z>=gate.z)return 1.;
       float z=max(.001,eye.z),inFront=gate.z-z;
       vec2 q=(-eye.xy/z-gate.xy)*gate.z;
       float aperture=length(q*vec2(1.,.68))/gate.w;
       float away=smoothstep(.33,.932,inFront)*(1.-smoothstep(.61,1.44,aperture));
       float approach=1.-smoothstep(.83,2.867,z);
       return 1.-max(.932*away,approach);
    }`,`
    float veil=uShow.x*min(clearCourier(uGuard,vViewPosition),clearCourier(uCompanion,vViewPosition));
    if(veil<.999 && uShow.w<.1){
       vec2 seed=floor(gl_FragCoord.xy*.61);
       float dust=fract(52.982*(fract(dot(seed,vec2(.06711056,.00583715)))));
       if(dust>veil)discard;
    }
    vec3 gra=max(fwidth(vLine),vec3(.00001));
    vec3 seam=1.-smoothstep(.002*vec3(1.)+gra*.056,.0027*vec3(1.)+gra*.677,vLine);
    float trim=max(seam.x,max(seam.y,seam.z));
    float inspect=1.-smoothstep(.001,.007,max(length(dFdx(vPlace)),length(dFdy(vPlace))));
    vec3 n=normalize(vNormal),v=normalize(vViewPosition);
    float edge=pow(max(0.,1.-abs(dot(n,v))),3.);
    vec2 tex=vPlace.xy*vec2(2.366,1.331)+vPlace.z*vec2(.84,.17);
    vec3 weave=texture2D(uNoise,tex).rgb-.5;
    vec3 tone=diffuseColor.rgb;
    vec3 spec=normalize(vec3(-.453,.732,.49)+v);
    float foil=pow(abs(dot(spec,n)),28.)*vTrim.x;
    float light=pow(abs(dot(n,normalize(vec3(.55,.63,-.341)))),4.);
    float line=trim*(1.-vTrim.y*.82)*inspect;
    diffuseColor.rgb*=vTrim.z*(1.+.105*weave.r+.039*weave.b-.127*line);
    if(uShow.w>.2){
       diffuseColor.a*=uShow.x*(.45+.38*edge);
       diffuseColor.rgb=mix(diffuseColor.rgb,uSilk,.68);
    }
    `,`
    totalEmissiveRadiance+=vec3(1.,.79,.37)*(foil*1.19+.026*line*vTrim.x);
    totalEmissiveRadiance+=tone*(.047+uShow.z*max(0.,vTrim.x-1.)*.83);
    totalEmissiveRadiance+=uSilk*(uShow.z*max(0.,vTrim.x-1.)+.062*uShow.z+.33*uShow.w);
    `,`
    outgoingLight+=edge*(.084+light*.59)*vec3(1.,.787,.538);
    vec3 litFold=vec3(1.144,.612,.368)*(.15+.61*edge+.09*light);
    outgoingLight=outgoingLight*(1.+uShow.y*.496)+litFold*uShow.y;
    `);
}


/* Average the normals at soft paper vertices only. Normals sharing a
   position across different joints must never bleed into each other. */
function crewWeld(g,ids,finish){
 const {normal,position}=g.attributes,N=normal.array,P=position.array,groups=new Map();
 const sums=[];
 for(let i=0;i<normal.count;i++){
    const k=i*3;
    if(!(finish[k+1]>.01))continue;
    const key=ids[i]+'|'+Math.round(P[k]*1e5)+'|'+Math.round(P[k+1]*1e5)+'|'+Math.round(P[k+2]*1e5);
    let v=groups.get(key);
    if(!v)groups.set(key,v=crewV());
    v.x+=N[k];v.y+=N[k+1];v.z+=N[k+2];sums[i]=v;
 }
 for(const v of groups.values())v.normalize();
 const n=crewV();
 for(let i=0;i<sums.length;i++){
    const v=sums[i];
    if(!v)continue;
    n.fromBufferAttribute(normal,i);
    if(n.dot(v)>.22)n.lerp(v,finish[3*i+1]).normalize().toArray(N,3*i);
 }
}
function crewClothGeometry(s,ids){
 const g=sheetGeo(s),n=g.attributes.position.count,finish=new Float32Array(3*n);
 for(let i=0;i<n;i++){
    const t=3*Math.floor(i/3);
    finish[i*3]=s.kind[t];finish[i*3+1]=s.kind[t+1];finish[i*3+2]=s.kind[t+2];
 }
 g.setAttribute('aFinish',new THREE.BufferAttribute(finish,3));
 crewWeld(g,ids||[],finish);
 if(ids){
    const indices=new Uint16Array(n*4),weights=new Uint8Array(n*4);
    for(let i=0;i<n;i++){indices[i*4]=ids[i];weights[i*4]=255;}
    g.setAttribute('skinIndex',new THREE.BufferAttribute(indices,4));
    g.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4,true));
 }
 return g;
}
class CrewSkin{
 constructor(){this.s=new CrewClay();this.ids=[];this.spec=[];this.map=new Map();this.flatZ=[];this.flatY=[];}
 joint(parent,name,x=0,y=0,z=0,fn){
    if(this.map.has(name)||parent&&!this.map.has(parent))throw new Error('Broken fold at '+name);
    const id=this.spec.length;
    this.spec.push({parent,name,x,y,z,id});this.map.set(name,id);
    if(fn){
       fn(this.s.reset());
       while(this.ids.length<this.s.p.length/3)this.ids.push(id);
    }
    return name;
 }
 // Strips share a row of vertices across each pair of joints.
 join(a,b,fn,select){
    fn(this.s.reset());
    const i=this.map.get(a),j=this.map.get(b),p=this.s.p;
    while(this.ids.length<p.length/3){
       const k=this.ids.length*3;
       if(!select(p[k],p[k+1],p[k+2]))this.ids.push(i);
       else this.ids.push(j);
    }
 }
 finish(){
    // Compute area and normal before pulling a long ribbon into the
    // local space of its individual hinges. A folded-up strip has
    // zero length and produces black fragments at certain poses.
    const geo=crewClothGeometry(this.s,this.ids),p=geo.attributes.position.array;
    if(this.flatZ.length)for(let i=0;i<this.ids.length;i++)p[3*i+2]-=this.flatZ[this.ids[i]]||0;
    if(this.flatY.length)for(let i=0;i<this.ids.length;i++)p[3*i+1]-=this.flatY[this.ids[i]]||0;
    return {spec:this.spec,geo};
 }
}
const crewPatterns=new Map();
function crewTailor(key,make,color,ghost=false){
 if(!crewPatterns.has(key)){
    const s=new CrewSkin();make(s);
    crewPatterns.set(key,s.finish());
 }
 const {spec,geo}=crewPatterns.get(key),j=Object.create(null);
 const mat=crewActorMat(color,ghost),mesh=new THREE.SkinnedMesh(geo,mat);
 const bones=spec.map(({name,parent,x,y,z})=>{
    const b=j[name]=new THREE.Bone();b.position.set(x,y,z);b.name=name;
    (parent?j[parent]:mesh).add(b);return b;
 });
 mesh.name=key;mesh.bind(new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())),new THREE.Matrix4());
 mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=!ghost;
 return {mesh,root:bones[0],j,show:mat.userData.u.uShow.value,aperture:mat.userData.u.uGuard.value,secondAperture:mat.userData.u.uCompanion.value,ghost,spec};
}
function crewDropRig(r){
 if(!r)return;
 r.mesh.removeFromParent();r.mesh.skeleton.dispose();r.mesh.material.dispose();
}
