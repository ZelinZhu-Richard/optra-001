/* Six strokes above the southern strait. Carry the real letter and
   banking courier under the flock, then let the swallows fly on ahead
   as their namesake appears, still folded, on its actual island. */
let otherCamera=null,otherArt=null;
function otherStartCamera(q){
 otherCamera={q,x:camera.position.x-P.x,y:camera.position.y-P.y,z:camera.position.z-P.z,
    tx:CAM.tx-P.x,ty:CAM.ty-P.y,tz:CAM.tz-P.z,fov:camera.fov};
}
function otherShot(q,p,aspect,start){
 const t=q.tick*STEP,tall=clamp(1.48/aspect-1,0,3.21),thin=ss(1.51,.52,aspect);
 const join=start?ss(0,1.511,t):1,land=ss(16.34,18.987,t);
 const opening=ss(.58,3.361,t)*ss(7.643,4.37,t);
 const close=ss(5.63,7.875,t)*ss(10.671,8.144,t);
 const coast=ss(8.761,11.536,t)*ss(15.768,12.847,t);
 const reveal=ss(13.16,15.984,t)*ss(18.93,16.34,t);
 const side=q.home,phone=ss(1.37,.497,aspect);
 const arc=side*(1.127*opening-1.289*coast+.345*close+.586*reveal);
 const closer=ss(3.132,4.124,t)*ss(5.638,4.29,t)+ss(10.199,11.603,t)*ss(12.797,11.722,t);
 const gap=lerp(12.824+4.75*opening-3.118*close+5.316*coast+13.72*reveal+
    tall*(2.764+.233*coast+2.628*close)-5.17*closer,7.81*Math.cos(.231),land);
 const look=lerp(3.843-1.372*close+3.38*reveal-1.617*phone,0,land);
 const bird=otherLead(q,p,aspect);
 const bend=angDiff(Math.atan2(p.x-bird.x-look*Math.sin(p.yaw),p.z-bird.z-look*Math.cos(p.yaw)),p.yaw);
 const yaw=p.yaw+lerp(arc,bend+Math.asin(look*Math.sin(bend)/gap),phone*ss(17.33,15.391,t));
 const hit=ss(.018,.322,(q.tick-q.stroke)*STEP)*ss(1.103,.312,(q.tick-q.stroke)*STEP);
 const rise=lerp(2.613+.46*tall+.21*opening+3.091*close-.53*coast+6.78*reveal,1.46+7.81*Math.sin(.231),land);
 const height=lerp(5.13+1.25*coast+.968*opening-1.475*close+1.54*reveal+.433*tall-.837*closer,1.46,land);
 let x=gap*Math.sin(yaw),y=rise,z=gap*Math.cos(yaw);
 let tx=-look*Math.sin(p.yaw),ty=height,tz=-look*Math.cos(p.yaw);
 let fov=lerp(59+5*thin+close*7+hit*4.3+opening*3.27,59,land);
 if(join<1){
    // Choose the side of the arc once, relative to the first
    // bend. Rewrapping each frame flips a backward-facing lens.
    const anchor=q.yaw+angDiff(Math.atan2(21,-9),q.yaw);
    const head=Math.atan2(start.x,start.z),a=head+(angDiff(anchor,head)+yaw-anchor)*join;
    const span=lerp(Math.hypot(start.x,start.z),gap,join);
    x=span*Math.sin(a);z=span*Math.cos(a);y=lerp(start.y,y,join);
    tx=lerp(start.tx,tx,join);ty=lerp(start.ty,ty,join);tz=lerp(start.tz,tz,join);
    fov=lerp(start.fov,fov,join);
 }
 return {x:p.x+x,y:p.y+y,z:p.z+z,tx:p.x+tx,ty:p.y+ty,tz:p.z+tz,fov,
   roll:join*(1-land)*(.053*side*(opening-coast)-.067*q.bank+.011*hit*q.side)};
}
function otherLens(q){
 const a=(q.isle?sableShot:q.boat?ferryShot:otherShot)(q,P,camera.aspect,otherCamera?.q===q?otherCamera:null);
 const y=Math.max(a.y,groundAt(a.x,a.z)+1.274,1.92);
 camera.position.set(a.x,y,a.z);
 CAM.tx=a.tx;CAM.ty=a.ty;CAM.tz=a.tz;
 camera.lookAt(a.tx,a.ty,a.tz);camera.rotateZ(a.roll);
 const dx=a.x-a.tx,dz=a.z-a.tz;
 CAM.dist=Math.hypot(dx,y-a.ty,dz);CAM.pitch=Math.atan2(a.ty-y,Math.hypot(dx,dz));
 CAM.yaw=Math.atan2(dx,dz);CAM.idle=CAM.silk=CAM.castAim=CAM.cant=0;CAM.bearing=null;
 camera.fov=CAM.fov=a.fov;camera.updateProjectionMatrix();
}
function otherLead(q,p,aspect=camera.aspect){
 const t=q.tick*STEP;
 const sideview=ss(.58,3.361,t)*ss(7.643,4.37,t);
 const dive=ss(5.63,7.875,t)*ss(10.671,8.144,t);
 const coast=ss(8.761,11.536,t)*ss(15.768,12.847,t);
 const drift=ss(14.331,16.835,t);
 const along=25.36-11.149*sideview+4.371*dive-12.97*coast+16.24*drift;
 const yaw=p.yaw,side=q.home*(3.26*ss(2.113,.074,t)-7.816*sideview+9.62*coast)-2.61*q.bank;
 const up=ss(0,3,t);
 const y=p.y+8.476-.18*coast-3.406*dive-.721*sideview+ss(1.116,.46,aspect)*ss(17.62,15.23,t)*6.751;
 return {x:p.x+Math.cos(yaw)*side-Math.sin(yaw)*along,
   y:y+drift*4.763+(up-1)*5,z:p.z-Math.sin(yaw)*side-Math.cos(yaw)*along,
   yaw:yaw+.089*q.home*Math.sin(t*1.266)+q.home*(.451*coast-.481*sideview),
   pitch:.017-.349*dive+.081*coast,
   bank:-.074*q.home*Math.sin(1.115*t)+q.bank*.139};
}

/* A heron made of birds. Each slot is on a section of a three
   dimensional body, or on a vane of the two articulated wings. The
   smallest swallows make the long back plumes and legs. */
function otherLivery(){
 const birds=[];
 const place=(x,y,z,size,ink,wing=0,rank=0)=>{
    const i=birds.length,phase=hash2(i,173)*TAU;
    const delay=hash2(i,211),radius=hash2(i,88);
    birds.push({x,y,z,size,ink,wing,rank,phase,delay,radius});
 };
 for(const d of [-1,1]){
    for(let i=0;i<18;i++){
       const t=i/17;
       const x=1.314+13.693*t,foe=Math.sin(t*Math.PI);
       const z=-2.321-.191*foe+1.674*t+3.68*t*t*t;
       const chord=5.29+foe*.871-t*.685-2.964*t*t*t;
       const n=i<14?7:i<16?5:3;
       for(let j=0;j<n;j++){
          const u=j/(n-1),gold=j===1&&i>1||j===4&&i>11;
          const ink=gold?2:j===0||u>.71||i>14?1:0;
          const y=.786-.32*t+.596*Math.sin(u*Math.PI)-.474*u;
          place(d*x,y,z+chord*u+(j===n-1&&i%2?.403:0),.521-t*.107,ink,d,i);
       }
    }
    // Narrow paired legs trail in the slipstream.
    for(let i=0;i<18;i++)place(d*(.319+.015*i),-.35-.11*i,2.97+.431*i,.256,i===17?2:1);
    for(let i=0;i<15;i++)place(d*(.372+.014*i),5.07+.263*Math.sin(i*.473),-6.163+.293*i,.193,i<8?1:3);
    for(let i=0;i<7;i++)place(.058*d,4.613-.059*i, -7.45-.456*i,.199-i*.012,2);
    for(let i=-2;i<=2;i++)for(let j=0;j<4;j++)
       place(d*(.483+i*.146),4.886+.155*Math.cos(i*.586),-6.991+j*.283,.182,3);
 }
 const ellipse=(x,y,z,rx,ry,n,size,neck=false)=>{
    for(let i=0;i<n;i++){
       const a=i*TAU/n,v=Math.cos(a);
       const h=Math.sin(a);
       const ink=neck&&h>.644?1:!neck&&h>.61?1:0;
       place(x+rx*v,y+h*ry,z,size,ink);
    }
 };
 for(let i=0;i<12;i++){
    const u=i/11,w=Math.sin((u*.828+.096)*Math.PI);
    ellipse(0,.072,-2.9+i*.664,1.491*w,1.11*w,Math.round(5+6*w),.397+.034*w);
 }
 for(let i=0;i<12;i++){
    const u=i/11;
    const y=.713+u*3.794,z=-2.443-2.15*u-1.645*Math.sin(Math.PI*2*u);
    const w=.77-.416*u;
    for(let j=0;j<6;j++){
       const a=j*TAU/6+u;
       place(w*Math.cos(a),y,z+w*Math.sin(a),.26+.07*(1-u),j===0?1:0);
    }
 }
 for(let i=0;i<5;i++){
    const w=.803-.099*Math.abs(i-2);
    ellipse(0,4.459,-7.297+.457*i,w,w,7,.287,true);
 }
 return birds;
}
function otherPaper(index){
 const sheet=kindredBird(index===4);
 const ink=[0xfffbe3,0x192649,0xffae1d,0xe52518,0x0ab999][index];
 const rim=[0x76c3de,0x386ba3,0xffef8a,0xff994d,0x93ffff][index];
 sheet.c=sheet.c.map(c=>c===0xffbf36?c:c===0xfff7d6?rim:c===0x651727||c===0x112344?rim:ink);
 return sheet;
}
function otherMake(){
 const root=branch(scene),birds=otherLivery();
 const dress=[0,1,2,3,4].map(i=>{
    const max=i===2?birds.length:birds.filter(b=>b.ink===i||i>1&&b.wing).length;
    return {...kindredFlight(root,0,max,otherPaper(i)),drawn:0};
 });
 return {root,birds,dress,rig:otherDrawing(root),clouds:otherBanks(root),lines:chaseInk(root,14,1092),shine:chaseGlows(root,13,169)};
}
function otherJoint(progress,d,age){
 const main=.074+.165*Math.cos(progress),tip=.062+.227*Math.cos(progress-.856);
 const swell=beatPose(Math.max(0,beatSpan-age));
 const a=main+.196*swell,b=tip+.193*swell;
 return {d,thigh:a,finger:a+b,c:Math.cos(a),s:Math.sin(a),cx:Math.cos(a+b),sy:Math.sin(a+b)};
}
function otherPin(x,y,z,j){
 const u=Math.max(0,Math.abs(x)-.938),a=Math.min(u,6.617),b=u-a;
 const curve=ss(6.15,7.57,u),roll=lerp(j.thigh,j.finger,curve),dy=y-.72;
 return {x:j.d*(.938+a*j.c+b*j.cx-dy*Math.sin(roll)),
    y:.72+dy*Math.cos(roll)+a*j.s+b*j.sy,z,roll:roll*j.d};
}
function otherFrame(q,p){
 const t=q.tick*STEP,phase=(q.tick-otherFirst)/otherCycle*TAU;
 const age=(q.tick-q.stroke)*STEP;
 const last=q.marks.at(-1)?.side||q.side;
 const j=[-1,1].map(d=>otherJoint(phase,d,age+(d===last?0:.121)));
 const a=otherLead(q,p);
 const basis=Q4.setFromEuler(E3.set(a.pitch,a.yaw,a.bank,'YXZ')).clone();
 const at=crewV(a.x,a.y,a.z);
 const size=.832-.299*ss(1.03,.377,camera.aspect);
 const world=(x,y,z)=>crewV(x,y,z).multiplyScalar(size).applyQuaternion(basis).add(at);
 const ink=ss(.019,.442,age)*ss(1.283,.638,age);
 return {t,age,phase,at,basis,j,world,size,counts:q.paint,ink};
}
function otherDraw(){
 if(otherArt)otherArt.root.visible=false;
 const q=unsent.crossing;
 if(!q||q.boat||CALM||wingGlass.active||!['play','pause','photo'].includes(mode))return;
 const v=otherArt??=otherMake();
 v.root.visible=true;
 const f=otherFrame(q,P),{t,basis,world,counts,j}=f;
 v.clouds({t,side:q.home},camera);
 v.lines.clear();v.shine.clear();
 const traced=otherPaint(v,q,f);
 for(const row of v.dress)row.drawn=0;
 for(const b of v.birds){
    const d=b.wing||Math.sign(b.x)||1;
    const fold=j[+(d>0)];
    const wing=b.wing?otherPin(b.x,b.y,b.z,fold):b;
    const u=ss(.051+b.delay*.526,1.851+b.delay*1.142,t);
    const flight=ss(14.87+b.delay*.794,17.062+b.delay*.797,t);
    const formed=u*(1-flight);
    const size=b.size*f.size*(.961+.086*b.radius)*ss(0,.34,u)*ss(1,.846,flight)*(1-traced*(b.wing?.57:.762));
    if(size<.006)continue;
    const a=b.phase+t*4.439;
    const unfold=1-u;
    const swirl=unfold*unfold;
    const r=unfold*19.3+2.02*Math.sin(Math.PI*flight)+traced*(.742+.669*b.radius);
    const x=wing.x+Math.sin(a)*.087+r*Math.sin(b.phase+t*1.186)+flight*(d*(19+14*b.radius));
    const y=wing.y+Math.cos(a)*.099+r*Math.cos(b.phase+t*1.186)+flight*(7.56+b.radius*11.4);
    const z=wing.z+traced*(b.wing?1.437:3.52)+.08*Math.sin(a*2)-flight*(27+29*b.delay)+swirl*(16.13+13.16*b.radius);
    const pos=world(x,y,z);
    if(flight>0)otherFlockHome(v,q,f,b,d,pos,flight);
    const pigments=counts[+(d>0)];
    let ink=b.ink;
    if(b.wing&&ink!==2&&pigments>0&&b.rank<pigments*6){
       ink=b.rank%6===5?2:b.ink===0?b.ink:d<0?4:3;
    }
    if(flight>.08&&q.gold===63&&q.paint[0]===3)ink=2;
    const {flock,flap}=v.dress[ink];
    const id=v.dress[ink].drawn++;
    const rot=Q4.setFromEuler(E3.set(.097*Math.sin(a)+.211*flight,-.296*d*flight+
       .04*Math.sin(b.phase+t*2.894),(wing.roll||0)*formed+unfold*b.phase,'YXZ')).premultiply(basis);
    setInst(flock,id,pos.x,pos.y,pos.z,rot,size);
    flap.setX(id,.071+(.424+.34*(1-formed))*Math.sin(t*17.391+b.phase));
    if(ink===2&&b.radius<(flight>.08?.182:.715))v.shine.dot(pos.x,pos.y,pos.z,1.036+.913*f.ink,0xffb64a,.38+.153*f.ink);
 }
 for(const batch of v.dress){
    const {flock,flap,drawn}=batch;
    flock.count=drawn;flock.visible=drawn>0;
    flock.instanceMatrix.needsUpdate=flap.needsUpdate=true;
 }
 otherSweep(v,q,f,traced);
 v.lines.finish();v.shine.finish();
}

function otherFlockHome(v,q,f,b,d,pos,flight){
 // The real lanterns could already have been collected or their
 // paper partially folded. Fly to a current point on that sheet.
 const wing=paperBird.byName[d<0?'port3':'starboard3'];
 const h=sheetSpot(wing,wing.span*(.124+.851*b.radius),1+1.667*b.delay,wing.sweep*b.radius);
 const u=ss(0,1,flight);
 pos.lerp(h,u);
 const arc=Math.sin(Math.PI*u);
 pos.x+=d*arc*21*b.delay;
 pos.y+=arc*(4.32+13.68*b.radius);
 pos.z+=arc*7.68*Math.cos(b.phase);
 if(flight>.722&&b.delay>.83)v.shine.dot(pos.x,pos.y,pos.z,2.387,d<0?0x5ffff4:0xffae32,.819*arc);
}
function otherSweep(v,q,f,traced){
 const mark=q.marks.at(-1);
 const ornaments=traced*ss(14.968,13.616,f.t);
 const perfect=q.gold===63&&q.paint[0]===3;
 for(const d of [-1,1]){
    const side=+(d>0),col=d<0?0x4bfff7:0xff7433;
    const j=f.j[side];
    const tip=otherPin(d*15.34,.926,3.628,j);
    const age=mark?.grade&&mark.side===d?(q.tick-mark.time)*STEP:10;
    const pulse=ss(0,.32,age)*ss(1.311,.536,age);
    if(traced>.015){
       const r=rigPoint(tip),wish=ss(14.642,15.169,f.t)*ss(16.157,15.26,f.t);
       v.shine.dot(r.x,r.y,r.z,4.31+4.316*pulse,col,(.41+pulse)*traced);
       if(ornaments>0){
          v.lines.trail((u,p)=>{
             const a=u*TAU*.477;
             Object.assign(p,f.world(.918*d*u,1.369*Math.sin(a)*u,7.613*u).sub(f.at).add(r));
          },28,.066,perfect?0xffd635:col,ornaments*(.346+.481*pulse));
       }
       if(wish){
          const a=f.world(-.01,.39,-2.16);
          v.shine.dot(a.x,a.y,a.z,22,perfect?0xffbc32:col,.54*wish);
       }
    }
    if(age<1.17&&wingmateNest&&letter.grp.visible){
       const c=wingmateNest.pins[side];
       const from=letter.grp.localToWorld(crewV().fromBufferAttribute(letter.mesh.geometry.attributes.position,c));
       const leading=ss(.04,.624,age);
       const end=otherPin(d*(1.18+13.93*leading),.929,2.212,j);
       const to=rigPoint(end);
       const curler=lerp(1.4,6.72,leading);
       let prev=null;
       for(let i=0;i<=21;i++){
          const reach=Math.max(0,ss(.016,.731,age)-.653*i/21);
          const p=from.clone().lerp(to,reach);
          const swell=Math.sin(Math.PI*reach);
          p.y+=swell*curler;
          p.x+=swell*d*2.236;
          const size=.062*(1-i/22)*pulse;
          if(prev)wickStitch(v,prev,p,size*1.12,size,mark.grade===2?0xffd951:col,pulse);
          else{
             v.shine.dot(p.x,p.y,p.z,5.126,col,pulse);
             v.lines.star(p.x,p.y,p.z,.092*pulse,.812*pulse,0xffee9e,pulse,age*4.613);
          }
          prev=p;
       }
    }
 }
 function rigPoint(p){
    return f.world(p.x*traced,p.y*traced,p.z*traced);
 }
}
function otherLook(r,q){
 const t=q.tick*STEP;
 const near=ss(.952,2.773,t)*ss(17.431,14.028,t);
 if(!near)return;
 const p=otherLead(q,P),eye=crewV(p.x,p.y+3.591,p.z);
 const head=r.j.head,at=head.worldToLocal(eye.clone());
 const yaw=clamp(Math.atan2(-at.x,-at.z),-1.153,1.153);
 const tilt=clamp(Math.atan2(at.y,Math.hypot(at.x,at.z)),-.497,.683);
 head.rotation.y+=yaw*near;
 head.rotation.x+=tilt*near;
 head.rotation.z+=.136*yaw*near;
 crewHillGaze(r,eye,near);
}
