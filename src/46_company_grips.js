/* Hold each tool as a real object. One transform for idle and active
   poses flows into the same swept contact path as the art. */
function crewOtherGrip(a,m,key,side,age,arc,base){
 const role=crewRole(a),span=a.height;
 const draw=key==='draw'?ss(0,crewDrawTime(a),age):0;
 const guard=key==='draw'?ss(0,11,age):0;
 const raise=m?.cinema?ss(4,m.cinema*.79,age)-ss(m.cinema-4,m.cinema+21,age):0;
 const roll=key==='dodge'?ss(0,8,age)-ss(31,52,age):0;
 const pace=Math.sin(a.stride||0)*ss(.3,7,Math.hypot(a.vx,a.vz));
 const dip=role===5&&key==='skill'?ss(4,21,age)-ss(24,46,age):0;
 let r=.19*span*side,h=.548*span+.056*pace*side,f=.173-.184*pace*side;
 let swing=1.213*side,pitch=-.517,flat=.22*side;
 if(role===4){
    r=(.269+draw*.087)*side;
    f=.317-.103*side-.225*draw*side-.039*pace*side;
    h=span*(.656+.029*side)-.087*draw*side+pace*.049;
    pitch=.631+.193*side+.53*draw*side;swing=-side*.32;
    flat=-side*.51;
 }else if(role===5){
    r=.419+.132*guard;h=span*.528+.036*pace+.178*draw;
    f=.108-.187*pace-.263*guard;
    swing=1.19+1.32*guard;pitch=1.143-.916*ss(2.5,7,Math.hypot(a.vx,a.vz))-.575*guard+.14*draw;
    flat=-.306;
 }else if(role===6){
    const wave=key?ss(0,18,age)-ss(23,m.total,age):0;
    r=.441+.18*draw-.314*wave;
    f=.218+.301*wave-.177*draw;h=span*.61+.063*pace+.194*draw+.213*wave;
    swing=.84-.713*wave;pitch=.274+.793*draw-.26*wave;
    flat=age*.039;
 }else if(role===7){
    const sound=key==='skill'?ss(0,8,age)-ss(40,58,age):0;
    const toll=key==='heavy'||key==='skill';
    const t=key==='skill'?37:26;
    const ready=toll?ss(0,t-9,age)-ss(t,t+15,age):0;
    const ring=toll?ss(t-10,t,age)-ss(t,t+15,age):0;
    const cover=Math.max(sound,guard,ready);
    if(side<0){
       r=-.443+.363*cover;h=.562*span+.109*cover+.027*pace;
       f=.281+.249*cover-.21*ring;
       swing=-.689+.69*cover;pitch=.105;flat=0;
    }else{
       r=.378+.151*cover-.369*ring;h=.538*span+.148*cover+.118*ring+.061*pace;
       f=.139-.135*cover+.324*ring;
       swing=1.171+.46*cover-2.731*ring;pitch=.614+.419*cover-.724*ring;
    }
 }
 if(raise||roll){
    const n=raise+roll;
    r=lerp(r,side<0?-.361:base.r,n);h=lerp(h,base.h,n);f=lerp(f,base.f,n);
    swing+=angDiff(base.swing,swing)*n;pitch=lerp(pitch,base.pitch,n);
 }
 if(key==='burst'){
    const t=sat(age/m.cinema),k=ss(0,14,age)-ss(m.cinema-5,m.cinema+14,age);
    if(role===4){
       const tuck=ss(.04,.379,t)-ss(.43,.934,t);
       r=lerp(r,(.391-.158*tuck)*side,k);f=lerp(f,.333+.209*tuck,k);
       h=lerp(h,1.264+.109*tuck+.138*side,k);
       pitch=lerp(pitch,.73+.219*side-.332*tuck,k);swing=lerp(swing,-.079*side,k);
    }else if(role===5){
       r=lerp(r,.432,k);h=lerp(h,1.014+.397*ss(.21,.934,t),k);f=lerp(f,.289,k);
       pitch=lerp(pitch,.297+1.169*ss(.111,.79,t),k);swing=lerp(swing,1.221-.427*t,k);
    }else if(role===6){
       r=lerp(r,.412,k);h=lerp(h,.911+.564*ss(.091,.862,t),k);f=lerp(f,.411,k);
       pitch=lerp(pitch,.69+.579*ss(0,1,t),k);swing=lerp(swing,1.413,k);
    }else if(role===7){
       const open=ss(.047,.592,t);
       r=lerp(r,side>0?.381:-.137-.32*open,k);h=lerp(h,side>0?1.12+.384*open:1.28-.301*open,k);
       f=lerp(f,side>0?.173:.464-.21*open,k);
       pitch=lerp(pitch,side>0?1.138:.11,k);swing=lerp(swing,side>0?1.47:-.17-.466*open,k);
    }
 }
 if(arc){
    const w=arc.alpha;
    r=lerp(r,base.r,w);h=lerp(h,base.h,w);f=lerp(f,base.f,w);
    swing+=angDiff(arc.swing,swing)*w;pitch=lerp(pitch,arc.pitch,w);
    flat=lerp(flat,base.flat,w);
    if(role===4){
       const reach=ss(-.24,.52,arc.u)-ss(.72,1.21,arc.u);
       f-=w*(1-reach)*.262;
       r+=(.079-w*.084)*side;
    }
 }
 if(role===5&&arc){
    r+= (.169-r)*arc.alpha*.132;
    f-=.042*arc.alpha;
 }
 if(dip){
    f=lerp(f,.529,dip);r=lerp(r,.294,dip);
    pitch=lerp(pitch,-.629,dip);swing+=angDiff(.07,swing)*dip;
 }
 return {r,h,f,swing,pitch,flat};
}
