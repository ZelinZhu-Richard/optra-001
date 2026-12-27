/* Motion studies for the second hand. Keep depth testing for every
   ring, stitch and sheet of paper, even during a close camera move. */
function crewCelestialLoop(fx,origin,xAxis,yAxis,radius,color,k,spin=0,width=.023,n=44,notches=0){
 if(k<.002||radius<=0)return;
 const at=(a,r)=>crewVec(origin).addScaledVector(xAxis,Math.cos(a)*r).addScaledVector(yAxis,Math.sin(a)*r);
 let p=at(spin,radius-width),v=at(spin,radius+width);
 for(let i=1;i<=n;i++){
    const t=spin+i*TAU/n,a=at(t,radius-width),b=at(t,radius+width);
    fx.add.band(p,v,b,a,color,k,3);
    if(notches&&i%notches===0)fx.add.dash(b,at(t,radius+width*(i%4?3.36:6.79)),width*.67,color,k);
    p=a;v=b;
 }
}
function crewNorthStar(fx,centre,angle,radius,live,color,edge,moon=false){
 const {paint,add}=fx;
 if(live<.01)return;
 const at=(t,s,o=centre)=>crewVec(o).addScaledVector(add.across,s*radius*Math.cos(t)).addScaledVector(add.up,s*radius*Math.sin(t));
 paint.card(centre,radius*.89,radius*.89,0x171b53,live*.891,2);
 for(let i=0;i<4;i++){
    const t=angle+i*Math.PI/2,p=at(t,i%2?1:.818),b=at(t-.785,.273),x=at(t+.785,.273);
    paint.face(centre,b,p,color,live);paint.face(centre,p,x,crewPaper,live);
    add.dash(centre,p,radius*.192,edge,live*.744,live*.122,3,.091);
 }
 add.card(centre,radius*1.62,radius*1.62,color,live*.61);
 add.card(centre,radius*1.28,radius*1.77,edge,live,5,angle);
 if(moon)crewCelestialLoop(fx,centre,add.across,add.up,radius*.636,edge,.897*live,0,radius*.062,20);
}
function crewLittleBear(fx,q,e,amp){
 const {paint,add}=fx,t=e.age;
 const fast=q.t<e.fast;
 for(let i=0;i<3;i++){
    const a=e.nodes[i],b=e.lines[i];
    const c=fast?0xf3bbff:0x5f91ff,p=crewVec(a);
    // These are precisely the finite beam segments tested against a
    // character. A wall clipping the third edge leaves a visible gap.
    paint.dash(a,b,.074,0x302568,.82*amp);
    add.dash(a,b,.092,c,.74*amp,.61*amp,6);
    add.dash(a,b,.016,0xf3ecff,amp*.84);
    for(let j=0;j<3;j++){
       const u=((.0093*t+i*.194+j/3)%1);
       add.card(p.clone().lerp(b,u),.103,.132,0x9ecbff,amp*.832,5,t*.032);
    }
    const floor=crewPrintAt(fx,p.x,p.z,.039,e.y+1.21);
    add.dash(floor,p,.023,c,.63*amp,.226*amp);
    crewArc3D(add,floor,.386,.409,c,amp*.84,0,Math.PI,.03,23);
    crewNorthStar(fx,p,t*.0197+i,.527+.056*Math.sin(t*.083),amp,c,0xbbefff,true);
 }
}
function crewNightChart(fx,q,e,amp){
 const {paint,add}=fx,t=e.age;
 const o=crewVec(e);o.y+=3.478+.27*Math.sin(t*.032);
 const a=t*.00941;
 const span=ss(0,68,t)*(1-ss(342,427,t));
 const R=e.r*(.453+.49*span);
 for(let i=0;i<(fx.level?4:3);i++){
    const angle=i*1.97+a*.383;
    const u=crewV(Math.cos(angle),0,Math.sin(angle));
    const pitch=-.378+i*.281;
    const v=crewV(-u.z*Math.cos(pitch),Math.sin(pitch),u.x*Math.cos(pitch));
    const rr=R*(.52+.19*i),alpha=amp*(i===1?.81:.57);
    crewCelestialLoop(fx,o,u,v,rr,i%2?0xffeab4:0x85c0ff,alpha,angle+a,.034,48,4);
    for(let k=0;k<4;k++){
       const dir=k*TAU/4+a*(2+i*.51)+i*2.31;
       const p=o.clone().addScaledVector(u,Math.cos(dir)*rr).addScaledVector(v,Math.sin(dir)*rr);
       crewNorthStar(fx,p,angle,.411,alpha,0x4b64fe,0xefe1ff);
       const z=((t+17*k+9*i)%66)/66;
       const b=crewPrintAt(fx,p.x,p.z,.045,e.y+1.26);
       const m=p.clone().lerp(b,z*z);
       add.dash(p,m,.025,0x7ff0ff,0,amp*.919,3,2.93);
       add.card(m,.167,.292,0xecd9ff,alpha,5);
       if(z>.81)add.card(b,.47,.32,0x819fff,ss(.81,1,z)*alpha);
    }
 }
 if(t>26){
    const theta=((t-26)%66)/66;
    for(let i=0;i<12;i++){
       const p=crewPolar(e,i*2.4,e.r*(.861*theta+.118),.19+.307*Math.sin(theta*Math.PI));
       add.dash(p,crewPolar(e,i*2.4+.104,e.r*theta,1.68*theta),.137,0x57a9ff,.49*amp*(1-theta),0,3,.31);
    }
 }
 const y=ss(0,41,t);
 paint.card(o,1.079*y,1.079*y,0x112361,.74*amp,2);
 crewNorthStar(fx,o,a*2,1.147*y,amp,0xb7acff,0xffe6a8,true);
}
function crewFallingPens(fx,e,amp){
 const {paint,add}=fx,t=e.age;
 const count=fx.level?15:9;
 for(let j=0;j<count;j++){
    const phase=(t+j*29)%97/97,wind=t>202?ss(204,248,t):0;
    const released=ss(.168,.85,phase);
    const drop=lerp(1-released,1-wind,ss(176,208,t));
    const a=j*2.399+t*.0137*(1-.85*released);
    const radius=e.r*(.311+.593*hash2(e.id,j))*(.682+.318*drop);
    const up=crewPolar(e,a,radius,drop*(6.434+2.481*hash2(j,7))+.045);
    const dir=crewV(-.16*Math.cos(a),1,.16*Math.sin(a)).normalize();
    const width=crewV(-Math.sin(a),.03,Math.cos(a));
    const tip=up.clone().addScaledVector(dir,.984),end=up.clone().addScaledVector(dir,3.811);
    const k=amp*(t<181?ss(.001,.161,phase)*(1-.81*ss(.794,.99,phase)):1);
    for(const d of [-1,1]){
       const edge=up.clone().addScaledVector(dir,.719).addScaledVector(width,.196*d);
       paint.face(up,tip,edge,d<0?0x117961:0xb8ffdc,k*.763);
       add.dash(up,edge,.029,0x89ffee,k*.757);
    }
    add.dash(up,end,.057,0xa5ffeb,k,.24*k,3,.351);
    add.dash(tip,end,.165,0x42ffc4,.462*k,0,6);
    if(drop<.23){
       add.card(up,.734,.92,0x67ffcd,k*.779);
       crewArc3D(add,up,.291,.789,0x42f3dc,k*.56,0,Math.PI,.038,12,.056,4);
    }
 }
}
function crewBellTower(fx,e,amp){
 const {paint,add}=fx,t=e.age;
 const h=1.986+Math.cos(t*.037)*.128;
 const beat=t<43?0:1-(t-43)%82/82;
 for(let i=0;i<5;i++){
    const theta=TAU*i/5+t*.0027;
    const base=crewPolar(e,theta,e.r*.744,.037);
    const top=crewPolar(base,theta,0,h-.39*beat*beat);
    const body=crewVec(top);body.y+=1.396+.626*beat;
    const k=amp*(.43+.26*beat);
    const side=crewV(Math.cos(theta),0,-Math.sin(theta));
    for(const sign of [-1,1]){
       const near=base.clone().addScaledVector(side,sign*.989);
       const far=near.clone().addScaledVector(crewUp,2.922);
       const mid=far.clone().addScaledVector(crewUp,.853).addScaledVector(side,-sign*.32);
       const peak=body.clone().addScaledVector(crewUp,1.436);
       add.dash(near,far,.094,0xd48735,k,.937*k);
       add.dash(far,mid,.081,0xffb445,k);
       add.dash(mid,peak,.068,0xffea8b,k);
       const glass=far.clone().addScaledVector(side,-sign*.531);
       paint.band(near,far,glass,near.clone().addScaledVector(side,-sign*.531),0xb14b25,k*.193);
    }
    if(fx.level||i%2===0)crewBellInk(fx,top,theta+t*.028,k*.74,.309);
    crewArc3D(add,base,.184+1.293*(1-beat),.498+1.317*(1-beat),0xffd063,k*beat,0,Math.PI,.042,20,.01,4);
 }
}
function crewJointSeal(fx,e,amp){
 const {paint,add}=fx,t=e.age/e.life;
 const centre=crewVec(e);centre.y+=.98;
 const hot=crewDyeFor(e.slot,'bright'),col=crewDyeFor(e.slot);
 const rise=Math.sin(t*Math.PI);
 for(const d of [-1,1]){
    const start=e.origin?crewVec(e.origin):crewPolar(centre,d*1.21,1.93);
    start.y+=d*.23;
    const finish=crewPolar(centre,d*1.57+t*.924,3.149*t,1.911*rise-.421);
    const join=centre.clone().lerp(finish,t);
    const side=crewV(d*.15,d*.1,0);
    paint.dash(start,join,.133,crewDyeFor(e.slot,'ink'),amp*.767);
    add.dash(start,join,.087,col,.687*amp,amp);
    add.dash(start.clone().add(side),join,.027,hot,.77*amp,amp);
    crewFlair(fx,join,d*3.14*t,amp,.478,col,hot);
 }
 crewNorthStar(fx,centre,.79-1.431*t,1.16*rise,amp,col,hot,true);
}
