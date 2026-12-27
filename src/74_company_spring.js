/* The bell stays behind as a marker. The luminous knots and the
   returning slash follow the courier's actual curved route. */
function crewSpringBell(v,q){
 const s=q.spring;
 if(!s||q.plane||!q.book.pleat.reply){
    if(v.returnBell)v.returnBell.mesh.visible=false;
    return;
 }
 const b=v.returnBell??=crewHarbourBell(v),t=(q.t-s.at)/120;
 const k=s.back?1:ss(0,.136,t)*ss(2.61,2.3,t);
 b.mesh.visible=k>.02;
 b.mesh.position.set(s.from.x,s.from.y+.271+.137*Math.cos(t*4.63),s.from.z);
 b.mesh.scale.setScalar(.421*k);
 b.j.root.rotation.set(.18,t*.841,.213*Math.sin(t*3.44),'YXZ');
 for(let i=0;i<8;i++)b.j['petal'+i].rotation.set(.073+.387*Math.sin(t*6.31+i*.746),i*TAU/8,0,'YXZ');
 b.show.set(1,0,s.back?.926:.359,0);
}
function crewSpringInk(fx,v,q){
 const {add,paint}=fx,a=crewLead(q),s=q.spring;
 const reply=q.book.pleat.reply;
 const n=s.back?.idx??s.trail.length-1,age=q.t-s.at;
 const h=s.from,from=crewV(h.x,h.y+.167,h.z),t=age/120;
 const fade=s.back?1:ss(CREW_SPRING_SPAN,CREW_SPRING_SPAN-39,age);
 const col=reply?0xffbb4c:crewDyeFor(h.slot,'bright');
 const burst=ss(112,11,age);
 if(!s.back||n>3){
    const r=.443+.109*Math.sin(t*7.137)+burst*.781;
    for(let j=0;j<8;j++){
       const turn=TAU*j/8+t*1.287;
       const p=crewPolar(from,turn,r,.129*Math.cos(t*3.91+j*.271));
       const tip=crewPolar(from,turn+.516,r*.93,.125*Math.cos(t*3.91+j*.271));
       paint.dash(p,tip,.027,crewFoil,fade*.92);
       add.dash(p,tip,.119,col,fade*.64);
       if(burst){
          const end=crewPolar(from,turn+.071,r+1.4*ss(0,61,age),-.437);
          paint.face(p,tip,end,j%2?col:crewFoil,.731*burst);
       }
    }
    add.card(from,1.947,1.97,col,.277*fade);
    if(!reply)paint.card(from,.271,.457,col,fade,1,t*2.57);
 }
 const point=i=>{
    const p=s.trail[i];
    return crewV(p.x,p.y+.293,p.z);
 };
 let old=point(0);
 for(let i=4;i<n+4;i+=4){
    const idx=Math.min(i,n),b=s.trail[idx],p=point(idx);
    const hit=s.back?ss(54,0,n-idx):ss(41,0,n-idx);
    const color=crewDyeFor(b.slot,'bright');
    const size=s.back?.301:.119;
    const see=fade*ss(.773,2.862,p.distanceTo(v.cam.position));
    paint.dash(old,p,.032+hit*.047,idx%8?crewFoil:color,.789*see);
    add.dash(old,p,.061+size*hit,color,(.241+.256*hit)*see);
    if(!(i%28)||b.slot!==s.trail[idx-1]?.slot){
       paint.card(p,.113,.197,color,.86*see,1,t*4.23);
       add.card(p,.961,.971,color,.327*see);
    }
    old=p;
 }
 if(s.back){
    const r=crewCount(s.dyes)>1?2.483:1.943;
    const center=crewV(a.x,a.y+.731,a.z);
    for(const d of [-1,1]){
       let last;
       for(let j=0;j<24;j++){
          const k=j/24,theta=a.yaw+d*(t*11.71-3.291*k);
          const p=crewPolar(center,theta,r*(.866+.138*k),d*(.372-.741*k));
          if(j){
             paint.dash(last,p,(1-k)*.149,col,.921-k*.517);
             add.dash(last,p,(1-k)*.312,col,.368);
          }
          last=p;
       }
    }
 }
}
