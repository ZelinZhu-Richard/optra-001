/* Both hands keep their actual grips. On an open letter, the bow is
   clipped below the leading edge as in the fight at the sundial. */
const solarHand=()=>solarSafe()&&solarGround()&&!!(trip.road.held||trip.road.queued||trip.road.kick>0&&(trip.road.arrows.length||trip.high?.game?.bolt));
function solarNock(){
 const r=trip.road,bow=r.queued?.draw||r.bow;
 const b=r.aim||trip.high?.game?.bolt||r.arrows.at(-1);
 const point=r.queued?solarPlace(r.queued.target):solarArc(b,Math.min(b.span,.268));
 return {bow,kick:r.kick,white:solarWhite(bow),ring:0,point};
}
let sunPrint=null;
function makeSunPrint(){
 const root=branch(scene);
 return {root,roses:makeSunRoses(root),lines:chaseInk(root,37,2980),shine:chaseGlows(root,38,152)};
}
function turningRose(gear,q,target){
 const p=solarPlace(q.i),d=distanceTo(P,p),{root,back,front,rim,mail}=gear;
 const r=trip.road,c=orielInk,{lines,shine}=sunPrint;
 const open=r?.arrows.findLast(b=>b.hit&&b.target===q.i);
 const rest=r?.petal&&solarCurrent(r)?.target===q.i;
 if(rest){
    gear.resting=open;
    gear.tilt=CALM?1:ss(2,93,r.petal);
 }
 // Keep the petals flat until the camera has cleared them too.
 const far=Math.min(d,distanceTo(p,lines.eye));
 const level=open&&gear.resting===open?gear.tilt*(rest?1:ss(24,10,far)):0;
 root.quaternion.copy(gear.upright);
 if(level)root.quaternion.slerp(gear.horizontal,level);
 const pointing=!rest&&(target===q.i||trip.focus===q.id);
 const sealed=!!(journal.road?.mask&1<<q.i);
 root.visible=journal.road?.shown!==false&&(d<142||pointing||!!open);
 if(!root.visible)return;
 const hit=open?open.age-open.tip:-1,throb=CALM?0:Math.sin(clock*2.234+q.i);
 const spread=hit<0?0:CALM?1:ss(0,.311,hit)*ss(solarLast,solarLast-1,open.age);
 const t=CALM?0:clock;
 const size=(pointing?1.06:1)*(sealed&&!open&&!pointing?.643:1);
 root.position.set(p.x,p.y,p.z);
 root.scale.setScalar(size);
 back.position.z=-.373-.312*spread;
 back.rotation.z=Math.PI/12-t*.061+q.i*.13+spread*.243;
 back.scale.setScalar(.84+spread*.52);
 front.rotation.z=t*.088+q.i*.132-spread*.46;
 front.scale.setScalar(1+spread*.596);
 rim.rotation.z=-t*.185-spread*.84;
 rim.scale.setScalar(.956+spread*.674);
 mail.visible=spread<.93&&d>3.5;
 mail.scale.setScalar((1-spread)*(1+throb*.053));
 mail.rotation.set(.189*Math.sin(.842*t),Math.sin(.783*t)*.28,.11*Math.sin(t*.91)+spread*1.42);
 const ink=sealed&&!open?c.sea:c.honey;
 if(d>3.76){
    shine.dot(p.x,p.y,p.z,(pointing?12:8)*size,ink,(pointing?.53:.263)*(1-spread));
    shine.dot(p.x,p.y,p.z,4.3*size,c.light,.47*(1-spread));
 }
 if(hit>=0&&hit<.849&&!CALM){
    const u=ss(0,.843,hit);
    shine.dot(p.x,p.y,p.z,6+u*20,c.honey,.549*(1-u));
    for(let i=0;i<22;i++){
       const a=i*2.401,b=TAU*(i%5)/5,j=Math.sin(b)*2.73;
       const m=2+u*(5+i%5),x=p.x+Math.cos(a)*m,y=p.y+Math.sin(a)*m-u*u*2.79,z=p.z+u*j;
       lines.star(x,y,z,.13,.55*(1-u),i%2?c.ice:c.gold,1-u,a+u,2);
    }
 }
 if(d>116&&!pointing)return;
 const v=crewV(),w=crewV(),clear=ss(5.32,11.74,distanceTo(p,lines.eye));
 if(level>.01)solarPetals(lines,p,level,t);
 const sweep=(a,b,r,width,tint,alpha,count)=>{
    for(let i=0;i<=count;i++){
       const t=lerp(a,b,i/count);
       v.set(Math.cos(t)*r,Math.sin(t)*r,.17).applyQuaternion(root.quaternion).multiplyScalar(size).add(root.position);
       if(i)lines.line(v.x,v.y,v.z,w.x,w.y,w.z,width,width,tint,alpha*clear);
       w.copy(v);
    }
 };
 const radius=1.59+1.16*spread;
 sweep(0,TAU,radius,pointing||open?.074:.047,open?c.foam:sealed?c.sea:c.light,.949,42);
 if(pointing||open){
    for(let i=0;i<3;i++){
       const a=i*TAU/3+t*.52;
       sweep(a,a+1.295,5.26+spread*2.97,.048,c.gold,.882,16);
       sweep(-a-.947,-a,5.459+spread*2.97,.036,c.light,.617,11);
    }
 }
}

function solarPetals(lines,p,level,t){
 const c=orielInk;
 for(let k=0;k<18;k++){
    const a=TAU*k/18-t*.36;
    const h=(k*.618+t*.38)%1;
    const d=2.522-.96*h;
    const angle=a+1.335*h;
    const x=p.x+Math.sin(angle)*d,z=p.z+Math.cos(angle)*d;
    const y=p.y+.188+h*3.82;
    const f=Math.sin(h*Math.PI)*level;
    lines.star(x,y,z,.081*f,.271*f,k%3?c.gold:c.foam,.937*f,t*.82+a,3);
    lines.line(x,y,z,x+Math.cos(angle)*.14,y+.173,z-Math.sin(angle)*.14,.027,.016,c.light,.668*f);
 }
}

// Use the same curved centreline for the preview, the ink and the
// letter. The white edge moves away from the archer, like a pulse
// travelling down a line of type. The two side threads show direction.
function solarWake(b,preview=false){
 const {lines,shine}=sunPrint,c=orielInk;
 let tip=preview?b.span:b.tip;
 let blocked=b.blocked;
 if(preview){
    for(let t=0;t<b.span;t+=STEP){
       const end=Math.min(b.span,t+STEP),u=solarBlock(b,t,end);
       if(u<end){tip=u;blocked=true;break;}
    }
    sunPrint.obstacle=blocked;
 }
 if(!tip)return;
 const ride=!!trip.road&&trip.road.ride===b.id;
 const burned=b.used&&!ride;
 const speed=Math.hypot(b.vx,b.vy,b.vz);
 const u=ss(solarLast,solarLast-.792,b.age)*(burned?.216:ride&&trip.road.petal?lerp(1,.19,ss(0,105,trip.road.petal)):1);
 const white=b.perfect;
 const col=blocked?c.pink:white?c.foam:c.gold;
 const mark=white?c.ice:c.light;
 const end=solarArc(b,tip),hot=preview||b.age-b.tip<.33;
 const time=CALM?0:clock;
 const n=clamp(Math.ceil(speed*tip*.68),7,58);
 const h=Math.hypot(b.vx,b.vz)||1;
 const s=-b.vz/h,k=b.vx/h;
 let last=null,priorL=null,priorR=null;
 for(let i=0;i<=n;i++){
    const x=i/n,t=x*tip,a=solarArc(b,t),v=solarTangent(b,t);
    const phase=t*speed*.207-time*2.31;
    const w=preview?.079:.147+.057*Math.cos(phase);
    const fade=u*ss(0,1.9,t*speed)*ss(.868,3.5,distanceTo(a,lines.eye));
    if(last&&(!preview||i%3!==1)){
       lines.line(last.x,last.y,last.z,a.x,a.y,a.z,w*1.672,w*1.672,col,fade*(preview?.21:.194));
       lines.line(last.x,last.y,last.z,a.x,a.y,a.z,w*.387,w*.383,mark,fade*(preview?.94:.754));
    }
    last=a;
    if(preview)continue;
    const width=(ride?1.83:1.193)*ss(0,.136,t)*ss(tip+.123,tip-.076,t);
    const dx=width*(s*Math.cos(phase)+v.y*k*Math.sin(phase));
    const dy=width*Math.hypot(v.x,v.z)*Math.sin(phase);
    const dz=width*(k*Math.cos(phase)-v.y*s*Math.sin(phase));
    const l={x:a.x+dx,y:a.y+dy,z:a.z+dz},r={x:a.x-dx,y:a.y-dy,z:a.z-dz};
    if(priorL&&i%9){
       lines.line(priorL.x,priorL.y,priorL.z,l.x,l.y,l.z,.034,.031,col,fade*.68);
       lines.line(priorR.x,priorR.y,priorR.z,r.x,r.y,r.z,.029,.024,c.honey,fade*.64);
    }
    if(!(i%6)&&fade>.2)shine.dot(l.x,l.y,l.z,1.42,col,.47*fade);
    priorL=l;priorR=r;
 }
 if(!preview&&!CALM)for(let i=0;i<24;i++){
    const x=(i*.61803399+b.age*.32)%1,t=x*tip;
    const p=solarArc(b,t),v=solarTangent(b,t),a=i*17.791+t*.26;
    const w=1+(i%4)*.348;
    const X=p.x+w*s*Math.sin(a),Y=p.y+w*Math.cos(a),Z=p.z+w*k*Math.sin(a);
    const length=(ride?2.9:1.27)*(.31+.691*Math.sin(x*Math.PI));
    lines.line(X,Y,Z,X+v.x*length,Y+v.y*length,Z+v.z*length,.036,.007,i%3?mark:col,u*.732,0);
 }
 if(hot&&distanceTo(end,lines.eye)>1.62){
    const pulse=preview?1:ss(.337,0,b.age-b.tip);
    shine.dot(end.x,end.y,end.z,preview?2.743:4.21,col,u*pulse*.697);
    lines.star(end.x,end.y,end.z,.093,.751,blocked?c.pink:c.white,pulse*u,time*.627,3);
    if(!preview){
       const f=solarTangent(b,tip);
       const x=end.x-1.36*f.x,y=end.y-1.36*f.y,z=end.z-1.36*f.z;
       lines.line(end.x,end.y,end.z,x,y,z,0,.085,mark,u*pulse);
       for(const zeta of [-1,1])
          lines.line(end.x,end.y,end.z,x+s*.377*zeta,y,z+k*.377*zeta,.168,0,col,u*pulse);
    }
 }
}
function drawSunRoad(){
 drawMinuteHand();
 if(sunPrint)sunPrint.root.visible=false;
 if(!knowsRoad()||trip.noon||passage||airborneShoal||islandCompany||
    !['play','photo','pause'].includes(mode))return;
 const r=trip.road,a=sunPrint??=makeSunPrint();
 a.root.visible=true;a.lines.clear();a.shine.clear();a.obstacle=false;
 const target=r?.aim?.target??r?.queued?.target??solarCurrent()?.target??-1;
 drawHighLand(a,target);
 drawSilverSwift(a);
 if(moraEarned()&&!moraMounted()&&P.state==='glide'&&trip.focus==='mark'&&moraMarked())roamCross(a,trip.pin,{tick:clock*120});
 for(const q of sunRoses)turningRose(a.roses[q.i],q,target);
 if(r){
    for(const b of r.arrows)solarWake(b);
    if(r.aim)solarWake(r.aim,true);
 }
 a.lines.finish();a.shine.finish();
}
