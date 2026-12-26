/* The courier can read how much heat is left by the gilt along the
   margins. Each strip is pinned to the actual corners of the flexing sheet.
   The hot wake follows the air-relative heading, including in a crosswind. */
const emberMargins=(()=>{
 const group=letter.grp,base=letter.base,dist=letter.W/2;
 const row=Array.from({length:2},()=>Array(9));
 for(let i=0;i<base.length;i+=3){
    if(Math.abs(Math.abs(base[i])-dist)>.01)continue;
    const j=Math.round(8*(base[i+2]/letter.D+.5));
    row[+(base[i]>0)][j]=i;
 }
 const root=branch(group),flares=[gleam(0xff9c26,1.39,.45,root),gleam(0xff9c26,1.39,.45,root)];
 const g=new THREE.BufferGeometry(),ink=[],idx=[];
 const dot=new THREE.Color();
 const strip=(n,c1,c2,c3)=>{
   const start=ink.length/3;
   for(let j=0;j<=n;j++){
     for(const c of [c1,c2,c3]){
       dot.setHex(c);ink.push(dot.r,dot.g,dot.b);
     }
     const a=start+3*j;
     if(j)for(let k=a;k<a+2;k++)idx.push(k-3,k-2,k,k,k-2,k+1);
   }
 };
 for(let i=0;i<2;i++){
    strip(8,0xc44614,0xffebb2,0xfeb128);
    for(let j=0;j<4;j++){
       strip(3,0xb84816,0xffba2b,0xffed93);
       strip(2,0xff8e25,0xffed93,0xfffbe7);
    }
    strip(22,0xff6320,0xffed91,0xffbf56);
    strip(18,0xf04111,0xffe595,0xeb7a1e);
 }
 const v=new THREE.BufferAttribute(new Float32Array(ink.length),3);
 v.setUsage(THREE.DynamicDrawUsage);
 g.setIndex(idx);g.setAttribute('position',v);
 g.setAttribute('color',new THREE.Float32BufferAttribute(ink,3));
 const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false});
 const mesh=new THREE.Mesh(g,m);root.add(mesh);mesh.frustumCulled=false;
 root.visible=false;
 return {row,root,flares,m,v,direction:new THREE.Vector3(),inv:new THREE.Quaternion()};
})();
function drawEmbers(dt,t){
 const {row,root,flares,m,v,direction,inv}=emberMargins;
 root.visible=letter.grp.visible&&P.state==='glide'&&(P.bank>.034||P.flare>.036);
 if(!root.visible)return;
 const energy=sat(P.bank/bankSeconds),boost=P.flare;
 const a=letter.mesh.geometry.attributes.position.array;
 letter.grp.getWorldQuaternion(inv);
 direction.set(P.air.x-P.vx,P.air.y-P.vy-.35,P.air.z-P.vz).normalize().applyQuaternion(inv.invert());
 const run=CALM?0:t*9.86;
 m.opacity=Math.max(ss(.02,.21,energy),boost)*.91;
 let i=0;
 for(let j=0;j<2;j++){
   const side=j?1:-1,p=row[j],g=flares[j];
   // Turn the gold edging over from a little red binding.
   for(let k=0;k<=8;k++){
     const l=p[k],scale=ss(-1.06,.22,energy*8+k-8);
     v.setXYZ(i++,a[l]-side*.063*scale,a[l+1]+.085*scale,a[l+2]);
     v.setXYZ(i++,a[l]+side*.039*scale,a[l+1]+.024*scale,a[l+2]);
     v.setXYZ(i++,a[l]+side*.104*scale,a[l+1]-.082*scale,a[l+2]);
   }
   // Four folded vanes on either side of the glider. Opening them
   // progressively keeps the charge legible against a sunlit page.
   for(let k=0;k<4;k++){
      const index=p[7-2*k],power=ss(.01,.69,energy*4-k);
      const bloom=(.31+.093*k)*(1-.24*boost)*power;
      const back=(.41-.048*k+boost*.52)*power;
      const rise=(.23+.049*k+.05*Math.cos(run*.52+k)-boost*.27)*power;
      const x=a[index]+.04*side*power,y=a[index+1]+.043*power,z=a[index+2];
      for(let l=0;l<4;l++){
         const along=l/3,width=[.287,.229,.123,0][l]*power;
         const ridge=Math.sin(along*Math.PI)*power;
         const u=x+side*along*bloom,h=y+along*rise;
         const w=z+along*back;
         v.setXYZ(i++,u,h-.024*power,w+width);
         v.setXYZ(i++,u,h+.088*ridge,w-.018*ridge);
         v.setXYZ(i++,u,h-.026*power,w-width);
      }
      for(let l=0;l<3;l++){
         const r=.27+l*.357;
         const u=x+side*r*bloom,h=y+r*rise+.088*power*Math.sin(r*Math.PI);
         const w=z+r*back;
         v.setXYZ(i++,u,h+.01*power,w-.024*power);
         v.setXYZ(i++,u,h+.029*power,w-.074*power);
         v.setXYZ(i++,u,h+.009*power,w-.111*power*(1-r));
      }
   }
   const q=p[8],x=a[q],y=a[q+1],z=a[q+2];
   g.position.set(x,y+.064,z);
   g.material.opacity=(CALM?.275:.48)*energy+.265*boost;
   g.scale.setScalar(.58+.66*energy+boost*.68);
   for(let band=0;band<2;band++){
      const n=band?18:22;
      const f=(CALM?.7:1)*(band?.644:1);
      for(let k=0;k<=n;k++){
         const u=k/n,h=Math.sin(u*10-run*(band?.77:1)+j*5);
         const length=u*(.42+boost*5.83)*f;
         const xx=x+direction.x*length+side*(.19+u*(.502+.136*h))*boost;
         const yy=y+direction.y*length+(.33*h+u*.31+band*.66-.127)*u*boost;
         const zz=z+direction.z*length;
         const w=boost*f*(1-u)*(.152+.124*Math.sin(Math.PI*u));
         v.setXYZ(i++,xx-w*.4*side,yy+w*.85,zz);
         v.setXYZ(i++,xx,yy,zz);
         v.setXYZ(i++,xx+w*.71*side,yy-w*.32,zz);
      }
   }
 }
 v.needsUpdate=true;
}
