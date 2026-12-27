/* Four signatures. A breath before the impact, the camera opens
   from a close portrait into a group portrait. The four slits are
   parts of one folded stamp, seen from a different angle at impact. */
function crewPostmark(fx,mid,distance,turn,time,k,vertical=false){
 const {paint,add}=fx;
 const plane=vertical?crewUp:crewBack,x=crewAside;
 const at=(a,r,h=0)=>{
    const p=crewVec(mid).addScaledVector(x,Math.cos(a)*r).addScaledVector(plane,Math.sin(a)*r);
    if(!vertical)p.y+=h;
    return p;
 };
 for(let j=0;j<4;j++){
    const angle=turn+j*TAU/4;
    const c=crewDyeFor(j),hot=crewDyeFor(j,'bright'),low=crewDyeFor(j,'ink');
    const center=at(angle,distance*.076),point=at(angle,distance*.769);
    const wing=at(angle+.597,distance*.617),fold=at(angle-.679,distance*.624);
    const raised=at(angle,distance*.471,distance*.023);
    paint.face(center,fold,raised,low,.39*k);
    paint.face(center,raised,wing,c,.295*k);
    paint.face(wing,raised,point,hot,.45*k);
    paint.face(fold,point,raised,c,.47*k);
    for(const [a,b] of [[center,raised],[center,fold],[fold,point],[wing,point],[point,center]]){
       add.dash(a,b,.013+.009*distance,c,.64*k,k);
    }
    const mark=at(angle+.78,distance*.831);
    add.card(mark,.024*distance,.073*distance,hot,.911*k,1,angle+.73,x,plane);
    const steps=18;
    let previous=at(angle,distance);
    for(let i=1;i<=steps;i++){
       const t=i/steps;
       const pos=at(angle+1.571*t,distance);
       const p=.012+.017*distance;
       add.dash(previous,pos,p,c,k);
       if(i%2===0){
          const a=angle+t*1.571;
          add.dash(at(a,.889*distance),at(a,i%6?.91*distance:.961*distance),p*.76,hot,k);
       }
       previous=pos;
    }
    const s=angle+time;
    const crown=at(s,distance*1.098);
    add.card(crown,.042*distance,distance*.124,c,.847*k,1,s+.789,x,plane);
 }
}
function crewAssemble(fx,q,v,a,u){
 const t=u.age,cnt=ss(27,65,t),tuck=ss(104,135,t);
 const k=cnt*ss(177,121,t);
 if(k<=0)return;
 const {paint,add}=fx;
 const principal=a.slot;
 const side=[0,-1.8,1.84,3.623],behind=[0,-.67,-.577,-1.14];
 const target=crewFind(q,u.target)||u.aim;
 const at=crewPoint(a,.85,1.69,-2.947);
 const face=crewV(Math.cos(a.yaw),0,-Math.sin(a.yaw));
 const base=crewV(-Math.sin(a.yaw),0,-Math.cos(a.yaw));
 const crown=crewVec(at);
 const stamp=(theta,r)=>crown.clone().addScaledVector(face,r*Math.cos(theta)).addScaledVector(crewUp,r*Math.sin(theta));
 for(let j=0;j<4;j++){
    const i=(j+principal)&3,h=q.heroes[i],c=crewDyeFor(i),hot=crewDyeFor(i,'bright');
    const left=side[j]*(1.11-.11*cnt);
    const p=crewPoint(a,left,0,behind[j]-1.31*(1-cnt));
    const y=crewPrintAt(fx,p.x,p.z).y;
    p.y=clamp(y,a.y-.136,a.y+.49);
    const delay=3*j,s=ease(t-delay);
    if(j&&s>0){
       const r=crewSpirit(fx,v,crewRole(h),h.arm,i+1);
       const pose={...h,x:p.x,y:p.y,z:p.z,hp:1,ground:true,vx:0,vz:0,vy:0,
          glide:false,swim:false,flight:0,stun:0,flash:0,stride:0,fade:s,
          yaw:a.yaw-clamp((left-.74)*.144,-.442,.496),
          action:{key:'chorus',heading:a.yaw,aim:target,age:t-delay}};
       crewPose(r,pose,fx.time,{wind:1.83});
       r.show.z=.621+.463*tuck;
       crewArc3D(add,p,.688,.82,c,s*.71,0,Math.PI,.037,32,0,4);
       add.card(p,.978,.863,c,s*.567);
    }
    const beam=ss(88,126,t)*ss(165,137,t)*k;
    if(beam){
       const end=crewVec(target);end.y+=1.23;
       const origin=crewVec(p);origin.y+=h.height+.18;
       const to=origin.clone().lerp(end,ss(101,136,t));
       add.dash(origin,to,.18,c,beam*.34,beam);
       add.dash(origin,to,.045,hot,beam,beam*.94);
       add.card(origin,.821,.821,c,beam*.611);
    }
    const theta=i*1.571+ss(32,131,t)*1.491;
    const reach=2.37+1.43*cnt-.591*tuck;
    const point=n=>{
       const w=theta+(n-.5)*1.376;
       const bent=Math.sin(n*Math.PI);
       return [stamp(w,reach-.37*bent),stamp(w,reach),bent];
    };
    crewCrescent(fx,at,point,.029,21,c,k*.774,crewDyeFor(i,'ink'),hot);
    for(let b=0;b<3;b++){
       const r=stamp(theta+.194*b-.3,reach+.23);
       add.card(r,.133,.246,hot,k*.814,1,theta,face,crewUp);
    }
    for(let n=0;n<8;n++){
       const f=(t*.013+hash2(n,7*i))%1;
       const d=crewVec(p).addScaledVector(face,.961*Math.cos(n*2.471+t*.017)).addScaledVector(base,.931*Math.sin(n*2.471+t*.017));
       d.y+=f*3.164;
       add.card(d,.037,.135,c,k*Math.sin(f*Math.PI),1,t*.067+n);
    }
 }
 function ease(w){return ss(29,53,w)*ss(164,124,w);}
}
function crewSealInk(fx,e){
 if(e.eight)return crewEightAnswer(fx,e);
 const {add,paint}=fx;
 const t=e.age,hit=ss(0,25,t),v=ss(e.life,e.life-71,t);
 const r=lerp(1.74,e.r,ss(-1,49,t));
 const mid=crewPrintAt(fx,e.x,e.z,.098);
 const a=e.yaw*.62+t*.003;
 crewPostmark(fx,mid,r*.957,a,t*.017,v*.761);
 for(let j=0;j<4;j++){
    const theta=a+j*1.571,c=crewDyeFor(j),h=crewDyeFor(j,'bright');
    const s=(t+j*2)/25%1;
    const center=crewPolar(mid,theta,.48+r*s*.36,.43+2.19*s);
    const b=1+ss(0,1,s)*3.791;
    const point=n=>{
       const ang=theta+.75-1.51*n+t*.041;
       const h=n*7.341*.93;
       const reach=(1.471+.193*b)*(1-n)+.044+h*.22;
       const y=h*hit+s;
       const x=crewPolar(mid,ang,reach,y);
       const d=crewPolar(mid,ang-.21,reach+.71*Math.sin(n*3.14159),y+.34);
       return [x,d,Math.sin(n*Math.PI)];
    };
    crewCrescent(fx,center,point,.062,28,c,v*.836,crewDyeFor(j,'ink'),h);
    const edge=1-(1-s)**2,rad=edge*e.r;
    crewArc3D(add,mid,rad-.341,rad,c,ss(1,.397,s)*v*.733,theta,.694,.21,26,.04,4);
    for(let i=0;i<13;i++){
       const p=crewPolar(mid,theta+.689*Math.sin(i*3.44),r*(.58+.31*Math.cos(i*33.17)));
       p.y=crewPrintAt(fx,p.x,p.z).y;
       const n=(t*.014+hash2(i,j))%1,sz=Math.sin(n*Math.PI)*v;
       const tip=crewPolar(p,theta,.491*n,.616+n*4.176);
       add.dash(p,tip,.091,c,sz*.747,0);
       paint.card(tip,.104,sz*.27,i%3?c:h,sz,0,t*.026+i);
       add.card(tip,.27,.31,h,sz*.694);
    }
 }
 crewSplinters(fx,mid,e.id,sat(t/117),66,0xffc33b,0xfff8d5,e.r*.82,.097,.231);
}
function crewAssembly(fx,q,v){
 for(const a of q.people||q.roster){
    if(!a.fade||!a.action||a.hp<=0)continue;
    const u=a.action;
    if(u.eight)crewEightfold(fx,q,v,a,u);
    else if(u.key==='chorus')crewAssemble(fx,q,v,a,u);
    if(crewRole(a)===3&&u.key==='burst'&&u.age<98&&u.age>=69){
       const spot=crewClearCast(q,a,crewPoint(a,0,0,2.1));
       const s=ss(69,97,u.age);
       spot.y+=.168+(1-s)*11.726;
       crewBellInk(fx,crewVec(spot),(u.age-98)*.011,.73*s);
    }
 }
 for(const e of q.effects)if(e.kind==='seal')crewSealInk(fx,e);
}
