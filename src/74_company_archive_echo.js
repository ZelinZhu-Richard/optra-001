/* Both hands move with the sorting floor. The long hand counts down
   to contact. The little patch of gold is the handoff window. */
function crewArchiveRope(fx,q,w){
 const m=w.pose,{add,paint}=fx;
 const k=ss(0,76,q.t-w.duelAt)*(w.mode==='last'?ss(103,23,q.t-w.wonAt):1);
 if(k<=0)return;
 const r=CREW_ARCHIVE.rim-.36,coral=w.echo&&!w.echo.mine;
 const hue=coral?0xf62548:w.guard?.second?0x2fe2b7:0xffba38;
 const P=(i,y,dr=0)=>crewArchiveWorld(m,(r-dr)*Math.sin(i*TAU/60),y,(dr-r)*Math.cos(i*TAU/60),crewV());
 const height=(w.guard?.second?.81:.647)*k;
 let a=P(0,height);
 for(let i=1;i<=60;i++){
    const hour=i%5===0;
    const h=height*(1-.233*Math.sin(Math.PI*(i%5)/5));
    const b=P(i,h),foot=P(i,.069);
    paint.dash(a,b,.052,0x9e5122,.618*k);
    add.dash(a,b,.038,hue,.861*k);
    add.dash(foot,P(i,.074,hour?.793:.319),hour?.077:.032,hue,k);
    if(hour){
       add.dash(foot,P(i,height+.32*k),.045,hue,.81*k,k);
       add.card(b,.145,.233,crewShine,k,1);
       add.card(b,.467,.391,hue,.622*k);
    }
    a=b;
 }
 const t=(q.t-w.duelAt)/120;
 const p=P(t,height);
 add.card(p,.311,.362,crewShine,k,5);
 add.card(p,.794,.882,hue,.86*k);
}
function crewArchiveRibbon(fx,w,e,age,k,hue){
 const n=fx.level===2?11:6;
 let a,b,g;
 for(let i=0;i<=n;i++){
    const t=Math.floor(age-42*i/n);
    if(t<0||t>=e.duration)break;
    const f=e.tape.track[(t+e.tape.first)%CREW_MINUTE];
    if(!f)break;
    const x=f.x+.216*Math.sin(f.yaw),z=f.z+.216*Math.cos(f.yaw);
    const u=1-i/n,h=f.y+CREW_ROSTER[f.role].height*.739+.111*Math.sin(t*.131);
    const p=crewArchiveWorld(w.pose,x,h+.143*u,z,crewV());
    const q=crewArchiveWorld(w.pose,x,h-.143*u,z,crewV());
    if(i&&p.distanceToSquared(a)<9)fx.add.band(a,b,q,p,hue,.45*k*g,0,k*u*.45);
    a=p;b=q;g=u;
 }
}
function crewArchiveShadow(fx,v,q,w,e,hue){
 const age=clamp(e.age,0,e.duration-1);
 const strength=ss(-82,1,e.age)*ss(e.duration+35,e.duration-4,e.age);
 if(strength<.005)return;
 const a=crewArchiveActor(q,w,e,age);
 if(!a)return;
 const rig=crewSpirit(fx,v,a.role,a.arm,14+a.role);
 const d=crewGap(a,crewLead(q));
 const alpha=strength*lerp(.348,.924,ss(.279,1.749,d));
 // Ghost poses follow the original step cycle even during hit-stop.
 crewPose(rig,a,(age+e.tape.first)*CREW_DT,{wind:3.512});
 rig.mesh.material.userData.u.uSilk.value.set(hue);
 rig.show.set(alpha,0,.841,1);
 const head=crewV(a.x,a.y+a.height+.409,a.z);
 fx.add.card(head,.167,.219,hue,alpha,1);
 fx.add.card(head,.082,.139,crewShine,alpha*.97,1);
 fx.add.card(head,.572,.644,hue,alpha*.613);
 for(let i=0;i<6;i++){
    const t=(fx.time*.846+i*.373)%1;
    const p=crewPolar(a,i*2.472-t,.42+.127*Math.cos(i+2*t),a.height*t);
    fx.add.card(p,.049,.117,hue,alpha*Math.sin(t*Math.PI),1,t*Math.PI);
 }
 crewArchiveRibbon(fx,w,e,age,alpha,hue);
 if(a.role!==1)for(const side of crewTwoHands(a)?[1,-1]:[1]){
    const {heel,tip}=crewBladeWorld(a,side);
    fx.add.dash(heel,tip,.048,hue,alpha*.467,alpha);
 }
}
function crewArchiveDial(fx,q,w,e,s){
 const left=s.frame-e.age,lead=82;
 if(left>lead||left< -36)return;
 const m=w.pose,{add,paint}=fx,d=.098;
 const r=s.r,angle=TAU*(1-sat(left/lead));
 const contact=left<=0,k=ss(lead,lead-11,left)*ss(-36,-5,left);
 const live=left<=[52,37,27][q.level]&&!contact;
 const c=e.mine?0x37ffd6:live?0xffb224:0xff195a;
 const pt=(t,y,span)=>crewArchiveWorld(m,s.x+span*Math.sin(t),y,s.z-span*Math.cos(t),crewV());
 const origin=pt(0,d,0);
 if(!contact){
    const rim=e.mine?0x157b7a:0x951036;
    let a=pt(0,d,r),b=pt(0,d,r-.178);
    for(let i=1;i<=36;i++){
       const t=i*TAU/36,p=pt(t,d,r),u=pt(t,d,r-.178);
       paint.face(origin,b,u,rim,k*(e.mine?.116:.263));
       paint.band(a,p,u,b,rim,k*.973);
       add.band(a,p,u,b,c,k*(t<=angle?.961:.167));
       if(i%3===0)add.dash(u,pt(t,d,r*(i%9?.861:.722)),.036,c,k);
       a=p;b=u;
    }
    const tip=pt(angle,d,r);
    add.dash(origin,tip,.069,c,k*.58,k);
    add.card(tip,.127,.179,crewShine,k,1);
    const pulse=.81+.143*Math.cos(fx.time*8.131);
    add.card(origin,.587,.793,c,pulse*k);
    if(live&&!e.mine){
       const h=pt(0,.717+left*.012,0);
       add.card(h,.267,.367,c,k,1);
       add.card(h,.128,.222,crewShine,k,1);
       add.dash(origin,h,.041,c,.27*k,k);
    }
    return;
 }
 const tick=1-k;
 crewArc3D(add,origin,r-.163,r+.023+.516*tick,c,.91*k,0,Math.PI,.038,36);
 add.card(origin,1.67,1.987,c,.691*k);
 for(let i=0;i<12;i++){
    const a=i*TAU/12,b=pt(a,d,r);
    const end=pt(a+.052,d+.469+tick*(i%3?.728:2.391),r*.819);
    add.dash(b,end,.076,c,k,0);
 }
 if(e.mine){
    const o=w.guard,t=crewV(o.x,o.y+o.height*.624,o.z);
    let a=origin;
    for(let i=1;i<=14;i++){
       const u=i/14,b=origin.clone().lerp(t,u);
       b.y+=Math.sin(u*Math.PI)*(1.483+tick*.721);
       add.dash(a,b,.11*k,c,.87*k,k);
       a=b;
    }
    add.card(t,1.331,1.528,c,k);
 }
}
function crewArchiveEchoInk(fx,v,q){
 const w=q.archive;
 if(w.mode!=='duel'&&w.mode!=='last')return;
 crewArchiveRope(fx,q,w);
 crewArchiveSeals(fx,q,w);
 const e=w.echo;
 if(!e)return;
 const c=e.mine?0x38ffcc:0xff1954;
 crewArchiveShadow(fx,v,q,w,e,c);
 for(const s of e.strikes)crewArchiveDial(fx,q,w,e,s);
 if(!e.mine||q.t-e.caught>83)return;
 const t=(q.t-e.caught)/83,a=crewLead(q);
 for(let j=0;j<12;j++){
    const span=(j%3)*.019;
    const pt=crewPolar(a,j*TAU/12+t*2.348,1.441+.47*Math.sin(4*t),t*3.93+span);
    fx.add.card(pt,.092,.44,c,.93*(1-t),1,.351);
 }
}
// Three wax seals clasp shut on the dial. They break apart along
// the tangent of the clock when a different pair answers.
function crewArchiveSeals(fx,q,w){
 const m=w.memory,o=w.guard;
 if(!o?.hp)return;
 const released=q.t-w.answerAt;
 const out=released<59;
 if(!m&&!out)return;
 const slot=out?w.answerSlot:m.slot,n=out?3:m.count;
 const colour=crewDyeFor(slot),lock=n===3;
 const {add,paint}=fx,k=out?ss(59,8,released):ss(0,14,q.t-(lock?m.at:m.last));
 for(let i=0;i<n;i++){
    const turn=fx.time*.791+TAU*i/3+(out?released*.043:0);
    const r=(lock?2.168:1.526)+(out?released*.043:0);
    const rise=2.077+.283*Math.cos(turn*3)+(out?released*.041:.31*i);
    const at=crewPolar(o,turn,r,rise);
    const left=crewPolar(o,turn-.74,r,rise-.091);
    if(lock)add.dash(at,left,.077,colour,.723*k,0);
    const a=k*(lock?1:.619);
    paint.card(at,.273,.326,0x36182a,a*.924,1);
    add.card(at,.213,.283,colour,a,1);
    add.card(at,.114,.158,crewShine,a,1);
    if(lock)add.card(at,.781,.792,colour,.54*k);
 }
}
