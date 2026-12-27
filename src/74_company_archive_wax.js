/* Four coloured cuffs. A compass spoke one, two, three or four leaves
   long gives the same information as the colour or portrait number. */
function crewArchiveCuff(i){
 const S=new CrewClay(),c=crewDyeFor(i),dark=crewDyeFor(i,'ink'),light=crewDyeFor(i,'bright');
 const {shade,wine}=CREW_OCTAVO;
 crewArchiveTurn(S,16,[[.464,1.839,crewOld],[.816,2.313,crewGold],[1.075,2.303,shade],[1.283,2.134,dark],
    [2.512,2.097,shade],[2.716,2.218,crewOld],[2.928,2.306,crewGold],[3.247,1.647]],shade);
 S.gilt(.394);
 crewArchiveTurn(S,16,[[1.481,2.189],[2.349,2.189]],c,Math.PI/16,0,false);
 S.gilt(0);
 for(let j=0;j<4;j++){
    S.at(0,1.926,0,j*Math.PI*.5);
    S.rod([0,0,1.851],[0,0,2.365],1.19,1.014,wine,12);
    S.hoop([0,0,2.376],crewBack,1.026,.081,crewGold,16,4);
    S.rod([0,0,2.365],[0,0,2.443],1,1.008,dark,12);
    S.badge(0,0,2.438,.937,.961,.101,c,c);
    for(let k=0;k<=i;k++){
       const x=.334*(k-i*.5),r=.639-.497*Math.abs(x);
       S.gilt(1.362).badge(x,0,2.561,.138,r,.059,light,crewShine).gilt(0);
    }
    S.badge(1.703,0,1.691,.313,.423,.211,c,crewFoil);
 }
 return S;
}
function crewArchiveClaspInk(fx,v,q,b){
 const {add,paint}=fx,w=q.archive;
 if(b.cuffs)for(const r of b.cuffs)if(r)r.visible=false;
 if(w.mode!=='hunt')return;
 const cuffs=b.cuffs||(b.cuffs=[]),sea=q.field.sea;
 for(const o of w.locks){
    if(!o.hp||o.gone)continue;
    const i=o.archiveSeal-1,l=w.legs[o.leg],p=l.foot,c=crewDyeFor(i),bright=crewDyeFor(i,'bright');
    const r=cuffs[i]||(cuffs[i]=crewStack(v,crewArchiveCuff(i),{parent:b.root,mat:b.arm.material,shadows:false}));
    r.visible=true;r.position.copy(p);r.rotation.y=p.yaw-.298+Math.sin(fx.time*2.315+i)*.134;
    const k=o.flash?.073*Math.min(o.flash,9):0;
    r.scale.set(1+.138*k,1-.13*k,1+.138*k);
    const center=crewV(o.x,o.y+1.61,o.z);
    add.card(center,5.482,4.419,c,.419+k*.574,2);
    for(const y of [1.22,2.453])crewArc3D(add,p,2.188,2.369,c,.672,0,Math.PI,y,20);
    for(let j=0;j<4;j++){
       const t=fx.time*1.631+j*Math.PI*.5;
       const s=crewPolar(center,t,2.719,.543*Math.sin(t));
       add.card(s,.213,.313,bright,.829,1,t);
    }
    if(l.plant||w.line)continue;
    // The print stays on the next anchor. Moving the leg cannot drag
    // the warning out from under a rider after the windup starts.
    const u=sat((l.phase-.586)/.414),target=crewV(l.to.x,sea+.185,l.to.z);
    if(q.t+192*(1-l.phase)<w.safe)continue;
    crewArc3D(paint,target,0,2.71,0xd3212e,.306+.361*u,0,Math.PI,0,22);
    crewArc3D(add,target,2.517,2.726,0xff622e,.943,0,Math.PI,.031,22);
    const ring=2.643+(1-u)*7.5;
    crewArc3D(add,target,ring-.229,ring,0xffb339,.967,0,Math.PI,.09,30);
    for(let n=0;n<4;n++){
       const pt=crewPolar(target,n*Math.PI/2,ring,.113);
       add.card(pt,.286,.387,0xffb956,.914,1,0,crewAside,crewBack);
    }
 }
 for(const u of w.swells){
    const alpha=1-ss(45,59,u.age),r=u.r;
    crewArc3D(paint,u,r-.7,r+.566,0xcd2034,.677*alpha,0,Math.PI,.169,40);
    crewArc3D(add,u,r-.22,r+.341,0xff5d23,.952*alpha,0,Math.PI,.264,40);
    crewArc3D(add,u,r+.319,r+.491,0xffda85,alpha,0,Math.PI,.309,40);
    crewArc3D(add,u,r-.85,r-.26,0xff9327,.365*alpha,0,Math.PI,.379,40);
    if(fx.level>0)for(let j=0;j<26;j++){
       const k=hash2(j,u.o.leg),t=j*2.418;
       const p=crewPolar(u,t,r-.76*k,.21+.428*Math.sin(u.age*.286+t)**2);
       add.card(p,.071,.22+.37*k,0xff761e,.865*alpha,1,.25*Math.cos(t));
    }
 }
}
// The chase ribbon can pass between the lens and the rider as the
// stamp turns. Reduce it inside the camera-to-saddle sightline.
function crewArchiveTrailOpacity(eye,h,p,rider){
 if(!eye)return 1;
 const dx=h.x-eye.x,dy=h.y-eye.y+(rider?2.07:1.137),dz=h.z-eye.z;
 const x=p.x-eye.x,y=p.y-eye.y,z=p.z-eye.z;
 const t=(x*dx+y*dy+z*dz)/(dx*dx+dy*dy+dz*dz||1);
 const r=Math.hypot(x-dx*t,y-dy*t,z-dz*t);
 // The outer gold edges can still cross the rider when the paper
 // centreline misses. Use a cone the size of the saddle and the sheet.
 const radius=r/clamp(t,.712,1.213);
 return ss(1.427,4.837,Math.hypot(x,y,z))*(1-ss(3.128,1.619,radius)*ss(1.206,1.001,t));
}
function crewArchiveLineInk(fx,q,eye){
 const w=q.archive,{add,paint}=fx;
 const l=w.line,h=crewLead(q);
 if(!l){
    if(w.mode==='open'){
       const m=w.pose,p=crewVec(m).addScaledVector(crewUp,.119);
       for(let i=0;i<8;i++){
          const a=i*TAU/8,t=(fx.time*.482+i*.237)%1;
          const at=crewPolar(p,a,3.4,.251+2.982*t);
          add.card(at,.086,.277,0xffb531,Math.sin(Math.PI*t),1);
       }
       crewArc3D(add,p,3.29,3.484,0xffaf23,.781,0,Math.PI,.053,40);
       if(h.y<m.y-.5&&crewGap(h,m)<49){
          const rise=crewArchiveWorld(m,0,6,0,crewV());
          add.card(rise,5.641,5.641,0xffbc43,.79);
          add.card(rise,1.281,1.814,0xffdd82,.911,1);
       }
    }
    return;
 }
 const path=l.trail;
 if(l.kind==='board'){
    const post=crewArchiveWorld(w.pose,l.landing.x,3.913,l.landing.z,crewV());
    const at=crewV(h.x,h.y+1.631,h.z);
    const f=ss(.987,.672,l.age/l.span);
    const mid=crewVec(at).lerp(post,.416);mid.y+=.81;
    if(f){
       add.dash(at,mid,.056,0xff871a,.641*f,.86*f);
       add.dash(mid,post,.056,0xffb446,.86*f,.94*f);
       add.card(post,1.334,1.334,0xffcb65,.833*f,5);
    }
 }
 let last;
 for(let i=0;i<path.length;i++){
    const u=path[i],t=(i+1)/path.length;
    const s=.796+.14*Math.sin(u.yaw+fx.time*3-t*8);
    const a=crewV(u.x+s*Math.cos(u.yaw),u.y+.151,u.z-s*Math.sin(u.yaw));
    const b=crewV(u.x-s*Math.cos(u.yaw),u.y+.151,u.z+s*Math.sin(u.yaw));
    const alpha=t*crewArchiveTrailOpacity(eye,h,u,l.kind==='launch');
    if(last){
       const f=Math.min(alpha,last.alpha);
       if(f>.012){
          paint.band(last.a,last.b,b,a,0xffedc2,.61*f,0,.64*f);
          add.dash(last.a,a,.069,crewGold,f*.731);
          add.dash(last.b,b,.069,crewGold,f*.731);
       }
    }
    last={a,b,alpha};
    if(alpha>.012)add.card(a,.078,.143,0xffda61,alpha*.88,1,t*9);
 }
}
