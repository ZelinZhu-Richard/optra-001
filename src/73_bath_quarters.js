/* Turn a bell around its empty throat. Thin sails hang from its crown.
   The same tool makes the big gate, the three voices and the heavy
   knocker carried all the way down from the old foundry. */
function drownedBell(cargo=false){
 const S=new Sheet(false);
 const tin=cargo?0x345c6a:mSun,copper=cargo?0x153448:mOchre;
 const profile=[
    [.177,1.49,.332,1.42,mGold,mOchre],
    [.332,1.42,.314,1.22,mRed,mRust],
    [.314,1.22,.781,1.136,tin,copper],
    [.781,1.136,.988,.788,tin,copper],
    [.988,.788,1.04,.637,seaGlint,seaCandle],
    [1.04,.637,1.12,-.306,tin,copper],
    [1.12,-.306,1.234,-.47,mOil,mRust],
    [1.234,-.47,1.465,-.733,tin,copper],
    [1.465,-.733,1.648,-.821,seaCandle,seaGlint],
    [1.648,-.821,1.651,-.952,mRed,mRust],
    [1.651,-.952,1.45,-.952,mGold,mOchre],
    [1.45,-.952,.574,.314,mKeel,mRust],
    [.574,.314,.09,.314,mKeel,mOil]
 ];
 for(const [a,b,c,d,e,f] of profile)S.ring(13,a,b,c,d,e,f,.022);
 S.ring(6,.116,.325,.147,-1.36,mRed,mRust);
 S.ring(7,.273,-1.19,.364,-1.44,mGold,mOchre);
 S.ring(7,.364,-1.44,.177,-1.665,seaCandle,seaGlint);
 S.disc(14,.177,-1.665,seaGlint,-1);
 for(let i=0;i<8;i++){
    S.at(0,.135,0,TAU*i/8,.078);
    const diamond=(u,h,c)=>S.quad([-u,0,h],[0,u*1.55,h],[u,0,h],[0,-u*1.55,h],c);
    diamond(.258,1.09,mRust);diamond(.185,1.13,seaGlint);
 }
 S.at(0,1.72,-.11,0,Math.PI/2);
 formHoop(S,10,.407,0,.162,.22,mGold,mRed);
 return S;
}
function choirTurn(){
 const S=new Sheet(false);
 for(const sign of [-1,1]){
    const r=2.525*sign;
    S.box(r,0,0,.47,7.71,.52,mRed,mRust);
    S.box(r,-2.98,0,.81,1.92,.84,mOil,mGold);
    S.box(r,-1.98,0,.96,.24,.894,seaGold,seaGlint);
    S.box(r,2.756,0,.627,.581,.694,mOil);
    S.box(r,3.59,0,.164,1.603,.246,seaCandle);
    spar(S,[r,-1.89,0],[sign*2,-3.72,0],.12,mGold,mOchre);
    spar(S,[r,1.08,0],[sign*1.12,2.313,0],.12,mGold,mOchre);
    S.quad([r,2.46,-1.28],[r,2.46,1.28],[sign*3.84,3.215,1.455],[sign*3.84,3.215,-1.455],mSun);
    S.quad([r,2.46,-1.28],[r,2.46,1.28],[0,3.917,1.012],[0,3.917,-1.012],mRust);
    for(const z of [-1.18,1.18]){
       spar(S,[r,2.46,z],[0,3.917,z*.839],.075,mRed,mGold);
    }
 }
 S.box(0,2.447,0,6.43,.45,.73,mRed,mGold);
 S.box(0,2.16,0,5.8,.142,.442,seaFillet);
 S.box(0,3.942,0,.19,.19,2.75,seaCandle);
 return S;
}
function etchedWheel(S,n,r,light,base=mOil){
 formHoop(S,n,r,-.125,.176,.25,base,mOchre);
 formHoop(S,n,r-.203,-.069,.062,.136,light,light);
 for(let i=0;i<n;i++){
    const a=TAU*i/n,u=Math.cos(a),v=Math.sin(a),high=i%3===0;
    const e=r+(high?.836:.289),g=r-.152;
    const t=high?.244:.126;
    const c=[u*g-v*t,0,v*g+u*t],d=[u*g+v*t,0,v*g-u*t];
    const m=[u*(r+.02),.165,v*(r+.02)],b=[u*e,0,v*e];
    S.tri(c,b,m,high?mRed:mGold).tri(m,b,d,high?light:mOchre);
    if(high)S.tri(c,d,[u*(r-.66),0,v*(r-.66)],light);
 }
}
function relayBell(s,where,k){
 const root=branch(s.live,where.x,where.y,where.z);
 const portal=k===0,target=portal?MinnowCradle:CHOIR_WELL;
 const yaw=Math.atan2(target.x-where.x,target.z-where.z);
 root.rotation.y=yaw;
 const bell=bathMesh(s,drownedBell(),root);
 if(!portal)bathMesh(s,choirTurn(),root);
 else bell.scale.setScalar(1.34);
 const plate=new Sheet(false);
 etchedWheel(plate,24,portal?5.43:3.97,portal?seaCandle:seaLagoon);
 const gear=bathMesh(s,plate,root);
 gear.rotation.x=Math.PI/2;gear.position.z=portal?-.236:-1.27;
 const letters=new Sheet(false);
 for(let i=0;i<k;i++){
    letters.at((i-(k-1)/2)*.514,3.46,.616);
    letters.box(0,0,0,.19,.78,.19,seaLagoon);
 }
 if(k)bathMesh(s,letters,root);
 return {root,bell,gear};
}
function socketBasin(s){
 const S=new Sheet(false);
 S.ring(15,3.46,-4,3.13,-2.27,seaWine,mOil);
 S.ring(15,3.13,-2.27,3.21,-1.98,seaCandle,mGold);
 S.ring(15,3.21,-1.98,1.82,-1.96,mRed,mRust);
 S.ring(15,1.82,-1.96,1.803,-3.76,mKeel);
 for(let i=0;i<9;i++){
    S.at(0,0,0,TAU*i/9);
    S.box(3.149,-1.168,0,.397,2.39,.46,mGold);
    S.box(3.149,.09,0,.492,.413,.492,seaGlint);
    spar(S,[3.15,.22,0],[4.201,1.52,0],.152,mOchre,mRed);
 }
 const v=CLOCK_CRADLE;
 const crown=bathMesh(s,S);
 crown.position.set(v.x,v.y,v.z);
}
function soundSocket(s){
 const root=branch(s.live,CHOIR_WELL.x,CHOIR_WELL.y,CHOIR_WELL.z);
 const wheel=new Sheet(false);
 etchedWheel(wheel,24,4.29,seaLagoon,mRed);
 bathMesh(s,wheel,root);
 const c=new Sheet(false);
 for(const a of GLASS_TONGUES){
    const dx=a.x-CHOIR_WELL.x,dz=a.z-CHOIR_WELL.z;
    c.at(0,0,0,Math.atan2(dx,dz));
    for(let j=0;j<10;j++){
       const k=j*1.52+6;
       c.quad([-.183,0,k],[0,0,k+.667],[.183,0,k],[0,0,k-.169],j%3===1?seaCandle:seaLagoon);
    }
 }
 bathMesh(s,c,root);
 return root;
}
function reefCourse(s){
 const hoops=[];
 const route=new Sheet(false);
 for(let i=1;i<s.map.arc.length;i++){
    const {x,y,z,fx,fy,fz}=s.map.arc[i];
    if(i%8===0)continue;
    route.at(x,y,z,Math.atan2(-fx,-fz),Math.asin(fy));
    for(const k of [-1,1]){
       const c=k*2.73;
       route.tri([c-.125,-1.24,.39],[c+.125,-1.24,.39],[c,-1.24,-.76],seaCandle);
    }
 }
 bathMesh(s,route,s.live);
 for(const mark of s.map.course){
    const root=branch(s.live,mark.x,mark.y,mark.z);
    root.rotation.set(mark.pitch,-mark.yaw,0,'YXZ');
    const S=new Sheet(false);
    S.at(0,0,0,0,Math.PI/2);
    etchedWheel(S,24,mark.r,mark.i===0?seaGlint:seaLagoon,mRed);
    const rim=bathMesh(s,S,root);
    const lip=new Sheet(false);
    for(const sign of [1,-1]){
       lip.at(0,0,0,0,0,sign*Math.PI*.5);
       lip.tri([-1.17,mark.r+.53,0],[1.17,mark.r+.53,0],[0,mark.r-1.12,0],seaCandle);
       lip.tri([-1.17,mark.r+.53,0],[0,mark.r+2.15,0],[1.17,mark.r+.53,0],seaGlint);
       for(let j=0;j<4;j++)lip.tri([-.49,mark.r+.83,-j],[.49,mark.r+.83,-j],[0,mark.r+.83,-j-1.24],seaGlint);
    }
    lip.at(0,0,0,0,Math.PI/2);
    formHoop(lip,34,mark.r-.268,-.22,.233,.44,seaGlint,seaCandle);
    const focus=bathMesh(s,lip,root);
    hoops.push({root,rim,focus});
 }
 return hoops;
}
function eyeletLine(s){
 const S=new Sheet(false);
 S.at(0,0,0,0,Math.PI/2);
 S.ring(4,.073,0,.073,.81,mOil,seaGilt).ring(4,.083,.81,.083,1,seaGlint,mGold);
 const m=new THREE.InstancedMesh(wetGeometry(S),s.stone,44);
 s.live.add(m);m.frustumCulled=false;
 m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.visible=false;
 return {m,art:new THREE.Object3D()};
}
function towDrawing(s,q){
 const {m,art}=s.metal.wire;
 m.visible=false;
 if(!q.tow)return;
 let n=0;
 const connect=(a,b)=>{
    const r=distanceTo(a,b);
    if(r<.006)return;
    art.position.set(a.x,a.y,a.z);
    art.lookAt(b.x,b.y,b.z);art.scale.set(1,1,r+.036);
    art.updateMatrix();m.setMatrixAt(n++,art.matrix);
 };
 let a=q.p;
 for(const b of q.tow.line){connect(a,b);a=b;}
 connect(a,q.cargo);
 m.visible=n>0;m.count=n;m.instanceMatrix.needsUpdate=true;
}
function drawMetal(s){
 socketBasin(s);
 const carillon=[LOW_QUAY,...GLASS_TONGUES].map((at,k)=>relayBell(s,at,k));
 const cargo=bathMesh(s,drownedBell(true),s.live);
 s.metal={racer:glassRacer(s),cargo,carillon,choir:soundSocket(s),hoops:reefCourse(s),wire:eyeletLine(s)};
}
function windMetal(s,d,t){
 const {q}=d,{carillon,choir,hoops,cargo}=s.metal;
 showGlassRacer(s,q,t);
 const eye=s.lens.position;
 for(let k=0;k<carillon.length;k++){
    const {root,bell,gear}=carillon[k];
    root.visible=eye.distanceToSquared(root.position)<24649;
    if(!root.visible)continue;
    const done=k===0?q.awake:q.flags&1;
    const dt=(q.tick-q.last-5*(k===0?14:q.heard[k-1]))/120;
    const flash=dt>0&&dt<2.8&&(k===0&&done||k>0&&q.heard[k-1]>=0)?Math.exp(-dt*1.27):0;
    const light=done?1:0;
    gear.rotation.y=t*(.158+.382*light);
    gear.rotation.z=0;
    gear.scale.setScalar(1+.041*Math.sin(t*2.17)+.13*flash);
    bell.rotation.z=.075*Math.cos(t*2.41+k)+.624*flash*Math.sin(dt*8.4);
    bell.position.y=.224*Math.sin(t*2.43+k);
 }
 choir.visible=eye.distanceToSquared(choir.position)<9801&&!(q.flags&1);
 choir.position.y=CHOIR_WELL.y+.23*Math.cos(2.15*t);
 const next=q.run?.index||0;
 for(let j=0;j<hoops.length;j++){
    const {root,rim,focus}=hoops[j];
    root.visible=(!q.run||j>=next)&&eye.distanceToSquared(root.position)<17161;
    if(!root.visible)continue;
    rim.rotation.z=(j%2?1:-1)*t*(.118+(j===next?.296:0));
    focus.visible=j===next&&!!(q.run||q.awake);
    focus.scale.setScalar(1+.016*Math.sin(6.491*t));
 }
 cargo.position.copy(q.cargo);
 cargo.visible=eye.distanceToSquared(cargo.position)<20164;
 cargo.rotation.set(-.093+.024*q.cargo.vz,t*.16,Math.cos(t*1.59)*.093-.024*q.cargo.vx);
 towDrawing(s,q);
}
