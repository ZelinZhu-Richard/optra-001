/* The three torn bindings run from the brass eyes up to the cloud bank.
   A broken stay recoils along its length instead of fading in place. */
function ravelStays(parent){
 const n=36,edge=[-1,-.814,-.34,.65,.874,1],span=5;
 const count=(n+1)*edge.length*3;
 const points=new THREE.BufferAttribute(new Float32Array(count*3),3);
 const palette=new THREE.BufferAttribute(new Float32Array(count*3),3),indices=[];
 for(let k=0;k<3;k++)for(let i=0;i<=n;i++){
    for(let j=0;j<=span;j++){
       const v=(n+1)*6*k+i*6+j;
       const motif=(i+2*k)%7===0;
       const x=[0xffdb7b,0xc82438,motif?0xffe47f:0xe73e2e,motif?0xffb447:0x911837,0x73172e,0xffce70][j];
       palette.setXYZ(v,...lin(x));
       if(i<n&&j<span)indices.push(v,v+1,v+6,v+6,v+1,v+7);
    }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',points);geo.setAttribute('color',palette);geo.setIndex(indices);
 points.setUsage(THREE.DynamicDrawUsage);
 const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
 const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;parent.add(mesh);
 return (q,r,t,cinema=0)=>{
    for(let k=0;k<3;k++){
       const latch=cordAt(r,k);
       const age=q.score.cords[k]!=null?q.real-q.score.cords[k]+cinema:
          k<q.section||q.won?2:0;
       const d=k===1?1:k===0?-1:0;
       const free=ss(0,1.08,age);
       const flex=t*2.068+k*3.429;
       const peak=(d?d*46:5)+8*Math.sin(t*.257+k);
       for(let i=0;i<=n;i++){
          const u=i/n;
          const f=lerp(free,1,u);
          const wave=Math.sin(f*Math.PI);
          const whip=(1-u)*Math.sin(free*Math.PI)*9.34;
          const skew=Math.sin(flex-u*27.5);
          const a=f*11.183-flex*.719;
          const x=lerp(latch.x,peak,f)+(2.1*Math.sin(a)+d*12.1)*wave+whip*skew;
          const y=latch.y+71*f+wave*(3.64+1.826*Math.sin(f*12+flex));
          const z=latch.z-.153-33*f+5.14*wave*Math.sin(a*.76)-whip;
          const width=(k===q.section?.613:.465)*(.794+.56*f)*(1-ss(.73,.976,free));
          const theta=.872*Math.sin(f*12.53-flex)+.75*d*wave;
          for(let j=0;j<6;j++){
             const v=width*edge[j];
             points.setXYZ((n+1)*6*k+i*6+j,x+v*Math.cos(theta),y-v*d*.33,
               z+v*Math.sin(theta)+(j===2?.14:0));
          }
       }
    }
    points.needsUpdate=true;
 };
}
