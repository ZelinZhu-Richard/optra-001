
/* One reusable batch of folded sparks and one for the solid thrown nibs.
   Age is read directly from the duel, including in slow motion and replays. */
const courtSparks=(()=>{
 const point=new THREE.OctahedronGeometry(1,0);
 const points=new THREE.InstancedMesh(point,new THREE.MeshBasicMaterial(),720);
 const S=new Sheet(false);
 S.plate([0,.027,-1.139],[.21,.12,.439],[-.21,.12,.439],.084,jet,gild);
 S.plate([0,.06,-1.138],[.096,.04,.615],[-.097,.04,.615],.108,gild);
 for(const k of [-1,1])for(let j=0;j<3;j++)
   vane(S,[k*.032,.11,-.376+j*.246],[k*.426,.271,.537+j*.237],.164,.102,j%2?0xff7f29:gild,jet,paleGild);
 const nibs=new THREE.InstancedMesh(sheetGeo(S),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true}),14);
 const tmp=new THREE.Object3D(),color=new THREE.Color();
 for(const m of [points,nibs]){
   court.root.add(m);m.count=0;m.frustumCulled=false;
   m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 }
 let used=0;
 const spark=(x,y,z,r,h,w,angle,pitch,roll,tint)=>{
   if(used>=720||y<-.095||h<=.001||r<=.001)return;
   tmp.position.set(x,y,z);tmp.scale.set(r,h,w);
   tmp.rotation.set(pitch,angle,roll,'YXZ');tmp.updateMatrix();
   points.setMatrixAt(used,tmp.matrix);points.setColorAt(used,color.setHex(tint));used++;
 };
 const impact=(d,e,t,number,speed,life,height,base,bright)=>{
   const u=(t-e.t)/life;if(u<0||u>1)return;
   const fall=1-u*u;
   for(let j=0;j<number;j++){
     const noise=hash2(e.id,j),spin=hash2(e.id*3,j+1),a=j*2.39+e.yaw;
     const lean=(noise-.38)*1.88;
     const rise=height+(1+lean*4.58)*u-u*u*(height+.657);
     const r=(.02+u*speed)*(.21+spin)*(1-.24*u);
     const length=(.127+.317*noise)*fall*e.k;
     spark(e.x+r*Math.sin(a),rise,e.z+r*Math.cos(a),
       .043*fall*e.k,length,.052*fall*e.k,a,1.36-lean+u*(1+noise),u*spin*5.4,j%3?base:bright);
   }
 };
 return function drawCourtEffects(d,t,reverse=false){
   if(reverse){points.count=nibs.count=0;return;}
   const {b,p,index}=d;
   const cold=index===2,alarm=cold?0x64ffc8:0xff7716;
   const dark=cold?0x0e4666:0x7c1533;
   const m=INK_MOVES[b.move];used=0;
   const limit=CALM?.52:1;
   for(const [i,q] of d.shots.entries()){
     const wobble=Math.sin(t*11+i);
     tmp.position.set(q.x,1.012+wobble*.132,q.z);tmp.rotation.set(.068,q.angle,.26*wobble,'YXZ');
     tmp.scale.setScalar(cold?.96:1.07);tmp.updateMatrix();
     nibs.setMatrixAt(i,tmp.matrix);
     for(let n=0;n<4;n++){
        const s=1-n/5,dist=.056+.037*n;
        spark(q.x-q.dx*dist,.986+wobble*.081+n*.06,q.z-q.dz*dist,.126*s,.743*s,.111*s,
          q.angle,Math.PI/2,.031*wobble,n%2?alarm:0xfff8a8);
     }
   }
   nibs.count=d.shots.length;if(nibs.count)nibs.instanceMatrix.needsUpdate=true;
   for(const seal of d.seals){
      if(seal.kind==='wave'){
        const count=Math.floor(Math.min(113,46+seal.r*4.87)*limit);
        const r=seal.r;
        if(seal.age<=0||seal.hit)continue;
        for(let j=0;j<count;j++){
          const a=j*TAU/count+seal.age*.21;
          const x=seal.x+r*Math.sin(a),z=seal.z+r*Math.cos(a);
          if(Math.hypot(x,z)>17.4)continue;
          const h=.167+hash2(j,33)*.294;
          spark(x,.15,z,.134,h,.179,a,.74,.01,j%4?alarm:0xfff2a4);
          if(j%4===1)spark(x,.14,z,.099,.56,.147,a,.23,.29,dark);
        }
      }else if(seal.age>-.46){
        const u=sat(seal.age/.51),r=seal.r;
        const rise=ss(-.4,0,seal.age);
        if(seal.age<0){
          const y=(1-rise)*7;
          spark(seal.x,y+1.33,seal.z,.493,1.34,.46,t*2,0,0,dark);
          spark(seal.x,y+1.58,seal.z,.52,.96,.54,t*2,0,0,alarm);
        }else for(let j=0;j<17;j++){
          const a=TAU*j/17,s=hash2(j,197),dist=r*(.38+u*.61)*(.41+s*.67);
          spark(seal.x+dist*Math.sin(a),.11+u*2.5*(1-u),seal.z+dist*Math.cos(a),
             .27*(1-u),(1.63+.93*s)*(1-u)**1.42,.232*(1-u),a,.28+u*.49,0,j%3?dark:alarm);
        }
      }
   }
   if(b.state==='strike'){
     const u=b.age/b.duration;
     if(m.shape==='beam'||m.shape==='spokes'){
       const angles=m.shape==='beam'?[b.angle]:rayAngles(m,b.angle);
       for(const a of angles){
         const r=ringLength(b.x,b.z,a,17.45);
         const f=1-ss(.85,1,u);
         for(let j=0;j<5;j++){
           const d=(j-2)*m.width*.338;
           const x=b.x-Math.sin(a)*.5*r+Math.cos(a)*d,z=b.z-Math.cos(a)*.5*r-Math.sin(a)*d;
           const h=(.34+.064*Math.sin(t*27+j))*f;
           spark(x,h+.045,z,m.width*.37*f,r*.521,h,a,Math.PI/2,0,j%2?dark:j===2?0xfff2c5:alarm);
         }
         for(let j=0;j<21*limit;j++){
           const k=hash2(j,189),v=(k+u*2)%1;
           const x=b.x-Math.sin(a)*v*r+Math.cos(a)*Math.sin(j)*m.width*.83;
           const z=b.z-Math.cos(a)*v*r-Math.sin(a)*Math.sin(j)*m.width*.83;
           spark(x,.264+.652*k,z,.055*f,.29+f*.51,.074*f,a,-1.11,.046,j%2?alarm:0xffed95);
         }
       }
     }else if(m.shape==='circle'||m.shape==='arc'){
       const r=m.reach*(.59+.497*ss(0,.72,u)),w=m.angle||Math.PI;
       const count=Math.floor(58*limit);
       for(let j=0;j<count;j++){
          const a=b.angle+w*(2*j/count-1),v=hash2(8,j),rr=r*(.863+.151*v);
          const y=.18+.56*(1-u)*(1-u)+.37*v;
          spark(b.x-Math.sin(a)*rr,y,b.z-Math.cos(a)*rr,.124*(1-u),.563*(1-u),.19*(1-u),
            a,.24+u,.66+u,j%3?alarm:0xffeda5);
       }
     }else if(m.shape==='rush'){
       for(let j=0;j<34*limit;j++){
         const q=(hash2(j,12)+u*3.45)%1,h=(j%2?-1:1)*m.width*(.731+q*.366);
         const dist=Math.min(b.reach*u,4.72*q),a=b.angle;
         const x=b.x+Math.sin(a)*dist+Math.cos(a)*h,z=b.z+Math.cos(a)*dist-Math.sin(a)*h;
         spark(x,.149+q*.77,z,.073*(1-q),.849*(1-q),.086*(1-q),a,1.29,0,j%2?alarm:paleGild);
       }
     }
   }
   if(b.state==='wind'||b.state==='stagger'){
     const open=b.state==='stagger',pct=b.age/b.duration;
     for(let j=0;j<16*limit;j++){
       const a=t*2.11+j*2.399;
       const v=(j/18+1+t*(open?.458:.811))%1;
       const r=open?d.card.radius+.66:(1-v)*1.06+d.card.radius;
       const k=Math.sin(v*Math.PI)*(open?1:.8*pct);
       spark(b.x+r*Math.sin(a),open?.68+v*3.71:2.9-2.17*v,b.z+r*Math.cos(a),.091*k,.261*k,.093*k,a,.14,0,
          open?0xfffac1:j%2?dark:alarm);
     }
   }
   for(const e of d.events){
     const k=t-e.t;
     switch(e.type){
       case 'perfect':case 'sealbreak':case 'gale':
         impact(d,e,t,Math.floor(48*limit),e.type==='gale'?7.84:3.71,.682,1.12,e.type==='gale'?0x6bfff2:gild,0xfffedd);break;
       case 'hit':case 'block':case 'hurt':case 'stagger':
         impact(d,e,t,Math.floor((e.type==='block'?12:25)*limit),2.41,.418,1.26,e.type==='hurt'?0xc12427:e.type==='block'?jet:gild,0xfffede);break;
       case 'free':case 'turn':impact(d,e,t,Math.floor(137*limit),6.9,1.96,2.34,alarm,0xfff3d4);break;
       case 'roll':impact(d,e,t,Math.floor(11*limit),1.6,.343,.226,0xe9c395,0xfffce1);break;
       case 'mend':
        if(k<.659)for(let j=0;j<16;j++){
          const v=k/.659,a=j*2.393+v*2.138;
          spark(e.x+Math.sin(a)*.759,v*2.74+hash2(j,11)*.547,e.z+Math.cos(a)*.759,
           .098*(1-v),.184,.083*(1-v),a,.27,0,j%2?0x66f7b7:0xfefbd1);
        }
        break;
     }
   }
   points.count=used;
   if(used)points.instanceMatrix.needsUpdate=points.instanceColor.needsUpdate=true;
 };
})();

