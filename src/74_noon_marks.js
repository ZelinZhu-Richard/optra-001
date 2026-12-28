/* The stroke is a function of the actual forecast. Red belongs to
   Oriel, teal to Tuck. The white line runs out at impact. The royal
   seal is a paw with four toes and the last digit of the hour below. */
const noonPaint={danger:0xf02b27,lock:0x7c1542,hot:0xff7539,beam:0xffcd51,peak:0xfffae3,
  cold:0x4266e3,cyan:0x46fff3,aqua:0x009ba9,ice:0xdefff7,star:0xffb92f};
function noonDrawDisk(g,f,l,n,s){
 const a=noonPaint,{x,z,r,age}=s;
 const h=Math.max(0,-age),buildup=ss(-s.lock,-.872*s.lock,age);
 const k=ss(s.span+.182,s.span*.61,age)*buildup;
 const t=sat(1+age/s.lock);
 const live=age>=0,bright=h<.21,returned=s.spent&&n.slow>0;
 const hue=returned?a.cyan:live?a.hot:a.danger;
 g.disk(s,r,r,hue,.266*k,.064);
 g.disk(s,r+.146,.386,a.lock,.73*k,.084);
 g.disk(s,r,.21,hue,.97*k,.113);
 g.disk(s,r-.092,.083,a.peak,k,.155,t);
 g.disk(s,r-.431,.063,bright?a.peak:a.beam,.93*k,.124,1,3);
 if(!live){
    g.disk(s,.571+(r-.61)*(1-t),.091,bright?a.ice:a.peak,.94*k,.166);
    g.disk(s,(1-t)*r+.21,.274,a.hot,.51*k,.126);
 }
 const paws=n.move.kind==='paw';
 const v=bright?a.peak:a.beam;
 if(paws){
    for(let i=0;i<4;i++){
       const u=(i-1.5)*.706;
       const p={x:x+Math.sin(u)*1.743,z:z-Math.cos(u)*1.69};
       g.disk(p,.42,.411,v,.76*k,.138);
    }
    g.disk({x,z:z+.51},.978,.966,v,.78*k,.156);
 }else{
    const point={x,y:noonCoast(x,z)+.23,z};
    g.spark(point,.397,v,.93*k,n.time*1.911);
    const spike=1+ss(.02,1,t)*11;
    const base=noonCoast(x,z)+.14;
    const drop=base+Math.max(0,h)*19;
    if(age<0){
       f.line(x,drop,z,x,drop+spike,z,.111,.43,a.hot,k,.01);
       f.line(x,drop,z,x,drop+spike*.56,z,.056,.092,a.peak,k,.27);
       g.spark({x,y:drop,z},.576,a.beam,k,n.time*5.61);
       l.dot(x,drop,z,4.1,a.hot,.625*k);
    }
 }
 if(live){
    const y=noonCoast(x,z),b=ss(0,s.span,age),rise=1+6.38*Math.sin(b*Math.PI);
    l.dot(x,y+.67,z,12.38,hue,.63*k);
    g.disk(s,r*(1+b*.476),.074+b*.228,a.peak,.93*(1-b),.109);
    for(let j=0;j<29;j++){
       const angle=j*TAU/29,q=Math.sin(angle),w=Math.cos(angle);
       const far=r*(.573+.53*hash2(j,s.key));
       const u=x+q*far,v=z+w*far,d=noonCoast(u,v);
       const top=d+rise*(.13+.74*hash2(18,j));
       f.line(u,d+.02,v,u+q*.279,top,v+w*.279,.197,0,j%2?hue:a.peak,.851*k,.093*k);
    }
 }
}
function noonDrawRing(g,f,l,n,s){
 const a=noonPaint,m=n.move,pre=s.age<0,dark=m.kind==='eclipse';
 const t=sat(s.age/s.span),flash=ss(-s.lock,-.74*s.lock,s.age)*ss(1,.854,t);
 const r=Math.max(s.w+.04,s.r);
 const live=dark?a.cold:a.danger;
 const edge=dark?a.ice:a.peak;
 const height=pre?.07:s.h;
 const strength=pre?.76:1;
 g.disk(s,r+s.w,2*s.w,live,.436*flash,.091);
 for(const side of [-1,1]){
    g.disk(s,r+side*s.w,.138,live,.973*flash,.117);
    g.disk(s,r+side*(s.w-.083),.081,edge,.931*flash,.149);
 }
 const total=clamp(Math.ceil(r*4.265),42,164),p={};
 for(let j=0;j<=total;j++){
    const a=j*TAU/total,x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r,y=noonCoast(x,z);
    const crest=y+height+((dark?.033:.063)+.017*height)*Math.sin(14*a-n.time*6.31);
    if(j){
       g.quad({x,y,z},{x,y:crest,z},{x:p.x,y:p.h,z:p.z},p,live,.241*flash);
       f.line(x,crest,z,p.x,p.h,p.z,.065,.065,live,.971*flash);
       f.line(x,crest+.076,z,p.x,p.h+.076,p.z,.036,.036,edge,flash*strength);
    }
    if(!pre&&j%4===0){
       g.spark({x,y:crest+.082,z},.213,edge,flash,a+n.time);
       if(dark)l.dot(x,crest,z,3.1,live,.391*flash);
    }
    p.x=x;p.y=y;p.z=z;p.h=crest;
 }
 if(dark&&pre)g.disk(s,r+2.49,.143,a.ice,.83,.164,1+s.age/s.lock);
}
function noonDrawBar(g,f,l,n,s){
 const a=noonPaint,t=sat(s.age/s.span),flash=ss(-s.lock,-.812*s.lock,s.age)*ss(1,.83,t),pre=s.age<0;
 const end={x:s.x+s.dx*s.length,z:s.z+s.dz*s.length};
 const live=s.speed?a.hot:a.danger;
 const beat=sat(1+s.age/s.lock);
 g.lane(s,end,0,s.r*2,live,flash*.36,1,.096);
 for(const sign of [-1,1]){
    g.lane(s,end,sign*s.r,.29,a.lock,flash,1,.1);
    g.lane(s,end,sign*s.r,.184,a.danger,flash,1,.136);
    g.lane(s,end,sign*s.r,.107,a.peak,flash,beat,.157);
    if(pre)g.lane(s,end,sign*s.r*(1-beat),.081,a.peak,flash*.852,1,.193);
 }
 if(s.speed){
    const height=pre?.13:s.h;
    for(let i=0;i<68;i++){
       const h=s.z+i,v=noonCoast(s.x,h),w=noonCoast(s.x,h+1);
       const x=s.x;
       g.quad({x,y:v,z:h},{x,y:w,z:h+1},{x,y:w+height,z:h+1},{x,y:v+height,z:h},live,.367*flash);
       f.line(x,v+height,h,x,w+height,h+1,.119,.119,a.peak,.965*flash);
       if(i%2===0){
          const d=Math.sign(s.speed),u=h+.78;
          const mk={x:x+d*.941,y:v+.213,z:u};
          for(const k of [-1,1])g.line(mk,{x:x-d*.017,y:v+.201,z:u+.346*k},.086,a.peak,.941*flash);
       }
    }
    return;
 }
 const b=noonPose(n),y=noonCoast(n.move.x,n.move.z)+1.436;
 for(const d of [-1,1]){
    const p=noonJoint(b,d*1.236,.224,3.113);
    const w=pre?.041:.321;
    const {x,z}=n.move;
    f.line(p.x,p.y,p.z,x,y,z,w,w*.73,live,(pre?.51:.921)*flash);
    l.dot(p.x,p.y,p.z,1.42+3.6*beat,a.hot,flash);
    if(!pre){
       f.line(p.x,p.y,p.z,x,y,z,.133,.082,a.peak,flash);
       f.line(x,y,z,end.x,y,end.z,.56,.36,a.hot,.753*flash,.241*flash);
       f.line(x,y,z,end.x,y,end.z,.164,.12,a.peak,.913*flash,.314*flash);
       l.dot(x,y,z,5,live,.734*flash);
    }
 }
}
function noonFloor(g,f,l,n){
 for(const s of noonPattern(n)){
    if(s.form==='disk')noonDrawDisk(g,f,l,n,s);
    else if(s.form==='ring')noonDrawRing(g,f,l,n,s);
    else noonDrawBar(g,f,l,n,s);
 }
}
