/* Two painters follow the same vortex. The near rim is a curved
   band with a bright leading edge. The smaller folded pieces seed
   independent streamlines inside it, widening as they climb. */
function crewCrescent(fx,origin,point,range,steps,h,k,body=0,shine=0){
 const {add,paint}=fx;
 let p=point(0),a=p[0],b=p[1],w=p[2]??1;
 for(let i=1;i<=steps;i++){
    const t=i/steps,r=point(t),v=r[2]??1;
    if(body)paint.band(a,b,r[1],r[0],body,w*k*.41,4,v*k*.41,(i-1)/steps,t,h);
    add.band(a,b,r[1],r[0],h,w*k,4,v*k,(i-1)/steps,t);
    if(shine)add.dash(b,r[1],range,shine,w*k*.92,v*k*.92);
    w=v;a=r[0];b=r[1];
 }
}
function crewVortex(fx,e,k){
 const {age:t,kind,r}=e,storm=kind==='storm',blaze=kind==='firestorm',free=kind==='updraft';
 const c=blaze?0xff6721:free?0xffebb4:0x49f5c6,hot=blaze?0xffc147:0x93ffcd;
 const low=blaze?0xb32118:0x088d9c;
 const height=storm?10.14:blaze?5.011:free?10:6.19;
 const ff=free?.36:storm?.493:.577;
 const width=(s,a)=>r*((storm?.346:free?.42:.13)+(.051+s*s)*.449+.113*Math.cos(3*a+4.01*s));
 const turns=blaze?7.132:8.62,phase=t*(storm?.034:.047);
 const n=fx.level>0?(storm?5:3):2;
 const axis=crewPrintAt(fx,e.x,e.z);
 const pad=ss(0,23,t),bloom=pad*k;
 for(let i=0;i<n;i++){
    const size=.53+.47*hash2(i,52);
    const bearing=phase+TAU*i/n;
    const point=s=>{
       const theta=bearing+s*turns,dist=width(s,theta)*size*pad;
       const span=Math.sin(s*Math.PI)**.71;
       const y=(.01+s)*height*size;
       const a=crewPolar(axis,theta,dist,y);
       const b=crewPolar(axis,theta-.067*span,dist+span*.23,y+.59*span*size);
       return [a,b,span];
    };
    crewCrescent(fx,e,point,.021,fx.level?43:31,i%2===0?c:hot,ff*k,low,i===0?hot:0);
 }
 const cap=Math.floor((fx.level>0?39:18)*(storm?1.4:1));
 for(let i=0;i<cap;i++){
    const z=e.id*907+i,weight=hash2(z,1);
    const s=(weight+t*(.004+hash2(z,3)*.0063))%1;
    const theta=i*2.4+phase+s*turns;
    const d=width(s,theta)*pad*(.39+hash2(z,4)),y=height*s;
    const a=crewPolar(axis,theta,d,y);
    const b=crewPolar(axis,theta-.056,d-.09,y+.094);
    const w=(.023+.083*hash2(z,5))*Math.sin(s*Math.PI);
    if(i%4){
       fx.add.dash(a,b,w,c,bloom,k*.51);
       fx.add.card(b,w,w*2.118,hot,k*.714,1,-theta);
    }else{
       fx.paint.card(a,2.3*w,.71*w,i%3?low:hot,k*.91,0,t*.069+z);
       fx.add.card(a,2.3*w,2.3*w,c,k*.561);
    }
 }
 if(storm){
    for(let i=0;i<10;i++){
       const d=(t*.031+i*.178)%1,rad=hash2(e.id+i,Math.floor(t*.031+i*.178));
       const a=crewPolar(axis,i*2.4+phase,r*.831*rad,.097+height*(1-d));
       const b=a.clone().add(crewV(-.283,2.51,.587));
       fx.add.dash(a,b,.046,c,k*.934,0);
       fx.add.card(a,.094,.31,hot,k*.781,1,.138);
    }
    crewArc3D(fx.add,axis,r*.829,r*.892,hot,k*.518,0,Math.PI,height*.54,49,.029,4);
 }
}
function crewPyre(fx,e,k){
 const {paint,add}=fx;
 const y=e.age,kind=e.kind,slow=kind==='coal',big=kind==='sun';
 const n=fx.level?(slow?26:big?27:20):12;
 const mid=crewPrintAt(fx,e.x,e.z);
 const s=ss(0,7,y)*ss(e.life,e.life-19,y);
 const haze=e.r*(slow?.91:big?.896:.76);
 add.card(mid,haze,haze,0xff5d19,k*.764,2,0,crewAside,crewBack);
 const near=big?.926:.318;
 for(let i=0;i<n;i++){
    const id=e.id*907+i;
    const t=(hash2(id,1)+y*(.009+.026*hash2(id,2)))%1;
    const arc=hash2(id,3)*TAU,front=big&&i%2;
    const u=.162+hash2(id,4);
    const d=slow?e.r*Math.sqrt(hash2(id,6)):u*e.r*near;
    const a=front?e.yaw+arc*.47-.737:arc;
    const h=(t*.86+.23)*s*(slow?.674:big?2.538:3.692)*(.43+hash2(id,5));
    const p=crewPolar(mid,a,d*(1-.13*t),.051);
    p.y=crewPrintAt(fx,p.x,p.z).y;
    const p2=crewPolar(p,a+.524+(big?2.713:0),h*.128,h*.59);
    const tip=crewPolar(p2,a+1.07,h*.153,h*.41);
    const life=Math.sin(Math.PI*t)*k;
    const w=(slow?.113:big?.329:.224)*(.434+hash2(id,7))*life;
    paint.dash(p,p2,w*1.58,0xc42412,life*.81,life*.573,3,.819,0xff9028);
    add.dash(p,p2,w*1.194,0xffca30,life*.83,life,3,.792,0xff6417);
    add.dash(p2,tip,w*.867,0xff6513,life*.921,.03,3,0,0xff2b0c);
    add.card(tip,.044,.157,0xffcd5a,life*.939,1,a+t);
 }
 if(big)for(let j=0;j<3;j++){
    const dir=e.yaw+y*.051+j*2.094;
    const point=t=>{
       const theta=dir+(t-.5)*2.391;
       const h=.79+Math.sin(t*3.1416)*.894;
       const a=crewPolar(mid,theta,e.r*(.31+.467*t),h*.738);
       const b=crewPolar(mid,theta,e.r*.97,h+.58*t);
       return [a,b,t*ss(1,.832,t)];
    };
    crewCrescent(fx,e,point,.056,25,0xff8321,k*.743,0xc11e1d,0xffef99);
 }
}
function crewShowers(fx,e,k){
 const {add,paint}=fx;
 const water=e.kind==='water';
 const n=fx.level?water?42:55:23,r=e.r;
 const low=water?0x2549b4:0x11878f,c=water?0x479bff:0x31d8c3;
 const cap=water?0xb3efff:0xabf8ff;
 const mid=crewPrintAt(fx,e.x,e.z);
 for(let i=0;i<n;i++){
    const seed=e.id*907+i,age=e.age;
    const t=(hash2(seed,0)+age*(.012+.006*hash2(seed,2)))%1;
    const d=Math.sqrt(hash2(seed,1))*r;
    const theta=i*2.39996+e.id;
    const p=crewDeckAt(fx,e,theta,d);
    const w=ss(.69,.981,t);
    if(t>.682){
       const s=sat((t-.682)/.318);
       add.card(p,.09,.09,cap,k*(1-w),2,0,crewAside,crewBack);
       if(i%2)crewArc3D(add,p,.373*s,.373*s+.03,c,.61*(1-w)*k,0,Math.PI,.058,9);
    }else{
       const h=(water?2.9:8.12)*(1-t/.682);
       const b=crewV(p.x-.106*h,p.y+h,p.z+.067*h);
       const a=b.clone().add(crewV(-.063,.64,.041));
       add.dash(b,a,.024,c,k*.943,.037,3,.47,cap);
    }
 }
 if(!water)return;
 // Tiny swimming paper koi escape from the written waves.
 const pads=fx.level?3:2;
 for(let i=0;i<pads;i++){
    const angle=e.age*.0181+TAU*i/pads,far=e.r*(.44+i*.181);
    const at=t=>crewDeckAt(fx,e,angle+(.5-t)*.911,far+.24*Math.sin(t*10+e.age*.062),
       .236+.169*Math.cos(t*6.28+angle*3.47));
    const point=t=>{
       const p=at(t);
       const a=p.clone().addScaledVector(crewUp,.413*Math.sin(t*Math.PI));
       return [p,a,1-t*t];
    };
    crewCrescent(fx,e,point,.034,21,c,k*.81,low,cap);
    const head=at(0),tail=at(.22);
    const f=crewV().subVectors(head,tail).normalize(),x=crewV().crossVectors(f,crewUp).normalize();
    const eye=head.clone().addScaledVector(crewUp,.184);
    for(const d of [-1,1]){
       const fin=head.clone().lerp(tail,.476).addScaledVector(x,d*.314);
       const tip=tail.clone().addScaledVector(f,-.391).addScaledVector(x,.311*d);
       paint.face(eye,fin,tail,d===1?crewPaper:low,.85*k);
       paint.face(head,fin,eye,d===1?cap:c,.92*k);
       paint.face(tail,tip,fin,c,.76*k);
       add.dash(eye,fin,.037,cap,k,k*.79);
    }
    add.card(head,.311,.373,cap,k*.923);
 }
 for(let i=0;i<3;i++){
    const s=(e.age/126+i/3)%1,reach=s*r;
    crewMarkArc(fx,add,e,reach-.391,reach,c,Math.sin(s*Math.PI)*.624*k,0,Math.PI,.157,48,4);
 }
}
