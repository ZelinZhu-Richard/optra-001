/* The same die that leaves a stamp on the glider becomes a constellation.
   A plain climb still gets its own sky. Count only stars actually caught. */
function summitMint(v,blue){
 const pins=v.pins=new THREE.InstancedMesh(sheetGeo(sparkDie(blue)),
    new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),6);
 v.root.add(pins);pins.frustumCulled=false;
 pins.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 v.dies=[];v.dies[+blue]=pins.geometry;
}
function summitVault(v,t,f,fall,side){
 const {lines:c,shine:s}=v;
 const blue=fall?.side<0,n=fall?.caught||0;
 const gold=0xffc646,white=0xfff9d3,mid=blue?0x71f9ff:0xffaf47;
 const flare=ss(4.914,5.516,t)*ss(6.49,5.48,t),turn=ss(4.936,6.878,t);
 const ink=ss(4.883,5.46,t);
 if(v.pins)v.pins.visible=false;
 if(t<4.459)return;
 const slim=ss(1.348,.413,camera.aspect);
 const a=f.az-side*.071*(1-turn);
 const radius=17.6-6.89*slim;
 const at=(x,y,z)=>summitPoint(LAMP,a,z,y,x);
 const port=(th,scale=1,z=0)=>at(radius*scale*Math.sin(th),
    10.9+(16.46+1.84*slim)*Math.cos(th)*scale,-14.26+z-.42*Math.sin(th*2+t*1.31));
 const top=port(0);
 if(flare){
    const b=f.bird;
    s.dot(b.x,b.y,b.z,20*flare,gold,flare*.972);
    s.dot(b.x,b.y,b.z,5.36*flare,white,flare*.927);
    c.star(b.x,b.y,b.z,.196*flare,3.774*flare,white,flare,1.222+t*.34,6);
 }
 if(ink){
    const gleam=ss(5.04,6.392,t);
    const moon=at(0,11.7,-17);
    s.dot(moon.x,moon.y,moon.z,57,mid,gleam*.391);
    s.dot(top.x,top.y,top.z,17,white,gleam*.692);
    c.star(top.x,top.y,top.z,.128,2.416*gleam,white,gleam,.052*Math.sin(3*t),4);
    for(const d of [-1,1]){
       let b=port(0);
       for(let j=1;j<=82;j++){
          const u=j/82,arc=u*(.094+2.031*turn),p=port(arc*d);
          const k=ink*ss(1,.77,u);
          const w=.023+.014*gleam;
          wickStitch(v,b,p,w,w,white,k*.786);
          b=p;
          if(j%2)continue;
          const th=2.22*u*d;
          const size=(j%6?.022:.062)+.033*flare;
          const lo=port(th,1.043),hi=port(th,1.043+size);
          const gain=ss(u,u+.124,turn)*k;
          if(gain){
             wickStitch(v,lo,hi,.039,.012,mid,gain*.927);
             if(j%6===0)c.star(hi.x,hi.y,hi.z,.067,.264,white,gain,t+j);
          }
       }
    }
 }
 if(n){
    if(!v.pins)summitMint(v,blue);
    const m=v.pins;
    m.geometry=v.dies[+blue]||(v.dies[+blue]=sheetGeo(sparkDie(blue)));
    m.visible=true;
    let count=0;
    for(let i=0;i<n;i++){
       const start=4.68+.123*i,age=t-start;
       if(age<0)continue;
       const source=summitBird(start,LAMP,f.a,side);
       const th=(i-(n-1)*.5)*.385*side;
       const end=port(th,1.011,.111);
       const dot=u=>{
          const g=ss(0,1,u),jump=Math.sin(Math.PI*g);
          const h=1-u;
          return {x:lerp(source.x,end.x,g)+side*jump*2.61,
              y:lerp(source.y,end.y,g)+jump*(i%2?3.645:2.954)+g*.141*Math.cos(t*2.378+i),
              z:lerp(source.z,end.z,g)+jump*h*6.344};
       };
       const u=sat(age/(1.47+.035*i)),p=dot(u);
       if(u<1){
          let last=p;
          for(let j=1;j<=24;j++){
             const k=j/24,b=dot(Math.max(0,u-k*.437));
             wickStitch(v,last,b,.07*(1-k),.074*(1-k),i%2?white:mid,Math.sin(u*Math.PI)*.95);
             last=b;
          }
       }
       const nice=+(i<fall.perfect);
       const blink=age>1.464?.5+.49*Math.sin(5.65*t+3.414*i):.72;
       const r=(1.04+.147*nice)*ss(0,.396,age)*(.86+.126*blink)*(1-.15*slim);
       const dir=Q4.setFromEuler(E3.set(-.154,a+Math.PI*2*ss(.16,.9,u),.052*Math.cos(i+.74*t),'YXZ'));
       setInst(m,count++,p.x,p.y,p.z,dir,r);
       s.dot(p.x,p.y,p.z,r*(6.312+1.241*nice),mid,.521+.358*blink);
       if(nice)c.star(p.x,p.y+.836*r,p.z,.049*r,blink*r*.762,white,.97,side*t*1.36);
    }
    m.count=count;m.instanceMatrix.needsUpdate=true;
 }
}

function summitDusk(t,side){
 const k=ss(2.436,6.996,t);
 if(!k)return;
 const cool=side<0;
 const tint=(o,w,c,u=k)=>o.lerp(tmpB.setHex(cool?c:w),u);
 tint(U.uSky0.value,0xffbc69,0x79e2fa);
 tint(U.uSky1.value,0xd2534d,0x1f67a1);
 tint(U.uSky2.value,0x511348,0x0d133e);
 tint(scene.fog.color,0xa7484d,0x244481,.832*k);
 tint(sun.color,0xffc567,0x97d5ff);
 tint(hemi.color,0xffce89,0xb9dcff);
 hemi.intensity=lerp(hemi.intensity,2.377,k);
 sun.intensity=lerp(sun.intensity,2.715,k);
 const flash=ss(5.014,5.61,t)*ss(7.96,5.62,t);
 U.uSky0.value.lerp(tmpB.setHex(0xffd672),flash*.284);
}
function summitEscort(v,t,f,side,stair){
 const blue=side<0;
 if(v.school)for(const r of v.school)r.mesh.visible=false;
 if(v.fleet)v.fleet.visible=false;
 if(!side)return;
 const slim=ss(1.534,.421,camera.aspect),pace=t-4.226;
 const stride=.98-.545*slim;
 if(blue&&!v.school)v.school=[1,3,5].map(id=>{
    const r=crewManta(id);
    v.root.add(r.mesh);r.mesh.visible=r.mesh.castShadow=r.mesh.receiveShadow=false;
    return r;
 });
 if(!blue&&!v.fleet){
    v.fleet=flock(summitHull(),12,{shadow:false});v.root.add(v.fleet);
    v.fleet.visible=false;v.fleet.material.emissive.setHex(0x6a270e);
 }
 if(pace<0)return;
 // Make room for the antlers on the side from which the dragon rises.
 const leave=stair?ss(6.607,9.96,t):0;
 const at=(x,y,z)=>{
    const part=x*side>0?leave:0;
    return summitPoint(LAMP,f.az,z-4.83*part,y-1.94*part,(x+side*42.7*part)*stride);
 };
 if(blue){
    for(let i=0;i<3;i++){
       const d=i===1?1:-1;
       const u=pace-[0,.575,1.237][i],l=ss(0,3.228,u);
       if(u<=0)continue;
       const bx=[18.7,21.5,13.36][i];
       const x=d*(bx+u*(i===2?4.43:1.879));
       const y=-3+l*[20.7,13.7,26.93][i]+Math.sin(1.292*u+3.938*i)*2.284;
       const z=-18.554+u*3.618-(i===2?14.128:0);
       const p=at(x,y,z);
       const size=[.827,.59,.342][i]*stride;
       crewRayPose(v.school[i],{...p,size,pitch:.74-.973*l,yaw:f.az+Math.PI+d*(.648+.117*i),
          bank:d*(.19+.32*Math.sin(1.236*u+1.13*i)),pulse:.46+.243*Math.sin(1.486*t+i),
          fade:ss(0,1.094,u)},t*1.34);
    }
 }else{
    const m=v.fleet;
    let n=0;
    for(let i=0;i<12;i++){
       const d=i%2?1:-1,j=i>>1;
       const u=pace-.284*j-(i%2?.474:0),l=ss(0,3.638,u);
       if(u<=0)continue;
       if(slim>.56&&(j===2||j===5))continue;
       const x=d*([19,38,46,14,69,89][j]+u*(i%2?1.883:2.097));
       const y=-5.3+([13.9,29.083,7.05,7.475,24.73,17.435][j]+Math.cos(1.274*i)*2.5)*l+1.07*Math.sin(u*1.39+.535*i);
       const z=-16.256+u*2.831-j*7.63;
       const p=at(x,y,z);
       const scale=stride*[1.437,.817,.915,.637,1.032,.785][j]*ss(0,.957,u);
       setInst(m,n++,p.x,p.y,p.z,Q4.setFromEuler(E3.set(.357*(1-l)-.042,f.az+Math.PI+d*(.628+j*.098-.114*Math.cos(t*1.323)),.239*d*Math.sin(i+u),'YXZ')),scale);
       const front=at(x,y+1,z+1.624);
       v.shine.dot(front.x,front.y,front.z,scale*7.8,0xff651e,l*.361);
    }
    m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;
 }
}

function summitClouds(root){
 const banks=[];
 for(let i=0;i<105;i++){
    const layer=i%3,theta=2.3999632*i;
    const u=hash2(i,422),g=hash2(i,465);
    const r=[67,121,208][layer]*(1+u*.316);
    const h=[12.167,19.213,36.945][layer]*(.79+.5*g);
    const y=[-19,-13.9,-22.8][layer]+(u-.5)*h*.929;
    const p=summitPoint(LAMP,theta,r,y);
    banks.push({...p,w:h*(2.481+1.485*hash2(i,74)),h,g,weight:.8+.174*hash2(i,19),eye:0});
 }
 return sparkCloudSheet(root,banks,true);
}

/* The two near hulls pass close enough for the cabin lights to show.
   Use the same ribs and keel as the skiffs in the opening. */
function summitHull(){
 const s=sparkJunk();
 for(const d of [-1,1]){
    const side=(u,h)=>[d*((1.6+h)*Math.sin(Math.PI*u)+.056),h*1.9+6.1*(u-.45)**2,12*u-6];
    for(let j=0;j<9;j++){
       const a=j/9,b=(j+1)/9;
       for(const y of [-.622,-.16,.167]){
          s.quad(side(a,y),side(b,y),side(b,y+.046),side(a,y+.046),y<-.5?0xe5852c:0xffffb8);
       }
       if(j===0||j===8)continue;
       const gem=(u,v)=>side((j+u)/9,v);
       const ink=j%3===0?0xff9822:0xffd464;
       s.quad(gem(.1,-.379),gem(.48,-.192),gem(.913,-.379),gem(.48,-.571),ink);
       s.tri(gem(.25,-.366),gem(.54,-.227),gem(.48,-.504),0xffffc4);
    }
 }
 return s;
}
