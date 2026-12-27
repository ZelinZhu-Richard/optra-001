/* Water, wake and lamplight. Keep spray and luminous trails in the
   shared transparent batches, even during the rising-water shot. */
function crewLumiHalo(fx,p,col,size,k,spark=1){
 const {add,paint}=fx;
 add.card(p,5.783*size,5.783*size,col,k*.481);
 add.card(p,1.931*size,1.931*size,col,k*.457);
 paint.card(p,.492*size,.641*size,crewFoil,k*.79,1);
 if(spark){
    add.card(p,4.617*size,.111*size,crewFoil,k*.659);
    add.card(p,.133*size,2.631*size,col,k*.633);
 }
}
function crewHarbourBellInk(fx,q,m){
 const o=crewBellSignal(q,m);
 if(!o)return;
 const {add,paint}=fx,t=o.t,c=CREW_PLEAT,lit=q.book.pleat.pearls;
 const open=o.open;
 const col=0xffb848;
 const p=crewVec(o),h=crewV(o.x,c.y+.09,o.z);
 crewLumiHalo(fx,p,col,o.scale*.521,.164,0);
 if(!o.home){
    add.card(h,4.123,4.123,col,.274,2,0,crewV(1,0,0),crewV(0,0,1));
    crewMarkArc(fx,add,c,1.01,1.327,col,.459);
    crewMarkArc(fx,paint,c,1.191,1.23,crewFoil,.949);
    if(!m)for(let i=0;i<8;i++){
       const side=i%2?-1:1;
       const d=side*(i*.528+t*.457);
       const u=(i*.417+t*.121)%1,w=.617+u*.941;
       const from=crewV(c.x+w*Math.sin(d),c.y+.33+2*u,c.z+w*Math.cos(d));
       const to=crewV(c.x+w*Math.sin(d+.167),c.y+.557+2*u,c.z+w*Math.cos(d+.167));
       add.dash(from,to,.127,crewGold,.537);
    }
 }
 for(let i=0;i<4;i++){
    if(!(lit&1<<i))continue;
    const angle=i*TAU/4+t*1.227;
    const r=(1.61+Math.cos(2*t)*.129)*o.scale;
    const k=CREW_PLEAT_WARDS[i].trim;
    const at=crewV(o.x+Math.sin(angle)*r,o.y+.126+Math.sin(2*angle)*.37,o.z+Math.cos(angle)*r);
    crewLumiHalo(fx,at,k,o.scale*.389,open*.493);
    for(let j=0;j<9;j++){
       const u=j/9,theta=angle-u*.876;
       const tip=crewV(o.x+Math.sin(theta)*r,o.y+.126+Math.sin(2*theta)*.37,o.z+Math.cos(theta)*r);
       add.card(tip,.159,.159,k,(1-u)*.357);
    }
 }
}
function crewLumiWash(fx,q,m){
 const age=q.t-m.since,p=m.pose,c=CREW_PLEAT;
 const {paint,add}=fx;
 const centre=crewV(c.x-33.426,-.082,c.z+31.626);
 const bright=ss(0,133,age)*ss(498,216,age);
 if(age>531)return;
 const a=crewV(1,0,0),b=crewV(0,0,1);
 add.card(centre,21,21,0x4ee5ee,.263*bright,2,0,a,b);
 for(let i=0;i<50;i++){
    const t=(age+i%5*49)/233;
    const u=t%1;
    const angle=i*2.642+u*.227;
    const r=u*13.97+3.316;
    const alpha=ss(0,.19,u)*ss(1,.62,u)*ss(0,29,age)*ss(521,291,age);
    const alpha2=Math.sin(3.73*i)*.12+1;
    const k=angle+.198;
    const l=crewV(centre.x+r*Math.cos(angle),centre.y+.281*alpha*alpha2,centre.z+r*Math.sin(angle));
    const e=crewV(centre.x+r*Math.cos(k),l.y,centre.z+r*Math.sin(k));
    const size=.091+.131*Math.sin(i+.76)**2;
    paint.dash(l,e,size,0xd6fff5,alpha*.76);
    add.dash(l,e,size*3,0x81f2ec,alpha*.343);
 }
 // Droplets leave the rim with upward velocity. The parabolas end
 // at sea level, each followed by one short luminous streak.
 for(let i=0;i<(fx.level?241:112);i++){
    const angle=i*2.399963,seed=hash2(i,283),spread=hash2(i,47);
    const time=(age-(126+seed*154))/120;
    if(time<=0)continue;
    const speed=5.241+spread*9.191,vy=4.526+8.91*hash2(i,2);
    const x=Math.sin(angle),z=Math.cos(angle);
    const tip=t=>{
       const r=t*speed+1.711+4.226*spread;
       return crewV(centre.x+r*x,centre.y+.066+vy*t-9.732*t*t,centre.z+r*z);
    };
    const head=tip(time);
    if(head.y<0)continue;
    const tail=tip(Math.max(time-.063,0)),size=.029+spread*.091;
    paint.dash(tail,head,size,0xd5faff,.596,.916);
    add.card(head,size*5.921,size*5.921,0x67ebff,.462);
 }
}
function crewLumiCrownGlow(fx,v,q,m){
 const {add,paint}=fx,p=m.pose,root=v.pleat.mother;
 if(!root?.mesh.visible)return;
 const light=root.j.light.localToWorld(crewV(0,.96,0));
 const age=q.t-m.since,hero=crewLead(q),playing=m.mode==='play';
 const phase=p.t*.497;
 const bright=ss(-1.857,1.062,light.y);
 if(!bright)return;
 const size=(playing?.579:1)*bright;
 const open=(.7+.28*Math.cos(phase*2.71))*size;
 crewLumiHalo(fx,light,0xffb04f,1.841,open,1);
 for(const d of [-1,1]){
    const len=44,turn=phase*(CALM?.33:1);
    const point=(r,height,ang=turn)=>crewV(light.x+d*r*Math.sin(ang),light.y+height,light.z+d*r*Math.cos(ang));
    // Split the beam across its width for a soft white core.
    for(let n=0;n<5;n++){
       const u=(n+1)/5,h=u*5.441;
       const reach=point(len,1.771);
       add.dash(light,reach,.647+h,0xffd898, .042*open,0,3,1.46);
       add.band(point(.5,-.191),point(.5,.191),point(len,h,turn+.091*u),point(len,-h,turn+.091*u),
          0xffd9a3, .013*open,0,0);
    }
 }
 const r=p.r,body=crewVec(p),home=m.mode==='out'||m.mode==='won';
 if(!playing)add.card(body,24.413,24.413,0x7fbbfc,.178*size);
 for(let i=0;i<8;i++){
    const angle=i*TAU/8+p.yaw,co=Math.cos(angle),si=Math.sin(angle);
    const at=crewV(p.x+si*r*.963,p.y+.462,p.z-co*r*.963);
    add.card(at,2.611,2.611,0xf9ae40,.437*open);
    const e=crewV(p.x+si*r*.892,p.y+2.661,p.z-co*r*.892);
    add.card(e,1.324,1.324,crewGold,.283*open);
 }
 const span=playing?38:fx.level?149:87;
 for(let j=0;j<span;j++){
    const k=hash2(j,86),u=(p.t*(.072+k*.061)+j*.743)%1;
    const a=j*2.398+p.t*.147,rr=5.723+11.142*k+u*5.188;
    const y=p.y+lerp(-12.713,12.317,u)+Math.sin(a*2)*.533;
    const pos=crewV(p.x+rr*Math.sin(a),y,p.z+rr*Math.cos(a));
    const shade=ss(0,.191,u)*ss(1,.616,u)*size;
    const w=(.057+k*.129)*shade;
    const color=home?CREW_PLEAT_WARDS[j%4].trim:j%3?0x96f5ff:0xffdb8f;
    if(y<.09||pos.distanceTo(v.cam.position)<3.66||crewGap(pos,hero)<1.31)continue;
    paint.card(pos,w,w*1.666,color,.913*shade,1,a);
    add.card(pos,w*4.867,w*4.867,color,.383*shade);
 }
 if(m.mode==='call')crewLumiWash(fx,q,m);
}
