/* The flight path is also the body the archer sees and the point
   an incoming shot has to reach. Lead is in seconds. */
const moraFigures=[
 ['wake','foil','rain','dive','pair','foil','wake','starfall'],
 ['pair','dive','starfall','foil','shear','rain','pair','wake','dive','shear']
];
const moraFigure=g=>moraFigures[g.phase][g.cycle%moraFigures[g.phase].length];
const moraSide=g=>(g.phase+g.cycle)%2?-1:1;
const moraSpeed=g=>g.phase?1.193:1;
const moraLock=g=>moraPoint(g.phase?4.851:-4.851,0,g.phase?-2.33:1.324);
function moraCore(g,lead=0){
 const t=g.tick/120+lead,age=g.age+lead*120;
 let x=3.71*Math.sin(.794*t),y=6.146+.759*Math.cos(t*1.543)+.366*Math.sin(t*3.21),v=17.643+1.364*Math.sin(t*.719);
 if(g.state==='rise'){
    x*=ss(0,461,age);
    y=lerp(-6.46,y,ss(2,337,age))+moraFlourish((age-98)/368)*4.531;
    v+=9.41*ss(431,0,age);
 }else if(g.state==='shift'){
    y+=moraFlourish(age/393)*6.628;
    v+=3.126*moraFlourish(age/393);
 }else if(g.state==='won'){
    x*=ss(206,0,age);
    y=lerp(y,3.07,ss(71,396,age))+9.17*ss(674,930,age);
    v=lerp(v,8.624,ss(31,416,age))+20.137*ss(671,931,age);
 }else if(g.state==='open'&&g.land){
    const drop=ss(0,87,age)*ss(514,446,age)*(g.struck?ss(44,19,g.cut+120*lead):1);
    x=lerp(x,g.land.x,drop);
    v=lerp(v,g.land.v,drop);
    y=lerp(y,2.014+.176*Math.sin(t*4.46),drop);
 }else if(g.state==='lens'){
    const a=ss(0,102,age);
    x*=1-a;y=lerp(y,6.072,a);v=lerp(v,16.242,a);
 }else if(g.state==='battle'){
    const move=moraFigure(g);
    if(move==='dive'){
       const dive=ss(66,171,age)*ss(428,316,age);
       const lane=g.marks[0]?.x??0;
       x=lerp(x,lane,dive);
       const approach=ss(158,306,age);
       v=lerp(v,lerp(19.54,-13.72,approach),dive);
       y+=3.264*moraFlourish(age/174);
       y=lerp(y,1.843,ss(141,214,age)*ss(338,274,age));
       x+=moraSide(g)*14.133*moraFlourish((age-288)/151);
       y+=11.631*moraFlourish((age-293)/142);
    }
    if(move==='rain'||move==='starfall'){
       const u=moraFlourish(age/502);
       y+=u*2.137;v+=u*2.249;x+=moraSide(g)*u*3.216;
    }
 }
 return moraPoint(x,y,v);
}
function moraAperture(g){
 const p=moraLock(g),q=moraCore(g);
 return {x:(p.x+q.x)/2,y:(p.y+1.224+q.y)/2+.182,z:(p.z+q.z)/2};
}
function moraShot(g,draw){
 return solarShot(draw,IN.cam,IN.pitch,-1,t=>moraCore(g,t));
}
function moraAligned(g,b){
 if(g.state!=='lens'||g.age<86)return false;
 const shot=b||moraShot(g,.711);
 return distanceTo(solarArc(shot,shot.span*.5),moraAperture(g))<1.037;
}
function moraFire(g,r){
 if(!moraCanBow(g)||g.cool||g.bolt&&g.bolt.tip<g.bolt.span)return;
 const b=g.bolt=moraShot(g,r.bow);
 b.id=1;g.cool=56;g.shots++;
 r.kick=.276;r.wait=.379;
 onRoad('fire',b);
}
function moraFlight(g){
 const b=g.bolt;
 if(b.tip===b.span){
    if((b.age+=STEP)-b.tip>.292)g.bolt=null;
    return;
 }
 solarFly(b,STEP);
 if(b.tip!==b.span)return;
 const touch=!b.blocked&&distanceTo(solarArc(b,b.tip),moraCore(g))<1.476;
 if(!touch){onHigh('wide',highPost,g);return;}
 if(g.state==='lens'){
    if(!moraAligned(g,b)){
       g.burst=48;g.last=0;onHigh('glass-miss',highPost,g);return;
    }
    moraUnfold(g);return;
 }
 const power=b.perfect?5:Math.hypot(b.vx,b.vy,b.vz)>=75?3:1;
 moraCut(g,power+(g.state==='open'?2:0),b.perfect?2:1,'pierce');
}
function moraSeal(g){
 const p=moraLock(g),a=moraLocal(),q=moraLocal(p);
 const dx=q.x-a.x,dv=q.v-a.v;
 return {p,dx,dv,aligned:moraAligned(g),hint:Math.abs(dx)>Math.abs(dv)?
    dx>0?'Move right':'Move left':dv>0?'Step forward':'Step back'};
}
