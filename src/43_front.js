/* Storm fronts are moving sheets. Each red hoop, ribbon or barb has
   one signed-distance function. We use it for impact, sight and replay.
   All are measured on the same cross section as Tuck's letter. */
const squallScript=[
 ['barbs','shear','comb','rain','shear','needles'],
 ['needles','iris','rakes','rain','drum','comb','barbs'],
 ['scissors','drum','wheel','rakes','iris','rain','comb','scissors']
];
const squallCalls={
 barbs:['Red quills','Slip between the marks'],
 shear:['Shears','Fly above or below the slash'],
 comb:['Red curtain','Find the wide opening'],
 rain:['Pin rain','Move away from the marks'],
 needles:['Needles','Move between the two cuts'],
 iris:['Storm eye','Stay inside the ring'],
 rakes:['Crosswind','Clear each band in turn'],
 drum:['Bell roll','Move away from each pulse'],
 wheel:['Pinwheel','Fly between two spokes'],
 scissors:['Scissors','Pass through the open side']
};
const frontWidth=.046;
function scarAngle(a,t){
 return a.r+(a.spin||0)*(t-a.at);
}
function frontDistance(a,x,y,t){
 const dx=x-a.x,dy=y-a.y;
 if(a.kind==='dot')return Math.hypot(dx,dy)-a.w;
 if(a.kind==='iris')return a.gap-Math.hypot(dx,dy);
 if(a.kind==='ring')return Math.abs(Math.hypot(dx,dy)-a.gap)-a.w;
 const r=scarAngle(a,t),c=Math.cos(r),s=Math.sin(r);
 const off=Math.abs(dy*c-dx*s);
 if(a.kind==='cut')return off-a.w;
 if(a.kind==='door')return a.gap-off;
 return Math.hypot(Math.max(0,Math.abs(dx*c+dy*s)-a.span),off)-a.w;
}
function touchesFront(a,p,t){
 return !a.clear&&Math.abs(t-a.at)<=frontWidth&&frontDistance(a,p.x,p.y,t)<STORM_RADIUS;
}
function frontPoint(a,t,out={}){
 const q=(t-a.begin)/(a.at-a.begin);
 const u=sat(q);
 // Near impact the visual footprint and the warning must coincide.
 const k=ss(0,.894,u);
 out.x=lerp(a.from.x,a.x,k);
 out.y=lerp(a.from.y,a.y,k)+Math.sin(Math.PI*k)*a.arc;
 out.z=a.from.z*(1-q);
 out.u=u;
 out.r=scarAngle(a,t);
 return out;
}
function stormSet(q,key=null){
 const p=q.p,s=q.section,n=q.verse++,v=q.cycle++;
 const r=q.rules.lead,g=q.rules.space;
 const sequence=squallScript[s];
 const move=key||sequence[n%sequence.length];
 const k=v*71+q.seed*257+s*163;
 const side=hash2(k,34)>.5?1:-1,dx=p.x>=0?-1:1,dy=p.y>=0?-1:1;
 const px=clamp(p.x,-11.2,11.2),py=clamp(p.y,-5.82,5.82);
 const east=dx;
 const anchor=hash2(k,95);
 const time=q.t;
 let horizon=0;
 function add(kind,x,y,delay,w=1.29,rot=0,gap=0,spin=0,grow=1.43,source=0){
    const at=time+delay*r,begin=Math.max(time,at-grow*r);
    const portrait=ravelPose(begin,s);
    const from=kind==='star'?ravelPoint(portrait,0,-.06,5.1):
      ravelPoint(portrait,source*9.05,1.27,4.72);
    const e={kind,id:++q.id,move,x,y,w,r:rot,gap,spin,begin,from,at,
       warned:false,arc:source*1.256+1.45,clear:false,touched:false};
    horizon=Math.max(horizon,at);
    if(kind==='star')q.stars.push(e);
    else q.incoming.push(e);
    return e;
 }
 const star=(x,y,d)=>add('star',clamp(x,-11.54,11.54),clamp(y,-5.6,5.6),d,q.rules.reach,0,0,0,Math.min(d,1.6));
 const wide=q.level===0?.82:q.level===2?1.1:1;
 const rail=(x,y,d,r=0,a=1.24,twist=0,start=0)=>add('cut',x,y,d,a*wide,r,0,twist,1.54,start);
 const bead=(x,y,d,a=1.66,o=0,lead=1.38)=>add('dot',x,y,d,a*wide,0,0,0,lead,o);
 switch(move){
 case 'barbs':{
    const aimX=px+east*6.16;
    bead(px,py,1.815,2.39);
    if(n||s){
       bead(px-5.67,py+side*2.87,1.815,1.83,-1);
       bead(px+5.67,py-side*2.87,1.815,1.83,1);
    }
    star(aimX,py+dy*2.06,1.79);break;
 }
 case 'shear':{
    const theta=.418*side;
    rail(px,py,1.72,theta,1.384,0,side);
    const y=py+dy*4.91;
    if(v%2===0)star(px-side*dy*2.51,y,1.74);
    break;
 }
 case 'comb':{
    const door=clamp(px+east*(5.45+2*anchor),-9,9);
    add('door',door,0,1.943,1,Math.PI/2,q.level===0?4.58:3.69,0,1.843,0);
    star(door,py*.38+side*2.38,1.943);break;
 }
 case 'rain':{
    const angle=(.352+anchor*.31)*side;
    for(let i=-2;i<=2;i++){
       const x=px+Math.cos(angle)*i*5.4,y=py+Math.sin(angle)*i*5.4;
       if(Math.abs(x)>15.3||Math.abs(y)>9.6)continue;
       bead(x,y,1.56+(i+2)*.123,1.76,Math.sign(i),1.53);
    }
    const away=side*dy;
    star(px-4.17*away,py+dy*4.7,2.13);break;
 }
 case 'needles':{
    const a=1.07*side;
    rail(px-3,py,1.713,a,1.06,-.19*side,-1);
    rail(px+3,py,1.713,a,1.06,-.19*side,1);
    bead(px,py,2.649,2.612,0,1.093);
    if(s>0)star(px+east*5.73,py+dy*2.8,2.72);
    break;
 }
 case 'iris':{
    const cx=px+dx*(5.63+2*anchor),cy=py+dy*(2.73+anchor*2.7);
    add('iris',cx,cy,2.046,.5,0,q.level===0?5.76:4.67,0,1.98);
    star(cx,cy,2.046);break;
 }
 case 'rakes':{
    const a=.154*side;
    rail(0,-dy*4.03,1.646,a,1.74,0,-1);
    rail(0,0,2.33,a,1.78,0,0);
    rail(0,dy*4.03,3.015,a,1.74,0,1);
    star(-dy*side*4.47,-dy*3.93,3.015);break;
 }
 case 'drum':{
    for(let j=0;j<3;j++){
       add('ring',px,py,1.653+.372*j,1.04*wide,0,1.16+j*3.87,0,1.45,j-1);
    }
    if(v%2)star(px,py,2.58);
    break;
 }
 case 'wheel':{
    const rot=anchor*TAU;
    const cx=clamp(px,-6.32,6.32),cy=clamp(py,-3.12,3.12);
    for(let i=0;i<3;i++)rail(cx,cy,2.091,rot+i*Math.PI/3,.904,.836*side,i-1);
    let dir=rot+Math.PI/6;
    let best=-Infinity;
    for(let i=0;i<6;i++){
       const h=rot+Math.PI/6+i*Math.PI/3;
       const room=Math.min(12-Math.abs(cx+7*Math.cos(h)),6.66-Math.abs(cy+7*Math.sin(h)));
       if(room>best){best=room;dir=h;}
    }
    star(cx+7*Math.cos(dir),cy+7*Math.sin(dir),2.091);break;
 }
 case 'scissors':{
    const at=1.473;
    rail(px,py,at,side*.694,1.19,0,-1);
    rail(px+dx*3,py+dy*1.6,at+.79,-side*.779,1.31,0,1);
    if(v%2===0)star(px-dy*side*3.93,py+dy*4.35,at);
    break;
 }
 default:throw Error('Unknown storm front');
 }
 q.score.moves++;q.lastMove=move;q.fierce=1;
 q.next=horizon+(.521+.199*hash2(k,15)+.119*(2-s))*g;
 stormMark(q,'thunder',currentRay(q),1,s);
}
function rideFront(q){
 const p=q.p,t=q.t;
 let w=0;
 for(const star of q.stars){
    if(star.at-t<.184&&star.at-t>-.289&&Math.hypot(p.x-star.x,p.y-star.y)<star.w){
       chargeWind(q);q.lastStar=t;continue;
    }
    if(t-star.at<.3)q.stars[w++]=star;
 }
 q.stars.length=w;
 w=0;
 for(const a of q.incoming){
    if(a.clear)continue;
    if(t-a.at>.348){
       if(!a.touched)q.score.avoided++;
       continue;
    }
    q.incoming[w++]=a;
    if(!a.warned&&t>=a.begin){a.warned=true;stormMark(q,'windup',a.from);}
    if(a.touched||!touchesFront(a,p,t))continue;
    a.touched=true;
    if(p.guard>0){
       if(p.grace>0){
          p.grace=0;chargeWind(q,true);
       }
       continue;
    }
    if(p.hit>0)continue;
    p.life--;p.flash=.5;p.hit=q.rules.guard;p.bump=1;
    q.score.harm++;q.score.last=a.move;q.score.lastTime=t;
    stormMark(q,'tear',p,1.32);q.stop=.062;
    if(p.life<=0){q.outcome='lost';return;}
 }
 q.incoming.length=w;
}
function squallStep(q,h){
 if(q.outcome)return;
 q.tick++;q.real=q.tick*THREAD_DT;
 if(q.stop>0){q.stop=Math.max(0,q.stop-THREAD_DT);return;}
 const dt=THREAD_DT*(q.slow>0?.41:1);
 q.slow=Math.max(0,q.slow-THREAD_DT);
 const p=q.p;
 q.t+=dt;
 q.shine=Math.max(0,q.shine-dt*1.723);q.rush=Math.max(0,q.rush-dt);
 q.hit=Math.max(0,q.hit-dt);q.fierce=Math.max(0,q.fierce-dt*1.51);
 p.hit=Math.max(0,p.hit-dt);p.flash=Math.max(0,p.flash-dt);p.delay=Math.max(0,p.delay-dt);
 p.flare=Math.max(0,p.flare-dt);p.bow=Math.max(0,p.bow-dt);
 p.dodge=Math.max(0,p.dodge-dt);p.cool=Math.max(0,p.cool-dt);p.shoot=Math.max(0,p.shoot-dt);
 p.slide=Math.max(0,p.slide-dt*1.8);p.bump=Math.max(0,p.bump-dt*4.21);
 while(q.marks.length&&q.t-q.marks[0].t>1.8)q.marks.shift();
 const {x,y}=stormStick(p,h);
 if(q.between>0){
    q.between=Math.max(0,q.between-dt);
    if(!q.between){
       q.section++;q.verse=0;q.life=q.rules.hp[q.section];
       q.next=q.t+.868;q.stageAt=q.t;
       stormMark(q,'latch',cordAt(currentRay(q),q.section),1,q.section);
    }
 }else{
    if(h?.roll)stormRoll(q,x,y);
    if(h?.star&&p.charge>0&&!p.cool)releaseThread(q,true);
    else if(h?.fire&&!p.shoot)releaseThread(q,false);
    if(q.t>=q.next)stormSet(q);
 }
 jetStep(p,x,y,dt);
 stepThreads(q);
 if(!q.outcome&&!q.between)rideFront(q);
}
