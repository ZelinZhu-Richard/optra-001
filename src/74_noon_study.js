/* The last stroke viewed from just above the wrist. Both the old
   footprints and the impact point are measured in world space. */
function hourStudyCamera(n,a){
 const r=a.reel,b=noonPose(n),at=hourCursor(a);
 const portrait=ss(1.41,.596,camera.aspect),compact=ss(1.966,2.48,camera.aspect);
 const u=CALM?.5:ss(0,r.len,at);
 const yaw=Math.atan2(P.x-b.x,P.z-b.z);
 const side=(r.shape.dx<0||r.point.x>noonDial.x)?-1:1;
 const turn=a.orbit+side*(.138+.216*u)*(1-.52*portrait)*(1-a.tall);
 const level=P.y-noonCoast(P.x,P.z);
 const d=lerp(11.48-2.368*u+2.869*portrait+ss(.1,7.411,level)*2.125,6.62+portrait*2.93,a.tall);
 const x=P.x+d*Math.sin(yaw+turn),z=P.z+d*Math.cos(yaw+turn);
 const y=Math.max(P.y+lerp(3.848+.49*u+portrait*1.934,18.46+portrait*4.814,a.tall),noonCoast(x,z)+1.281);
 camera.position.set(x,y,z);
 // Set the pitch in screen space. The feet must clear the timeline even
 // at the bottom of a glide, on a short screen and at an oblique angle.
 const half=camera.aspect<1?.675:lerp(.556,.667,ss(410,904,$('view').clientHeight));
 const heading=yaw+turn;
 // Keep Oriel's eyes above the incoming paw in the low view. Solve
 // the two framing angles for a lens length without moving the feet.
 const feet=Math.atan2(P.y-y,d),lo=2*half-1,hi=.866;
 const distance=(x-b.x)*Math.sin(heading)+(z-b.z)*Math.cos(heading);
 const gap=clamp(Math.atan2(b.y+5.6-y,Math.max(d+4,distance))-feet,0,1.2);
 const k=Math.tan(gap),min=2*k/(lo+hi+Math.sqrt((lo+hi)**2+4*lo*hi*k*k));
 const widen=(1-a.tall)*ss(.59,.87,Math.cos(turn))*ss(13,5,level);
 const base=62.349-6.921*u+portrait*17.344+compact*6.309;
 const field=lerp(base,clamp(2*Math.atan(min)/DEG,base,76.94+portrait*11),widen);
 camera.fov=lerp(field,58.24+portrait*12.491,a.tall);
 const pitch=feet+Math.atan(lo*Math.tan(camera.fov*DEG*.5));
 camera.rotation.set(pitch,heading,0,'YXZ');camera.updateProjectionMatrix();
 Object.assign(CAM,{yaw:heading,dist:d,pitch});
}
function hourStudyInk(g,f,l){
 const a=hourReader;
 if(!a||hourHolding())return;
 const r=a.reel,t=hourCursor(a),v=r.point,seek=hourNeedle(a);
 const returned=a.run?.answer==='returned',gold=0xffcf61,blue=0x50edff;
 const ink=returned||seek==='gold'?gold:seek==='blue'?blue:0xff6956;
 const pulse=ss(r.len-111,r.len,t);
 const alpha=a.phase==='watch'||a.phase==='still'?1:.483;
 const route=(i,j,color)=>{
    const p=r.frames[i].p,q=r.frames[j].p;
    if(horiz(p,q)<.009&&Math.abs(p.y-q.y)<.008)return;
    f.line(p.x,p.y+.133,p.z,q.x,q.y+.133,q.z,.039,.039,color,.78*alpha);
    f.line(p.x,p.y+.148,p.z,q.x,q.y+.148,q.z,.098,.098,color,.21*alpha);
 };
 for(let i=0;i<r.len;i+=6){
    const tag=a.analysis.probes[i];
    route(i,Math.min(r.len,i+6),tag==='gold'?gold:tag==='blue'?blue:0xffedba);
 }
 // A struck-through circle marks where the original hit landed. Paint
 // the ground and a second wafer in the air for airborne attacks.
 const off=Math.max(.124,v.y-noonCoast(v.x,v.z)+.088);
 g.disk(v,.821,.064,ink,.916*alpha,.162);
 g.disk(v,1.214-.218*pulse,.044,0xfff6d1,.774*alpha,.175,1,12);
 if(off>.441)f.line(v.x,noonCoast(v.x,v.z),v.z,v.x,v.y+.089,v.z,.024,.036,ink,.818*alpha);
 for(let j=0;j<24;j++){
    const k=TAU*j/24,s=Math.sin(k),c=Math.cos(k);
    const x=v.x+s*.771,z=v.z+c*.771,y=v.y+.135;
    const d=j%6===0?.412:.132;
    f.line(x,y,z,x+s*d,y,z+c*d,.032,.008,ink,.887*alpha);
 }
 if(seek&&a.phase!=='done'&&!a.run?.demo){
    if(hourWatching()&&a.pathAt===t)hourFootprint(f,a.path,ink);
    l.dot(P.x,P.y+.68,P.z,3.762,ink,.317);
    for(let j=0;j<16;j++){
       const k=TAU*j/16,tau=TAU*(j+.719)/16;
       f.line(P.x+.85*Math.sin(k),P.y+.36,P.z+.85*Math.cos(k),P.x+.85*Math.sin(tau),P.y+.36,P.z+.85*Math.cos(tau),.035,.036,ink,.96);
    }
 }
}

function hourFootprint(f,points,ink){
 if(!points||points.length<4)return;
 for(let i=2;i<points.length;i++){
    const p=points[i-1],q=points[i];
    if(horiz(p,q)<.006)continue;
    const end=i===points.length-1;
    f.line(p.x,p.y+.182,p.z,q.x,q.y+.182,q.z,.094,.094,0x10264a,.65);
    f.line(p.x,p.y+.339,p.z,q.x,q.y+.339,q.z,.076,.076,ink,.995);
    if(!end)continue;
    const prev=points[i-3];
    const d=horiz(q,prev);
    if(d<.02)continue;
    const x=(q.x-prev.x)/d,z=(q.z-prev.z)/d;
    for(const k of [-1,1]){
       const u=q.x-x*.68+z*k*.493,v=q.z-z*.68-x*k*.493;
       const y=Math.max(q.y,noonCoast(u,v))+.215;
       f.line(u,y,v,q.x,q.y+.203,q.z,.066,.102,0x152447,.721);
       f.line(u,y+.159,v,q.x,q.y+.377,q.z,.061,.11,ink,1);
    }
 }
}
