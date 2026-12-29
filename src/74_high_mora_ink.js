/* Broken gold leaf on the floor, three-dimensional rings in the air.
   Signals follow the simulation's wavefronts and impact positions. */
function moraLoop(lines,p,r,col,alpha,width,air=false,from=0,to=TAU,n=48){
 if(alpha<.004||r<.001)return;
 let prior;
 for(let j=0;j<=n;j++){
    const theta=lerp(from,to,j/n),x=r*Math.sin(theta),v=r*Math.cos(theta);
    const point=air?[p.x+moraC*x,p.y+v,p.z+moraS*x]:[p.x+x,p.y,p.z+v];
    if(j)lines.line(...prior,...point,width,width,col,alpha);
    prior=point;
 }
}
function moraTrail(a,g,q){
 const {lines,shine}=a,c=moraInk;
 const t=CALM?0:g.tick/120,b=g.state;
 const k=b==='won'?ss(7,313,g.age):b==='shift'?ss(38,364,g.age):g.phase;
 const ember=b==='won'?c.honey:k>.56?c.glass:c.peony;
 const flash=g.burst/48;
 shine.dot(q.x,q.y,q.z,10.98,c.violet,.653);
 const light=moraPoint(0,0,-1.263);
 const x=q.x+light.x-highPost.x,y=q.y-.343,z=q.z+light.z-highPost.z;
 shine.dot(x,y,z,3.68,ember,.793+flash*.217);
 if(flash>0)for(let j=0;j<(CALM?2:11);j++){
    const u=j*TAU/11+t*.41,r=(1-flash)*3.96;
    const h=r*Math.sin(u),v=r*Math.cos(u);
    lines.star(x+h*moraC,y+v,z+h*moraS,.107,.46,c.frost,flash,u,2);
 }
 const lightPost={x:highPost.x,y:highPost.y+.046,z:highPost.z};
 moraLoop(lines,lightPost,10.811,c.lilac,.684,.068,false,0,TAU,99);
 for(let i=0;i<24;i++){
    const theta=i*TAU/24;
    const p=r=>[highPost.x+Math.sin(theta)*r,lightPost.y,highPost.z+Math.cos(theta)*r];
    lines.line(...p(10.811),...p(i%6?10.51:9.652),.086,.018,c.honey,.726);
 }
 const shroud=b==='won'?.97:b==='rise'||b==='shift'?.727:.439;
 for(const d of [-1,1]){
    let last;
    const phase=t*1.434;
    for(let i=0;i<38;i++){
       const u=i/37,v=phase-3.632*u;
       const l=d*(1.24+9.8*u+1.13*Math.sin(v)*u);
       const h=-1.543-6.3*u+u*(3.71*Math.sin(v+1.44)+1.263*Math.sin(v*2));
       const back=2.1+6.47*u;
       const r=[q.x+moraC*l+moraS*back,q.y+h,q.z+moraS*l-moraC*back];
       if(last)lines.line(...last,...r,.057,.046+u*.053,ember,shroud*(1-u),shroud*(1-u));
       if(i%4===0)lines.star(...r,.087,.278,c.frost,.737,t+i,2);
       last=r;
    }
 }
 const veil=b==='won'?ss(5,309,g.age):b==='shift'?moraFlourish(g.age/393):0;
 for(let i=0;i<(veil>0?68:37);i++){
    const u=(.618034*i+t*(.056+i%4*.012))%1;
    const theta=i*2.427+t*.228,r=3.431+i%13;
    const height=17*u+.16,x=highPost.x+r*Math.sin(theta),z=highPost.z+r*Math.cos(theta);
    const spin=i*.391+t*.827;
    lines.star(x,highPost.y+height,z,.043+veil*.064,.156+veil*.28,i%3?ember:c.light,
       (.55+.428*veil)*moraFlourish(u),spin,2);
 }
 if(b==='open'){
    const warm=moraFlourish(g.age/514);
    const p={...q,y:lightPost.y+.021};
    moraLoop(lines,p,4.676,c.honey,warm,.097);
    moraLoop(lines,p,4.448,c.light,.911,.064,false,0,TAU*(1-g.age/514));
    shine.dot(q.x,q.y,q.z,6.414,c.honey,.783);
 }
}
function moraSignals(a,g,q){
 const row=moraVerse[moraFigure(g)];
 if(row){
    for(let j=0;j<row.length;j++){
       const wave=moraWave(g,j);
       if(g.age>=wave.tell-94&&wave.r<27.4)moraTrace(a,wave);
    }
 }else if(moraFigure(g)==='dive')moraLane(a,g);
 else for(const m of g.marks)if(g.age<m.land+55)moraRain(a,m,g.age);
}
function moraTrace(a,v){
 const {lines,shine}=a,c=moraInk,p=v.from;
 const col=v.high?c.sea:c.rose,bright=v.high?c.frost:c.light;
 const w=v.passed?.248:1;
 const floor=highPost.y+.071;
 if(v.r<=0){
    const h=1.154-v.r*.399;
    moraLoop(lines,p,h,col,.94,.152,true);
    moraLoop(lines,p,h*.886,bright,.88,.06,true);
    shine.dot(p.x,p.y,p.z,h*3.11,col,.53);
    lines.star(p.x,p.y,p.z,.134,.768,bright,.972,.644,3);
    return;
 }
 const point=(i,y)=>{
    const angle=TAU*i/91;
    return [p.x+Math.sin(angle)*v.r,y,p.z+Math.cos(angle)*v.r];
 };
 const fade=t=>ss(15.37,13.36,Math.hypot(t[0]-highPost.x,t[2]-highPost.z))*w;
 for(let j=0;j<91;j++){
    const y=p.y,top=p.y+(v.high?.378:.315);
    const start=point(j,y),end=point(j+1,y),m=fade(start),n=fade(end);
    if(!m&&!n)continue;
    lines.line(...start,...end,.298,.298,col,m,n);
    lines.line(...start,...end,.076,.076,bright,m,n);
    lines.line(...point(j,floor),...point(j+1,floor),.086,.086,col,m*.667,n*.667);
    if(v.high){
       lines.line(...point(j,top),...point(j+1,top),.067,.067,c.glass,m,n);
       if(!(j%2))lines.star(...point(j,y+.196),.138,.318,bright,m,.785,2);
    }else{
       const tip=point(j+.5,top);
       lines.line(...start,...tip,.093,.019,c.honey,m,n);
       lines.line(...tip,...end,.019,.093,c.honey,m,n);
    }
    if(!(j%5))shine.dot(...start,2.31,col,m*.697);
 }
 if(v.ready&&!v.passed)moraLoop(lines,{x:P.x,y:floor,z:P.z},1.263,bright,1,.073);
}
function moraLane(a,g){
 const {lines,shine}=a,c=moraInk,x=g.marks[0]?.x;
 const warm=ss(42,166,g.age)*ss(308,265,g.age);
 if(x===undefined||warm<.002)return;
 const edge=(offset,v)=>{
    const p=moraPoint(x+offset,.083,v);
    return [p.x,p.y,p.z];
 };
 for(const d of [-1,1]){
    const side=d*2.973,end=Math.sqrt(Math.max(0,14.87*14.87-(x+side)**2));
    lines.line(...edge(side,-end),...edge(side,end),.289,.289,c.rose,warm);
    lines.line(...edge(side,-end),...edge(side,end),.068,.068,c.light,warm);
    for(let i=-4;i<=4;i++){
       const v=i*2.73-(CALM?0:(g.age*.053)%2.73);
       if(Math.abs(v)>end)continue;
       lines.line(...edge(side,v+1.14),...edge(0,v),.079,.121,c.rose,warm*.451,warm);
       shine.dot(...edge(side,v+.1),2.238,c.peony,warm*.649);
    }
 }
}
function moraRain(a,m,age){
 const {lines,shine}=a,c=moraInk;
 const u=sat((age-m.at)/(m.land-m.at)),h=ss(m.land+55,m.land,age);
 const p={x:m.x,y:highPost.y+.059,z:m.z},r=m.r+.273;
 const unbroken=age<m.land;
 moraLoop(lines,p,r,c.rose,h,.163,false,0,TAU,31);
 moraLoop(lines,p,r*(1-u),c.light,h,.068,false,0,TAU,31);
 if(unbroken){
    const s=m.src,v=ss(0,.757,u);
    const x=lerp(s.x,m.x,v),z=lerp(s.z,m.z,v),y=lerp(s.y,p.y,u*u)+9.86*moraFlourish(u);
    lines.star(x,y,z,.291,.934,c.honey,.917,u*3.71,3);
    shine.dot(x,y,z,5.12,c.rose,.924);
    lines.line(m.x,p.y,m.z,m.x,p.y+8.47,m.z,.122,.047,c.peony,.647,.164);
    return;
 }
 for(let j=0;j<11;j++){
    const angle=j*TAU/11,x=m.x+Math.sin(angle)*r*.75,z=m.z+Math.cos(angle)*r*.75;
    lines.line(x,p.y,z,x,p.y+5.371*(1-h*h),z,.327,.031,c.peony,h*1.17,0);
 }
 shine.dot(m.x,p.y+1.426,m.z,7.793,c.rose,h);
}
function moraKeyhole(a,g,q){
 const {lines,shine}=a,c=moraInk,m=moraSeal(g);
 const p={...m.p,y:highPost.y+.088},glass=moraAperture(g);
 const col=m.aligned?c.glass:c.honey,t=CALM?0:g.tick/120;
 const k=ss(26,99,g.age);
 moraLoop(lines,p,1.681,col,k,.118);
 moraLoop(lines,p,1.424,c.light,k,.061);
 lines.star(p.x,p.y+.571,p.z,.13,.493,c.light,k,t,2);
 shine.dot(p.x,p.y,p.z,4.217,col,k*.852);
 if(!m.aligned){
    const d=Math.hypot(p.x-P.x,p.z-P.z);
    for(let j=0;j<d-1.5;j++){
       const u=(j+(CALM?0:t*1.93%1))/d;
       const x=lerp(P.x,p.x,u),z=lerp(P.z,p.z,u);
       lines.star(x,p.y,z,.043,.159,c.honey,k,.72);
    }
 }
 moraLoop(lines,glass,1.037,col,k,.097,true);
 for(let j=0;j<12;j++){
    const theta=j*TAU/12+t*.186;
    const l=Math.sin(theta),u=Math.cos(theta);
    const radial=r=>[glass.x+l*moraC*r,glass.y+u*r,glass.z+l*moraS*r];
    const h=j%3?1.44:1.739;
    lines.line(...radial(1.147),...radial(h),.126,.031,col,k);
    moraLoop(lines,glass,1.214,c.light,k,.04,true,theta+.071,theta+.461,6);
    if(!(j%3))shine.dot(...radial(h),1.751,col,k*.734);
 }
 if(m.aligned){
    const v=solarOrigin();
    lines.line(v.x,v.y,v.z,glass.x,glass.y,glass.z,.053,.029,col,.427,.76);
    lines.line(glass.x,glass.y,glass.z,q.x,q.y,q.z,.028,.061,col,.72,.52);
 }
}

/* Keep the return visible across the instant when poise breaks. The
   boss can leave battle on the same tick as the hit, clearing returning.
   The unique eight-thread cut survives on the ordinary burst clock. */
function moraRiposte(a,g,q){
 const t=(31-g.burst)/120,player=solarOrigin();
 const v=g.state==='battle'&&moraWarning(g);
 if(v?.high&&!v.passed&&v.until<72){
    const braced=g.cut&&g.cut+Math.max(0,Math.ceil(v.until))<=41;
    edgeGuard(a,player.x,player.y,player.z,.931,ss(72,31,v.until)*(braced?1:.49),v.ready&&!braced);
 }
 if(g.state==='battle'&&moraVerse[moraFigure(g)]&&!g.inv&&P.state==='air'){
    const row=moraVerse[moraFigure(g)];
    for(let j=0;j<row.length;j++){
       const wave=moraWave(g,j);
       if(wave.high||!wave.passed||wave.until< -39)continue;
       const u=ss(38,0,-wave.until);
       for(const dir of [-1,1]){
          const start=moraLocal(P);
          const p=moraPoint(start.x+.17*dir,start.y+.124,start.v);
          const t=moraPoint(start.x+dir*(2.32-1.2*u),start.y+.193+.623*u,start.v+.313);
          a.lines.line(p.x,p.y,p.z,t.x,t.y,t.z,.092*u,0,0xffda63,u);
          a.shine.dot(p.x,p.y,p.z,2.19,0xffcd52,u*.741);
       }
    }
 }
 if(g.flinch>0){
    edgeBlow(a,player.x,player.y,player.z,(49-g.flinch)/120,.73,edgeRose,-.441,false);
 }
 const riposte=g.last===8,cleave=g.last===21;
 if(!g.last||(!g.burst&&!(riposte&&g.state==='open'&&g.age<63)))return;
 const age=g.burst?t:g.age/120;
 if(riposte){
    const from=g.returning||player;
    edgeBlow(a,from.x,from.y,from.z,age,1.024,edgePearl,.536);
    const time=age*5.63;
    const at=u=>{
       const f=ss(0,1,u);
       return {x:lerp(from.x,q.x,f),y:lerp(from.y,q.y,f)+1.393*moraFlourish(f),
          z:lerp(from.z,q.z,f)};
    };
    for(const d of [-1,1]){
       let prev;
       for(let i=0;i<=13;i++){
          const u=i/13,k=time-.571*u;
          if(k<0||k>1)continue;
          const b=at(k),r=.453*moraFlourish(k)*d;
          const dx=r*Math.cos(k*7.71),dy=r*Math.sin(k*7.71);
          const p=[b.x+dx*moraC,b.y+dy,b.z+dx*moraS];
          if(prev)a.lines.line(...prev,...p,.134*(1-u),.082*(1-u),d>0?0x97ffff:0xffe56a,1);
          prev=p;
       }
    }
    const m=at(time);
    a.shine.dot(m.x,m.y,m.z,6.32,0x85ffff,moraFlourish(time));
    edgeBlow(a,q.x,q.y,q.z,age-.142,1.763,edgePearl,-.537);
 }else{
    const s=cleave?1.366:g.last>=5?1.092:.656;
    edgeBlow(a,q.x-.38*moraS,q.y,q.z+.38*moraC,age,s,edgeGold,cleave?-.92:.4,cleave);
 }
}
