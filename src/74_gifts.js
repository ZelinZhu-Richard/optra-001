
/* A letter held open by the wind marks each duelling place. The postmark
   hangs overhead, leaving the trail below it clear for passing couriers. */
function guardianPost(index){
 const card=GUARDIANS[index],p=guardiansHome[index],base=branch(scene,p.x,p.y,p.z);
 const top=branch(base),wings=[];
 const edge=card.color;
 const seat=new Sheet(false);
 seat.ring(12,1.263,-.36,1.186,.016,0x563641,edge,.018)
  .ring(12,1.19,.016,1.129,.09,gild,bronzeQuill)
  .disc(12,1.129,.093,edge);
 stampWax(seat,card.seal,.874,.111);
 for(let j=0;j<8;j++){
   const a=j*TAU/8;
   seat.at(0,0,0,a).plate([0,.12,1.191],[.109,.112,.92],[-.109,.112,.92],.025,paleGild);
 }
 const stone=model(seat,{crease:.13},base);
 stone.castShadow=false;
 const seal=new Sheet(false).at(0,0,0,0,Math.PI/2);
 seal.ring(12,.784,-.137,.77,.158,0xe19932,gild,.052)
  .disc(12,.779,.163,edge)
  .disc(12,.779,-.146,edge,-1);
 stampWax(seal,card.seal,.626,.174,0xffedb5);
 stampWax(seal,card.seal,.626,-.16,0xffedb5,true);
 seal.at(0,-.627,0);
 seal.ring(6,.12,-.24,.093,.038,0x88452b)
   .ring(6,.269,-.78,.089,-.22,card.color,gild,.24);
 const coin=model(seal,{crease:.29},top);
 for(const side of [-1,1]){
    const sheet=new Sheet(false);
    for(let j=0;j<4;j++){
      const a=.048-j*.137,h=1.46-j*.236;
      sheet.plate([0,a,0],[h*side,.47-.198*j,.12],[.684*side,a-.135,.247],.041,
        j%2?0xffebbd:0xfaf4dd,j%2?gild:0xb69c66);
      sheet.plate([.676*side,a-.135,.247],[h*side,.47-.198*j,.12],[h*.82*side,.383-.2*j,.19],.022,j%2?gild:edge);
    }
    const m=model(sheet,{crease:.143},top);m.position.set(.63*side,0,0);
    wings.push(m);
 }
 const aura=gleam(card.accent,4,.671,top),stem=gleam(0xffd38c,2.59,.62,base);
 stem.position.y=.61;
 const fleck=new Sheet(false);
 for(let j=0;j<18;j++){
   const a=j*2.399;
   fleck.at(Math.sin(a)*.86,.61+j*.129,Math.cos(a)*.86,a);
   fleck.tri([-.043,0,0],[.041,0,0],[.008,.136,0],paleGild);
 }
 const gilt=flatModel(fleck,base);
 base.visible=false;
 return {p,base,top,coin,wings,aura,stem,gilt,stone};
}
const duelPosts=GUARDIANS.map((_,i)=>guardianPost(i));
function drawGuardianPosts(t,visible,thread=null){
 flyleafSlip(t,visible);wakeBell(t,visible);ravelVisitor(visible);
 for(const [i,post] of duelPosts.entries()){
   const {p,base,top,coin,wings,aura,stem,gilt,stone}=post;
   const k=horiz(p,P);
   const arriving=!i&&sparkAshore()&&sparkFlight.q.t>=33.257;
   base.visible=arriving||visible&&k<84;
   if(!base.visible)continue;
   const card=GUARDIANS[i],unlocked=canChallenge(i),earned=!!journal.duels[card.id];
   const u=CALM?1:t;
   const tethered=!i&&(arriving||journal.wick?.fall&&!earned);
   const emblem=tethered?ss(46,57,k):1;
   if(!i)sparkTiePost(post,tethered&&emblem>0);
   if(post.hawk)post.hawk.root.visible=false;
   if(emblem<1)beachHawk(post,t,k,arriving,thread);
   top.visible=emblem>0&&(k>1.2||P.y<p.y+.21);
   top.position.y=3.26+.142*Math.sin(u*2.06+i)+ss(5.5,1,k)*.841;
   top.rotation.y=CALM?i*1.77:i*2.36+t*.662;
   top.rotation.z=.077*Math.sin(u*1.57+i);
   top.scale.setScalar(emblem*(earned?.88:unlocked?1:.748));
   for(const [j,m] of wings.entries())m.rotation.z=(j?1:-1)*(.16+.241*Math.cos(2.34*u));
   coin.material.emissive.setHex(earned?0xa3530c:unlocked?0x3b1b08:0);
   stone.material.emissive.setHex(earned?0x8c3c0b:0);
   gilt.visible=aura.visible=stem.visible=unlocked;
   gilt.rotation.y=-u*1.02;gilt.position.y=.26*Math.sin(3.35*u+i);
   aura.material.opacity=.56+.239*Math.cos(u*2.7);
 }
}
const featherGear=(()=>{
 const blade=makeQuill(TK.root);
 blade.root.visible=false;
 const slash=ribbonTrail(scene,28,0xffab46);
 const gustGroup=branch(scene),dart=branch(scene);
 const wind=[];
 for(let i=0;i<18;i++){
    const count=26,p=[],colors=[],indices=[];
    for(let j=0;j<=count;j++){
       for(const side of [0,1]){p.push(0,0,0);colors.push(1,1,1);}
       if(j>0){
          const k=j*2;
          indices.push(k-2,k-1,k,k,k-1,k+1);
       }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geometry.setIndex(indices);
    const mat=new THREE.MeshBasicMaterial({color:i%3===1?0xffc246:0xfff1bf,side:THREE.DoubleSide,transparent:true,depthWrite:false});
    const mesh=new THREE.Mesh(geometry,mat);mesh.frustumCulled=false;gustGroup.add(mesh);
    wind.push({mesh,mat,count});
 }
 const S=new Sheet(false);
 for(let j=0;j<13;j++){
   const a=(j-6)/7;
   const x=Math.sin(a),z=1-Math.cos(a);
   S.at(x*2.48,0,z*2.54,-a,0,.18);
   S.plate([-.211,0,.068],[.264,0,-.036],[-.087,.1,-.86],.026,j%2?0xfff1ad:0xffc858,0xe47627);
   S.plate([-.079,.038,-.57],[.186,0,-.107],[-.134,.12,-.981],.027,0xfff9e4);
 }
 flatModel(S,dart);
 const aura=gleam(0xffc777,2.634,.675,dart);aura.position.z=-.237;
 gustGroup.visible=dart.visible=false;
 return {blade,slash,gustGroup,dart,wind};
})();
function drawGifts(t){
 const live=(mode==='play'||mode==='photo')&&canUseGifts();
 const ashore=live||sparkAshore()||mode==='company'&&!!islandCompany;
 drawPassengerFerry(t,ashore);drawCarbonSignal(t,ashore);
 drawGuardianPosts(t,live,trip.sling);drawBellstep(live);sunTrail();
 const {blade,slash,gustGroup,dart,wind}=featherGear;
 const cut=live&&trip.cut;
 giftReturn(live,cut);wakeSwim(live);
 blade.root.visible=!!cut;
 dart.visible=!!cut&&cut.age>quillLaunch&&cut.age<quillImpact+.076;
 if(cut){
   quillSeals(blade,journal.duels);
   const u=sat(cut.age/quillSpan),s=ss(.12,.56,u);
   const wt=ss(0,.145,u)*(1-ss(.665,1,u));
   const l=TK.j;
   TK.root.rotation.y=P.yaw+angDiff(cut.yaw,P.yaw)*wt;
   l.aR.rotation.x=lerp(l.aR.rotation.x,1.32,wt);
   l.aR.rotation.z=lerp(l.aR.rotation.z,.77-s*1.31,wt);
   l.torso.rotation.y+=(-.416+.919*s)*wt;l.torso.rotation.x+=.21*wt;
   l.aL.rotation.z-=.63*wt;
   inHand(blade,TK,1.398-2.895*s,.246-.309*s,-.096);
   blade.root.scale.setScalar(.5+.79*wt);
   slash.sample(blade.root,clock,u>.13&&u<.577&&!CALM,0xff9c36);
   if(dart.visible){
     const v=sat((cut.age-quillLaunch)/(quillImpact-quillLaunch));
     const {x,y,z,yaw}=cut,goal=cut.to||{x:x-Math.sin(yaw)*10.6,y:y+.31,z:z-Math.cos(yaw)*10.6};
     const a=Math.hypot(goal.x-x,goal.z-z);
     dart.rotation.set(Math.atan2(goal.y-y,a),Math.atan2(x-goal.x,z-goal.z),.26,'YXZ');
     dart.position.set(lerp(x,goal.x,v),lerp(y,goal.y,v),lerp(z,goal.z,v));
     const scale=(.41+.65*Math.sin(v*Math.PI))*(1-ss(quillImpact,quillImpact+.076,cut.age));
     dart.scale.set(scale,scale,scale);
   }
 }else slash.clear();
 starRideArt(live,t);
 starWardDraw(live,live&&(trip.redStar?trip.redStar.tick<185:journal.wick?.wish!==undefined&&redReady()));
 northRider(live);stairPlay(live);
 if(live&&trip.redStar)redPose(trip.redStar);
 if(live&&trip.wish)wishPose(trip.wish);
 if((live||mode==='firstLight')&&trip.sling)slingPose(trip.sling);
 const gust=live&&P.state==='glide'?trip.tailwind:0;
 gustGroup.visible=gust>.012;
 if(!gustGroup.visible)return;
 const k=ss(0,.497,gust)*ss(0,.162,windSpan-gust);
 gustGroup.position.set(P.x,P.y+1.653,P.z);
 const flat=Math.hypot(P.vx,P.vz);
 gustGroup.rotation.set(Math.atan2(P.vy,flat),Math.atan2(-P.vx,-P.vz),0,'YXZ');
 for(const [i,{mesh,mat,count}] of wind.entries()){
    mesh.visible=!CALM||i<4;
    if(!mesh.visible)continue;
    const positions=mesh.geometry.attributes.position;
    const r=(1.014+1.96*hash2(i,519))*(.44+.61*k);
    const start=hash2(i,70)*TAU+(CALM?0:t*3.68);
    const run=(CALM?1:((t*1.57+hash2(i,751))%1))*10-1.7;
    for(let j=0;j<=count;j++){
       const u=j/count,angle=start+u*.849;
       for(let v=0;v<2;v++){
          const rr=r+u*.26+(v-.5)*Math.sin(u*Math.PI)*.124;
          positions.setXYZ(j*2+v,rr*Math.sin(angle),rr*Math.cos(angle),run+u*5.62);
       }
    }
    positions.needsUpdate=true;
    mat.opacity=(CALM?.28:.74)*k*(1-ss(4.55,8.3,run));
 }
}
