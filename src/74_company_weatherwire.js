/* Small, lit folded lanterns at the ends of the conducting wire. The
   rings are triangulated in world space. Each bright filament shares
   the contact points and the occlusion decision of the fight. */
function crewWireLamp(fx,p,t,glass,amount){
 const {paint,add}=fx,glow=glass?0x48fcff:0xff883a,light=glass?0xb2eaff:0xfff7b9;
 const high=crewV(p.x,p.y+1.643,p.z),low=crewV(p.x,p.y+.764,p.z);
 const point=(i,y,r)=>crewPolar(p,t+i*TAU/8,r,y);
 const size=.86+.14*Math.cos(4*t);
 for(let j=0;j<8;j++){
    const x=point(j,1.345,.337*size),y=point(j+1,1.345,.337*size);
    const foot=point(j,.93,.237*size),other=point(j+1,.93,.237*size);
    const h=j%2?light:glow;
    paint.dash(x,y,.056,crewGold,amount);
    paint.dash(foot,other,.038,crewGold,amount);
    paint.dash(x,foot,.112,h,.9*amount);
    paint.dash(x,high,.072,h,amount);paint.dash(foot,low,.049,h,amount);
    if(j%2===0){
       const f=point(j,.29+.088*Math.cos(5*t+j),.213);
       paint.dash(foot,f,.021,glow,.88*amount);
       add.card(f,.10,.19,light,.911*amount,1,j*.31);
    }
 }
 add.card(point(0,1.142,0),1.61,1.71,glow,.851*amount);
 add.card(point(0,1.128,0),.424,.521,light,amount,5,t);
}
function crewWireInk(fx,p,r,t,c,k){
 const a=crewV(p.x,p.y+p.height*.61,p.z),b=crewV(r.x,r.y+r.height*.49,r.z);
 const {paint,add}=fx;
 const hot=c===0x66eaef?0xcfffff:0xffef8b;
 let old=a;
 paint.dash(a,b,.036,0x852b46,k*.911);
 add.dash(a,b,.063,c,k*.684);
 const n=fx.level?21:9;
 for(let i=1;i<=n;i++){
    const u=i/n,f=.113*Math.sin(u*Math.PI);
    const h=a.clone().lerp(b,u);
    h.y+=f*(Math.sin(2.71*i+t*.21)+.53*Math.cos(t*.13+i));
    h.x+=f*Math.cos(i*7.61+t*.071);h.z+=f*Math.sin(i*7.73+t*.071);
    add.dash(old,h,.024,hot,k*.921,k);
    if((i+Math.floor(t*.162))%7===0)add.card(h,.178,.196,hot,k,5,t*.0126);
    old=h;
 }
}
function crewKeeperInk(fx,q){
 const a=q.keeper,h=crewLead(q),t=q.t,u=a.action,w=q.weatherwire;
 const {paint,add}=fx;
 const dye=glass=>glass?0x66eaef:0xff5941;
 const arm=a.arm,hot=arm?0xd1ffff:0xffefb3,warm=dye(arm);
 if(a.fade>0&&a.hp>0){
    const charge=a.rain||0,tip=crewVec(crewBladeWorld(a).tip);
    const draw=u?.key==='draw';
    const bright=u?.key==='burst'?ss(0,54,u.age)*ss(129,78,u.age):0;
    if(charge||draw||bright>.01){
       const alpha=a.fade*(draw||bright>.01?1:.66);
       add.card(tip,.443+1.188*bright,.423+1.12*bright,warm,alpha);
       add.card(tip,.137+.36*bright,.182+.49*bright,hot,.91*alpha,5,t*.068);
       if(bright){
          for(let i=0;i<3;i++){
             const p=crewPolar(tip,t*.057+TAU*i/3,.58+.311*bright,Math.cos(i+t*.097)*.183);
             add.card(p,.071,.164,hot,bright,1,t*.036);
             add.dash(tip,p,.029,warm,.542*bright);
          }
       }
    }
    for(let i=0;i<charge;i++){
       const angle=i*TAU/3-t*.023;
       const p=crewPolar(a,angle,.711,1.151+.131*Math.sin(t*.057+i));
       const top=p.clone().addScaledVector(crewUp,.163);
       add.card(p,.384,.463,warm,.887*a.fade);
       paint.card(p,.089,.146,hot,a.fade,1,0);
       add.dash(p,top,.071,hot,a.fade,0);
    }
 }
 const s=w?.wire,e=w?.eye;
 if(s){
    const k=ss(s.life,s.life-74,s.age),c=dye(s.arm);
    crewWireLamp(fx,s.p,t*.018,s.arm,k);
    if(s.live)crewWireInk(fx,s.p,h,t,c,k);
    crewCloudCircle(fx,crewVec(s.p).addScaledVector(crewUp,.096),.57,c,k,.048,0,TAU*(1-s.age/s.life),crewAside,crewBack);
 }
 if(e){
    const k=ss(0,27,e.age),c=dye(e.arm);
    for(let i=0;i<3;i++){
       const p=e.nodes[i],b=e.nodes[(i+1)%3];
       crewWireLamp(fx,p,t*.031+i,e.arm,k);
       if(e.live[i])crewWireInk(fx,p,b,t,c,k);
       const head=crewV(p.x,p.y+1.67,p.z),end=crewV(e.p.x,e.p.y+8.93,e.p.z);
       add.dash(head,end,.031,c,.61*k,0);
    }
    for(let j=0;j<(fx.level?37:16);j++){
       const f=((t+61*j)%93)/93;
       const p=crewPolar(e.p,j*2.619+f*1.781,4.01*f,7.8-7.1*f);
       const b=crewPolar(e.p,j*2.619+f*1.781-.239,4.01*f-.39,8.37-7.1*f);
       add.dash(p,b,.026,c,.763*k,.138*k);
    }
 }
 for(const b of w?.drops||[]){
    const z=crewV(b.p.x,b.p.y+.134,b.p.z),k=sat((b.t-t)/36);
    crewCloudCircle(fx,z,.35+1.217*k,dye(b.arm),.946,.046,t*.043,TAU,crewAside,crewBack);
 }
 for(let j=q.events.length-1;j>=0;j--){
    const b=q.events[j],age=t-b.t;
    if(age>92)break;
    const fall=b.type==='wireEnd',catching=b.type==='canopy';
    if(!fall&&!catching&&b.type!=='wireBolt')continue;
    const origin=catching?crewVec(crewPoint(b,0,1.27,1.76)):crewV(b.x,b.y+.157,b.z);
    const color=dye(b.arm??arm),n=ss(64,4,age),force=fall?1.377:.721;
    if(!catching&&age<23){
       const end=origin.clone().add(crewV(1.3*Math.cos(b.id),11.79,-.219));
       crewIroBolt(fx,origin,end,b.id+53,(CALM?.27:.94)*ss(23,1,age),false,force,hot,color);
    }
    crewSplinters(fx,origin,b.id,age/94,fall?57:19,color,hot,3.713*force,.073,.138);
    if(n)crewCloudCircle(fx,origin,(b.r||1.6)*ss(-4,59,age),color,n,.081,0,TAU,catching?paint.across:crewAside,catching?paint.up:crewBack);
 }
}
