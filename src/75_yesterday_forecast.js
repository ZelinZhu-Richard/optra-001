/* Perforations in the sheet of time. One dynamic batch for all four
   paths. Orange means a suspended foot, red means falling past the book. */
function yesterdayBeads(root){
 const s=new Sheet(false);
 jewel(s,0,0,0,.122,.132,.227,0xffffff,0xffe8d1,5);
 const m=new THREE.InstancedMesh(sheetGeo(s),new THREE.MeshBasicMaterial({vertexColors:true}),128);
 m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 m.frustumCulled=false;m.count=0;m.visible=false;
 const tint=new THREE.Color(),state={cache:null};
 root.add(m);
 return d=>{
    const q=d.r.q;
    const prior=d.reversing||d.part==='study'||d.watch;
    m.visible=!d.turn&&d.open>=3.46&&!q.done&&(prior||d.forecast&&q.copies.length>0);
    if(!m.visible)return;
    const c=state.cache;
    if(!c||c.source!==q||c.start>q.tick||c.prior!==prior||q.tick-c.start>=9||c.keys!==q.keys){
       state.cache=yesterdayForecast(d.r,prior,c);state.cache.keys=q.keys;
    }
    const {trails,count}=state.cache;
    let i=0;
    for(const t of trails){
       if(!prior&&t.role!=='copy')continue;
       let a=t.points[0];
       const col=t.role==='now'?0xdb3526:t.role==='friend'?0xffae2d:t.i?0x8d48e6:0x008ade;
       for(let j=1;j<count;j++){
          const b=t.points[j];
          if(b.fell||a.fell)break;
          const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y;
          const length=Math.hypot(dx,dz,dy);
          if(length>.182&&b.tick>q.tick){
             const k=1-.386*(j/count);
             Q4.setFromUnitVectors(V3.set(0,0,1),S3.set(dx,dy,dz).normalize());
             setInst(m,i,b.x,b.y+.315,b.z,Q4,k);
             m.setColorAt(i,tint.setHex(b.y<-.34?0xff2c16:b.foot<0?0xff9824:col));i++;
             a=b;
          }
       }
    }
    m.count=i;m.visible=i>0;
    if(i)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
 };
}
function yesterdayStarlight(root){
 const s=new Sheet(false);
 clockStar(s,0,0,0,.19,0xffffff);
 const n=142,m=new THREE.InstancedMesh(sheetGeo(s),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),n);
 m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;
 const tint=new THREE.Color();
 root.add(m);
 return d=>{
    let i=0;
    const star=(x,y,z,size,col,k)=>{
       if(size<.075||i>=n)return;
       Q4.setFromEuler(E3.set(.782,k,-k*.473));
       setInst(m,i,x,y,z,Q4,size);m.setColorAt(i,tint.setHex(col));i++;
    };
    const q=d.r.q,t=d.time;
    if(!CALM&&d.open>1.88){
       for(let j=0;j<76;j++){
          const v=hash2(31,j),w=hash2(j,6),a=t*.09+j*2.2367;
          const h=(t*(.871+.36*w)+v*26)%14;
          const r=14.91+w*11;
          star(Math.cos(a)*r,-6+h,Math.sin(a)*r,.516*Math.sin(Math.PI*h/14)*ss(1.88,2.7,d.open),
             j%2?clockInk.honey:clockInk.snow,a+t*1.43);
       }
       const burst=(p,k,amount,gold,color)=>{
          if(k<0||k>=1)return;
          for(let j=0;j<amount;j++){
             const a=j*2.399+2*k,r=(1.93+hash2(j,3)*2.45)*Math.sin(k*1.64);
             const h=1.44+(2.61+hash2(j,94)*3.12)*k-4.1*k*k;
             star(p.x+Math.sin(a)*r,p.y+h,p.z+Math.cos(a)*r,(1-k)*1.397,
                j%3?gold:color,a+k*8.77);
          }
       };
       if(q.stamp>0)burst(yesterdayDatum(q,q.page.stamp),(q.tick-q.stamp)/112,23,clockInk.honey,clockInk.red);
       if(q.done&&d.final)burst(yesterdayDatum(q,q.page.end),d.final/2.174,41,clockInk.snow,clockInk.rose);
       if(d.flash>0)burst(q.hero,1-d.flash,22,d.flashInk,clockInk.snow);
    }
    m.count=i;m.visible=i>0;
    if(i)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
 };
}
