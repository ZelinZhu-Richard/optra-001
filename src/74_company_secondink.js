/* The chamber sits in the courier's frame, behind the actor. The
   camera can see through its side and the foreground stays clear. */
function crewHandSky(fx,q,v){
 const a=crewLead(q),u=a.action;
 if(!crewPartner(a)||u?.key!=='burst'||!v.eye?.cut)return;
 const {paint,add}=fx,t=u.age/crewFormOf(a).cinema;
 const k=v.eye.cut*ss(0,.117,t)*ss(1.14,.824,t);
 if(k<.002)return;
 const info=crewBio(a),col=info.color,bright=info.bright;
 const side=crewV(Math.cos(a.yaw),0,-Math.sin(a.yaw)),up=crewUp;
 const centre=crewVec(crewPoint(a,0,a.height*.785,-1.12));
 const r=1.903*ss(-.13,.514,t),spin=ss(.013,1.037,t);
 const at=(theta,r,y=0)=>centre.clone().addScaledVector(side,r*Math.sin(theta)).addScaledVector(up,y+r*Math.cos(theta));
 // A layer of coloured smoke extinguishes the busy horizon. It
 // never hides actors in front of the seal or touches the hit clock.
 paint.card(centre,5.24,4.17,info.ink,.67*k,2,0,side,up);
 paint.card(centre,3.84,3.27,crewEdge,.731*k,2,0,side,up);
 crewCelestialLoop(fx,centre,side,up,r*.724,bright,.637*k,spin*.632,.014,48,3);
 crewCelestialLoop(fx,centre,side,up,r*.98,col,.739*k,-spin*.56,.021,64,4);
 if(a.slot===0){
    const n=16;
    for(let j=0;j<n;j++){
       const theta=TAU*j/n+spin*.913;
       const w=r*(.88+.117*Math.sin(t*7+j*3.143));
       const p=at(theta-.11,w*.964),z=at(theta+.11,w*.964);
       const end=at(theta+.112,w*1.176),b=at(theta-.112,w*1.176);
       paint.band(p,z,end,b,j%2?0xaf3d1d:0xb45310,.842*k);
       add.dash(b,end,.031,bright,k);
       add.dash(b,p,.033,col,.89*k);
       const start=at(theta-.031,w*.797),finish=at(theta+.031,w*.797);
       add.band(start,finish,z,p,col,.68*k,3,k);
       const mark=at(theta,r*.636);
       add.card(mark,.14,.139,0xff6a19,.571*k);
    }
 }else if(a.slot===1){
    // A procession of angular folded cranes banks up the back of
    // the seal, then dives into the lance strike.
    for(let j=0;j<9;j++){
       const theta=TAU*j/9-spin*1.71;
       const c=at(theta,.913*r),opening=.56+.43*Math.cos(t*9+j*.621);
       const pt=(x,y,z)=>c.clone().addScaledVector(side,x*Math.cos(theta)+y*Math.sin(theta))
          .addScaledVector(up,y*Math.cos(theta)-x*Math.sin(theta)).addScaledVector(crewV(Math.sin(a.yaw),0,Math.cos(a.yaw)),z);
       const nose=pt(-.351,.095,.01),base=pt(-.079,0,0),tail=pt(.322,.048,-.12);
       paint.face(nose,tail,pt(.011,-.067,.126),0xe9ffe8,.829*k);
       for(const d of [-1,1]){
          const w=pt(.064,d*.377*opening,.253*d);
          paint.face(base,tail,w,d>0?0x21c693:0x91ffff,.77*k);
          add.dash(w,base,.028,0x96ffcb,.78*k);
       }
       add.dash(base,nose,.026,0xe4ffba,k);
    }
 }else if(a.slot===2){
    for(let i=0;i<3;i++){
       const theta=i*1.047-spin*.81;
       const x=side.clone().multiplyScalar(Math.cos(theta)).addScaledVector(up,Math.sin(theta));
       const y=up.clone().multiplyScalar(.44*Math.cos(theta)).addScaledVector(side,-.44*Math.sin(theta));
       crewCelestialLoop(fx,centre,x,y,r*1.173,i===0?crewGold:col,.934*k,0,.017,40);
       const b=centre.clone().addScaledVector(x,r*1.173*Math.cos(4.73*t+TAU*i/3)).addScaledVector(y,r*1.173*Math.sin(4.73*t+TAU*i/3));
       crewNorthStar(fx,b,theta,.229,k,col,crewFoil,true);
    }
 }else{
    for(let j=0;j<12;j++){
       const t1=TAU*j/12+spin*.291;
       const L=at(t1-.156,r*.87),R=at(t1+.156,r*.87),top=at(t1,r*1.392),bottom=at(t1,r*.44);
       paint.band(bottom,L,top,R,j%2?0x8a270e:0x992d37,k*.63);
       add.dash(bottom,L,.022,crewGold,.671*k);add.dash(bottom,R,.022,crewGold,.671*k);
       add.dash(L,top,.035,bright,.889*k);add.dash(R,top,.035,col,.89*k);
       const y=at(t1,r*.932);
       crewNorthStar(fx,y,t1,.189,k,col,bright);
    }
 }
 for(let j=0;j<(fx.level?46:23);j++){
    const s=(hash2(j,a.role)+t*.838)%1;
    const angle=j*2.399-a.slot;
    const p=at(angle,r*.365+s*2.538),z=at(angle,r*.413+s*2.899);
    const alpha=ss(.982,.434,s)*ss(0,.472,s)*k;
    add.dash(p,z,.011+hash2(j,4)*.026,j%3?col:bright,alpha,0,3,.173);
    if(!(j%4))add.card(p,.333,.381,bright,.724*alpha,5,t*.852);
 }
}
function crewSecondImpact(fx,e,age){
 const {paint,add}=fx;
 if(e.type==='ray'){
    if(age>=43)return;
    const t=age/43,k=ss(1,.122,t),w=e.r*(1-t*.811);
    const p=crewVec(e),b=crewVec(e.to);
    paint.dash(p,b,w*.756,0x293f9b,.79*k);
    add.dash(p,b,w,0x737aff,.819*k,k,6,.831);
    add.dash(p,b,w*.427,0x80deff,.783*k,k);
    add.dash(p,b,w*.109,0xffefca,.991*k);
    const mark=p.clone().lerp(b,ss(0,.621,t));
    crewFlair(fx,mark,t*.977,k,1.069,0x509bff,0xb6fffa);
    crewNorthStar(fx,p,t,.36*k,k,0xb5a1ff,0xffe2a1);
 }else if(e.type==='twinkle'){
    if(age<44)crewNorthStar(fx,crewVec(e),age*.031,e.n===3?.877:.48,1-age/44,0x5988ff,0xeffcff,true);
 }else if(e.type==='steam'){
    if(age>=81)return;
    const n=fx.level?9+e.count*2:6+e.count,t=age/81;
    const p=crewVec(e);p.y+=.573;
    for(let j=0;j<n;j++){
       const phase=t*(1.662-hash2(e.id,j)*.726);
       if(phase>=1)continue;
       const r=phase*(.371+.501*hash2(j,68))*e.r;
       const v=j*2.399+e.dir,f=ss(1,.232,phase);
       const b=crewPolar(p,v,r,(.571+hash2(j,37)*1.51)*phase*(e.full?3.286:1.78));
       const h=(e.full?.932:.63)*(.538+phase);
       paint.card(b,h*.79,h*1.35,j%3?0xf29b58:0x744467,.371*f,2,v);
       add.card(b,h,h,0xeb3a11,.47*f);
       if(!(j%3))add.card(b,.37,.257,0xffdf67,.851*f,5,-v);
    }
    if(e.full)crewSplinters(fx,p,e.id,t,39,0xff4c15,0xffed94,e.r,.081,.553);
 }else if(e.type==='vault'||e.type==='peal'||e.type==='brace'){
    const lift=e.type==='vault',protect=e.type==='brace';
    const span=protect?39:70;
    if(age>=span)return;
    const t=age/span,k=ss(1,.133,t),p=crewVec(e);
    const col=lift?0x32f4b4:0xffad37,hot=lift?0xaaffe2:crewFoil;
    if(protect){
       const b=crewPolar(p,e.yaw,.977,1.12),across=crewV(Math.cos(e.yaw),0,-Math.sin(e.yaw));
       crewCelestialLoop(fx,b,across,crewUp,.419+.921*t,hot,k,0,.041*k,24,3);
       crewFlair(fx,b,-.53,k,e.perfect?1.6:1,col,hot);
    }else{
       for(let j=0;j<4;j++){
          const spin=j*Math.PI*.5+t*3;
          const r=lift?1.843-.576*t:e.r*ss(0,.88,t);
          crewArc3D(add,p,r*.623,r,col,k*.663,spin,.718,lift?t*3.713:.389+j*.36,19,lift?.638:.043,4);
          crewArc3D(add,p,r,r+.067,hot,k*.787,spin,.721,lift?t*3.713:.389+j*.36,19,lift?.638:.043);
       }
       crewSplinters(fx,p,e.id,t,18,col,hot,lift?3.424:e.r*.72,.053,.691,true);
    }
 }
}
