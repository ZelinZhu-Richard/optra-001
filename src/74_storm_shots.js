/* Threadbow. In a replay the curve of every filament is evaluated at
   its own earlier instant, including the sway of its moving endpoint. */
function stormArrows(q,r,t,sheet,glow){
 const mark=cordAt(r,q.section),p=q.p;
 if(!q.between&&!q.outcome){
    const a=.445+t*.651,rad=2.68+q.hit*2.9;
    for(let j=0;j<4;j++){
       const v=a+j*Math.PI*.5;
       const f=rad+.463+.12*Math.sin(t*6.);
       const x=mark.x+f*Math.cos(v),y=mark.y+f*Math.sin(v),z=mark.z+1.478;
       sheet.star(x,y,z,.153,.41,0xffedb2,.952,v);
       sheet.circle(mark.x,mark.y,z,rad,.048,0xffed93,.87,v+.23,v+1.36,9);
    }
 }
 const pos={},knot={},bent={};
 for(const b of q.bolts){
    const s=b.heavy;
    const thickness=s?.237:.116;
    const span=Math.min(t-b.start,s?.177:.137);
    const sample=(u,v)=>{
       const when=t-span*u;
       const end=cordAt(ravelPose(when,b.section,0,bent),b.section,knot);
       threadPosition(b,end,when,v);
    };
    sheet.trail(sample,16,thickness*2.18,s?0xff9821:0x1ca9ac,s?.66:.36);
    sheet.trail(sample,16,thickness,s?0xffdd51:0x6ff3ed,1);
    sheet.trail(sample,16,thickness*.41,0xffffff,1);
    threadPosition(b,mark,t,pos);
    const {x,y,z}=pos;
    glow.dot(x,y,z,s?8.45:4.31,s?0xffbe35:0x57e5f7,s?.97:.78);
    sheet.star(x,y,z,thickness*1.34,s?1.51:.569,s?0xffb62e:0x31f2fc,1,Math.PI/2+t*6.,4);
    sheet.star(x,y,z+.07,thickness*.94,s?1.29:.465,0xfffedc,1,Math.PI/2+t*6.);
    if(s){
       for(const side of [-1,1])sheet.trail((u,v)=>{
          sample(u,v);
          const wave=side*Math.sin(u*Math.PI)*.547;
          v.x+=Math.cos(12.4*u+t*24)*wave;
          v.y+=Math.sin(12.4*u+t*24)*wave;
       },22,.096,side===1?0xfff686:0xff9326,.93);
    }
 }
 if(p.bow>.022&&q.outcome!=='lost'){
    const hand=threadOrigin(p,t,CALM);
    glow.dot(hand.x,hand.y,hand.z,1.73+1.4*p.bow,p.bow>.15?0xffed71:0x9dffff,.64);
 }
}
/* Small needles in the air converge on the warning. The real point
   and the mark coincide exactly as the camera flies through them.
   When the bell sends a second pulse, it keeps its own footprint. */
function stormNeedles(q,t,sheet,glow){
 const star=(a)=>{
    if(t<a.begin)return;
    const v=frontPoint(a,t),rem=a.at-t;
    const alpha=ss(0,.12,v.u)*(1-ss(.186,.3,-rem));
    if(alpha<.008)return;
    const {x,y}=v,z=Math.min(v.z,-.17);
    const glowSize=.78+.17*Math.sin(5*t)+.26*(1-ss(.21,.86,rem));
    const angle=Math.PI*.5+.21*Math.sin(3.7*t);
    sheet.star(x,y,z,.518,glowSize*1.315,0x924214,alpha,angle);
    sheet.star(x,y,z+.047,.451,glowSize*1.229,0xffac14,alpha,angle);
    sheet.star(x,y,z+.094,.237,glowSize*1.01,0xffef82,alpha,angle);
    sheet.star(x,y,z+.116,.187,glowSize*.717,0xfffdf1,alpha,angle);
    glow.dot(x,y,z+.182,5.31,0xffbe26,.86*alpha);
    sheet.trail((f,out)=>{
       frontPoint(a,Math.max(a.begin,t-f*.372),out);
       out.z=Math.min(out.z,-.21);
    },16,.109,0xffc62f,.68*alpha);
    for(let j=0;j<5;j++){
       const k=TAU*j/5+2.37*t;
       const n=1.258+.213*Math.sin(j*7.03+t*6.53);
       sheet.star(x+Math.cos(k)*n,y+Math.sin(k)*n,z,.048,.174,0xffe37f,alpha,k);
    }
 };
 for(const a of q.stars)star(a);
 for(const a of q.incoming){
    if(t<a.begin||a.clear||t>a.at+.059)continue;
    const v=frontPoint(a,t),u=v.u;
    const alpha=ss(0,.15,u)*(1-ss(.929,1,u));
    if(alpha<.018)continue;
    const {x,y,z}=v;
    const radial=a.kind==='ring'||a.kind==='iris';
    const curtain=a.kind==='door',pin=a.kind==='dot';
    const count=pin?1:radial?10:curtain?8:9;
    const node=(i,f,out)=>{
       const time=Math.max(a.begin,t-f*(pin?.31:.184));
       frontPoint(a,time,out);
       const k=ss(.134,1,out.u);
       const angle=radial?TAU*i/count+.57*(a.at-time):out.r;
       const l=i-(count-1)*.5;
       const r=k*(pin?0:radial?a.gap:curtain?l*2.82:l*3.57);
       out.x+=r*Math.cos(angle);out.y+=r*Math.sin(angle);
       if(curtain){
          const sign=i%2===0?-1:1;
          out.x-=k*Math.sin(angle)*a.gap*sign;
          out.y+=k*Math.cos(angle)*a.gap*sign;
       }
    };
    const point={},prev={};
    for(let j=0;j<count;j++){
       node(j,0,point);
       const {x,y,z}=point;
       const size=pin?.809:.36;
       const angle=pin?t*4.7:point.r;
       sheet.star(x,y,z,.252*size,size,0xbe1330,alpha,angle);
       sheet.star(x,y,z+.027,.16*size,size*.834,0xffc467,alpha,angle);
       sheet.trail((f,out)=>node(j,f,out),7,pin?.192:.077,0xf42213,alpha*.877);
       sheet.trail((f,out)=>node(j,f,out),7,pin?.084:.041,0xff9942,alpha*.945);
       if(pin)glow.dot(x,y,z,3.74,0xff4728,alpha);
       if(!curtain&&j){
          sheet.line(x,y,z,prev.x,prev.y,prev.z,.04,.04,0xff684d,.49*alpha);
       }
       prev.x=x;prev.y=y;prev.z=z;
    }
    if(u<.21)glow.dot(x,y,z,7.7,0xff6143,alpha*(1-u/.21));
 }
}
/* A deterministic burst of folded stars. Severed clasps cast the
   largest showers of foil. Shorter sparks follow every small stitch. */
function stormSparks(q,t,sheet,glow){
 for(const e of q.marks){
    const f=e.what,age=t-e.t;
    const tear=f==='tear',breaks=f==='part',sweep=f==='roll',nick=f==='nick';
    const hit=f==='split',gain=f==='caught'||f==='perfect';
    const gold=gain||breaks||hit;
    const weak=f==='loose'||f==='release';
    if(f==='thunder'||f==='windup'||weak)continue;
    const span=breaks?1.68:nick?.279:sweep?.467:hit?.93:.718;
    if(age<0||age>=span)continue;
    const k=age/span,alpha=1-ss(.134,1,k);
    const n=breaks?62:nick?6:sweep?11:hit?26:17;
    const base=breaks?12.9:sweep?2.8:hit?7.43:gain?2.87:nick?2.64:3.15;
    const v=base*(1-(1-k)**2.17);
    const shade=tear?0xff4129:gold?0xffcd4d:sweep?0x49e5d8:0x91ffff;
    const z=e.z+((breaks||hit||nick)?2.21:.178);
    if(nick){
       glow.dot(e.x,e.y,z,5.61,0xffbd54,alpha*.821);
       sheet.star(e.x,e.y,z,.146*alpha,2.18*alpha,0xffffcf,alpha,.549+e.id*2.741);
    }else{
       if(!tear)sheet.circle(e.x,e.y,z,v,.046+alpha*(breaks?.204:.043),shade,alpha*.85);
       glow.dot(e.x,e.y,z,base*1.45,shade,alpha*(breaks?.86:.54));
       if(gold)sheet.star(e.x,e.y,z,.24*alpha,base*.506*alpha,0xfffcdf,alpha,.873);
    }
    for(let j=0;j<n;j++){
       const h=hash2(e.id,j),m=hash2(j,e.id+852);
       const angle=TAU*(j+.7*h)/n,dx=Math.cos(angle),dy=Math.sin(angle);
       const w=(.36+.68*m)*v;
       const x=e.x+w*dx,y=e.y+w*dy-k*k*base*.283;
       const v1=z+(h-.25)*v*.867;
       const tint=j%4===0?0xfff7cc:shade;
       const r=alpha*(.03+.04*h)*(breaks?3:nick?1.27:1);
       sheet.line(x,y,v1,x-.241*w*dx,y-.237*w*dy,v1-.063*w,r,r*.167,tint,alpha,alpha*.46);
       if(j%3===1)sheet.star(x,y,v1,r,r*4.78,tint,alpha,angle+k*6.);
    }
 }
}
function stormFX(parent){
 const paper=chaseInk(parent,12,2696),light=chaseGlows(parent,13);
 return (q,r,t,lens)=>{
    paper.clear();light.clear();
    if(lens.combat!==false){
       stormArrows(q,r,t,paper,light);
       stormNeedles(q,t,paper,light);
    }
    if(lens.sparks!==false)stormSparks(q,t,paper,light);
    paper.finish();light.finish();
 };
}
