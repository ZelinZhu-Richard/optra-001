/* The sheet carries the footprint. Above it, the same attack
   sends a sweep through the air or a ring along the real folds. */
const crewDropInk=0xe51639,crewDropHot=0xff5426,crewDropLight=0xffeba9;
function crewIroPoint(w,a,d,r,h){
 return crewAlbaPoint(w.pose,a.x+Math.sin(d)*r,a.z+Math.cos(d)*r,h,crewV());
}
function crewIroOver(w,x,z,up){
 return crewAlbaPoint(w.pose,x,z,up,crewV());
}
function crewIroWing(x,z){
 if(Math.abs(x)>42)return false;
 const a=crewAlbaPanel(CREW_ALBA_CUT,x,0);
 const u=(x-CREW_ALBA_CUT[a][0])/(CREW_ALBA_CUT[a+1][0]-CREW_ALBA_CUT[a][0]);
 return crewAlbaGap(x,z,a,u)>=-.119;
}
function crewIroEdge(fx,w,p,n){
 if(n< -5)return;
 const back=p.form==='cleave'&&n>=49,t=back?n-53:n;
 const strength=ss(-5,1,t)*ss(32,15,t);
 if(strength<.001)return;
 const {add,paint}=fx;
 const k=fx.level?37:19;
 const travel=crewIroSweep(p,n);
 const axis=p.origin,extent=p.reach;
 const end=Math.max(0,Math.min(1,(t+5)/13));
 const warm=back?0xff3d72:0xff7c28;
 let last=null;
 for(let i=0;i<=k;i++){
    const v=i/k;
    const at=Math.max(back?53:0,n-(1-v)*13);
    const theta=crewIroSweep(p,at);
    const y=1.084+.631*Math.cos(2.02*(theta-p.angle0)+.23)*(back?-.42:.67);
    const radius=extent*(.586+.414*end)*(.746+.254*v);
    const u=crewIroPoint(w,axis,theta,.428+1.32*v,y+.231);
    const q=crewIroPoint(w,axis,theta,radius,y);
    const edge=crewIroPoint(w,axis,theta,radius+.19,y-.067);
    const alpha=strength*v;
    if(last){
       paint.band(last.u,last.q,q,u,crewDropInk,.211*alpha,4,.26*alpha,v-1/k,v,warm);
       add.band(last.u,last.q,q,u,warm,.387*alpha,4,.439*alpha,v-1/k,v);
       add.band(last.q,last.edge,edge,q,crewDropLight,.822*alpha);
       if(i%3===0){
          const d=crewIroPoint(w,axis,theta,radius+.914*(1-v),y+.231*Math.cos(i*.691));
          add.dash(q,d,.023,warm,.831*alpha,0);
       }
    }
    last={u,q,edge};
 }
 const tip=last.edge;
 crewFlair(fx,tip,travel,.772*strength,.737,warm,crewShine);
}
function crewIroLineInk(fx,w,p,n){
 if(n< -27)return;
 const {add}=fx;
 const angle=p.angle0,origin=p.origin,speed=crewIroDash(p,n);
 const active=ss(-9,2,n)*ss(p.hit+18,p.hit-5,n),charge=ss(-27,-4,n)*ss(18,0,n);
 const end=speed+1.459;
 if(!active&&!charge)return;
 for(const side of [-1,1]){
    for(let i=0;i<4;i++){
       let last=null;
       const k=i===0?.764:.519;
       for(let j=0;j<=14;j++){
          const f=j/14,r=Math.max(0,end-(1-f)*9.647);
          const gap=(.371+.67*(1-f))*side*(.356+.587*Math.cos(f*6.23+i));
          const h=1.17+(.281+.632*(1-f))*Math.sin(j*.192+i*.914);
          const x=origin.x+r*p.dx+gap*p.dz,z=origin.z+r*p.dz-gap*p.dx;
          const b=crewIroOver(w,x,z,h);
          if(last)add.dash(last,b,i?.029:.061,i?crewDropHot:crewFoil,f*active*k);
          last=b;
       }
    }
    const far=crewIroPoint(w,origin,angle,end+.762,1.257);
    const behind=crewIroPoint(w,origin,angle,Math.max(end-7,0),1.091);
    add.dash(behind,far,.317,crewDropInk,.078*active,.872*active);
    crewFlair(fx,far,side*.269,.477*(charge+active),.91,crewDropHot,crewShine);
 }
}
function crewIroWaveInk(fx,w,p,n){
 const dive=p.form==='dive';
 const t=n-(dive?26:0);
 if(t< -23)return;
 const r=t<0?1.523:crewIroRing(p,n);
 const {add,paint}=fx,origin=dive?p.end:p.origin;
 const steps=Math.min(209,Math.round(36+6.581*r))*(fx.level?1:.66)|0;
 const strength=ss(-21,4,t)*ss(p.hit,p.hit-15,n);
 let old=null;
 for(let i=0;i<=steps;i++){
    const angle=TAU*i/steps,x=origin.x+r*Math.sin(angle),z=origin.z+r*Math.cos(angle);
    if(!crewIroWing(x,z)){old=null;continue;}
    const crest=.453+.105*Math.cos(angle*15-w.t*.081);
    const a=crewIroOver(w,x,z,crest),b=crewIroPoint(w,origin,angle,r-.307,.113);
    if(old){
       add.band(old.a,old.b,b,a,crewGold,.341*strength,4,.346*strength,(i-1)*.119,i*.119);
       add.dash(old.a,a,.048,crewShine,.96*strength);
       paint.dash(old.b,b,.093,0xde6031,.69*strength);
       if(i%3===0)add.card(a,.142,.352,crewFoil,.624*strength,1,angle);
    }
    old={a,b};
 }
}
function crewIroSpokes(fx,w,p,n){
 const {add}=fx,opening=ss(-76,-11,n),fire=ss(-17,1,n);
 const strength=opening*ss(p.hit,p.hit-27,n);
 if(!strength)return;
 const steps=fx.level?27:14;
 for(let i=0;i<6;i++){
    const angle=crewIroSpoke(p,i,n);
    const pos=crewIroPoint(w,p.origin,angle,1.843,1.42*opening);
    let last=pos,prev=pos;
    for(let j=1;j<=steps;j++){
       const f=j/steps,d=lerp(1.843,p.reach,f);
       const x=p.origin.x+d*Math.sin(angle),z=p.origin.z+d*Math.cos(angle);
       if(!crewIroWing(x,z))break;
       const y=.16+opening*(.914+.216*Math.sin(.984*d-.067*n));
       const b=crewIroOver(w,x,z,y),a=crewIroOver(w,x,z,.087);
       add.band(prev,last,b,a,crewDropInk,strength*(.11+.536*fire),6,.291*strength*fire,(j-1)*.143,j*.143);
       add.dash(last,b,.026+.042*fire,crewDropHot,strength*(.41+.559*fire));
       if(j%2===0)add.card(b,.062,.284,crewFoil,strength*.916,1);
       last=b;prev=a;
    }
    add.card(pos,.349,.731,crewDropHot,.73*strength,1);
    crewFlair(fx,pos,angle,strength*.836,.491,crewDropHot,crewShine);
 }
}
function crewIroInk(fx,v,q){
 const w=q.alba,o=w.keeper,r=v.foes.get(o);
 if(!r?.mesh.visible)return;
 const {add}=fx,s=o.iro,t=w.t*CREW_DT,p=o.plan;
 const tip=r.j.sunshade.localToWorld(crewV(0,.58,0));
 const mark=p?ss(.356,1,p.age/p.wind)*ss(p.hit+1,p.hit*.64,p.age-p.wind):0;
 const silver=o.second?0x6effff:crewGold;
 const heat=CALM?.472:1;
 crewFlair(fx,tip,1.137*t,heat*(.204+mark*.428),.498+.489*mark,silver,crewFoil);
 add.card(tip,.079,.322,crewShine,.767,1);
 if(s.canopy>.24){
    for(let i=0;i<CREW_IRO_RAYS;i+=fx.level?2:4){
       const u=i*TAU/CREW_IRO_RAYS,d=CREW_IRO_RIB*1.061;
       const a=r.j['seam'+i].localToWorld(crewV(d*Math.sin(u),0,-d*Math.cos(u)));
       const k=.5+.5*Math.sin(u*5+t*6.47);
       add.card(a,.201,.227,silver,(.217+.481*k)*s.canopy);
       if(!(i%6))crewFlair(fx,a,u,s.canopy*.639,.239+.537*k,silver,crewShine);
    }
 }
 for(const b of w.bolts)crewIroDischarge(fx,w,b);
 if(w.mode==='change')crewAlbaThunderhead(fx,w,tip);
 if(!p)return;
 const n=p.age-p.wind;
 if(p.form==='pools')crewIroFork(fx,w,p,tip);
 if(p.form==='shelter')crewIroShelter(fx,w,p,n);
 if(p.form==='sweep'||p.form==='cleave')crewIroEdge(fx,w,p,n);
 if(p.form==='dash')crewIroLineInk(fx,w,p,n);
 if(p.form==='ring'||p.form==='dive')crewIroWaveInk(fx,w,p,n);
 if(p.form==='wheel')crewIroSpokes(fx,w,p,n);
}
