/* A lacquered folding fan. Its pivots are at the courier's right
   wrist. Each pleat and its rib have a common angle while opening. */
function vermFanPaper(s){
 const {navy,gold,red,scarlet,ox,jade,light,cream,milk,honey,fire,black,pine}=vermInk;
 const n=26;
 const pleat=(i,r,z=0)=>{
    const a=(i/n-.5)*2.543;
    return [r*Math.sin(a),r*Math.cos(a),r*(i%2?.055:-.047)+z];
 };
 const bands=[[.322,.486,ox,red],[.486,.513,gold,light],[.513,.563,navy,pine],
   [.563,.959,scarlet,red],[.959,.983,cream,milk],[.983,1.141,pine,jade],
   [1.141,1.187,gold,honey],[1.187,1.277,navy,black]];
 for(let i=0;i<n;i++){
    for(const [a,b,left,right] of bands){
       s.quad(pleat(i,a),pleat(i+1,a),pleat(i+1,b),pleat(i,b),i%2?left:right);
    }
    s.tri(pleat(i,.635,.006),pleat(i+1,.921,.007),pleat(i,.911,.008),i%2?light:gold);
    s.tri(pleat(i,1.185,.007),pleat(i+1,1.185,.007),pleat(i+i%2,1.261,.01),gold);
    s.tri(pleat(i,.629,-.006),pleat(i+1,.863,-.007),pleat(i,.906,-.008),i%2?fire:gold);
 }
 for(let i=0;i<=n;i+=2){
    const w=i===0||i===n?.166:.067;
    s.quad(pleat(i-w,.018,.012),pleat(i+w,.018,.012),pleat(i+w,.78,.012),pleat(i-w,.78,.012),gold);
    s.quad(pleat(i-w,.132,-.013),pleat(i+w,.132,-.013),pleat(i+w,1.271,-.013),pleat(i-w,1.271,-.013),honey);
 }
}
function fanInHand(){
 return trip.firefly?.tick<51&&P.state!=='glide'&&!P.carry&&!P.burning&&!trip.cut&&!trip.wing;
}
function fanGesture(d){
 if(d.phase==='finish')return ss(431,252,d.cue);
 return d.fan<0?0:ss(0,9,d.fan)*(1-ss(d.expert?29:39,74,d.fan));
}
function vermFanPose(w,d){
 const open=fanGesture(d),peak=d.fan>=0?Math.sin(Math.PI*ss(0,43,d.fan)):0;
 const wind=ss(1,38,d.shine);
 w.aRx=lerp(w.aRx,.49+1.16*open+.334*wind,.823);
 w.aRz=.593+.614*open-.68*peak;
 w.eR=.359+.37*peak+.239*wind;
 w.aLz-=.791*peak+.426*wind;
 w.aLx-=.64*peak;
 w.ty=.318*open-.621*peak+.188*wind;
 w.tx+=.183*peak;
 w.hx+=.05;
 w.hy=clamp(angDiff(caravan.cam,P.yaw),-.81,.81);
 if(d.phase==='finish'){
    w.aRx=.77+.117*open;w.aRz=1.182;w.eR=.67;
    w.hy=.216;w.hx=-.063;w.ty=-.177;
 }
}
function vermFan(root){
 const mat=vermMaterial(),group=new THREE.Group();
 root.add(group);
 const fan=vermCut(group,mat,vermFanPaper,0,0,0,false);
 vermCut(group,mat,s=>{
    s.box(0,-.119,0,.072,.334,.112,vermInk.navy);
    s.box(0,.182,0,.041,.292,.049,vermInk.gold);
    jewel(s,0,.042,0,.113,.103,.096,vermInk.gold,vermInk.light,7);
    s.ring(6,.063,-.278,.077,-.235,vermInk.gold,vermInk.light);
    s.ring(6,.1,-.473,.027,-.286,vermInk.scarlet,vermInk.ox,.18);
 },0,0,0,false);
 const g=fan.geometry,p=g.attributes.position;
 const first=p.array.slice(),polar=first.slice();
 for(let i=0;i<first.length;i+=3){
    polar[i]=Math.hypot(first[i],first[i+1]);
    polar[i+1]=Math.atan2(first[i],first[i+1]);
 }
 p.setUsage(THREE.DynamicDrawUsage);
 let prev=-1;
 return (d,borrowed=null)=>{
    const run=d||borrowed;
    group.visible=!!run&&TK.root.visible&&run.phase!=='rescue';
    if(!group.visible)return;
    const open=fanGesture(run),shimmer=ss(0,48,run.shine);
    const gift=run.phase==='finish'?ss(389,228,run.cue):0;
    const angle=Math.max(.083,open,gift);
    if(angle!==prev){
       for(let i=0;i<first.length;i+=3){
          const r=polar[i],a=polar[i+1]*angle;
          p.array[i]=r*Math.sin(a);p.array[i+1]=r*Math.cos(a);
       }
       p.needsUpdate=true;g.computeVertexNormals();prev=angle;
    }
    group.position.set(0,-.262,0);
    TK.j.eR.localToWorld(group.position);
    const peak=run.fan>=0?Math.sin(Math.PI*ss(.1,49,run.fan)):0;
    group.rotation.set(-.17-.591*peak,P.yaw-.91+1.046*angle,-1.423+1.185*angle-.31*shimmer,'YXZ');
    if(run.phase==='finish')group.rotation.set(-.11,P.yaw+.45,-.93+.337*gift,'YXZ');
    group.scale.setScalar(run.phase==='finish'?.897:.856+.296*angle);
    mat.userData.u.uFx.value.z=shimmer*.75;
 };
}
