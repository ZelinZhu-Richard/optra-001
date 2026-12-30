/* A double has bones, a second pair of knives, and the same pose
   function as the calligrapher. A pulse is timed to the leading cut.
   We have a small pool so switching arms never invalidates an echo. */
function crewSpirit(fx,v,i,arm,slot){
 let r=fx.spirits[slot];
 if(r&&(r.role!==i||r.arm!==arm)){crewDropRig(r);r=null;}
 if(!r){
    r=fx.spirits[slot]=crewRig(i,arm,slot===0||slot===5||slot>=14);
    r.mesh.renderOrder=24;v.sc.add(r.mesh);
 }
 r.mesh.visible=true;
 return r;
}
function crewEchoInk(fx,q,v,e,k){
 const a=q.roster[2],r=crewSpirit(fx,v,2,e.arm??a.arm,e.twin?5:0);
 const beat=Math.floor((e.age-e.delay+21)/e.interval);
 const span=(e.age-e.delay+21+e.interval)%e.interval;
 const slice=(e.age-e.delay+e.interval)%e.interval;
 const t=e.yaw+beat*2.361;
 const pos=crewPolar(e,t,-.921);
 const ink={...a,x:pos.x,y:crewPrintAt(fx,pos.x,pos.z).y,z:pos.z,
    yaw:t,ground:true,glide:false,travel:null,climb:null,sail:0,flight:0,hp:1,flash:0,stun:0,vy:0,vx:0,vz:0,
    action:beat<0?null:{key:'five',age:span+4,heading:t},fade:k*.736};
 crewPose(r,ink,fx.time,{floor:q.field.floor});
 const half=ss(0,19,slice)*Math.PI;
 if(slice<37){
    const s=ss(37,15,slice)*k;
    const center=crewPrintAt(fx,e.x,e.z,.91);
    for(let j=0;j<2;j++)crewArc3D(fx.add,center,.111+e.r*.24,e.r*.91,0x54b3ff,s*.453,
       t+Math.PI*j,half*.741,0,26,(j?1:-1)*.111,4);
 }
 for(const sign of [-1,1]){
    const s=crewBladeWorld(ink,sign);
    fx.add.dash(s.heel,s.tip,.101,0x81cdff,k*.63,k);
 }
}
function crewChainLink(fx,start,end,k,sg){
 const line=end.clone().sub(start),along=line.clone().normalize();
 const a=along.clone().cross(crewUp);
 if(a.lengthSq()<.001)a.copy(crewAside);else a.normalize();
 const side=sg?a:a.clone().cross(along);
 const mid=start.clone().lerp(end,.5);
 const w=.115;
 for(const n of [-1,1]){
    const l=mid.clone().addScaledVector(side,w*n);
    fx.paint.dash(start,l,.048,0x653317,k);
    fx.paint.dash(l,end,.048,0x653317,k);
    fx.add.dash(start,l,.034,0xffc031,k*.453,k);
    fx.add.dash(l,end,.034,0xffed8c,k,k*.511);
 }
}
function crewChainInk(fx,q,e,k){
 const {add}=fx,from=crewVec(e.origin);
 const at=crewPrintAt(fx,e.x,e.z,.926);
 const forward=ss(0,e.delay,e.age),back=ss(e.delay+4,e.life-13,e.age);
 const d=forward*(1-back);
 const height=Math.sin(d*Math.PI)*.61;
 const tip=from.clone().lerp(at,d).addScaledVector(crewUp,height);
 const n=Math.max(1,Math.floor(from.distanceTo(tip)/.371));
 let x=from;
 for(let j=1;j<=n;j++){
    const y=from.clone().lerp(tip,j/n);y.y-=Math.sin(j/n*Math.PI)*.227;
    crewChainLink(fx,x,y,k,j%2);x=y;
 }
 const theta=crewYaw(from,at);
 for(const n of [-1,1]){
    const a=crewPolar(tip,theta-n*2.01,.749),b=crewPolar(tip,theta-n*1.16,.611);
    add.dash(tip,b,.182,0xffc728,.93*k,k);
    add.dash(b,a,.151,0xffed8c,k,.81*k,3,.17);
 }
 crewFlair(fx,tip,theta,k,.781,0xff9b22,0xfff8cb);
}
function crewBellInk(fx,bottom,turn,alpha,scale=1){
 const {paint,add}=fx;
 const brass=0xffad34,gold=0xfff2af,dark=0x733112;
 const bands=[[0,2.41],[.261,2.486],[.78,2.096],[2.7,1.594],[3.641,1.337],[4.052,.536],[4.24,.248]];
 const n=fx.level?20:14;
 const at=(i,u)=>crewPolar(bottom,turn+TAU*i/n,bands[u][1]*scale,bands[u][0]*scale);
 for(let i=0;i<n;i++){
    for(let j=0;j<bands.length-1;j++){
       const x=at(i,j),y=at(i+1,j),z=at(i+1,j+1),w=at(i,j+1);
       const trim=j===0||j===4;
       paint.band(x,y,z,w,i%2?dark:0xaa4a10,alpha*(trim?.42:.216));
       if(trim)add.band(x,y,z,w,brass,alpha*.477,3);
       if(j!==1)add.dash(x,y,.042,j===0?gold:brass,alpha);
       if(i%5===0)add.dash(x,w,.075,brass,alpha*.643);
       if(j===2){
          const p=x.clone().lerp(z,.581);
          const top=x.clone().lerp(z,.867);
          const low=x.clone().lerp(z,.226);
          add.band(low,x.clone().lerp(w,.528),top,y.clone().lerp(z,.528),i%2?brass:gold,.58*alpha);
          add.card(p,.362,.466,gold,.43*alpha);
       }
    }
 }
 const centre=bottom.clone().addScaledVector(crewUp,4.93*scale);
 const across=crewV(Math.cos(turn),0,-Math.sin(turn));
 let prev=centre.clone().addScaledVector(crewUp,-.822*scale);
 for(let i=1;i<=22;i++){
    const a=TAU*i/22;
    const next=centre.clone().addScaledVector(crewUp,-Math.cos(a)*.822*scale).addScaledVector(across,Math.sin(a)*.822*scale);
    add.dash(prev,next,.179*scale,brass,alpha);
    prev=next;
 }
}
function crewGoldInk(fx,e,k){
 const {add,paint}=fx;
 const cast=e.kind==='bell',chime=e.kind==='chime',r=e.r;
 const t=e.age;
 if(cast){
    const altitude=.168+ss(0,23,t)*.623+ss(29,e.life,t)*1.37;
    const mid=crewPrintAt(fx,e.x,e.z,altitude);
    crewBellInk(fx,mid,t*.011,k*ss(e.life,79,t)*.731);
 }
 if(cast||chime){
    const phase=t/e.interval;
    for(let i=0;i<2;i++){
       const v=(phase+.5*i)%1;
       const radius=e.r*v;
       const strength=ss(1,.598,v)*ss(0,.077,v)*k;
       const mid=crewPrintAt(fx,e.x,e.z,.063);
       crewMarkArc(fx,add,mid,radius-.37,radius,0xffb323,strength*.893,0,Math.PI,.083,49,4);
       crewArc3D(add,mid,radius-.107,radius,0xffefb1,strength*.624,0,Math.PI,.462,49,.037);
       for(let j=0;j<16;j++){
          const p=crewDeckAt(fx,e,TAU*j/16,radius);
          const h=(1+.63*Math.cos(j*2.16))*(1-v)*1.417;
          const end=p.clone().addScaledVector(crewUp,h);
          add.dash(p,end,.073,0xffb22a,strength,0,3,.31);
       }
    }
    return;
 }
 // Teeth from Headland. They rise in sequence with the force moving
 // along the ground in front of the wielder.
 for(let i=0;i<7;i++){
    const x=crewDeckAt(fx,e,TAU*i/7,r*.616);
    const top=x.clone().addScaledVector(crewUp,1.077+.431*Math.sin(t*.21+i));
    const a=crewPolar(x,1.571,.273),b=crewPolar(x,-1.571,.274);
    paint.face(a,b,top,0xe89828,k*.75);
    add.dash(a,top,.064,0xffce4e,k,k*.91);
    add.dash(b,top,.043,0xffeb74,k,k*.81);
 }
}
function crewFieldInk(fx,q,v,e){
 const {kind,r,age:t,life}=e;
 const p=ss(-1,Math.min(16,life/6),t),k=ss(life,life-Math.min(47,life*.412),t);
 const amp=k*p,seen=crewGap(crewLead(q),e)<r+48;
 if(!seen)return;
 const slot=({rain:1,firestorm:0,chime:3,updraft:3})[kind]??e.slot,c=crewDyeFor(slot);
 const col=kind==='rain'?0x59edcf:c;
 const m=crewPrintAt(fx,e.x,e.z);
 const step=sat((t-e.delay-(e.pulse-1)*e.interval)/e.interval);
 const edge=ss(0,7,t)*k;
 if(kind!=='seal'){
    const weight=kind==='water'||kind==='rain'?.148:.06;
    crewMarkArc(fx,fx.paint,m,0,r,crewDyeFor(slot,'ink'),weight*amp,0,Math.PI,.03,28);
    crewMarkArc(fx,fx.add,m,r-.127,r,col,.37*edge,0,Math.PI,.058,54,3);
    for(let i=0;i<3;i++){
       crewMarkArc(fx,fx.add,m,r-.267,r-.212,col,.746*amp,t*.011+i*TAU/3,.778,.074,12);
    }
    if(step<.913&&e.pulse&&kind!=='bell'&&kind!=='chime'){
       const d=r*ss(0,.913,step);
       crewMarkArc(fx,fx.add,m,d-.279,d,col,.342*amp*ss(.913,.123,step),0,Math.PI,.121,35,4);
    }
 }
 if(['storm','funnel','updraft','firestorm'].includes(kind))crewVortex(fx,e,k);
 else if(['coal','pillar','sun'].includes(kind))crewPyre(fx,e,k);
 else if(kind==='chart')crewLittleBear(fx,q,e,amp);
 else if(kind==='planetarium')crewNightChart(fx,q,e,amp);
 else if(kind==='lances')crewFallingPens(fx,e,amp);
 else if(kind==='cathedral')crewBellTower(fx,e,amp);
 else if(kind==='duet'&&q.carbon&&fx.tandem)crewTandemInk(fx,q,v,e,amp);
 else if(kind==='duet')crewJointSeal(fx,e,amp);
 else if(kind==='copy')crewEchoInk(fx,q,v,e,amp);
 else if(kind==='rain'||kind==='water')crewShowers(fx,e,amp);
 else if(kind==='hook')crewChainInk(fx,q,e,amp);
 else if(['bell','chime','teeth'].includes(kind))crewGoldInk(fx,e,k);
}
