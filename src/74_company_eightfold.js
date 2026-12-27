/* Each pair unfolds along the horizon on a wide lens. On a narrow
   lens the same four folded sheets rise in a stack. World coordinates
   are for the exposure only. The actors never leave their simulation. */
function crewEightLayout(aspect){
 if(aspect<.802)return {columns:2,x:.869,y:5.754,z:-.631,width:2.543,height:6.834};
 if(aspect<1.337)return {columns:4,x:.79,y:2.976,z:-.886,width:3.984,height:3.892};
 return {columns:8,x:.778,y:1.656,z:-1.154,width:6.912,height:3.116};
}
function crewEightMark(plan,j){
 const pair=j>>1,side=j&1?1:-1;
 if(plan.columns===2)return [side*.869+plan.x,pair*2.739,pair*-.224];
 if(plan.columns===4){
    const high=pair>=2?1:0,span=pair%2===1?2.531:.79;
    return [plan.x+side*(span+high*.114),high*2.666,-.6*(pair%2)-high*.5];
 }
 return [plan.x+side*[.778,2.376,4.02,5.864][pair],[0,.114,.341,.748][pair],[0,-.861,-1.617,-2.114][pair]];
}
function crewEightMove(a,eye,focus,aspect,t){
 const l=crewEightLayout(aspect),start=ss(26,123,t),lift=ss(148,223,t);
 const arc=lerp(-.181,.112,ss(36,202,t));
 const fov=lerp(39,43,start)+lift*4;
 const span=Math.max(l.height,l.width/Math.max(.384,aspect));
 const d=span/Math.tan(fov*Math.PI/360)+(l.columns===8?-.585:.414)+.923*lift;
 const rise=l.columns===2?.721*lift:l.columns===4?1.685*lift:2.18*lift;
 const shift=arc*d*(l.columns===2?.345:1);
 eye.lerp(crewPoint(a,l.x+shift,l.y-.564+rise,d),start);
 focus.lerp(crewPoint(a,l.x,l.y+lift*.259,l.z),start);
 return fov;
}
function crewEightfold(fx,q,v,a,u){
 const t=u.age;
 if(t<28||t>281)return;
 const plan=crewEightLayout(v.cam.aspect);
 const wave=ss(31,113,t),close=ss(196,251,t),k=wave*ss(274,213,t);
 const right=crewV(Math.cos(a.yaw),0,-Math.sin(a.yaw));
 const depth=crewV(-Math.sin(a.yaw),0,-Math.cos(a.yaw));
 const axis=crewVec(crewPoint(a,plan.x,plan.y,-3.118));
 const target=crewFind(q,u.target)||u.aim;
 const end=crewV(target.x,target.y+1.47,target.z);
 const {paint,add}=fx;
 for(let j=0;j<8;j++){
    const order=j>>1,slot=(a.slot+order)&3,sign=j&1?1:-1;
    const h=j&1?q.reserve[slot]:q.heroes[slot];
    const arrive=ss(28+order*14,67+order*14,t);
    const seen=arrive*ss(274,221,t);if(!seen)continue;
    const [r,y,f]=crewEightMark(plan,j);
    const flight=(1-arrive)*sign;
    const p=crewPoint(a,r+1.846*flight,y+.186*(1-arrive),f-.869*(1-arrive));
    const dye=crewBio(h),c=dye.color,light=dye.bright;
    if(j){
       // Borrow an idle seat. A partner still finishing an attack
       // keeps that pose and lends a separate echo for the photograph.
       const rig=h.fade?crewSpirit(fx,v,h.role,h.arm,6+h.role):
          crewSeat(v,h,h.arm,h!==q.heroes[h.slot]);
       rig.mesh.visible=true;rig.aperture.w=0;
       const age=Math.max(0,t-11*order-(j&1)*6);
       const stand={...h,...p,ground:true,hp:1,swim:false,travel:null,glide:false,climb:null,
          vx:0,vz:0,vy:0,flight:0,sail:0,stun:0,flash:0,fade:seen,stride:j*.742,
          yaw:a.yaw+clamp((r-plan.x)*.059,-.387,.387),
          action:{key:'chorus',eight:true,age,aim:target,heading:a.yaw}};
       crewPose(rig,stand,fx.time,{wind:4.716});rig.show.z=.338+.563*close;
    }
    // A pleated paper dais opens beneath each incoming courier.
    const base=crewVec(p);base.y-=.017;
    const around=(r,y,d)=>base.clone().addScaledVector(right,r*seen).addScaledVector(crewUp,y).addScaledVector(depth,d*seen);
    const nose=around(0,.012,.733),tail=around(0,.031,-.659);
    for(const z of [-1,1]){
       const wing=around(z*.838,.017,0),fold=around(z*.453,-.179,-.17);
       paint.face(nose,wing,tail,z>0?light:c,.592*seen);
       paint.face(wing,fold,nose,c,.611*seen);
       paint.face(tail,wing,fold,dye.ink,.673*seen);
       add.dash(wing,nose,.026,c,seen,.963*seen);
       add.dash(tail,wing,.038,light,.516*seen,.881*seen);
    }
    const source=around(.142*sign,h.height+.386,.167);
    const send=ss(168+order*6,223+order*5,t)*ss(259,238,t);
    const glow=ss(112+j*3,173,t)*seen;
    add.card(source,.287,.299,c,glow*.791);
    add.card(source,.123,.029,light,glow,1,.34,right,crewUp);
    add.card(source,.123,.029,light,glow,1,1.91,right,crewUp);
    if(send){
       const point=source.clone().lerp(end,ss(205+order*4,238+order*3,t));
       add.dash(source,point,.126,c,.453*send,.337*send);
       add.dash(source,point,.026,light,.892*send,send);
    }
    for(let b=0;b<12;b++){
       const s=(hash2(b,j)+t*.009)%1,offset=Math.sin(2.399*b+t*.033);
       const spot=around(.813*offset,s*3.116,-.6*Math.cos(2.399*b+t*.033));
       add.card(spot,.023,.094,b%4?c:light,seen*Math.sin(s*Math.PI),1,t*.042+b);
    }
 }
 crewEightWings(fx,axis,right,depth,plan,t,k,a.slot);
}
function crewEightWings(fx,at,right,depth,l,t,k,slot){
 if(k<.001)return;
 const {paint,add}=fx;
 const wide=l.columns===8;
 const bloom=ss(51,129,t),release=ss(159,243,t);
 const r=wide?4.126:l.columns===4?3.79:3.053;
 const here=(x,y,z=0)=>at.clone().addScaledVector(right,x).addScaledVector(crewUp,y).addScaledVector(depth,z);
 // Serrated flights of paper. Each fold has a different normal and
 // lifts from its root in sequence as the eight hands enter the frame.
 for(const sign of [-1,1]){
    for(let n=0;n<12;n++){
       const spread=ss(37+3*n,112+2*n,t);
       const i=(slot+Math.floor(n/3))%4;
       const f=crewDyeFor(i),h=crewDyeFor(i,'bright');
       const angle=(.071+.082*n+.068*Math.sin(t*.024+n*.431))*(.626+.374*bloom);
       const radius=(wide?7.91:5.04)*spread*(1-.031*n)*(1-release*.443);
       const y=(wide?-2.069:-1.432)+3.226*bloom;
       const a=here(sign*(.071*n+.192),y-1.286,-.21);
       const b=here(sign*(radius*Math.cos(angle)+.227*n),y+radius*Math.sin(angle),-.752);
       const c=here(sign*(.721*radius*Math.cos(angle)+.241*n),y+.682*radius*Math.sin(angle)-.597,-.72);
       const d=b.clone().lerp(a,.418).addScaledVector(depth,.638);
       paint.face(a,b,d,f,.319*k);
       paint.face(a,c,d,crewDyeFor(i,'ink'),.437*k);
       paint.face(b,c,d,h,.383*k);
       add.dash(a,b,.026,f,k*.477,k*.854);
       add.dash(c,b,.013,h,k*.678,k*.816);
    }
 }
 const stamp=(w,m)=>here(Math.cos(w)*m,Math.sin(w)*m,-.46);
 for(let i=0;i<8;i++){
    const theta=i*Math.PI/4+.0047*t;
    const c=crewDyeFor((slot+(i>>1))&3),hot=0xffebaf;
    for(let j=0;j<10;j++){
       const w=theta+j*.076;
       add.dash(stamp(w,r),stamp(w+.077,r),.029,c,k*.77,k*.813);
       if(j%2===0)add.dash(stamp(w,r+.224),stamp(w,r+.366),.012,hot,k*.753);
    }
    const spark=stamp(theta,r);
    add.card(spark,.154,.131,hot,k*.791);
 }
}

/* The seal returns to the court as four opposing pairs of paper
   swifts. Position and bank come from the same parametric flight. A
   swift crosses its twin on the exact tick their two blows resolve. */
function crewEightAnswer(fx,e){
 const {add,paint}=fx,t=e.age;
 const mid=crewPrintAt(fx,e.x,e.z,.16),open=ss(-7,25,t),wane=ss(e.life,e.life-45,t);
 const base=e.heading||0;
 const turn=base+t*.0026;
 crewPostmark(fx,mid,open*e.r*.961,turn,t*.027,wane*.682);
 const orbit=crewPolar;
 for(const [j,beat] of CREW_EIGHT_BEATS.entries()){
    const i=(e.slot+j)&3;
    const c=crewDyeFor(i),paper=crewDyeFor(i,'bright'),low=crewDyeFor(i,'ink');
    const dt=t-beat,theta=turn+j*.785;
    const s=ss(-54,-5,dt)*ss(46,7,dt);
    const plume=ss(-2,4,dt)*ss(36,5,dt);
    if(dt>=0&&dt<58){
       const d=sat(dt/52),r=e.r*(1-(1-d)**3);
       crewArc3D(add,mid,Math.max(.04,r-.327),r+.164,c,ss(1,.033,d)*.73,0,Math.PI,.074,56,.007,3);
       crewArc3D(paint,mid,Math.max(.01,r-.521),r,paper,ss(1,.081,d)*.372,0,Math.PI,.024,56);
       crewSplinters(fx,mid,e.id+31*j,d,26,c,paper,6.08,.063,.154);
    }
    if(!s)continue;
    for(const side of [-1,1]){
       const path=u=>{
          const x=side*(.193*u+.00026*u*u),y=1.133+.0031*u*u+.236*Math.sin(.072*u);
          const z=u*u*.00141+.032*(Math.cos(u*.18)-1);
          const azimuth=base+.211*side+.026*j;
          return crewV(mid.x+x*Math.cos(azimuth)-z*Math.sin(azimuth),
             mid.y+y+(u>0?.041*u:0),mid.z-x*Math.sin(azimuth)-z*Math.cos(azimuth));
       };
       const center=path(dt),front=path(dt+.33).sub(path(dt-.33)).normalize();
       const lateral=crewV().crossVectors(front,crewUp).normalize();
       lateral.applyAxisAngle(front,side*(.216+.412*Math.sin(dt*.082+j)));
       const up=crewV().crossVectors(lateral,front).normalize();
       const size=.679+.291*s;
       const pt=(x,y,z)=>center.clone().addScaledVector(lateral,x*size).addScaledVector(up,y*size).addScaledVector(front,z*size);
       const nose=pt(0,.093,.967),stern=pt(0,.026,-.889),keel=pt(0,-.234,-.092),back=pt(0,.061,-.16);
       const flap=.614*Math.cos(.154*dt+j*.22)+.309;
       for(const d of [-1,1]){
          const joint=pt(.421*d,.053,.037),tip=pt(d*(1.04+.425*Math.cos(flap)),1.163*Math.sin(flap),-.711);
          const fork=pt(.42*d,.174,-1.217),heel=pt(.18*d,.071,-.511);
          paint.face(nose,back,joint,paper,s);
          paint.face(keel,joint,nose,c,s);
          paint.face(keel,stern,joint,low,s);
          paint.face(joint,tip,nose,c,s);
          paint.face(heel,tip,joint,paper,s);
          paint.face(heel,fork,back,c,s);
          paint.face(heel,back,joint,c,s);
          add.dash(heel,tip,.031,paper,s*.539,s*.818);
          add.dash(tip,nose,.027,paper,.918*s,s*.519);
          add.dash(heel,fork,.021,paper,s,s*.236);
          add.card(tip,.127,.084,c,s*.791);
       }
       let last=center;
       const span=fx.level?16:9;
       for(let n=1;n<=span;n++){
          const f=n/span,p=path(dt-f*31);
          add.dash(last,p,(1-f)*.166+.041,c,s*(1-f)*.532,s*(1-f)*.491);
          add.dash(last,p,.036,paper,s*(1-f)*.762,s*(1-f)*.677);
          last=p;
       }
       add.card(center,.612,.57,c,s*.63);
       if(plume){
          const p=orbit(mid,theta+side*.471,1.482,1.122);
          add.dash(mid,p,.29,c,.667*plume,0);
       }
    }
 }
}
