/* Three physical warnings share the roof's two material coordinates.
   The strand lies across every rib, the spark traces a spiral, the
   two blues fold into blades. No emitter remembers the previous frame. */
function vermThreats(parent){
 const root=new THREE.Group();parent.add(root);
 const ink=chaseInk(root,23,1008),light=chaseGlows(root,24,252),a={},b={},c={},p={},q={},petal={};
 const cream=0xfff3c4,hot=0xffaa1d,rose=0xff1323,ice=0x6fffff,tide=0x3273ff,mint=0x19ffbd;
 const bar=(a,b,w,h,color,alpha,fade=alpha)=>ink.line(a.x,a.y,a.z,b.x,b.y,b.z,w,h,color,alpha,fade);
 const dot=(p,w,t,k)=>light.dot(p.x,p.y,p.z,w,t,k);
 let bed,d,g,t,charge;
 function here(v,u,z,h){return lineSpot(bed,u,z,h,v);}
 function wheel(at,v,h,r,w,col,alpha,start=0,end=TAU,n=38){
    for(let i=0;i<=n;i++){
       const u=lerp(start,end,i/n);
       here(i%2?a:b,at,v+r*Math.cos(u),h+r*Math.sin(u));
       if(i)bar(a,b,w,w,col,alpha);
    }
 }
 function knot(u,v,h,w,col,alpha,spin=0,n=2){
    here(c,u,v,h);
    for(let i=0;i<2*n;i++){
       const l=spin+i*Math.PI/n,len=i%n===0?w:w*.661;
       here(petal,u,v+Math.sin(l)*len,h+Math.cos(l)*len);
       bar(c,petal,.143*w,0,col,alpha);
    }
 }
 function catchLine(){
    // A sash tied in nine loose bows. It drops away from underneath
    // the courier before the camera follows them into the next bank.
    const k=d.phase==='rise'?ss(144,201,d.cue):1;
    if(!k||d.phase==='gather'||d.phase==='finish')return;
    const u=lineLimit(d),alpha=.82*k;
    for(let i=0;i<=32;i++){
       const v=(i-16)*.326,h=.089+k*(.27*(v/5.24)**4+.091*Math.cos(i*.784+t*3.172));
       here(i%2?a:b,u,v,h);
       if(i)bar(a,b,.042,.042,i%4<2?cream:hot,alpha);
       if(i%4===0){
          knot(u,v,h,.164,cream,k);
          dot(c,.84,hot,.446*k);
       }
    }
    for(const s of [-1,1]){
       const v=4.93*s;
       here(a,u,v,0);here(b,u,v,.747*k);
       bar(a,b,.051,.023,hot,alpha);
       knot(u,v,.789*k,.34,hot,alpha,Math.PI*.25);
       dot(c,1.74,hot,alpha);
    }
 }
 function spark(){
    const reply=d.phase==='return',wind=d.phase==='charge',v=d.lane;
    const u=d.at,h=wind?1.57+charge*1.707:d.up;
    const f=wind?.53+.47*charge:1;
    const yes=!reply&&lineTurnChance(d),held=!reply&&lineGuard(d);
    const white=reply?0xd4fffd:cream,sun=reply?mint:hot,outer=reply?tide:0xff5512;
    const reach=reply?u-d.turnU:g.at-u;
    const trail=wind?0:Math.min(reach,reply?7:5.1);
    const k=.5+.5*Math.sin(t*9.03);
    // Two traces of the same path wind around one another. Keep the
    // contact point clear of their widening tails.
    for(let i=0;i<3;i++){
       const s=i===1?1:-1;
       if(trail<=.028)break;
       for(let j=0;j<=16;j++){
          const q=j/16,m=1-q,da=trail*q*(reply?-1:1);
          const r=i===0?0:(.19+.639*q)*s;
          const z=t*(CALM?3:12)+q*8;
          const y=reply?lerp(h,d.turnH-.367,q*q):1.032+2.362*ss(0,1,1-(g.at-u-da)*.157);
          here(j%2?a:b,u+da,v+r*Math.sin(z),y+r*Math.cos(z));
          if(j){
             const width=i?.038:.193;
             bar(a,b,width*(m+.043),width*m,i?white:outer,.787*(1-q*q));
          }
          if(!i&&j%3===0)dot(j%2?a:b,2.91*m,sun,.76*m);
       }
    }
    here(p,u,v,h);
    dot(p,(reply?5.77:4.73)*f,outer,reply?1.33:1.14);
    dot(p,2.936*f,sun,1.62);
    dot(p,1.724*f,white,1.43);
    wheel(u,v,h,.349*f,.207*f,sun,.983);
    wheel(u,v,h,.147*f,.164*f,white,.991);
    knot(u-.037,v,h,(.712+k*.411)*f,white,.974,t*.661,3);
    if(!reply){
       const size=ss(.092,1.31,lineReadyTime(d)),r=.832+size*1.419;
       const focus=yes||held;
       const color=held?mint:yes?cream:hot;
       // The larger four piece ring closes at the fan window. It is
       // broken at the axes to tell it apart from a wing in silhouette.
       for(let i=0;i<4;i++){
          const j=i*Math.PI*.5;
          wheel(u-.017,v,h,r,focus?.058:.034,color,.97,j+.155,j+1.416,11);
          knot(u,v+Math.cos(j)*r,h+Math.sin(j)*r,focus?.335:.169,color,.997,Math.PI*.25);
       }
       if(focus)dot(p,6.53,color,.732);
    }
 }
 function thread(){
    const u=d.at,h=d.phase==='charge'?.185+charge*.141:.201;
    const k=d.phase==='charge'?ss(0,.34,charge):1;
    for(let ribbon=0;ribbon<3;ribbon++){
       for(let j=0;j<=40;j++){
          const v=(j-20)*.261;
          const arc=.041+.152*Math.sin(t*8.91+v*2.31+ribbon*2.094);
          const z=u+(ribbon===0?0:.127+ribbon*.175+arc);
          const w=ribbon?.053:.174;
          here(j%2?a:b,z,v,h+arc*.883);
          if(j){
             bar(a,b,w,w,ribbon?0xff831e:rose,k*.956);
             if(!ribbon)bar(a,b,.044,.044,0xfff9dd,k);
          }
          if(j%2===0&&!ribbon){
             dot(j%2?a:b,2.163,rose,k);
             if(j%4===0)knot(z-.069,v,h+arc,.323,cream,k,t*1.42);
          }
       }
    }
    for(let j=0;j<28;j++){
       const n=(j*.618034+t*.911)%1,v=Math.sin(j*2.323)*4.981;
       const height=h+.027+Math.sin(Math.PI*n)*(.374+.336*Math.sin(j*2.12));
       here(a,u+n*2.417,v,height);
       here(b,u+n*2.417+.52,v+.094,height+.057);
       bar(a,b,.046*(1-n),0,0xffc973,k*(1-n));
    }
 }
 function slice(){
    const half=d.move==='split',r=half?(trainWide+.73)*.5:2.084;
    let lo=half&&d.lane<0?-trainWide:half?-.73:d.lane-r;
    let hi=half&&d.lane<0?.73:half?trainWide:d.lane+r;
    lo=Math.max(-trainWide,lo);hi=Math.min(trainWide,hi);
    const u=d.at,wind=d.phase==='charge',scale=wind?ss(0,1,charge):1;
    const drop=.23+3.91*scale;
    // Small run of tall combs with a shared, scalloped leading edge.
    // The tips are translucent so the courier stays visible at contact.
    for(let j=0;j<=36;j++){
       const f=j/36,v=lerp(lo,hi,f),z=Math.sin(f*Math.PI);
       const tip=drop*(.58+.406*z+.073*Math.cos(f*TAU*5+t*3));
       const x=u+.663*(1-z);
       here(a,u,v,.061);here(b,x+.75,v,tip);
       const alt=(j>>2)%2===0,edge=!j||j===36;
       bar(a,b,(hi-lo)*.017,(hi-lo)*.013,alt?tide:0x7748f2,.912*scale,.189*scale);
       if(edge||!(j%3)){
          bar(a,b,edge?.071:.041,edge?.04:.009,ice,.951*scale,.731*scale);
          dot(a,2.515,tide,.982*scale);dot(b,1.757,ice,.581*scale);
          if(edge){
             here(c,u+2.81,v,tip*.486);
             bar(a,c,.061,.007,ice,.98*scale,.31*scale);
          }
       }
       if(j){
          bar(b,p,.057,.059,ice,.82*scale);
          bar(a,q,.093,.093,ice,.978*scale);
       }
       p.x=b.x;p.y=b.y;p.z=b.z;q.x=a.x;q.y=a.y;q.z=a.z;
    }
    const v=(lo+hi)*.5;
    wheel(u+.091,v,1.53,.816*scale,.111,0x291967,.823*scale);
    wheel(u+.09,v,1.53,.707*scale,.052,ice,.974*scale);
    knot(u+.072,v,1.53,.638*scale,ice,.941*scale,t*2.69);
    dot(c,3.731,ice,.64*scale);
 }

 function flare(u,v,h,f,pulses,col,tail,scale=1){
    for(let i=0;i<pulses;i++){
       const seed=hash2(i,22),angle=i*2.39996;
       const r=(.536+.832*seed)*(1-(1-f)**3)*scale,dv=Math.sin(angle),dh=Math.cos(angle);
       const life=sat((1-f)*2.17),slip=1.2*hash2(11,i)-.6;
       here(a,u+slip*r,v+r*dv,h+r*dh-f*f*.682);
       here(b,u+slip*r*.667,v+r*dv*.667,h+r*dh*.667-f*f*.682);
       bar(a,b,.037*life,0,i%2?cream:tail,.932*life,.135*life);
       if(i%3===0)dot(a,.911,col,life);
    }
 }
 function sweep(){
    const f=fanGesture(d);
    if(f>.04){
       for(let j=0;j<=30;j++){
          const v=(j-15)/15,k=1-v*v,a0=v*1.4;
          const x=d.u+.693+1.56*Math.cos(a0)*f;
          const y=d.height+.92+.81*(1-d.fan/68)*k+.17*v;
          const z=d.v+3.061*Math.sin(a0)*f;
          here(j%2?a:b,x,z,y);
          if(j){
             const w=.122*f*k;
             bar(a,b,w,w,ice,f*.618);
             bar(a,b,w*.32,w*.32,cream,f);
          }
          if(!(j%4))dot(j%2?a:b,1.32,ice,k*f*.616);
       }
    }
    if(d.shine){
       const z=1-d.shine/(d.arm?61:42);
       flare(d.turnU,d.turnV,d.turnH,z,CALM?8:49,mint,hot,3.435);
       if(z<.797)wheel(d.turnU,d.turnV,d.turnH,.163+z*3.718,.069,cream,.816*(1-z));
    }
    if(d.flash>0){
       const lit=d.hits>=lineNeed(d),z=1-d.flash/(lit?133:51);
       flare(g.at-.693,0,2.631,z,CALM?8:lit?93:36,lit?hot:mint,lit?hot:ice,lit?7.83:4.531);
       here(c,g.at-1.22,0,2.28);
       dot(c,10.4,lit?hot:ice,(1-z)*1.843);
    }
    if(d.thud>0)flare(d.u,d.v,d.height+1,1-d.thud/64,24,rose,0xff6068,3.335);
 }
 function mend(){
    const f=1-d.cue/198;
    for(let j=0;j<2;j++){
       for(let i=0;i<=30;i++){
          const q=i/30,k=Math.sin(Math.PI*q),angle=t*6+q*7.664+j*Math.PI,r=.761+q*1.318;
          const u=d.u+r*Math.cos(angle),v=d.v+r*Math.sin(angle);
          here(i%2?a:b,u,v,d.height+.923+3.72*q);
          if(i)bar(a,b,.157*k,.148*k,j?hot:cream,k*.848);
          if(i%5===1)dot(i%2?a:b,1.89,hot,k);
       }
    }
    flare(d.u,d.v,d.height+.63,f,34,hot,cream,3.44);
 }
 return (now,shift)=>{
    root.visible=!!shift;
    if(!shift)return;
    bed=now;d=shift;g=lineGates[d.stage];t=d.tick*STEP;
    charge=d.phase==='charge'?1-d.cue/d.start:0;
    ink.clear();light.clear();
    catchLine();
    if(d.phase==='charge'||d.phase==='cast'||d.phase==='return'){
       if(d.move==='spark')spark();
       else if(d.move==='thread')thread();
       else slice();
    }
    if(d.phase==='rescue')mend();
    else if(d.phase!=='finish')sweep();
    ink.finish();light.finish();
 };
}
