/* Fold by fold, the harbour lights carry letters toward the seal.
   One transparent batch and one additive batch for all the marks,
   even with all four wards awake. */
function crewPleatGlow(fx,v,q){
 const s=q.pleat,m=s?.active,t=q.clock*CREW_DT,l=q.book.pleat;
 const a=crewLead(q),p=CREW_PLEAT,{add,paint}=fx;
 if(!s){
    if(q.pod?.town)crewPleatSignal(fx,q,v);
    return;
 }
 for(const b of q.field.pleat.wards){
    const bit=1<<b.i;
    const near=crewAirDistance(a,b.stand);
    const awake=!!(l.lit&bit);
    const col=b.trim;
    const pop=m?.mode==='won'&&m.i===b.i?ss(292,32,q.t-m.since):0;
    const lantern=crewVec(crewPleatPoint(b,b.r-4.37,2.89,2.363));
    const lamp=crewVec(crewPleatPoint(b,b.r+3.9,0,b.tower.y-p.y+1.96));
    const night=q.climate.night;
    if(awake){
       if(v.pleat.ports[b.i].stall?.rig.mesh.visible)crewMarketGlow(fx,v,q,b,t);
       add.card(lamp,7,7,col,.26+.33*night);
       paint.card(lamp,.629,1.52,crewFoil,.94,1);
       const n=v.level?24:11;
       for(let j=0;j<n;j++){
          const rn=(t*.076+j/n)%1;
          const time=t*1.841+j*24.73;
          const r=b.r-6.4*rn+Math.sin(time*.69)*4.2+j%4;
          const end=crewPleatPoint(b,r,(j%2?-1:1)*(2+j%5+2.517*Math.sin(time*.431)),1.15+rn*(15+j%17));
          const gleam=ss(0,.21,rn)*ss(1,.731,rn),w=.071+rn*.213;
          paint.card(end,w,w*1.531,j%3?col:crewFoil,gleam,1);
          add.card(end,w*4,w*5,col,gleam*.383);
       }
    }
    if(near<117){
       const focus=v.pleat.ports[b.i].child;
       if(focus?.mesh.visible){
          const pos=focus.mesh.position;
          const lit=focus.show.x;
          add.card(pos,1.863,1.863,col,(.174+.191*night+.419*pop)*lit);
          const toe=crewV(pos.x,p.y+.145,pos.z);
          paint.card(toe,1.172,.89,crewPleatDeep,.57*lit,2,0,crewV(1,0,0),crewV(0,0,1));
          add.card(toe,2.03,1.67,col,.276*lit,2,0,crewV(1,0,0),crewV(0,0,1));
          if(near>12&&!m){
             const gem=crewV(pos.x,pos.y+2.531+.227*Math.sin(t*2),pos.z);
             const d=.284+.00518*near;
             paint.card(gem,d,1.456*d,awake?crewGold:col,.924,1);
             add.card(gem,d*5,d*5,awake?crewGold:col,.401);
          }
       }
       const count=v.level?28:13;
       for(let j=0;j<count;j++){
          const phase=hash2(j,b.i+811)*TAU;
          const angle=j*2.397+t*.203,R=j%6+1.17;
          const y=((t*.539+phase+.46*Math.sin(angle))%5.42+5.42)%5.42;
          const fade=ss(5.42,3.147,y)*ss(0,1.267,y);
          const at=crewV(lantern.x+R*Math.cos(angle),p.y+.21+y,lantern.z+R*Math.sin(angle));
          const w=.052+.031*Math.sin(phase+t*3.717);
          paint.card(at,w,w*1.491,j%2?crewGold:col,fade,1,angle);
          if(v.level)add.card(at,.31,.316,col,fade*.351);
       }
    }
    if(b.move&&near<121){
       const t=b.move.age/p.duration,alpha=ss(0,.14,t)*ss(1,.96,t);
       const hot=Math.abs(t-.5)<.17;
       for(const j of [0,2]){
          const at=b.panels[j];
          const x=crewPleatLocal(b,at).r+p.span*.5*Math.cos(b.theta);
          const h=p.span*Math.sin(b.theta)+.182;
          const lo=crewPleatPoint(b,x,-p.half,h),hi=crewPleatPoint(b,x,p.half,h);
          add.dash(lo,hi,hot?2.36:1.134,hot?0xffb711:col,alpha*.841);
          paint.dash(lo,hi,.179,hot?crewFoil:col,alpha);
       }
    }
    const found=s.pearl?.i===b.i&&q.t-s.pearl.at<297;
    if(found||!(l.pearls&bit)&&b.open>.477)crewPearlLight(fx,q,b,found);
 }
 crewPostbirdInk(fx,v,q);
 crewHarbourBellInk(fx,q,m);
 if(m?.i===4){
    crewLumiCrownGlow(fx,v,q,m);
    crewLumiArena(fx,v,q,m);
 }
 if(s.vault){
    const f=s.vault,col=f.gold?0xffb321:q.field.pleat.wards[f.i].trim;
    crewPleatTrail(fx,f.trail,col,1.067,.173);
    add.card(crewV(a.x,a.y+.616,a.z),1.07,1.93,col,.373);
 }
 if(m?.i===0)crewPleatRibbonGlow(fx,q,m,v);
 if(m?.i===1&&m.mode==='play')crewWharfGlow(fx,v,q,m);
 if(m?.mode==='haul')crewWharfFilmGlow(fx,v,q,m);
 if(m?.i===2&&(m.mode==='listen'||m.mode==='play'))crewPleatFlowerGlow(fx,v,q,m);
 if(m?.i===3&&(m.mode==='rewind'||m.mode==='play'))crewHourGlow(fx,v,q,m);
}
function crewPleatTrail(fx,trail,col,lift,width){
 const {add,paint}=fx;
 for(const d of [-1,1]){
    const n=trail.length;
    let old=null;
    for(let i=0;i<n;i++){
       const p=trail[i],u=(i+1)/n;
       const yaw=p.yaw??0,side=d*(p.yaw==null?.251:1.376);
       const a=crewV(p.x+side*Math.cos(yaw),p.y+lift+(p.roll||0)*side*.377,p.z-side*Math.sin(yaw));
       if(old){
          add.dash(old,a,width*2*u,col,u*.542);
          paint.dash(old,a,width*.518*u,crewFoil,.97*u);
       }
       old=a;
    }
 }
}
function crewPleatSignal(fx,q,v){
 const {paint,add}=fx,p=CREW_PLEAT,a=crewLead(q),t=fx.time;
 const dist=crewGap(p,a),look=ss(393,168,dist)*ss(18,42,dist);
 const focus=crewV(p.x,p.y+.98,p.z);
 add.card(focus,18,18,0xffb13f,look*.771);
 const tip=crewV(p.x,32,p.z);
 add.dash(focus,tip,6.441,crewGold,.383*look,0);
 paint.dash(focus,tip,.427,crewGold,.78*look,0);
 for(let j=0;j<34;j++){
    const ang=t*.628+j*2.397,dj=(t*.374+j/34)%1;
    const r=4.314+7.394*dj;
    const end=crewV(p.x+Math.cos(ang)*r,p.y+27*dj,p.z+Math.sin(ang)*r);
    const k=Math.sin(dj*Math.PI)*look;
    paint.card(end,.374,.741,crewFoil,k,1,-ang);
    add.card(end,2.11,2.11,crewGold,.56*k);
 }
}
