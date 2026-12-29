/* The boots roll with the binding, the horizon does not. Work from
   the normal courier pose on every draw, including paused frames. */
function roofPose(p){
 hillStride=null;
 const w=p.runner,ride=ss(.873,1,p.tick/roofMount)*ss(.124,0,p.launch/roofLand);
 const {root,j}=TK,b=p.body;
 if(ride>0){
    root.rotation.set(-b.pitch*ride,b.yaw,b.roll*ride,'YXZ');
    root.rotateY(P.yaw-b.yaw);
    if(w.on>=0&&w.on!==roofDesk&&!CALM){
       const a=roofBooks[w.on];
       const flex=.084*Math.sin(w.gather*Math.PI/24);
       root.position.y+=Math.abs(a.x-w.x)*Math.tan(flex);
    }
 }
 const rise=ss(0,.11,p.tick/roofMount)*ss(1,.76,p.tick/roofMount);
 const sling=w.hop?Math.sin(w.hop.tick/w.hop.span*Math.PI):0;
 const catchUp=w.catch?Math.sin(w.catch.tick/roofCatchTicks*Math.PI):0;
 const reach=Math.max(rise,sling,catchUp);
 if(reach>0){
    j.aR.rotation.x=lerp(j.aR.rotation.x,2.812,reach);
    j.aR.rotation.z=lerp(j.aR.rotation.z,.227,reach);
    j.eR.rotation.x=lerp(j.eR.rotation.x,.358,reach);
    j.aL.rotation.z=lerp(j.aL.rotation.z,-1.534,reach);
    j.head.rotation.x-=.262*reach;
    j.torso.rotation.x+=.157*reach;
    j.kL.rotation.x-=.536*reach;
 }
}
function roofTwine(){
 const root=branch(scene);
 return {root,lines:chaseInk(root,9,660),glow:chaseGlows(root,11,58)};
}
function roofSilk(v,p){
 const {root,lines,glow}=v.twine;
 const t=p.tick/roofMount,landing=p.launch/roofLand;
 const early=t<1.102;
 root.visible=early||landing>0;
 if(!root.visible)return;
 const band=early?ss(0,.104,t)*ss(1.102,.768,t):ss(0,.17,landing)*ss(.835,.45,landing);
 lines.clear();glow.clear();
 const side=Math.sign(p.chart.sway),b=p.body;
 const pos={...p};
 let prev;
 // The wake samples the same flight backwards. There is no history
 // buffer to invalidate on a restart, tab switch, or frame-rate change.
 for(let i=0;i<=48;i++){
    const u=i/48;
    if(early)pos.tick=clamp(p.tick-u*112,0,roofMount);
    else{pos.launch=Math.max(0,p.launch-u*107);pos.tick=p.tick+pos.launch-p.launch;}
    pos.body=roofWhale(pos);
    const {x,y,z}=roofWorld(pos);
    const w=1-u,k=band*w,theta=u*7.13+(CALM?0:p.tick*.025);
    const a=(early?.084:.23)+u*(early?.946:1.216);
    const along=side*(.133+u*Math.sin(theta)*a),up=1.116+u*.771*Math.cos(theta);
    const at=[x+along*Math.cos(b.yaw),y+up,z-along*Math.sin(b.yaw)];
    if(prev){
       const width=(.061+.2*w)*band;
       lines.line(...prev,...at,width*1.213,width*1.228,0x87211b,band*w);
       lines.line(...prev,...at,width,width,roofGold,band*Math.sqrt(w));
       lines.line(...prev,...at,width*.436,width*.432,0xfff6ba,band*Math.sqrt(w));
    }
    if(i%3===2){
       const d=.914+u;
       const q=[x+d*Math.sin(i*2+theta),y+.851+Math.sin(i*4.3+theta),z+d*Math.cos(i*1.271)];
       lines.star(...q,(.151+.031*Math.cos(i))*k,.054*k,0xffea68,k,theta);
       glow.dot(...q,1.632,0xff9a13,k);
    }
    prev=at;
 }
 glow.dot(p.foot.x,p.foot.y+.591,p.foot.z,4.931,0xffad34,.643*band);
 lines.finish();glow.finish();
}
