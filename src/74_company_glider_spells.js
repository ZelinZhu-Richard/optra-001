/* Each effect shares the two existing world-space brush batches.
   Blades use collision samples. The garden samples the local grade
   and column height follows the point where the sail was opened. */
function crewPetrelWhirl(fx,e,n,fade){
 const {paint,add}=fx;
 const jade=0x38ffbd,blue=0x0083a6,ice=0xc4ffeb;
 const t=n/120,burst=n%93;
 const height=1.18+ss(0,109,n)*14.13;
 const tier=fx.level?4:3;
 const ring=ss(0,77,burst)*e.r;
 const opacity=ss(83,9,burst)*fade;
 crewArc3D(paint,e,Math.max(0,ring-.073),ring,ice,.77*opacity,t,Math.PI,e.base-e.y+.08,39,.046);
 crewArc3D(add,e,Math.max(0,ring-.773),ring+.06,jade,.49*opacity,t,Math.PI,e.base-e.y+.08,39,.046,4);
 // Helical ribbons narrow at the throat and open again above it.
 for(let j=0;j<tier;j++){
    const phase=t*3.347+j*TAU/tier;
    const start=(n/181+j*.119)%1;
    let before,right,alpha;
    const count=fx.level?33:21;
    for(let k=0;k<=count;k++){
       const u=k/count;
       const y=e.base+height*u;
       const angle=phase-8.871*u;
       const r=1.63+2.91*(u-.421)**2+.236*Math.sin(j*4.7+u*9.19+t*1.468)+.537*ss(87,0,n);
       const strength=ss(.013,.207,u)*ss(1,.651,u)*fade;
       const l=crewPolar(e,angle,r,y-e.y);
       const w=.108+.851*(.5+.5*Math.sin(9.612*(u-start)+j*1.571));
       const o=crewPolar(l,angle,.171*w,-.433*w);
       if(before){
          paint.band(right,before,l,o,j%2?blue:jade,alpha*.449,4,strength*.406,u-.032,u);
          add.band(right,before,l,o,j%2?jade:ice,alpha*.237,4,strength*.218,u-.032,u);
          paint.dash(before,l,j%2?.021:.028,ice,alpha*.619,strength*.619);
       }
       before=l;right=o;alpha=strength;
    }
 }
 const count=fx.level?38:19;
 for(let j=0;j<count;j++){
    const u=(j*.619+t*(.514+.087*(j%4)))%1;
    const k=TAU*.359*j+t*2.73+.423*u;
    const r=1.439+(j%7)*.527+u*u;
    const bend=.179*Math.sin(k);
    const p=crewPolar(e,k,r,e.base-e.y+u*height);
    const end=crewPolar(e,k+.139,r+.031,p.y-e.y+.636+bend);
    const strength=ss(.02,.136,u)*ss(.98,.637,u)*fade;
    if(j%3===0){
       const side=crewPolar(p,k,.113,.113);
       const other=crewPolar(p,k+Math.PI,.131,.217);
       paint.face(p,side,end,ice,strength*.917);
       paint.face(p,other,end,jade,strength*.86);
    }else paint.dash(p,end,.017,ice,.037*strength,.719*strength);
    add.card(end,.173,.237,jade,.331*strength);
 }
}
function crewCrimsonBlades(fx,e,n){
 const {paint,add}=fx;
 const fire=0xff4821,gold=0xffb630;
 for(const b of e.blades){
    const path=b.trail,last=path.length-1;
    if(last<1)continue;
    const life=ss(last+26,last+3,n),x=b.side;
    const h=x>0?fire:gold;
    for(let j=Math.max(1,last-33);j<=last;j++){
       const s=path[j-1],p=path[j],u=ss(36,0,n-j);
       if(u<.002)continue;
       const distance=.017+.171*u;
       paint.dash(s,p,distance,h,u*.773);
       paint.dash(s,p,distance*.37,crewShine,u*.967);
       add.dash(s,p,distance*1.646,h,u*.574);
       if(j%3===0){
          const r=crewPolar(s,e.yaw+j*.72,.157+(1-u)*.64,(1-u)*x*.823);
          paint.card(r,.037,.147,gold,u,1,j*.313);
          add.card(r,.319,.317,h,u*.541);
       }
    }
    const center=b.point;
    const d=crewVec(center).sub(path[last-1]).normalize();
    const axis=crewV(d.z,0,-d.x).normalize(),up=axis.clone().cross(d);
    const angle=x*(n*.174+.23),r=1.36*(.79+.217*Math.sin(n*.093));
    const tangent=axis.multiplyScalar(Math.cos(angle)).addScaledVector(up,Math.sin(angle));
    const blade=(f,w)=>crewVec(center).addScaledVector(d,f*r).addScaledVector(tangent,w*r);
    let before,edge;
    for(let j=0;j<=18;j++){
       const u=j/18,k=1.31*(u*2-1),span=Math.sin(Math.PI*u);
       const a=blade(Math.cos(k)*.839-.513,Math.sin(k));
       const o=blade(Math.cos(k)*.839-.513-span*.479,Math.sin(k));
       if(j){
          paint.band(edge,before,a,o,h,life,4,life,(j-1)/18,u);
          paint.dash(before,a,.037,crewFoil,life);
          add.dash(before,a,.163,h,life*.591);
       }
       edge=o;before=a;
    }
    add.card(center,1.361,1.37,h,life*.482);
 }
 const cross=ss(0,3,n-e.flight+3)*ss(24,3,n-e.flight);
 if(cross&&e.blades.every(b=>!b.stopped)){
    for(const turn of [-.76,.76]){
       paint.card(e.aim,.057,1.617*cross,crewFoil,cross,1,turn);
       add.card(e.aim,.731,2.736*cross,fire,.659*cross,2,turn);
    }
    add.card(e.aim,1.099,1.272,crewFoil,cross,5,n*.014);
 }
}

function crewLilyField(fx,e,n,fade){
 const {paint,add}=fx;
 const pink=0xff9ad7,berry=0xc84486,pond=0x195a9d,mint=0x6cffeb,foam=0xffefa5;
 const age=n-e.delay;
 const height=e.origin.y+e.origin.height*1.037-e.y;
 if(age<0){
    const u=n/e.delay;
    for(let i=0;i<9;i++){
       const a=i*TAU/9+u*1.524;
       const p=crewPolar(e,a,(1-u)*1.136+.173,height*(1-u*u));
       const tip=crewPolar(p,a+.176,.098,.41);
       paint.dash(p,tip,.086,i%2?pink:foam,fade,0);
       add.card(p,.351,.399,mint,fade*.64);
    }
    return;
 }
 const cycle=age%114,t=n/120,bloom=ss(0,77,age)*fade;
 const ring=age>421?0:ss(0,76,cycle)*e.r;
 const flash=age>421?0:ss(96,24,cycle)*fade;
 const ground=.093;
 crewMarkArc(fx,paint,e,e.r-.071,e.r,foam,.83*bloom,t,Math.PI,ground,57);
 crewMarkArc(fx,add,e,e.r-.652,e.r,mint,.413*bloom,t,Math.PI,ground+.02,57,4);
 if(ring>.001){
    crewMarkArc(fx,paint,e,ring-.11,ring,foam,.741*flash,t,Math.PI,.132,41);
    crewMarkArc(fx,add,e,ring-.778,ring,mint,.58*flash,t,Math.PI,.154,41,4);
 }
 const petals=12;
 for(let j=0;j<petals;j++){
    const turn=j*TAU/petals+.041*Math.sin(t*1.57+j);
    const r=(j%2?7.972:5.676)*(.116+.884*bloom);
    const color=j%2?pink:mint;
    const spine=crewDeckAt(fx,e,turn,r*.44,.119+.179*flash);
    const root=crewDeckAt(fx,e,turn,.416,.094);
    const tip=crewDeckAt(fx,e,turn,r,.16+.328*(1-bloom)+.261*flash);
    for(const d of [-1,1]){
       const l=crewDeckAt(fx,e,turn+d*.263,r*.57,.081);
       const edge=crewDeckAt(fx,e,turn+d*.166,r*.839,.089);
       paint.face(root,spine,l,pond,.321*fade);
       paint.face(l,spine,edge,j%2?berry:pond,.334*fade);
       paint.face(spine,tip,edge,color,.387*fade);
       paint.dash(l,edge,.032,color,fade*.63);
       paint.dash(edge,tip,.027,color,fade*.72);
    }
    add.dash(spine,tip,.147,color,.174*bloom,.367*bloom);
    // The tips follow the local steps and never swing into the sky.
    if(j%2){
       const size=(.46+.213*flash)*bloom;
       for(let k=0;k<6;k++){
          const yaw=turn+k*TAU/6+t*.564;
          const bud=crewPolar(tip,yaw,size,.927*size);
          const left=crewPolar(tip,yaw-.474,size*.77,.28*size);
          const right=crewPolar(tip,yaw+.474,size*.77,.28*size);
          paint.face(tip,left,bud,k%2?pink:crewShine,bloom*.921);
          paint.face(tip,bud,right,k%2?foam:pink,bloom*.884);
       }
       add.card(tip,1.24,1.33,pink,bloom*.566);
    }
    for(let k=0;k<(fx.level?4:2);k++){
       const u=(n/192+j*.747+k*.331)%1;
       const drop=crewPolar(e,turn+.091*k+u*.119,r*(.227+.697*k/3),3.611*(1-u)+.211);
       const strength=Math.sin(u*Math.PI)*bloom;
       paint.card(drop,.041,.147,color,strength*.746,1,u*.456);
       add.card(drop,.273,.329,color,strength*.363);
    }
 }
}
function crewEchoMoth(fx,center,size,turn,beat,intensity){
 const {paint,add}=fx;
 for(const side of [-1,1]){
    const d=turn+side*(.292+Math.cos(beat)*.296);
    const right=paint.across.clone().multiplyScalar(size*side*Math.cos(d));
    right.addScaledVector(paint.up,side*size*Math.sin(d));
    const p=(x,y)=>crewVec(center).addScaledVector(right,x).addScaledVector(paint.up,size*y);
    const tip=p(1.12,.79),edge=p(.896,-.153),foot=p(.57,-.837),rim=p(.073,-.464);
    paint.face(center,tip,edge,0xb480ff,intensity);
    paint.face(center,edge,foot,0x6044ad,intensity);
    paint.face(center,foot,rim,crewGold,intensity);
    paint.dash(tip,edge,.022,crewFoil,intensity);
    paint.dash(edge,foot,.026,crewGold,intensity);
    add.card(p(.688,.221),.551*size,.518*size,0xffde89,intensity*.911);
 }
 add.card(center,size*1.768,size*1.932,0xba66ff,intensity*.396);
}
function crewMothDance(fx,q,e,n,fade){
 const {paint,add}=fx;
 const a=crewLead(q),t=n/120;
 const gold=0xffd35b,ink=0xac64ff;
 const active=ss(470,418,n)*fade;
 const glow=ss(126,32,n);
 if(active&&e.left){
    for(let k=0;k<e.left;k++){
       const turn=TAU*k/3+t*2.717;
       const tip=crewPolar(a,turn,1.364+.156*Math.cos(t*4.16+k),a.height*.685+.248*Math.sin(t*2.87+k));
       crewEchoMoth(fx,tip,.191,.081*Math.sin(t*5.66+k),t*13.71+k,active);
    }
    const r=1.583+.921*glow;
    crewArc3D(paint,a,r-.021,r,gold,.69*active,0,Math.PI,.287,36,.067);
    for(let j=0;j<12;j++){
       const angle=j*TAU/12;
       const u=crewPolar(a,angle,r-.052,.287);
       const l=crewPolar(a,angle,r-(j%3?.133:.367),.287);
       paint.dash(u,l,.033,gold,active*.712);
    }
    if(glow){
       const angle=(Math.floor(n/7)+ss(4,7,n%7))*TAU/12;
       const p=crewPolar(a,angle,r*.91,.269);
       const base=crewV(a.x,a.y+.269,a.z);
       paint.dash(base,p,.041,crewFoil,fade*glow);
       add.dash(base,p,.148,ink,.511*glow);
    }
 }
 for(const [k,m] of e.marks.entries()){
    const age=q.t-m.at;
    if(age>121)continue;
    const o=crewFind(q,m.id);
    if(m.hit){
       if(!m.end)continue;
       const p=m.end;
       const life=ss(120,81,age);
       const h=m.swap?gold:ink;
       const s=ss(79,115,age);
       for(let j=0;j<7;j++){
          const angle=j*TAU/7+.22*s+k;
          const tip=crewPolar(p,angle,(.11+1.867*s),Math.cos(j*1.98)*s*1.413);
          paint.dash(p,tip,.047,h,.126,life);
          add.dash(p,tip,.148,h,life*.57,.129*life);
       }
       paint.card(p,1.47*life,.917*life,crewShine,life,5,k*.582);
       add.card(p,1.11,1.217,h,.819*life);
       continue;
    }
    if(!o)continue;
    const angle=t*4.37+2.094*k;
    const u=age/79;
    const p=crewPolar(o,angle,(1-u**4)*1.637,.674*o.height+(1-u)*1.567);
    const col=crewRole(a)!==m.role?gold:ink;
    const r=.46*ss(0,.231,u);
    crewEchoMoth(fx,p,.248,.463*Math.sin(angle),n*.127,1);
    let prev;
    for(let j=0;j<20;j++){
       const z=j/19*TAU*(1-u);
       const v=p.clone().addScaledVector(paint.up,r*Math.cos(z)).addScaledVector(paint.across,r*Math.sin(z));
       if(prev)paint.dash(prev,v,.026,col,.94);
       prev=v;
    }
    add.card(p,.544,.639,col,.714);
 }
}
