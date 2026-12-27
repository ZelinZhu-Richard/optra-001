/* Print the next attack in the air. The Underline remains exactly
   where the shooting ray locked. Watermark lies flat on its altitude
   plane and a second arc marks the route above the ink. */
function crewIndexBeam(fx,l,raw,hot,stop,v){
 const {paint,add}=fx;
 const eye=v.cam.position;
 // A head-on beam can pass just behind the cockpit. Keep its
 // physical range and taper the light before it reaches the lens.
 const from=crewVec(l),dir=crewV(l.dx,l.dy,l.dz);
 const dEye=crewVec(eye).sub(from).dot(dir);
 const near=crewIndexOffset(eye,l);
 const limit=near<18.264?clamp(dEye-9.677,1.18,l.length):l.length;
 const to=crewVec(crewIndexLine(l,limit));
 const r=hot?raw*(stop?2.197:1.531):.119+raw*.187;
 const h=hot?0xffb65e:stop?0xff0b50:0xff331d;
 const k=(hot?raw:.367+raw*.623)*lerp(.484,1,ss(0,23,near));
 paint.dash(from,to,r*1.376,0x740d38,k*.677,k*.613,0,.87);
 paint.dash(from,to,r,h,k,k,0,.971);
 add.dash(from,to,r*1.89,h,k*.91,k*.886,3,.597,crewFoil);
 if(hot)add.dash(from,to,r*.584,crewShine,k,k,0,.843);
 const f=dir;
 const x=crewV().crossVectors(f,crewUp).normalize();
 const y=crewV().crossVectors(f,x);
 const n=hot?4:3;
 const t=(fx.time*(hot?1.32:.774))%1;
 for(let i=0;i<n;i++){
    const d=(i+t)*24.615+7.341;
    if(d>limit)continue;
    const p=from.clone().addScaledVector(f,d);
    const arc=raw*TAU*.411;
    for(let side=0;side<2;side++){
       crewCloudCircle(fx,p,(hot?8.316*raw:8.141-raw*4.41),h,k,.176+r*.042,
          fx.time*1.388+side*Math.PI,arc,x,y);
    }
 }
}
function crewIndexWave(fx,o,a,r,h){
 const {paint,add}=fx;
 const radius=o.r||r;
 const alpha=.898*ss(0,5,radius)*ss(262,176,radius);
 if(alpha<.006)return;
 const p=crewVec(o);
 const angle=Math.atan2(a.z-p.z,a.x-p.x);
 crewCloudCircle(fx,p,radius,h,alpha,.721,angle,TAU,crewAside,crewBack);
 for(let d=0;d<2;d++){
    const y=d?-3.814:3.814;
    const v=crewVec(o);v.y+=y;
    crewCloudCircle(fx,v,radius,h,alpha*.763,.416,angle-.88,1.76,crewAside,crewBack);
 }
 for(let i=-13;i<=13;i++){
    const t=angle+i*.08331;
    const delta=Math.sin(i*.56+fx.time*9.862)*1.48;
    const root=crewV(p.x+radius*Math.cos(t),p.y,p.z+radius*Math.sin(t));
    const tip=root.clone();tip.y+=5.43+delta;
    root.y-=5.43-delta;
    paint.dash(root,tip,.654,0xe32716,alpha*.528,alpha*.416,0);
    add.dash(root,tip,.658,crewGold,alpha*.583,.011);
 }
}
function crewIndexFlock(fx,w,d,q){
 const {paint,add}=fx;
 const t=(q.t-d.finish)*CREW_DT;
 const n=CALM?19:71;
 for(let i=0;i<n;i++){
    const v=hash2(i,82),u=hash2(i,652);
    const age=t-v*1.163;
    if(age<=0)continue;
    const a=ss(0,.516,age)*ss(5.49,2.93,age);
    const side=i%2?1:-1;
    const body=w.body,r=1+age*age*.72+age*(9.872+v*8.451);
    const phi=i*2.404+.513*age;
    const p=crewV(body.x+Math.sin(phi)*r,body.y+age*(5.419+u*11.216),
       body.z+Math.cos(phi)*r);
    const flap=Math.cos(i+age*(7+4*u))*.941;
    const scale=(.891+v*1.61)*ss(0,.541,age);
    const b=p.clone();b.y+=scale*.214;
    const co=Math.cos(phi),si=Math.sin(phi);
    for(const d of [-1,1]){
       const root=p.clone();
       const x=d*co*scale,z=-d*si*scale;
       const mid=p.clone().add(crewV(x*.621,scale*(.495+flap*.28),z*.621));
       const tip=p.clone().add(crewV(x+side*.651*si*scale,scale*flap*1.257,z+side*.651*co*scale));
       paint.dash(root,mid,scale*.364,crewShine,.984*a,.919*a,0,.874,crewGold);
       paint.dash(mid,tip,scale*.231,crewFoil,.937*a,.589*a,0,.128);
    }
    add.card(b,scale*2.56,scale*2.569,crewGold,.689*a);
 }
}
function crewIndexInk(fx,v,q,f){
 const d=f.sky.mission,w=d.index,b=w.body,a=crewLead(q),z=w.attack;
 const {paint,add}=fx;
 const k=w.veil,glow=w.broken?0xffd331:0xf84622;
 const t=w.age*CREW_DT;
 if(d.finish)crewIndexFlock(fx,w,d,q);
 if(k<.005)return;
 for(const side of [-1,1]){
    const p=crewVec(crewLibraryPosition(b,side*4.297,3.693,-8.413));
    const hue=w.iris>.814?0xff3c37:0xffba34;
    add.card(p,4.146,3.447,hue,k*.655);
    add.card(p,5.71,.421,crewFoil,k*.877,1,b.roll);
 }
 const spin=w.spin;
 if(w.crown>.001){
    for(let i=0;i<24;i++){
       const u=spin+i*TAU/24,r=w.crown*21.366;
       const p=crewVec(crewLibraryPosition(b,r*Math.cos(u),r*Math.sin(u),-9.696));
       const color=i%6===3?crewWaxLight:i%2?crewGold:crewFoil;
       add.card(p,2.99,3.261,color,w.crown*k*.737);
    }
 }
 for(const o of w.nodes)if(o.hp){
    const pos=crewVec(o);
    const flare=ss(0,9,o.flash),r=o.r;
    const mark=o.warning?1-o.warning/o.aim:0;
    const distance=crewAirDistance(pos,v.cam.position);
    const fade=k*ss(1.413,7,distance);
    if(fade<=0)continue;
    const c=o.broken?crewGold:glow;
    const center=pos.clone().lerp(v.cam.position,Math.min(.814,r*.941/distance));
    add.card(center,1.48*r,1.68*r,c,fade*(.217+flare*.394+mark*.447));
    if(o.warning||w.broken){
       const bright=w.broken?ss(0,57,w.broken):ss(.031,.741,mark);
       const radius=r*(w.broken?1.419:2.131-mark*.919);
       const focus=pos.clone().lerp(v.cam.position,Math.min(.711,r*.857/distance));
       for(let i=0;i<4;i++){
          const u=i*TAU/4+(w.broken?-t:mark*1.341);
          crewCloudCircle(fx,focus,radius,c,fade*.944*bright,.063*r,u,1.277);
       }
       add.card(center,r*3.443,r*.169,crewShine,fade*bright*.854,1,b.roll);
    }
 }
 if(z&&!z.fired){
    const heat=ss(0,z.delay,z.age);
    const o=w.nodes[z.origin];
    if(z.ray)crewIndexBeam(fx,z.ray,heat,false,z.kind==='stop',v);
    if(z.kind==='ripple')crewIndexWave(fx,{x:o.x,y:a.y,z:o.z},a,6.141+16.13*heat,0xff5935);
 }
 for(const p of w.hazards){
    if(p.kind==='ripple')crewIndexWave(fx,p,a,p.r,0xff4027);
    else crewIndexBeam(fx,p,ss(67,0,p.age)*(CALM?.57:1),true,p.kind==='stop',v);
 }
 if(!w.broken&&!d.finish&&d.sent)return;
 const n=CALM?9:46;
 for(let i=0;i<n;i++){
    const phase=(i*1.7838+t*.624)%1,angle=i*2.347+t*1.483;
    const rad=phase*(37.612+14.622*hash2(i,827));
    const p=crewVec(crewLibraryPosition(b,rad*Math.cos(angle),rad*Math.sin(angle),phase*17-9));
    const a=k*ss(0,.253,phase)*ss(1,.371,phase);
    const hue=i%5===2?crewSealing:i%3===1?crewGold:crewPaper;
    paint.card(p,.721,1.64,hue,a,1,angle+t*1.589);
    add.card(p,2.639,2.513,hue,a*.671);
 }
}
