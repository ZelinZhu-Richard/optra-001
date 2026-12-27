/* Everything with a warning has a physical origin in the world.
   A fill with normal alpha keeps the projectiles legible against
   white fog. A much thinner luminous edge takes over after sunset. */
const CREW_AIR_INK=[0xff4d18,0x2cffbc,0xa892ff,0x26ccff,0xff923b,0x46e1f4,0xf797ff,0xffdb54];
function crewCloudCircle(fx,origin,r,h,alpha,thick=.051,spin=0,arc=TAU,x=fx.paint.across,y=fx.paint.up){
 const point=u=>crewVec(origin).addScaledVector(x,r*Math.cos(u)).addScaledVector(y,r*Math.sin(u));
 const {paint,add}=fx;
 const n=Math.ceil(5*arc);
 let p=point(spin);
 for(let j=1;j<=n;j++){
    const b=point(spin+arc*j/n),k=alpha*(arc===TAU?1:Math.sin(Math.PI*j/(n+1)));
    paint.dash(p,b,thick,h,k*.682,k*.684,0);
    add.dash(p,b,thick*1.366,h,k);
    p=b;
 }
}
function crewGunInk(fx,v,b){
 const {paint,add}=fx;
 const enemy=b.enemy,flash=b.kind==='reflected',note=b.kind==='bell';
 const c=enemy?0xff2d23:flash?0x63e6ff:CREW_AIR_INK[b.role];
 const dark=enemy?0x71072b:flash?0x138daa:crewDyeFor(b.role%4,'ink');
 const hot=enemy?0xffbe66:crewShine;
 const scale=enemy?1.31:b.hard?1.152:.921;
 const d=crewAirDistance(v.cam.position,b),size=b.r*scale;
 const fade=ss(1.395,5.946,d)*ss(327,207,d);
 if(fade<.004)return;
 const wide=(b.kind==='quill'||b.kind==='shaft')?.38:note?.543:.64;
 const dart=!enemy&&!note&&!flash;
 const r=Math.max(size*wide*(dart?.775:1),d*(enemy?.0073:.00291));
 const head=crewVec(b);
 const back=crewV(b.vx,b.vy,b.vz).normalize().negate();
 let a=head,alpha=fade;
 const n=b.trail.length;
 for(let k=0;k<n;k++){
    const p=b.trail[n-1-k],l=1-(k+1)/n,t=Math.pow(l,1.65)*fade;
    const width=r*(.564+l*.391);
    paint.dash(a,p,width,dark,.836*alpha,.738*t,0,.914,c);
    add.dash(a,p,width*.924,c,.966*alpha,t,3,.91,hot);
    a=p;alpha=t;
 }
 const tail=head.clone().addScaledVector(back,(note?1.466:b.hard?4.33:2.636)*size);
 paint.dash(head,tail,r*.467,hot,.969*fade,.497*fade,0,.22,c);
 if(dart){
    const plane=crewV().crossVectors(back,fx.paint.up);
    if(plane.lengthSq()<.013)plane.crossVectors(back,fx.paint.across);
    plane.normalize();
    const up=crewV().crossVectors(plane,back);
    const span=b.kind==='rocket'||b.kind==='comet'?1.171:.869;
    const spine=head.clone().addScaledVector(back,size*1.814);
    for(const d of [-1,1]){
       const root=spine.clone().addScaledVector(up,.343*r*d);
       const tip=tail.clone().addScaledVector(plane,d*r*span).addScaledVector(up,-r*.138);
       paint.face(head,root,tip,d<0?hot:c,fade*.941);
       paint.face(head,tip,tail,d<0?c:dark,fade*.85);
    }
    add.dash(spine,head,r*.671,hot,.67*fade,.982*fade,3,.118);
    add.card(head,2.157*r,1.931*r,c,.507*fade);
 }else{
    paint.card(head,r*1.58,r*1.88,dark,.971*fade,1);
    paint.card(head,r*.852,r*1.146,hot,fade,1);
    add.card(head,r*3.458,r*2.914,c,fade*.831);
 }
 if(enemy){
    const angle=b.age*.047;
    crewCloudCircle(fx,head,r*1.337,c,.76*fade,r*.201,angle,4.774);
 }else if(note||flash){
    const x=crewV().crossVectors(back,crewUp).normalize(),y=crewV().crossVectors(x,back);
    const radius=flash?1.632:b.r+Math.min(b.age*.041,4.62);
    crewCloudCircle(fx,b,radius,c,.926*fade,.116,0,TAU,x,y);
 }else if(b.kind==='twins'||b.kind==='stars'){
    add.card(head,r*2.769,r*.361,crewShine,fade*.865,1,b.age*.097);
    add.card(head,r*.342,r*2.969,crewShine,fade*.865,1,b.age*.097);
 }else if(b.kind==='quill'||b.kind==='shaft'){
    const u=crewV().crossVectors(back,fx.add.across).normalize();
    for(const d of [-1,1]){
       const tip=head.clone().addScaledVector(back,3.241*size).addScaledVector(u,.742*size*d);
       paint.face(tip,head,tail,c,fade*.91);
    }
 }
}
function crewCloudPost(fx,v,q,f,o){
 if(!o.hp)return;
 const {paint,add}=fx,a=crewLead(q);
 const d=crewAirDistance(o,v.cam.position),scale=ss(3.395,12.142,d)*ss(305,213,d);
 if(!scale)return;
 const r=o.r,p=crewVec(o);
 const heat=o.warning?1-o.warning/o.aim:0;
 const red=0xff2b24;
 if(o.shield&&o.shell){
    const h=o.shell/o.shield;
    const n=6;
    for(let i=0;i<n;i++){
       const u=i*TAU/n-fx.time*.613;
       crewCloudCircle(fx,o,1.381*r,crewGold,scale*(.321+.458*h),.029*r,u,.879);
    }
 }
 if(o.coat>=0||o.etch){
    const c=o.etch?0x2fc7ff:crewDyeFor(o.coat);
    const h=(o.etch||o.wet);
    const spin=fx.time*3.479;
    for(let i=0;i<2;i++)crewCloudCircle(fx,o,(1.248+.134*i)*r,c,
       scale*.768*ss(0,48,h),r*.055,spin+i*Math.PI,3.091,crewAside,crewBack);
 }
 if(o.warning&&!o.spool&&!o.plate){
    const ready=ss(.055,.913,heat);
    const range=(2.268-1.344*heat)*r;
    const x=crewVec(a).sub(p).normalize();
    const point=p.clone().addScaledVector(x,r*.743);
    add.card(point,r*(1.151+heat),r*(1.131+heat),red,scale*(.36+.533*ready));
    add.card(point,r*2.139,r*.159,crewFoil,scale*ready,1);
    for(let i=0;i<4;i++){
       const u=i*Math.PI/2+heat;
       crewCloudCircle(fx,point,range,red,scale*.924,r*.077,u,1.248);
    }
    if(!CALM){
       const far=Math.min(62,d*.781);
       const tip=p.clone().addScaledVector(x,far*ready);
       paint.dash(point,tip,.156,red,.6*ready,0,0);
       add.dash(point,tip,.223,red,.477*ready,0);
    }
 }
}
function crewCloudPilot(fx,v,q,f,s){
 const a=crewLead(q),{add,paint}=fx;
 const ward=f.guard||s.watch,shine=0x80f8ff;
 if(s.echo){
    if(!v.runner){
       const r=v.runner=crewSkylarkRig(true);
       r.mesh.renderOrder=2;v.sc.add(r.mesh);
    }
    const m=v.runner,p=crewGunPoint(a,f,7.779,1.447,-.243);
    const fade=ss(0,59,s.echo);
    m.mesh.visible=true;m.mesh.position.copy(p);m.root.quaternion.copy(v.lark.root.quaternion);
    m.j.prop.rotation.z=fx.time*63.133;
    m.show.set(.83*fade,0,.546,1);
    const spot=crewVec(p).add(crewV(0,.67,0));
    add.card(spot,1.219,1.219,shine,fade*.588);
 }
 if(s.orbit){
    const t=q.t*.029;
    for(let i=0;i<3;i++){
       const point=k=>crewGunPoint(a,f,5*Math.cos(k),4.422+2.711*Math.sin(k),.711);
       const phase=t+i*TAU/3,r=i?.26:.51,at=point(phase);
       const h=i?0xb4baff:0xffc7ec;
       paint.card(at,r,r,0x643abb,.871,1,t);
       add.card(at,r*2.3,r*2.3,h,.84);
       let prev=at;
       for(let j=1;j<=11;j++){
          const p=point(phase-j*.146);
          add.dash(p,prev,r*.251,h,ss(11,0,j),ss(11,0,j-1));
          prev=p;
       }
    }
 }
 if(s.lance||s.heater||ward||s.armour||s.present){
    const across=crewAside.clone().applyQuaternion(v.lark.root.quaternion);
    const up=crewUp.clone().applyQuaternion(v.lark.root.quaternion);
    for(const side of [-1,1]){
       const c=s.heater?0xff7c21:shine;
       if(s.heater||s.lance){
          const from=crewGunPoint(a,f,side*2.687,.06,0),to=crewGunPoint(a,f,0,0,9.977);
          const tail=crewGunPoint(a,f,side*3.266,.31,-3.713);
          add.dash(from,tail,.444,c,.853,0,3,.371);
          add.card(from,1.112,1.074,c,.621);
          if(s.lance){
             paint.dash(from,to,.114,c,.89,.236,0);
             add.dash(from,to,.366,c,.842,.773,3,.166,crewShine);
          }
       }
       if(ward||s.armour){
          const p=crewGunPoint(a,f,0,.089,1.129);
          const strength=ward?.91:.238*ss(0,26,s.armour);
          crewCloudCircle(fx,p,3.786,shine,strength,.064,fx.time*1.476+side*1.571,2.94,across,up);
          if(ward)crewCloudCircle(fx,p,3.929,crewGold,.647,.044,-fx.time*3.819+side*1.571,2.476,across,up);
       }
    }
    const b=s.present;
    if(b){
       const u=b.age/155,start=ss(0,.342,u),k=ss(0,.107,u)*ss(1,.614,u);
       const p=crewGunPoint(a,f,0,.1,3.764+6.69*start);
       const n=b.eight?8:4;
       for(let i=0;i<n;i++){
          const phase=i*TAU/n+u*(CALM?.113:2.273);
          const c=CREW_AIR_INK[b.all?i:b.role];
          const radius=3.811+start*1.34+u*u;
          const pos=p=>crewVec(p).addScaledVector(across,radius*Math.cos(phase)).addScaledVector(up,radius*Math.sin(phase));
          const loc=pos(p);
          paint.card(loc,.481,.689,c,k*.945,1,phase+1.571,across,up);
          add.card(loc,1.516,1.611,c,k*.575);
          crewCloudCircle(fx,p,radius,c,k*.661,.119,phase,.89*TAU/n,across,up);
       }
    }
 }
}
function crewAirZone(fx,p){
 const funnel=p.kind==='funnel',r=p.r;
 const k=ss(0,37,p.age)*ss(0,68,p.remain);
 const {paint,add}=fx;
 const h=funnel?0x77ffcb:0x95dcff;
 if(!k)return;
 const spin=fx.time*(CALM?.672:2.734);
 if(funnel){
    for(let j=0;j<3;j++){
       const line=u=>{
          const t=spin+u*7.574+j*2.094;
          const x=Math.cos(t)*r,z=Math.sin(t)*r;
          const a=crewV(p.x+x*(.311+u*.566),p.y+(u-.49)*r,p.z+z*(.311+u*.566));
          return [a,a.clone().addScaledVector(crewUp,r*.114),Math.sin(Math.PI*u)];
       };
       crewCrescent(fx,p,line,.129,39,h,k*.416,0x18668a,crewShine);
    }
 }else{
    for(let j=0;j<35;j++){
       const w=j*2.362+spin*.223,l=Math.sqrt((j+1)/35)*r;
       const m=(p.age*.0093+j*.189)%1,fall=ss(0,.31,m)*ss(1,.583,m);
       const b=crewV(p.x+l*Math.cos(w),p.y+(1.141-1.624*m)*r,p.z+l*Math.sin(w));
       paint.card(b,.352,.928,h,.829*fall*k,1);
       add.dash(b,b.clone().addScaledVector(crewUp,6),.352,h,k*fall,0);
    }
 }
 crewCloudCircle(fx,p,r,h,k*.512,.231,0,TAU,crewAside,crewBack);
}
function crewAirImpact(fx,q,e,age,light){
 const end=e.type==='skyDefeat',hit=e.type==='airHit',breaks=e.type==='airBreak';
 const {paint,add}=fx;
 const heat=e.hard||breaks;
 const r=end?e.r:heat?2.513:1.437;
 const t=age/(end?127:heat?67:39);
 if(t>1)return;
 const a=crewVec(e);
 const c=breaks||e.shell?crewGold:end?(CREW_MOTH_FOLDS[e.model]?.wash??crewGold):hit?CREW_AIR_INK[e.role]:crewFoil;
 const k=ss(1,.092,t);
 const flash=ss(.33,0,t)*(CALM?.313:1);
 const n=light?4:end?22:heat?9:6;
 add.card(a,r*2.211,r*2.211,c,k*.617);
 add.card(a,r*3.6,.271*r,crewFoil,flash*.697,1,e.id*.18);
 for(let j=0;j<n;j++){
    const v=hash2(e.id,j);
    const angle=j*2.369+e.id;
    const l=(.417+(1-(1-t)**2)*2.717)*r*(v*.546+.546);
    const point=crewV(Math.cos(angle)*l,(hash2(j+7,e.id)-.267)*l*1.531,Math.sin(angle)*l);
    const above=point.clone().multiplyScalar(.771).add(a);
    point.y-=t*t*r*1.47;point.add(a);
    const size=(v+.761)*r*.113;
    const color=j%3===0?c:j%3===1?crewFoil:end?0x39213b:crewGold;
    paint.card(point,size,size*1.416,color,k*.991,1,angle+t*5.179);
    add.dash(point,above,size*.716,color,k*.794,0,3,.496);
 }
 if(end||breaks)crewCloudCircle(fx,a,r*(.711+(1-(1-t)**3)*3.48),c,k*.875,r*.045);
}
function crewAirPrints(fx,q){
 let shots=0;
 for(let j=q.events.length-1;j>=0;j--){
    const e=q.events[j],age=q.t-e.t;
    if(age>131||e.t<q.plane.at)break;
    if(e.type==='airHit'||e.type==='skySplash'){
       if(shots++<10)crewAirImpact(fx,q,e,age,true);
    }else if(e.type==='airBreak'||e.type==='skyDefeat'){
       crewAirImpact(fx,q,e,age,false);
    }else if(e.type==='airRing'&&age<57){
       const u=age/57,c=crewDyeFor(e.slot,'bright');
       crewCloudCircle(fx,e,e.r*(1-(1-u)**3),c,ss(1,.166,u)*.762,.306,0,TAU,crewAside,crewBack);
    }else if(e.type==='airArc'&&age<33){
       const k=ss(33,0,age);
       let p=crewVec(e);
       for(let i=1;i<=12;i++){
          const b=crewVec(e).lerp(e.to,i/12);
          if(i<12)b.y+=Math.sin(i*3.731+e.id)*1.19;
          fx.paint.dash(p,b,.168,0x2873c1,k);
          fx.add.dash(p,b,.357,0x90dcff,k);
          p=b;
       }
    }else if((e.type==='skyCatch'||e.type==='skyMiss')&&age<69){
       const u=age/69;
       crewCloudCircle(fx,e,2.899+u*8.381,e.type==='skyCatch'?0x75ecff:crewFoil,
          .917*ss(1,0,u),.114);
    }
 }
}
function crewAeroInk(fx,v,q){
 const f=q.plane,s=f.sky;
 if(s.mission?.ship)crewCloudLibrary(fx,v,q,f);
 if(s.mission?.index)crewIndexInk(fx,v,q,f);
 for(const o of s.foes)crewCloudPost(fx,v,q,f,o);
 for(const p of s.zones)crewAirZone(fx,p);
 for(const b of s.rounds)crewGunInk(fx,v,b);
 crewCloudPilot(fx,v,q,f,s);
 crewAirPrints(fx,q);
}
