// These ribbons and roof panels have unnormalised float3 attributes and
// three distinct indices per face. Follow Three's exact accumulation
// order, including the float32 stores after each face and 1 / length.
function vermNormals(shape,position){
 const p=position.array,idx=shape.index.array;
 let normal=shape.attributes.normal;
 if(!normal){
    normal=new THREE.BufferAttribute(new Float32Array(p.length),3);
    shape.setAttribute('normal',normal);
 }else normal.array.fill(0);
 const n=normal.array;
 for(let i=0;i<idx.length;i+=3){
    const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
    const ux=p[c]-p[b],uy=p[c+1]-p[b+1],uz=p[c+2]-p[b+2];
    const vx=p[a]-p[b],vy=p[a+1]-p[b+1],vz=p[a+2]-p[b+2];
    const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    n[a]+=x;n[a+1]+=y;n[a+2]+=z;
    n[b]+=x;n[b+1]+=y;n[b+2]+=z;
    n[c]+=x;n[c+1]+=y;n[c+2]+=z;
 }
 for(let i=0;i<n.length;i+=3){
    const x=n[i],y=n[i+1],z=n[i+2];
    const f=1/(Math.sqrt(x*x+y*y+z*z)||1);
    n[i]=x*f;n[i+1]=y*f;n[i+2]=z*f;
 }
 normal.needsUpdate=true;
}
/* A pair of whiskers catch the slipstream. The curve leaves the
   nose, turns forward, then folds back on itself in two long curls.
   Each section carries the frame of its neighbour along the tangent. */
function vermStream(parent,paths,rows,cols=6){
 const verts=paths.length*(rows+1)*cols;
 const positions=new THREE.BufferAttribute(new Float32Array(verts*3),3).setUsage(THREE.DynamicDrawUsage);
 const colors=new THREE.BufferAttribute(new Float32Array(verts*3),3);
 const faces=[],shape=new THREE.BufferGeometry();
 let j=0;
 for(const path of paths)for(let i=0;i<=rows;i++)for(let k=0;k<cols;k++){
    const b=j+(k===cols-1?1-cols:1);
    if(i)faces.push(j-cols,b-cols,j,b-cols,b,j);
    colors.setXYZ(j++,...lin(path.inks[k%path.inks.length]));
 }
 shape.setIndex(faces);shape.setAttribute('position',positions);shape.setAttribute('color',colors);
 const mat=inject(LAMB({side:THREE.DoubleSide}),'','','', '',
   'totalEmissiveRadiance+=diffuseColor.rgb*(.35+.73*uDusk);');
 const strips=new THREE.Mesh(shape,mat);
 parent.add(strips);strips.frustumCulled=false;
 const guide=Array.from({length:rows+1},()=>new THREE.Vector3());
 const f=new THREE.Vector3(),n=new THREE.Vector3(),r=new THREE.Vector3(),end=new THREE.Vector3();
 const cos=[],sin=[];
 for(let k=0;k<cols;k++){cos.push(Math.cos(k*TAU/cols));sin.push(Math.sin(k*TAU/cols));}
 return t=>{
    let idx=0;
    for(const path of paths){
       for(let i=0;i<=rows;i++)path.point(guide[i],i/rows,t);
       n.set(0,1,0);
       for(let i=0;i<=rows;i++){
          const v=i/rows,w=path.width(v);
          f.subVectors(guide[Math.min(rows,i+1)],guide[Math.max(0,i-1)]).normalize();
          r.crossVectors(f,n).normalize();
          n.crossVectors(r,f);
          for(let k=0;k<cols;k++){
             end.copy(guide[i]).addScaledVector(n,cos[k]*w).addScaledVector(r,sin[k]*w*(path.flat??1));
             positions.setXYZ(idx++,end.x,end.y,end.z);
          }
       }
    }
    positions.needsUpdate=true;vermNormals(shape,positions);
 };
}
function vermWhiskers(face){
 const {light,gold,cream,honey,red,peach}=vermInk;
 const paths=[];
 for(const sign of [-1,1]){
    const preset=[[14.88,1.04,2.49],[17.34,1.19,4.2],[18.31,1.36,8.37],
       [16.68,1.213,12.72],[11.44,-.64,14.83],[4.77,-3.86,14.47],[-.16,-2.71,12.55],
       [-4.07,-4.57,11.24],[-8.71,-4.68,11.24],[-13.48,-3.13,13.81],
       [-17.14,.17,16.76],[-17.44,2.81,15.92],[-15.61,3.17,14.01],[-14.51,1.55,14.14]];
    const curl=new THREE.CatmullRomCurve3(preset.map(vermV));
    paths.push({
       inks:[light,cream,gold,honey,gold,light],
       width:v=>.021+.328*Math.pow(1-v,.745)+.076*ss(.824,.977,v),
       point(q,v,t){
          curl.getPoint(v,q);
          const a=v*10.64-t*1.96+sign*.718,w=CALM?.232:1;
          q.y+=v*w*(2.29*Math.sin(a)+.81*Math.sin(a*1.77));
          q.z=sign*(q.z+v*w*2.21*Math.cos(a*.89));
          q.x+=w*v*.87*Math.cos(a*1.17);
       }
    });
    paths.push({
       inks:[peach,gold,red,honey],flat:.38,
       width:v=>.335*(1-v)+.012,
       point(q,v,t){
          const a=TAU*v*1.51-t*2.29+sign*.64;
          q.set(15.18-v*26,-.83-Math.sin(v*3.86)*2.44+Math.sin(a)*v*(CALM?.36:1.95),
          sign*(2.81+7.73*Math.sin(v*2.28)+.96*Math.sin(a+.74)*v));
       }
    });
 }
 return vermStream(face,paths,52);
}
function vermCollar(s){
 const {gold,light,ox,red,navy,black,jade,pine,honey,scarlet}=vermInk;
 vermBody(s,[
    [-1,-3.39,3.27,2.29],[2.13,-3.45,3.72,3],
    [5.69,-3.01,3.96,3.72],[9.86,-2.54,4.16,4.11],[11.33,-2.76,3.5,3.94]
  ],[pine,jade,pine,ox,scarlet,honey,red,ox,navy,black],20);
 for(let i=0;i<5;i++){
    const x=i*1.87+.46,y=-3.67+.092*x,w=3.81+.071*x,h=2.96+.137*x;
    vermBody(s,[[x-.38,y,w-.21,h-.16],[x-.23,y,w,h],[x+.17,y,w+.06,h+.08],[x+.23,y,w-.26,h-.29]],
       i%2?[ox,honey,red,scarlet,honey,ox,red]:[gold,honey,gold,light,gold,honey],18);
 }
 for(const d of [-1,1]){
    for(let i=0;i<4;i++){
       const x=1.9+i*1.78;
       vermPlume(s,[x+2,-2,3.36*d],[x,-2.41,4.63*d],[x-3.88,.76,6.76*d],1,.792*d,
         i%2?[gold,honey,light,ox]:[jade,pine,gold,navy]);
    }
 }
}
