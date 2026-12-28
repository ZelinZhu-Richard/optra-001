/* Two loops of silk with woven edges. Each loop closes on its first
   vertex. The narrow rim follows the twist all the way round the cloth. */
function makeRelayLace(){
 const g=new THREE.BufferGeometry(),steps=112;
 const edge=[-1,-.9,-.84,-.74,.54,.74,.86,1],stride=edge.length;
 const n=4*(steps+1)*stride;
 const points=new THREE.BufferAttribute(new Float32Array(n*3),3);
 const dye=new THREE.BufferAttribute(new Float32Array(n*3),3);
 points.setUsage(THREE.DynamicDrawUsage);dye.setUsage(THREE.DynamicDrawUsage);
 const indices=[];
 for(let l=0;l<4;l++)for(let j=0;j<steps;j++){
    const i=(l*(steps+1)+j)*stride;
    for(let m=i;m<i+stride-1;m++)indices.push(m,m+1,m+stride,m+1,m+stride+1,m+stride);
 }
 g.setIndex(indices);g.setAttribute('position',points);g.setAttribute('color',dye);
 const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true,
     transparent:true,depthWrite:false,forceSinglePass:true,fog:false});
 const fabric=new THREE.Mesh(g,mat);fabric.frustumCulled=false;fabric.renderOrder=6;scene.add(fabric);
 const colors=[
   [0x972321,0xffc459,0xffede0,0xe7381f,0xc72419,0x941112,0xffb950,0xab211b],
   [0x9e4a03,0xfee591,0xffffd8,0xffa322,0xff8618,0xe04f09,0xfff0b2,0xc9500d],
   [0xbc5415,0xfff1b2,0xffffff,0xffde45,0xffb624,0xf98310,0xffffd4,0xe68612],
   [0xd26b1f,0xffae28,0xffffda,0xfffcd6,0xffeb92,0xffca65,0xffb742,0xe46419]
 ].map(row=>row.map(c=>new THREE.Color(c)));
 function weave(r,fx,fz,t){
    const q=r.point,hot=r.near,perfect=hot&&r.dist<=6;
    const fade=ss(1.05,5.3,r.dist);
    fabric.visible=r.n<3&&fade>.012;
    if(!fabric.visible)return;
    mat.opacity=fade;
    let count=0;
    for(let l=0;l<2;l++){
       const color=colors[l?3:perfect?2:hot?1:0];
       const pace=CALM?.43:1,wind=t*pace*(l?-.89:1.24);
       const width=l?.146:.328;
       const scale=(l?.816:.97)*(.72+.31*ss(3.44,25,r.dist));
       for(let j=0;j<=steps;j++){
          const u=TAU*j/steps;
          const ca=Math.cos(u),sa=Math.sin(u);
          const lace=3*u+wind*1.61+l*2.4,k=Math.sin(lace),lift=Math.cos(lace);
          const rad=scale*(5.29+k*.54+Math.cos(2*u+wind)*.834);
          const depth=scale*(lift*1.21+Math.sin(2*u-wind)*.81);
          const twist=1.23*Math.sin(2*u-wind*.72)+.29*Math.cos(5*u+wind);
          const side=Math.cos(twist)*width,bow=Math.sin(twist)*width;
          const light=.79+.2*Math.cos(twist+.31)+.17*Math.sin(u*5-wind);
          for(let f=0;f<stride;f++){
             const m=edge[f],d=depth+bow*m,w=rad+side*m;
             const c=color[f];
             points.setXYZ(count,q.x-fz*ca*w+fx*d,q.y+sa*w,q.z+fx*ca*w+fz*d);
             dye.setXYZ(count++,c.r*light,c.g*light,c.b*light);
          }
       }
    }
    // Continue the two loose ends from material points on the outer
    // band. The sine travels down each tail from its actual attachment.
    const color=colors[perfect?2:hot?1:0];
    for(let i=0;i<2;i++){
       const sign=i*2-1,index=(i?107:61)*stride+4;
       const x=points.getX(index),y=points.getY(index),z=points.getZ(index);
       for(let j=0;j<=steps;j++){
          const u=j/steps,s=u*15-t*(CALM?1.07:3.41);
          const turn=Math.cos(s)*1.22;
          const wave=sign*(u*4.62+Math.sin(s)*u*1.51);
          const reach=u*(8.38+Math.sin(u*6.24+t)*2.47);
          const w=(.062+.32*ss(0,.17,u))*(1-u*.96);
          const bright=.79+.23*Math.cos(2*turn);
          for(let f=0;f<stride;f++){
             const h=w*edge[f],lateral=wave+h*Math.cos(turn),d=reach+h*Math.sin(turn);
             const Y=y-u*7.19+Math.sin(s-t)*u*2+.35*h*sign;
             const col=color[f];
             points.setXYZ(count,x-lateral*fz+d*fx,Y,z+lateral*fx+d*fz);
             dye.setXYZ(count++,col.r*bright,col.g*bright,col.b*bright);
          }
       }
    }
    points.needsUpdate=dye.needsUpdate=true;
 }
 return {weave,hide:()=>{fabric.visible=false;}};
}
