/* The envelope, its seal and the thread of magic have the same
   positions as the muzzle and trajectory in the collision system. */
function crewPaintLetter(fx,x,z,y,size,angle,color,k=1){
 const {paint,add}=fx,p=crewV(x,y,z);
 const c=Math.cos(angle),s=Math.sin(angle);
 const point=(u,v)=>p.clone().addScaledVector(paint.across,(u*c-v*s)*size)
    .addScaledVector(paint.up,(v*c+u*s)*size);
 const l=point(-1,.641),r=point(1,.641),a=point(-1,-.641),b=point(1,-.641);
 const centre=point(0,-.189);
 paint.band(l,r,b,a,crewRuin,k);
 paint.band(point(-.907,.558),point(.907,.558),point(.907,-.558),point(-.907,-.558),crewBlank,k);
 paint.face(a,b,point(0,.084),0xdca664,k);
 paint.face(point(-.91,.493),point(.91,.493),point(0,-.269),crewOld,k);
 paint.face(l,r,centre,crewShine,k);
 paint.card(centre,.276*size,.276*size,color,k,1,.12);
 add.card(centre,size*1.94,size*1.73,color,k*.67,2);
 add.card(centre,.083*size,.104*size,crewShine,k,1,.26);
}
function crewWritInk(fx,q,o){
 const w=o.writ;
 if(!w||!o.hp||o.gone)return;
 const {paint,add}=fx,cast=CREW_CAST[w.slot];
 const t=w.age/w.span,k=ss(0,.119,t);
 const tone=w.locked?0xff461a:cast.color;
 const l=w.marks.length;
 for(let i=0;i<l;i++){
    const r=w.marks[i],p=crewVec(r.point),goal=crewVec(r.target);
    const yaw=crewYaw(p,goal),edge=p.clone().lerp(goal,q.field.clip(p,goal,.04));
    const d=i%2?1:-1,tilt=d*.53*Math.sin(i+fx.time*2.712);
    const sz=.373+.11*ss(0,1,t)+.151*Math.pow(Math.cos(q.t*.11+i),8);
    if(t>.293){
       const f=ss(.293,.89,t);
       const u=sat((q.t*.014+i*.529)%1);
       const spark=p.clone().lerp(edge,u);
       const blink=w.locked?.511+.381*Math.sin(fx.time*36):.055;
       add.dash(p,edge,w.locked?.037:.021,tone,(.334+blink)*f,.116*f);
       add.card(spark,.165,.254,tone,.87*f,5,yaw);
       const foot=crewPrintAt(fx,goal.x,goal.z,.057,goal.y+.7);
       crewMarkArc(fx,paint,foot,.36,.441,0xf2421c,f*(.437+blink*.44),yaw+q.t*.037,2.27,.052,14);
    }
    crewPaintLetter(fx,p.x,p.z,p.y,k*sz,tilt,tone,k);
    if(k>.8){
       const u=.861+.157*Math.sin(i+fx.time*4.471);
       crewArc3D(add,p,u,u+.047,tone,k*.69,yaw+q.t*.026,2.72,.031,21,.16);
       if(w.locked)add.card(p,2.251,1.117,0xff2611,k*.6,2);
    }
 }
}
function crewPostalLight(fx,q){
 const p=q.port.log;
 const a=crewLead(q);
 for(const point of [CREW_READER,CREW_RECEIVER]){
    if(point===CREW_READER&&p.fifth||point===CREW_RECEIVER&&p.read||crewGap(a,point)>102)continue;
    const on=point===CREW_READER?p.inked&&p.sent===15:p.fifth;
    const slot=point===CREW_READER?q.field.address.pigeon:q.field.address.box;
    const dist=crewGap(a,slot);
    const k=on?1:.612,y=slot.y+(point===CREW_READER?2.936:2.438)+.158*Math.sin(fx.time*2.714);
    const size=.406+.537*ss(4,32,dist);
    crewPaintLetter(fx,slot.x,slot.z,y,size,.13*Math.sin(fx.time*1.71),on?crewWax:crewBronze,k);
    if(on){
       fx.add.card(crewV(slot.x,y,slot.z),2.67*size,2.391*size,crewGold,.492);
       crewMarkArc(fx,fx.add,point,.97,1.21,crewGold,.623,fx.time*2,2.62,.098,23);
    }
 }
}
