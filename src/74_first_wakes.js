/* Light spun off the two moving paper corners and the swallow. Sample
   the sheet only after this frame's folds and bridle have been pressed.
   Each strip has a fine bright core and a translucent selvage on either
   side. A clean catch travels down its length, away from the next mark. */
function sparkSpool(parent,index,n=36){
 const geometry=new THREE.BufferGeometry();
 const positions=new THREE.BufferAttribute(new Float32Array((n+1)*12),3);
 const dye=new THREE.BufferAttribute(new Float32Array((n+1)*16),4);
 const ids=[];
 for(let j=0;j<n;j++)for(let k=0;k<3;k++){
    const i=j*4+k;
    ids.push(i,i+1,i+4,i+1,i+5,i+4);
 }
 geometry.setAttribute('position',positions.setUsage(THREE.DynamicDrawUsage));
 geometry.setAttribute('color',dye.setUsage(THREE.DynamicDrawUsage));
 geometry.setIndex(ids);
 const mat=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,fog:false,
    side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,forceSinglePass:true});
 const ribbon=new THREE.Mesh(geometry,mat);
 parent.add(ribbon);ribbon.frustumCulled=ribbon.visible=false;
 return {ribbon,n,index,positions,dye,history:null,corner:null,tip:crewV(),
    axis:crewV(),sight:crewV(),side:crewV(),previous:crewV(),past:crewV(),step:crewV()};
}
function sparkFeather(w,q,lens){
 const {n,positions,dye,index,tip,axis,sight,side,past,step}=w;
 const bird=index===2,t=q.t,age=t-q.opened,span=bird?.531:.457;
 const raise=bird?ss(.298,1.322,age):ss(.324,.88,age);
 const fade=raise*ss(34.38,33.41,t)*(CALM?.43:1);
 if(fade<=0||sparkClose(q)){
    w.ribbon.visible=false;w.history=null;return;
 }
 const hist=w.history||(w.history=[]);
 if(hist.length&&(t<hist[0][0]||t-hist[0][0]>.149))hist.length=0;
 if(!hist.length||t>hist[0][0])hist.unshift([t,tip.x,tip.y,tip.z]);
 else{hist[0][1]=tip.x;hist[0][2]=tip.y;hist[0][3]=tip.z;}
 while(hist.length>2&&hist.at(-2)[0]<t-span)hist.pop();
 w.ribbon.visible=hist.length>1;
 if(!w.ribbon.visible)return;
 const life=Math.min(span,t-hist.at(-1)[0]);
 const blue=!bird&&q.side<0,veil=blue?ss(sparkParting,sparkParting+.876,t):0;
 const speed=CALM?0:q.rush,peak=q.marks[q.next-1]===2;
 const wide=bird?.028:.016+.018*speed;
 let j=0;
 for(let i=0;i<=n;i++){
    const u=i/n,target=t-u*life;
    while(j<hist.length-2&&hist[j+1][0]>target)j++;
    const a=hist[j],b=hist[j+1],f=sat((a[0]-target)/(a[0]-b[0]));
    step.set(lerp(a[1],b[1],f),lerp(a[2],b[2],f),lerp(a[3],b[3],f));
    sight.copy(lens.position).sub(step);
    const m=lens.matrixWorld.elements,z=sight.x*m[8]+sight.y*m[9]+sight.z*m[10];
    if(i)axis.copy(step).sub(past);
    else axis.set(b[1]-a[1],b[2]-a[2],b[3]-a[3]);
    side.crossVectors(axis,sight).normalize();
    if(i&&side.dot(w.previous)<0)side.negate();
    w.previous.copy(side);
    past.copy(step);
    const flare=!CALM&&peak&&!bird?ss(.122,0,Math.abs(q.last-target)):0;
    const k=(1-u*u)*ss(.89,3.73,z);
    const alpha=k*fade*(.541+.212*speed+.22*flare);
    const width=Math.min(Math.max(0,z)*.007,wide+.032*flare)*k;
    for(let v=0;v<4;v++){
       const d=(v<2?-1:1)*width*(v===0||v===3?3.28:.528);
       positions.setXYZ(i*4+v,step.x+d*side.x,step.y+d*side.y,step.z+d*side.z);
       dye.setXYZW(i*4+v,1-.661*veil,.616+.312*veil+.071*flare,.17+.79*veil+.293*flare,
          v===0||v===3?0:alpha);
    }
 }
 positions.needsUpdate=dye.needsUpdate=true;
}
function sparkWakes(a,q,L,bird,lens){
 for(let i=0;i<3;i++){
    const w=a.ribbons[i];
    if(i===2)w.tip.copy(bird.position);
    else{
       w.corner??=L.table.indexOf(3*(leafNZ*leafCols+i*leafNX));
       w.tip.fromBufferAttribute(L.mesh.geometry.attributes.position,w.corner);
       L.mesh.localToWorld(w.tip);
    }
    sparkFeather(w,q,lens);
 }
}
