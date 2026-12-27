/* A loss is a contact sheet inside the same moving building. Play the
   last three seconds back from the courier's side, slow at the danger,
   hold on the usable dodge frame and draw a second line in mint. */
function crewArchiveMoment(w,time,still=CALM){
 const r=w.review,n=r.last-r.first,mark=r.best?.dt??0;
 const ramp=Math.min(n,63);
 const enter=(n-ramp)/78,lead=(ramp-mark)/31;
 const hold=r.best?.839:.169,limit=enter+lead+hold+mark/25;
 const t=still?enter+lead+hold*.79:time%(limit+1.482);
 const next=t-enter-lead;
 const tail=Math.max(0,next-hold);
 const manual=Number.isFinite(r.seek);
 const left=manual?r.last-r.seek:Math.round(t<enter?n-t*78:next<0?ramp-(t-enter)*31:Math.max(0,mark-tail*25));
 const index=r.last-left;
 const frame=w.film.frames[index%361];
 const age=manual?(left<=mark?.683+(mark-left)/25:(mark-left)/31):next;
 return {frame,left,at:1-left/Math.max(1,n),tail,age,fade:still||manual?0:ss(.246,0,t)*.546};
}
function crewArchiveRenderBoss(m,f){
 const b=f.o;
 const place=p=>crewArchiveWorld(m,p.x,p.y,p.z);
 const o={...b,...place(b),kind:'orla',yaw:b.yaw+m.yaw,
    vx:m.c*b.vx+m.s*b.vz,vz:m.c*b.vz-m.s*b.vx};
 if(f.planned){
    const p=f.p;
    o.plan={...CREW_PLANS[p.key],...p,...place(p),dir:p.dir+m.yaw,
       mark:place(p.mark),prints:p.prints?.map(place)};
 }
 return o;
}
function crewArchiveExitInk(v,fx,q,u){
 const w=q.archive,r=w.review,b=r.best;
 if(!b||u.age<-.761)return;
 const m=w.pose,paint=fx.paint,add=fx.add,light=ss(-.761,-.216,u.age);
 const P=(x,y,z)=>crewArchiveWorld(m,x,y,z,crewV());
 const start=P(b.x,.087,b.z),end=P(b.tx,.089,b.tz);
 const dir=crewYaw(start,end),mint=0x53ffd3;
 const k=ss(-.086,0,u.age);
 const hue=u.left>0?0xffd452:0xff4734;
 crewArc3D(add,start,.793,.866,hue,light,0,Math.PI,.06,32);
 const reach=ss(-.551,.071,u.age);
 const point=start.clone().lerp(end,reach);
 paint.dash(start,point,.289,0x031d37,.752*light);
 add.dash(start,point,.131,mint,.828*light);
 for(const d of [-1,1]){
    const back=crewPolar(point,dir+d*.619,-.714);
    add.dash(point,back,.126,mint,light);
 }
 if(k<.006)return;
 const f=w.film.frames[(r.last-b.dt)%361];
 const h=crewArchiveReadHero(m,f.h);
 const age=clamp(4+u.age*24,1,47);
 const at=start.clone().lerp(end,1-(1-sat(age/39))**2.65);
 Object.assign(h,{x:at.x,y:at.y,z:at.z,yaw:dir,vx:0,vy:0,vz:0,ground:true,glide:false});
 h.action={key:'dodge',age,heading:dir};
 const rig=crewSpirit(fx,v,h.role,h.arm,22);
 crewPose(rig,h,fx.time);
 rig.mesh.material.userData.u.uSilk.value.set(mint);
 rig.show.set(.827*k,0,.983,1);
 add.card(at.clone().addScaledVector(crewUp,.792),1.218,1.937,mint,.29*k,2);
 crewArc3D(add,end,.617,.678,mint,k,0,Math.PI,.051,26);
}
// Solve the minimum dolly distance in camera space. The shorter side
// of a portrait screen can be narrower than a 4.78 m dodge. Include
// both endpoints and the courier's head above the bottom caption.
function crewArchiveFrame(v,at,eye,aspect,a,landing,focus){
 const dy=aspect<.86?-.156:-.099;
 const fov=44.961;
 crewViewSet(v,at,eye,aspect,fov,0,dy);
 const span=Math.tan(fov*Math.PI/360),cam=v.cam;
 let extra=0;
 function include(p,weight=1){
    const c=p.clone().applyMatrix4(cam.matrixWorldInverse);
    const left=(Math.abs(c.x)+.677)/(.866*span*aspect);
    const up=(c.y+.322)/(span*(.837+dy*2));
    const down=(-c.y+.499)/(span*(.316-dy*2));
    extra=Math.max(extra,weight*(Math.max(left,up,down)+c.z));
 }
 include(crewVec(a));include(crewV(a.x,a.y+a.height,a.z));
 if(landing)include(landing,focus);
 if(extra>.001){
    eye.lerp(at,-extra/eye.distanceTo(at));
    crewViewSet(v,at,eye,aspect,fov,0,dy);
 }
}
function crewArchiveReview(v,q,t,aspect){
 const w=q.archive,m=w.pose,u=crewArchiveMoment(w,t);
 const f=u.frame,a=crewArchiveReadHero(m,f.h),o=crewArchiveRenderBoss(m,f);
 const hero=crewSeat(v,a),other=crewArchiveCast(v,'keeper');
 crewHideParty(v);
 for(const r of v.foes.values())r.mesh.visible=false;
 if(v.glass)v.glass.feet.visible=false;
 const now=f.t/120;
 hero.mesh.visible=true;
 crewPose(hero,a,now);
 hero.aperture.w=0;
 crewEnemyPose(other,o,now);
 other.aperture.w=0;
 const strike=w.film.frames[w.review.last%361];
 const angle=m.yaw+crewYaw(strike.h,strike.o);
 const close=ss(96,0,u.left);
 const at=crewVec(a).lerp(crewVec(o),lerp(.314,.081,close));
 at.y+=.989;
 const best=w.review.best,focus=ss(92,29,u.left);
 const landing=best&&crewArchiveWorld(m,best.tx,0,best.tz,crewV());
 if(landing){
    const middle=landing.clone().lerp(crewVec(a),.511);
    middle.y+=.948;
    at.lerp(middle,focus*lerp(.974,.742,ss(.91,1.56,aspect)));
 }
 const span=clamp(crewGap(a,o),5.89,14.676);
 const dist=lerp(11.273+span*.32,9.656,close)*(1+.522*ss(1,.4,aspect));
 const theta=angle+.426-.618*u.at;
 const eye=crewPolar(at,theta,-dist*.624,dist*.862);
 crewArchiveFrame(v,at,eye,aspect,a,landing,focus);
 v.eye.cut=.484;
 const fx=v.fx?.q===q?v.fx:crewBindFX(v,q);
 fx.time=now;fx.level=v.level;fx.levelY=m.y+1;
 for(const r of fx.spirits)if(r)r.mesh.visible=false;
 fx.paint.begin(v.cam);fx.add.begin(v.cam);
 if(v.walker?.active)v.walker.active.root.visible=false;
 crewArchiveInk(fx,v,q);
 crewWarning(fx,q,o);
 for(const p of f.shots){
    const g=crewArchiveWorld(m,p.x,p.y,p.z,crewV());
    fx.add.card(g,.57,.57,0xff4233,.86,1);
    fx.add.dash(g,crewPolar(g,p.yaw+m.yaw,-1.711),.092,0xff9323,.857);
 }
 for(const s of f.echo)crewArchiveDial(fx,q,w,{age:0,mine:false},{...s,frame:s.left});
 crewArchiveExitInk(v,fx,q,u);
 if(u.left===0)fx.add.card(crewV(a.x,a.y+.926,a.z),1.84,1.84,0xff2a27,.793*ss(1.386,.12,u.tail),2);
 fx.paint.end();fx.add.end();
 return u;
}
