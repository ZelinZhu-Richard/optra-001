/* Fold the paper around the moving shot. These live in world space,
   even the rings that turn edge-on as they pass the camera. Each tool
   spends a few vertices in the existing opacity and light batches. */
function crewStagArrow(fx,q,b,p,forward,right){
 const role=b.rider,a=CREW_ROSTER[role],{paint,add}=fx;
 const up=crewV().crossVectors(right,forward).normalize();
 const tone=a.color,glint=b.relay?0xffeb83:a.bright,shadow=a.ink;
 const time=(q.t-b.at)*CREW_DT;
 const at=(z,x=0,y=0)=>p.clone().addScaledVector(forward,z).addScaledVector(right,x).addScaledVector(up,y);
 const orbit=(z,r,t)=>at(z,r*Math.cos(t),r*Math.sin(t));
 const rim=(z,r,w,h,g,n=10)=>{
    let v=orbit(z,r,0);
    for(let k=1;k<=n;k++){
       const x=orbit(z,r,TAU*k/n);
       add.dash(v,x,w,h,g);v=x;
    }
 };
 const vanes=(length,t,spread,tilt,gap)=>{
    for(let i=0;i<2;i++){
       const edge=t+i*Math.PI;
       const head=at(length),end=at(-length),tip=orbit(tilt,spread,edge),heel=orbit(-length,gap,edge+.19);
       paint.face(head,tip,heel,i?shadow:tone,1);
       paint.face(heel,tip,end,glint,.91);
       add.dash(head,tip,.026,glint,1,.37);
       add.dash(tip,at(-length*2),.032,tone,.91,0);
    }
 };
 if(role===0){
    const bank=.37+.413*Math.sin(time*11.2);
    for(let k=1;k<=12;k++){
       const t=k/12,x=.813*t;
       for(const d of [-1,1]){
          const ang=bank+(d===1?0:Math.PI);
          const front=orbit(.28-.687*t*t,x,ang);
          const inner=orbit(.03-.437*t*t,x,ang);
          const last=orbit(.28-.687*(t-1/12)**2,x-.813/12,ang);
          const tail=orbit(.03-.437*(t-1/12)**2,x-.813/12,ang);
          paint.band(last,front,inner,tail,tone,.971);
          add.dash(last,front,.042,glint,1);
       }
    }
 }else if(role===1){
    vanes(.373,.18*Math.sin(b.id),.31,-.247,.063);
    add.dash(at(.442),at(-.726),.037,glint,1,.13);
 }else if(role===2){
    const spin=time*27;
    for(const d of [-1,1]){
       const tip=at(.489*d*Math.cos(spin),.489*d*Math.sin(spin),.03);
       const side=at(-.143*d*Math.sin(spin),.143*d*Math.cos(spin),.032);
       paint.face(p,tip,side,shadow,1);add.dash(side,tip,.061,glint,1,.174);
    }
    add.card(p,.367,.323,tone,.713,2,-spin,forward,right);
 }else if(role===3){
    const head=at(.368);
    paint.dash(head,at(-.533),.086,shadow,1);
    add.dash(head,at(-.524),.035,glint,1);
    for(let i=0;i<3;i++){
       const a=time*8+i*TAU/3,knee=orbit(.179,.347,a),tip=orbit(-.153,.459,a);
       paint.dash(head,knee,.079,tone,1);paint.face(head,knee,tip,shadow,1);
       add.dash(knee,tip,.043,glint,1,.254);
    }
    rim(-.484,.118,.027,glint,.832,7);
 }else if(role===4){
    const a=time*21+b.id;
    add.card(p,.121,.236,0xffd993,.941,1,a);
    for(let j=0;j<3;j++){
       const e=orbit(-.37-.143*j,.173,a+j*2.19);
       add.dash(p,e,.046,tone,.923,.11);
    }
 }else if(role===5){
    vanes(.656,time*15,.191,-.112,.052);
    paint.dash(at(.607),at(-1.109),.044,shadow,.937);
    add.dash(at(.742),at(-1.99),.053,glint,1,.069);
    rim(-.346,.294,.024,glint,.526);
 }else if(role===6){
    const spin=time*11;
    for(let i=0;i<3;i++){
       const angle=spin+TAU*i/3;
       const star=orbit(.027,.359,angle);
       add.dash(star,orbit(.027,.359,angle+TAU/3),.026,tone,.803);
       add.card(star,.064,.119,glint,1,1,angle);
       add.dash(star,orbit(-.719,.421,angle-.53),.032,tone,.79,0);
    }
    rim(.013,.452,.016,glint,.634,16);
 }else{
    paint.card(p,.438,.438,shadow,.937,2,time*8,right,up);
    rim(.032,.422,.052,tone,.978,16);
    rim(.029,.319,.017,glint,.919,16);
    rim(-.568,.629,.024,tone,.493,16);
    for(let j=0;j<6;j++)add.card(orbit(0,.394,time*7+j*TAU/6),.048,.107,glint,.942,1,j);
 }
 add.card(p,b.size*2.612,b.size*2.374,tone,.616);
 add.card(p,.142,.193,glint,.989,1,time*9);
 if(b.relay)rim(-.29,.58,.037,0xffdc73,.92,16);
}
