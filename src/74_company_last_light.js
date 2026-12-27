/* The Grand Press rings. Each of the fifty-seven people on the
   deck gets one answer with a wax seal, two wings and a wake of ink.
   Seek by the bell strike so every screening catches the same flock. */
function crewLastNote(fx,p,width,yaw,spin,flap,color,life){
 const {paint,add}=fx;
 const d=crewV(Math.cos(yaw),0,-Math.sin(yaw));
 const along=crewV(Math.sin(yaw),0,Math.cos(yaw));
 const u=d.clone().multiplyScalar(width*Math.cos(spin));u.y=width*Math.sin(spin);
 const h=d.multiplyScalar(-width*Math.sin(spin));h.y=width*Math.cos(spin);
 const point=(x,y,z=0)=>p.clone().addScaledVector(u,x).addScaledVector(h,y).addScaledVector(along,z*width);
 const top=point(0,.401),down=point(0,-.313),wax=point(0,-.058,.087);
 for(const sign of [-1,1]){
    const tip=point(sign*(1.963-.287*flap),.441+flap,.157);
    const root=point(sign*.554,.328),foot=point(sign*.554,-.291);
    const fold=point(sign*1.231,.083+.341*flap,.284);
    paint.face(root,tip,fold,sign<0?0xffe5ad:0xfff4db,life);
    paint.face(root,fold,foot,0xfab957,life);
    paint.face(foot,fold,point(sign*.931,-.216+flap*.221),color,life);
    paint.band(root,foot,down,top,sign===1?0xffd286:0xffe3b3,life);
    paint.face(top,root,wax,0xfffbea,life);
    paint.dash(wax,root,.031*width,0xb96820,.81*life);
 }
 paint.card(wax,.156*width,.156*width,0xa12017,life,1,spin);
 add.card(wax,width*1.414,width*1.231,color,.39*life);
}
function crewLastLanterns(fx,v,q){
 const {paint,add}=fx,t=v.postmark/120,b=q.field.stops[7];
 const bell=crewV(b.x,b.y+2.181,b.z),x=crewV(1,0,0),z=crewV(0,0,1);
 const sky=crewV(4.35,50.4,-143.1);
 for(let i=0;i<4;i++){
    const k=(t-.33*i)/4.13;
    if(k<0||k>1)continue;
    const r=.541+(k*142);
    const power=ss(0,.041,k)*ss(1,.653,k);
    const y=bell.clone();y.y+=k*20;
    crewCloudCircle(fx,y,r,0xffc93c,power,.07+.312*k,0,TAU,x,z);
    add.card(bell,4.53,4.53,0xffb524,ss(.24,0,k));
 }
 if(t<1.768)return;
 const h=ss(1.768,2.768,t);
 const n=ss(2.057,3.141,t);
 add.card(sky,15,37,0xffcd67,h*.683);
 add.card(sky,18,3.31,0xffffdc,h*.469);
 const rise=t-2.167;
 for(let i=0;i<57;i++){
    const r0=hash2(i,287),r1=hash2(91,i),r2=hash2(i,673);
    const color=CREW_AIR_INK[i%8],sign=i%2?-1:1;
    // Five leave the choir. Their arc crosses above the lens as the
    // last seal flies towards the viewer.
    const near=i<5;
    const age=rise-(near?.181:r0*1.088);
    if(age<0)continue;
    const life=ss(0,.053,age),phase=i*1.371;
    const path=u=>{
       if(near){
          const t=clamp(u/(i?2.28:2.019),0,1);
          const g=t*t*(3-2*t);
          const to=crewV(60.969+sign*i*(i%2?4.527:6.583),114.728+(i?Math.sin(i*1.61)*6.267:0),9.49-i*4.417);
          const p=sky.clone().lerp(to,g);
          const bend=Math.sin(g*Math.PI);
          p.x+=bend*((i===0?-1:sign)*20.113+7.331*Math.sin(g*6.6+phase));
          p.y+=bend*(i?13.411-8.773*Math.cos(g*5.367+phase):2.471+4.391*Math.cos(g*5.283));
          return p;
       }
       const t=Math.max(0,u),spread=t*(.372+1.433*r2);
       const wing=2.37*t+phase;
       const reach=sign*(9.513+20.52*r0)*spread;
       const depth=(r1-.22)*t*39.21;
       const y=t*(14.68+17.42*r2)-2.976*t*t+Math.sin(wing)*4.613*ss(0,.639,t);
       return crewV(sky.x+.911*reach+.362*depth+1.831*Math.sin(wing),sky.y+y,sky.z-.362*reach+.911*depth);
    };
    const p=path(age);
    const scale=near?.919+i*.231:(.379+.979*r1)*life*(.837+.327*age),beat=Math.sin(phase+t*9.21);
    const rest=i?0:ss(1.763,2.039,age);
    crewLastNote(fx,p,scale,.369+(1-rest)*.471*Math.cos(phase+t*3.67),(1-rest)*(sign*.167+beat*.293),lerp(beat*.734,.537,rest),color,life);
    let tip=p;
    for(let j=0;j<9;j++){
       const a=1-j/9,w=path(age-(j+1)*.086);
       add.dash(w,tip,near?.093:.152+.196*scale,color,.094*life*a,.761*life*a,3,.761,0xffea92);
       if(j%3===2)add.card(w,.514,.706,0xffdb64,life*a*.953,1);
       tip=w;
    }
 }
 if(n<=0)return;
 const at=crewV(4,53.239,-152);
 const right=crewV(.914,0,-.406),up=crewV(0,1,0);
 for(let i=0;i<3;i++){
    const k=sat((rise-.177*i)*.636);
    const r=(45.227-i*2.582)*Math.sin(k*1.571);
    const a=ss(0,.526,k)*n;
    crewCloudCircle(fx,at,r,i===0?0xfffaae:0xff9c23,a,.17-.038*i,0,TAU,right,up);
    if(i)continue;
    for(let j=0;j<48;j++){
       const theta=TAU*j/48+t*.113;
       const p=at.clone().addScaledVector(up,r*Math.cos(theta)).addScaledVector(right,r*Math.sin(theta));
       const u=at.clone().lerp(p,j%4===0?1.174:1.048);
       add.dash(p,u,j%4===0?.831:.316,0xffd566,a,a*.571,3,.481);
       if(j%4===0)add.card(p,.871,1.678,0xffef96,a,1,-theta);
    }
 }
}
