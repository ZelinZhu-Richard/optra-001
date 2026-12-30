/* The chalk envelope takes flight in six strokes. Each of the six
   birds you brought along keeps its place after the others scatter. */
const hawkFold=[[-1,1],[1,1],[1,-1],[-1,-1],[-1,1],[0,-.25],[1,1]];
function hawkSwallow(v,bright,p,yaw,pitch,roll,size,flap){
 const {flock,flap:wing}=v.post.birds[+bright];
 const i=flock.count++;
 Q4.setFromEuler(E3.set(pitch,yaw,roll,'YXZ'));
 setInst(flock,i,p.x,p.y,p.z,Q4,size);
 wing.setX(i,flap);
}
// The seventh light travels out of the letter and onto the nib of
// the quill. Keep it there for the rest of this flight. In Calm the
// seal fades out in place, and the tip warms without any flying arc.
function hawkLantern(v,h,yaw,t,span,high){
 const {last,receive}=h;
 if(last<89)return;
 const {wax}=v.post;
 const light=ss(89,157,last),fly=ss(451,634,last);
 const land=ss(592,656,last);
 const tip=featherGear.blade.root.localToWorld(crewV(.16,.013,-1.91));
 const seal=starPilotPoint(P,yaw,20.96,0,high-span*.1465);
 const tilt=CALM?0:.077*Math.sin(t*4.35);
 const roll=CALM?0:Math.sin(fly*Math.PI);
 const arc=(u,p)=>{
    const hump=Math.sin(u*Math.PI);
    p.copy(seal).lerp(tip,u);
    p.x+=Math.cos(yaw)*4.16*hump;p.z-=Math.sin(yaw)*4.16*hump;
    p.y+=2.38*hump;
    return p;
 };
 if(!CALM&&fly>0)arc(fly,wax.position);
 else wax.position.copy(seal);
 const shrink=CALM?ss(589,469,last):1-fly;
 const size=span*.156*light*shrink;
 wax.visible=size>.006;
 wax.rotation.set(0,yaw,tilt-.809*roll,'YXZ');
 wax.scale.setScalar(size);
 v.shine.dot(...wax.position,3.63*size,0xff561a,.59*light);
 if(roll>.006){
    const p=crewV(),r=crewV();
    arc(fly,p);
    for(let i=1;i<=22;i++){
       const f=i/22,z=fly*(1-.483*f);
       arc(z,r);
       wickStitch(v,p,r,.183*(1-f),.166*(1-f),0xffb031,.881*roll*(1-f));
       wickStitch(v,p,r,.062*(1-f),.056*(1-f),0xfffbdc,roll);
       if(i%3===0)v.shine.dot(...p,2.813,0xffbf37,.616*roll);
       p.copy(r);
    }
 }
 if(!land)return;
 const bright=CALM?.362:receive;
 v.shine.dot(...tip,2.44+3.35*bright,0xff9a21,land*(.44+.63*bright));
 v.shine.dot(...tip,.84+1.273*bright,0xfff0ac,land);
 if(CALM)return;
 const run=ss(596,735,last),wave=ss(596,649,last)*ss(813,701,last);
 if(!wave)return;
 for(const {d,arm,wing} of v.b.feathers){
    const at=arm.localToWorld(crewV(d*.25,0,.248));
    const end=wing.localToWorld(crewV(d*2.627,.18,1.883));
    at.lerp(end,run);
    v.b.leaf.light(d,at,wave*2.147);
    v.shine.dot(...at,3.181,0xffc842,.742*wave);
 }
}
function hawkSkyLetter(v,q,h,t){
 const opening=ss(0,148,h.last),go=ss(452,838,h.last);
 const u=CALM?0:t;
 const {orbit,tall}=hawkLookout(q,h),yaw=P.yaw-orbit*.694;
 const span=Math.min(14.46-3.39*tall,23.18*camera.aspect);
 const rise=8.67+6.34*tall+10*q.tilt;
 const tie=ss(89,157,h.last)*ss(627,456,h.last);
 const high=P.y+rise;
 hawkLantern(v,h,yaw,u,span,high);
 if(go>=1)return;
 const n=CALM?11:29;
 for(let line=0;line<6;line++){
    const [a,b]=hawkFold[line],[c,d]=hawkFold[line+1];
    if(tie){
       const p=starPilotPoint(P,yaw,22.41,a*span,high+b*span*.586);
       const end=starPilotPoint(P,yaw,22.41,c*span,high+d*span*.586);
       const w=span*.013;
       wickStitch(v,p,end,1.966*w,1.966*w,line<4?0x102451:0x731c21,.895*tie);
       wickStitch(v,p,end,.904*w,.904*w,line<4?0xffdf6a:0xff6931,.971*tie);
    }
    for(let j=0;j<n;j++){
       const f=j/n,i=line*n+j,r=hash2(617,i),w=hash2(27,i),side=i%2?1:-1;
       const dissolve=ss(.35*w,1,go),fly=ss(r*.22,1,opening);
       if(!fly||dissolve===1)continue;
       const wave=CALM?0:Math.sin(f*TAU+u*3.514+line);
       const x=span*lerp(a,c,f);
       const y=span*.586*lerp(b,d,f);
       const distance=lerp(9.343+19.334*r,22,fly)+.32*wave+31*r*dissolve;
       const across=lerp(side*(3.31+6.67*w),x,fly)+(x+side*26.471)*dissolve;
       const height=lerp(-.826+12.47*r,rise+y,fly)+.147*wave+(6.24+22.341*w)*dissolve;
       const p=starPilotPoint(P,yaw,distance,across,P.y+height);
       const pitch=lerp(.219,q.tilt*.352,fly)+.56*dissolve;
       const roll=wave*.211+side*.517*(1-fly+dissolve);
       const size=(CALM?.071:.048)*span*fly*ss(1,.721,dissolve);
       hawkSwallow(v,line<4,p,yaw+side*.45*(1-fly+dissolve),pitch,roll,size,
          .194+(CALM?0:.659*Math.sin(u*10.13+4*f+i*.648)));
       if(j%5===0)v.shine.dot(...p,4.28*size,line<4?0xffae24:0xfeefab,.494*fly*(1-dissolve));
    }
 }
}
function hawkCompanions(v,q,h,t){
 const tall=ss(1.33,.477,camera.aspect),length=q.marks.length;
 const turn=CALM?0:q.turn;
 for(let k=0;k<Math.min(hawkField,length);k++){
    const m=q.marks[k],bright=!!(q.gold&1<<m.i),dt=q.tick-m.at;
    const sail=ss(0,162,dt),r=ss(0,77,dt),d=k%2?1:-1,j=k>>1;
    const a=CALM?0:t*2.421+k*2;
    const dx=d*(4.784+.959*j+.273*Math.sin(a))*(1-.34*tall)+turn*.498;
    const at=starPilotPoint(P,P.yaw,3.617+j*2.15,dx,
       P.y+1.095+.417*j+.391*Math.cos(a)+q.tilt*4.893-turn*dx*.11);
    const from=hawkTarget(m.i);
    if(sail<1){
       at.x=lerp(from.x,at.x,sail);at.z=lerp(from.z,at.z,sail);
       at.y=lerp(m.y+1.523,at.y,sail)+Math.sin(sail*Math.PI)*(CALM?.284:4.146);
    }
    const roll=d*.228*Math.sin(a)-turn*.407+(CALM?0:d*TAU*r);
    const yaw=P.yaw+turn*.182+.18*Math.cos(a);
    const side=bright?.517:.419;
    const s=(side+.226*(1-sail))*ss(0,36,dt)*ss(1,3,v.lines.eye.distanceTo(at));
    hawkSwallow(v,bright,at,yaw,.361*q.tilt,roll,s,CALM?.269:.7*Math.sin(t*10.177+4*k)+.156);
    if(s>.002){
       const tail=crewV(0,.05,2.36*s).applyQuaternion(Q4).add(at);
       wickStitch(v,at,tail,s*.14,0,bright?0xffb62b:0xb5faff,.867,.06);
       v.shine.dot(...at,3.614*s,bright?0xffc728:0x89faff,.319);
    }
 }
}
function hawkDraw(v,q){
 const post=v.post??=hawkSeals(v);
 if(v.seen!==q){v.seen=q;v.ribbon.clear();v.tracks=null;}
 v.root.visible=v.mount.visible=post.root.visible=true;
 post.seal.visible=post.wax.visible=false;v.end=null;v.call=null;
 for(const b of post.birds)b.flock.count=0;
 v.lines.clear();v.shine.clear();
 const h=hawkMove(q),t=CALM?0:q.tick*STEP;
 hawkRide(v,q,h);
 const target=q.inside<0?q.to:q.inside;
 if(q.lit>hawkSix)hawkSkyLetter(v,q,h,t);
 else if(q.lit===hawkSix)hawkThread(v,q,hawkField,true,t);
 else for(let i=0;i<hawkField;i++)if(hawkOpen(q,i))hawkThread(v,q,i,i===target,t);
 hawkCompanions(v,q,h,t);
 for(const {flock,flap} of post.birds){
    flock.visible=flock.count>0;
    if(flock.visible)flock.instanceMatrix.needsUpdate=flap.needsUpdate=true;
 }
 v.lines.finish();v.shine.finish();
}
function hawkAway(v){
 v.post.root.visible=false;
 v.lines.clear();v.lines.finish();v.shine.clear();v.shine.finish();
}
