/* A wind stair is visible from either end. The turn of the strips
   shows the lift and a handful of loose paper chips mark its height.
   A glider can thread the centre without the print covering a foe. */
function crewShowDraft(fx,q,c,v,d){
 const {paint,add,time}=fx;
 const water=c.type==='river',burn=c.type==='forge';
 const bottom=water?q.field.sea:c.y,top=c.top;
 const alpha=ss(122,69,d)*(q.threat?.39:1);
 const k=(v.level===0?.561:1)*alpha;
 const near=d<47;
 const color=water?0xa8faff:burn?0xff8a32:0x69ffc5;
 const sheet=water?0xfffcdd:burn?0xffd144:0xe6ffe0;
 const fade=ss(1.4,5.48,d);
 if(water){
    const p=crewV(c.x,bottom+.11,c.z);
    for(let i=0;i<2;i++){
       const ang=time*1.944+i*Math.PI;
       crewArc3D(paint,p,c.r*.783,c.r*.837,0xa6fbef,.841*k,ang,1.234,0,16);
       crewArc3D(add,p,c.r*.619,c.r*.688,color,.682*k,-ang,1.439,.012,16);
    }
 }
 if(c.type==='vent'&&near){
    crewArc3D(add,crewVec(c),c.r*.541,c.r*.616,color,.669*k,.831*time,2.461,.122,22);
 }
 const m=near?3:2,n=near&&v.level===2?26:12;
 for(let i=0;i<m;i++){
    const seed=hash2(c.id,i+113);
    const turn=time*(.87+.247*seed)+seed*7.413+i*TAU/m;
    const high=burn?1:water?.78:.69;
    const boost=(.83+.193*Math.sin(turn*.813));
    let a,b,old=0;
    for(let j=0;j<=n;j++){
       const u=j/n,y=lerp(bottom+.064,top,u*boost*high);
       const t=turn-(y-bottom)*.486;
       const r=c.r*(.312+.326*u+.063*Math.cos(u*8+seed*14));
       const p=crewV(c.x+r*Math.cos(t),y,c.z+r*Math.sin(t));
       const wide=near?.39:1.058;
       const edge=crewV(p.x-.146*Math.sin(t),p.y+wide,p.z+.146*Math.cos(t));
       const flash=.573+.394*Math.sin(t+u*7+time*.571);
       const hy=ss(.96,.26,u)*ss(-.057,.142,u)*k*(.221+.497*fade);
       const amount=hy*flash;
       if(j){
          add.band(a,b,edge,p,color,old*.66,3,amount*.87);
          paint.band(a,b,edge,p,sheet,old*.55,3,amount*.63);
       }
       a=p;b=edge;old=amount;
    }
 }
 if(d>85)return;
 const count=v.level===2&&near?23:10;
 for(let i=0;i<count;i++){
    const r=hash2(c.id+71,i)*c.r*.693;
    const u=(time*(.322+.09*hash2(i,381))+hash2(8*c.id,i))%1;
    const theta=time*(1.47+u)+i*2.64;
    const p=crewPolar(c,theta,r+.636*u);
    p.y=lerp(bottom+.047,top,u*u);
    const a=k*ss(0,.199,u)*ss(1,.722,u);
    const h=near?.116:.198;
    if(i%3)add.card(p,h*.372,h*1.627,color,a*.831,1,Math.sin(theta)*.68);
    else paint.card(p,h*1.147,h*.57,i%2?crewGold:sheet,a,.01,theta);
 }
}
function crewTownAir(fx,v,q){
 const {add,paint,time}=fx,hero=crewLead(q);
 const eye=v.cam.position,axis=v.cam.getWorldDirection(crewV());
 for(const c of q.field.gusts){
    const d=crewGap(c,eye);
    if(d>119||(c.x-eye.x)*axis.x+(c.z-eye.z)*axis.z<-15)continue;
    if(d>49&&Math.abs(axis.y)<.5&&
       Math.abs(axis.x*(c.z-eye.z)-axis.z*(c.x-eye.x))>d*.832)continue;
    crewShowDraft(fx,q,c,v,d);
 }
 for(const p of q.field.beams){
    const d=crewGap(p,hero);
    if(d>58)continue;
    const target=q.tow&&!q.tow.enemy&&q.tow.post===p.id;
    const alpha=target?1:hero.slot===3?.636:.156,turn=time*2.37+p.id;
    const dot=crewV(p.x,p.y+.607,p.z);
    add.card(dot,.581,.573,crewGold,alpha*(.579+.377*Math.cos(turn)),5);
    if(!target||hero.travel)continue;
    for(let k=0;k<3;k++){
       const a=turn*.87+k*TAU/3;
       const at=(t,r)=>dot.clone().addScaledVector(add.up,r*Math.cos(t)).addScaledVector(add.across,r*Math.sin(t));
       const x=at(a,1.177),y=at(a+.751,.947);
       paint.dash(x,y,.123,crewMidnight,.941);
       add.dash(x,y,.077,crewGold,.911,1);
       add.card(y,.146,.149,crewFoil,.916,5,a);
    }
 }
}
