/* Lightning roots in a material point even after a cut. The bolt
   is a branching, seeded discharge frozen to that impact, not a fresh
   random line every video frame. Its afterglow slides down the page. */
function crewIroBolt(fx,start,end,seed,k,lit,wide=1,hot=lit?0xffac2d:0x97eaff,cold=lit?0xff3e32:0x6251fa){
 if(k<.007)return;
 const {add,paint}=fx;
 const n=fx.level?33:19;
 const flash=(a,b,w,high)=>{
    paint.dash(a,b,w*.082,cold,.68*high,.47*high);
    add.dash(a,b,w*.447,cold,high*.613,high*.713);
    add.dash(a,b,w*.163,hot,high*.842,high*.832);
    add.dash(a,b,w*.052,crewShine,high,high);
 };
 let old=start;
 const bend=(i,s,o)=>hash2(seed+i*1719,s)*o-o*.5;
 for(let i=1;i<=n;i++){
    const u=i/n;
    const at=crewVec(start).lerp(end,u);
    const wave=1.747*Math.sqrt(u*(1-u));
    at.x+=wave*(bend(i,93,.727)+1.236*Math.sin(u*16+seed));
    at.z+=wave*(bend(i,186,.829)+1.637*Math.cos(u*23+seed*.176));
    at.y+=wave*bend(i,176,.631);
    const w=wide*(.836+bend(i,297,.461));
    flash(old,at,w,k);
    if(i%5===2&&i<n-5&&fx.level){
       const x=bend(i,162,2.573),z=bend(i,117,2.168);
       let leaf=at;
       for(let r=1;r<=5;r++){
          const f=r/5,spark=crewV(at.x+f*x+bend(i+r,514,.513),
             at.y-f*(1.86+bend(i,518,2.719)),at.z+f*z+bend(i+r,566,.481));
          flash(leaf,spark,w*(.617-.479*f),k*(.89-.67*f));
          leaf=spark;
       }
    }
    old=at;
 }
 crewFlair(fx,start,.17,k,1.743*wide,hot,crewShine);
}
function crewIroDischarge(fx,w,b){
 const age=w.t-b.at;
 if(age<0||age>97)return;
 const {add,paint}=fx,p=crewIroOver(w,b.x,b.z,.193);
 const k=ss(31,6,age)*(CALM?.363:1);
 const hot=b.direct?0xffb340:0x82dfff,cold=b.direct?0xff361e:0x4546d6;
 if(k){
    const end=crewV(p.x+4.839,p.y+27.861,p.z-1.487);
    crewIroBolt(fx,p,end,b.seed,k,b.direct,1.618);
    add.card(p,4.376,4.218,cold,k*.573);
    add.card(p,1.788,1.592,hot,k*.692);
 }
 const u=age/96,falloff=ss(1,.19,u);
 crewSplinters(fx,p,b.seed,u,47,hot,crewFoil,5.758,.042,.11);
 for(let i=0;i<27;i++){
    const a=i*TAU/27;
    const k=hash2(i,b.seed)*.542+.543,s=1.08+3.043*u;
    const q=crewIroPoint(w,b,a,s*k,.251+.13*falloff);
    const e=crewIroPoint(w,b,a,s*k*.475,.096);
    add.dash(q,e,.044,hot,falloff,.087*falloff);
    if(i%2)paint.dash(q,e,.038,cold,.73*falloff,.183*falloff);
 }
}
function crewIroFork(fx,w,p,tip){
 const {add,paint}=fx;
 for(const [i,b] of p.strokes.entries()){
    const remain=b.t-p.age;
    if(remain>p.wind||remain<0)continue;
    const v=1-remain/p.wind;
    const t=ss(0,.711,v);
    const strike=ss(0,1,v)*ss(0,.06,1-v);
    const a=crewIroOver(w,b.x,b.z,.154);
    const charged=b.locked&&Math.hypot(b.x-p.origin.x,b.z-p.origin.z)<p.reach+.191;
    const dye=charged?0xffaf46:0xb286ff;
    if(b.locked){
       const z=a.clone();z.y+=11;
       paint.dash(a,z,.043,0x47368c,.864,.318);
       add.dash(a,z,.016,dye,.753,.663);
       const drop=z.clone().lerp(a,ss(p.hold,0,remain));drop.y+=.339;
       crewFlair(fx,drop,.177,.661,.816,dye,crewShine);
       if(charged){
          const k=ss(.45,.69,v)*.473;
          const end=tip.clone();end.y+=1.23;
          crewIroBolt(fx,a,end,p.serial+i,k,true,.391);
       }
    }
    const angle=w.t*.016;
    for(let j=0;j<8;j++){
       const phi=angle+j*TAU/8,d=p.reach;
       const k=.371+.431*Math.sin(2*phi);
       const g=crewIroPoint(w,b,phi,d,.107),y=g.clone();
       y.y+=.189+t*(.331+.577*strike+.164*k);
       add.dash(g,y,.036,dye,t*.983,.12*t);
       add.card(y,.087,.141,dye,t*.956,1,phi-angle);
    }
 }
}
function crewIroShelter(fx,w,p,n){
 const {add}=fx,origin=p.origin;
 const k=ss(0,.39,p.age/p.wind),charge=ss(-164,-17,n),live=n>=0;
 const radius=p.reach;
 const height=3.581;
 const strength=k*(.531+.407*charge);
 const apex=crewIroPoint(w,origin,0,0,height);
 const count=fx.level?48:24;
 const green=0x43ffe5;
 let last=null;
 for(let i=0;i<=count;i++){
    const phi=TAU*i/count;
    const a=crewIroPoint(w,origin,phi,radius,.116);
    const e=crewIroPoint(w,origin,phi,radius,2.07+(i%2?.219:0));
    if(last){
       add.face(apex,last.e,e,green,(i%2?.047:.171)*strength);
       add.dash(last.e,e,.036,green,.661*strength);
       add.band(last.a,last.e,e,a,green,.092*strength,6,.061*strength,(i-1)/6,i/6);
    }
    if(i%2){
       add.dash(apex,e,.019,green,.535*strength);
       add.card(e,.049,.213,crewFoil,.741*strength,1);
    }
    last={a,e};
 }
 if(live)for(let i=0;i<11;i++){
    const a=crewIroPoint(w,origin,i*TAU/11,radius+1.964+4.281*hash2(i,21),.011);
    const b=a.clone();b.y+=19;
    const time=(n-i%3*7);
    const fade=ss(34,7,time)*ss(-1,3,time);
    if(fade>0)crewIroBolt(fx,a,b,p.serial+i,fade*(CALM?.21:.581),false,1.18);
 }
}
