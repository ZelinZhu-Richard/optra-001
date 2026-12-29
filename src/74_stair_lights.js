/* A suspended lantern over each tear. The outer circle closes on
   the flame. Its reference is the pilot's lead in metres. */
function stairLantern(root){
 const m=branch(root),s=new Sheet(false);
 const red=0xa61d12,gold=0xffab32,pale=0xfffbbe,base=0x57182d;
 s.at(0,0,0).ring(8,.14,-.931,.211,-.715,red,base,.063)
   .ring(8,.318,-.715,.485,-.513,0xc75c19,gold).ring(8,.485,-.516,.552,-.448,gold,pale)
   .ring(8,.552,-.447,.739,.08,0xff8b12,0xffdd52).ring(8,.739,.08,.548,.533,0xffb524,pale)
   .ring(8,.566,.534,.497,.599,red,gold).ring(8,.6,.6,.311,.723,gold,0xc5571d)
   .ring(8,.311,.721,.104,.812,red,base).ring(6,.104,.812,.014,1.098,pale,gold);
 for(let j=0;j<8;j++){
    const a=TAU*j/8;
    s.at(0,0,0,a);
    const rib=(z,y,r,h,c)=>s.quad([-.021,y,z],[.021,y,z],[.021,h,r],[-.021,h,r],c);
    rib(.561,-.459,.741,.08,red);rib(.741,.08,.558,.544,red);
    if(j%2===0){
       s.tri([0,-1.41,.434],[-.106,-.77,.13],[.073,-.669,.16],red);
       s.tri([0,-1.41,.434],[.073,-.669,.16],[.132,-1.294,.27],gold);
    }
 }
 return flatModel(s,m);
}
function stairRing(v,p,a,r,ink,size,alpha,to=TAU){
 let prev;
 for(let i=0;i<=44;i++){
    const u=to*i/44,h=Math.cos(u)*r;
    const next={x:p.x+a.dx*h,y:p.y+Math.sin(u)*r,z:p.z+a.dz*h};
    if(i)v.lines.line(prev.x,prev.y,prev.z,next.x,next.y,next.z,size,size,ink,alpha);
    prev=next;
 }
}
function stairLanterns(v,q){
 const t=q.tick*STEP;
 const now=stairWindow(q),active=stairCrack(q);
 for(const [i,b] of stairBells.entries()){
    const light=v.lamps[i],age=113-q.flash,d=b.at-q.s;
    const taken=q.lit&(1<<i),latest=taken&&q.flash&&!(q.lit>>(i+1));
    const size=stairGrow(b.at,q.tick)*(taken?latest?ss(28,0,age):0:ss(-2.63,.18,d));
    light.visible=size>.006&&b.at<stairHorizon(q)-2.71;
    if(!light.visible)continue;
    const a=stairAxis(b.at,t);
    const p=stairFoot(a,b.x,4.21+(CALM?0:.161*Math.sin(t*2.519+i)));
    const front=q.next===i,blue=front&&now>0;
    const col=blue&&now===1?0x70ffff:0xffbd21;
    const x=CALM?0:.169*Math.sin(t*3.12);
    light.position.set(p.x,p.y,p.z);light.rotation.set(x,a.yaw+t*.59,-x*.741);
    light.scale.setScalar(Math.max(.01,size));
    v.glow.dot(p.x,p.y,p.z,(blue?7.38:5.41)*size,col,.721);
    if(d>60||taken||!front)continue;
    const fade=size*ss(56,31,d);
    const ring=1.335+1.228*ss(1.44,13.8,d);
    stairRing(v,p,a,ring,0x49212e,.133,fade*.914);
    stairRing(v,p,a,ring,col,.088,fade);
    stairRing(v,p,a,ring,0xffffd8,.032,fade);
    if(Math.abs(b.x)>.075){
       const u=stairFoot(a,b.x,1.445),angle=Math.atan2(a.dz,a.dx);
       v.lines.star(u.x,u.y,u.z,.394,.075,col,fade,angle,3);
    }
    const lip=active?.near??0;
    for(const s of [lip,active.far]){
       let last;
       for(let j=-5;j<=5;j++){
          const dot=stairFoot(stairAxis(s,t),.788*j,.083);
          if(last)v.lines.line(dot.x,dot.y,dot.z,last.x,last.y,last.z,.112,.112,blue?0xc1ffff:0xffe58a,fade);
          last=dot;
       }
    }
 }
}
function stairSpray(v,q){
 if(CALM)return;
 const k=113-q.flash,t=q.tick*STEP;
 if(q.power||q.lift||Math.abs(q.speed)>3){
    const a=stairAxis(q.s,t),c=q.power?0xff9a22:0x41d5ff,edge=ss(0,118,q.power);
    for(const d of [-1,1])for(let j=0;j<13;j++){
       const u=((q.tick+j*3.71+.48*d)%45.6)/45.6;
       const r=(.38+u*.214)*d,w=.041+.057*edge;
       const p=stairFoot(a,q.x+r,.13+u*u*1.08+stairJump(q)*(.94-u*.459));
       const x=p.x-a.dz*u*4,y=p.y-u*1.138*Math.sin(a.pitch),z=p.z+a.dx*u*4;
       v.lines.line(x,y,z,x-.427*a.dz,y-.04,z+.427*a.dx,w*(1-u),0,c,.511*(1-u));
    }
 }
 if(k<82){
    const w=ss(81,21,k),up=1-(1-k/82)**2;
    const a=stairAxis(q.s,t);
    const hot=q.gold&(q.lit&(1<<q.next)?1<<q.next:(1<<q.next)>>1);
    const c=hot?0xffb526:0x60f4ee;
    const origin=stairFoot(a,q.x,1.24+stairJump(q));
    for(let j=0;j<38;j++){
       const theta=j*2.3986,y=Math.sin(theta),x=Math.cos(theta),r=up*(2.561+5.617*hash2(j,4));
       const dot=stairFoot(a,q.x+x*r,1.054+stairJump(q)+y*r);
       const dx=dot.x-origin.x,dz=dot.z-origin.z;
       const span=.26*(1-up),ink=j%3?c:0xfffbe7;
       v.lines.line(dot.x,dot.y,dot.z,dot.x-dx*span,dot.y-y*r*span,dot.z-dz*span,.067*w,.012,ink,w);
       if(j%4===0)v.glow.dot(dot.x,dot.y,dot.z,1.199,ink,w*.57);
    }
    v.glow.dot(v.tip.x,v.tip.y,v.tip.z,5.51*w,c,w*.72);
 }
}
