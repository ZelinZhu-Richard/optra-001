/* Freely streamed paper. Integrate the angle of the strip from
   root to distal tip, carrying the turn of each hinge downstream.
   Re-sampling a frame in reverse gives the same silhouette. */
function mantaTails(group,material,wings){
 const field=new Sheet(false);
 const {dark,navy,blue,aqua,mint,cream,sun,foil,rust,rose,ink}=rayPalette;
 const tracks=[];
 for(let row=0;row<tailLinks.length;row++){
    const n=tailLinks[row],kind=tailTypes[row],d=row===0?0:row%2?-1:1;
    const rings=[];
    const off=field.p.length/3;
    for(let i=0;i<n;i++){
       for(let j=0;j<4;j++){
          const a=[0,0,0];
          const trim=j===0||j===3;
          const color=trim?(i%6?foil:cream):kind===0?(i%5===2?mint:navy):
             kind===1?i%5===0?sun:rose:kind===3?(i%4?rose:foil):i%4?blue:aqua;
          field.quad(a,a,a,a,color);
       }
       rings.push(new Float32Array(15));
    }
    rings.push(new Float32Array(15));
    tracks.push({kind,d,n,off,rings});
 }
 const mesh=new THREE.Mesh(sheetGeo(field),material);
 mesh.frustumCulled=false;
 const g=mesh.geometry,attr=g.attributes.position;
 attr.setUsage(THREE.DynamicDrawUsage);g.attributes.normal.setUsage(THREE.DynamicDrawUsage);
 g.attributes.aDist.array.fill(3);
 group.add(mesh);
 function update(r,t,heal){
    for(const item of tracks){
       const {off,n,rings}=item;
       foldStreamers(item,r,t,heal,wings);
       let id=off;
       for(let i=0;i<n;i++)for(let j=0;j<4;j++){
          const q=j*3;
          const v=(a,k)=>attr.setXYZ(id++,a[k],a[k+1],a[k+2]);
          const a=rings[i],b=rings[i+1];
          v(a,q);v(b,q);v(b,q+3);v(a,q);v(b,q+3);v(a,q+3);
       }
    }
    attr.needsUpdate=true;g.computeVertexNormals();
 }
 return update;
}
function makeRavel(root){
 const body=branch(root),cloth=gossamer();
 const map=starChart(body,cloth),face=mantaFace(body,cloth),knots=stormClasps(body);
 const stream=mantaTails(body,cloth,map.wings);
 const light=gleam(0x2bfffc,17,.38,body);
 light.position.set(0,-1.47,7.81);
 function arrange(q,r,t,heal=0){
    body.position.set(r.x,r.y,r.z);
    body.rotation.set(r.pitch,r.yaw,r.roll,'YXZ');
    const v=(t+.98)%5.841;
    const blink=ss(5.522,5.663,v)*(1-ss(5.705,5.839,v));
    cloth.userData.u.uFx.value.set(0,-heal,.11*q.hit,0);
    map.pose(r,heal);
    face(t,r,heal,blink,q.fierce);
    stream(r,t,heal);knots(q,t,r,map.wings);
    light.material.opacity=.33+.195*q.fierce+heal*.368;
 }
 return {body,map,arrange};
}
