/* From afar a whole storm looks still. The near rain streams past the
   wingtips, while forks of lightning thread the distant cloud bank.
   Their birth times belong to the squall tape, including during review. */
function stormWeather(parent,pilot){
 const mist=chaseInk(parent,6,1552),shine=chaseGlows(parent,7,50);
 const wingEdge=new THREE.Vector3();
 const streaks=Array.from({length:313},(_,j)=>{
    const a=hash2(j,91)*TAU;
    const span=4.87+hash2(31,j)*25.83;
    return {
       x:Math.cos(a)*span,y:Math.sin(a)*span*.612,
       z:hash2(52,j),speed:.461+hash2(68,j)*.328,
       lean:hash2(j,82)*.982,alpha:.173+.311*hash2(j,34)
    };
 });
 function rain(q,t,free){
    if(CALM)return;
    const lean=.317*Math.sin(t*.27);
    const past=q.p.roll?ss(0,.49,q.p.roll):q.rush*1.83;
    const count=Q.far<.74?141:streaks.length;
    for(let i=0;i<count;i++){
       const a=streaks[i];
       const u=a.z+t*a.speed-Math.floor(a.z+t*a.speed);
       const x=a.x+u*(lean+.27)*9;
       const y=a.y+3.4-u*(4+a.lean*5.6);
       const z=-51+u*69;
       const ext=2.417+past*4.37;
       const fx=Math.abs(x)*.061+Math.abs(y)*.094;
       const strength=a.alpha*ss(0,.21,u)*(1-ss(.85,1,u))*ss(.41,1.61,fx);
       if(strength<.045)continue;
       if(free>.67){
          mist.star(x,y,z,.023,.116,0xffe371,strength,1.417);
          continue;
       }
       mist.line(x,y,z,x-(lean+.27)*.33,y+.218+a.lean*.29,z-ext,
          .024+.012*past,.005,0xd4faff,strength*(1-free),.016);
    }
 }
 function twist(q,t){
    if(!pilot.glider.visible)return;
    const p=q.p,side=p.side;
    const roll=CALM?0:ss(.002,.461,p.roll);
    for(const {wing,side:d} of pilot.wings){
       parent.worldToLocal(wing.localToWorld(wingEdge.set(d*2.315,.182,1.037)));
       const {x,y,z}=wingEdge;
       const bend=Math.atan2(y-p.y,x-p.x);
       const dist=Math.hypot(y-p.y,x-p.x);
       const streak=(u,out)=>{
          const a=bend+side*roll*u*3.98;
          out.x=p.x+Math.cos(a)*dist+.047*Math.sin(5.41*t-11.1*u)*u-u*p.vx*.194;
          out.y=p.y+Math.sin(a)*dist+.106*Math.sin(5.2*t-9.7*u)*u-u*p.vy*.163;
          out.z=z+u*(3.76+4.13*roll);
       };
       const c=p.guard>0?0x00ffc6:p.charge>0?0xffde5a:0x92faff;
       mist.trail(streak,17,.099+.146*roll,c,.42+roll*.28);
       mist.trail(streak,17,.036+.032*roll,0xffffea,.942);
       shine.dot(x,y,z,1.03+roll*1.14,c,.476);
    }
 }
 function lightning(q,t,free){
    if(CALM||free>.01||q.fierce<.024)return;
    const k=q.cycle*57+q.seed;
    const u=1-q.fierce;
    const alpha=ss(.004,.091,u)*(1-ss(.107,.751,u));
    const d=hash2(k,271)>.5?-1:1;
    const z=-142;
    const x=d*(54.71+hash2(59,k)*36.7);
    function fork(x0,y0,x1,y1,seed,depth,r){
       let X=x0,Y=y0;
       const steps=depth===0?7:11;
       for(let i=1;i<=steps;i++){
          const f=i/steps,fade=1-ss(.2,1,f)*.75;
          const xx=lerp(x0,x1,f)+Math.sin(f*Math.PI)*(hash2(i,seed)-.5)*9.672*r;
          const yy=lerp(y0,y1,f)+Math.sin(f*Math.PI)*(hash2(seed,i+461)-.5)*3.76*r;
          const b=r*fade;
          mist.line(X,Y,z,xx,yy,z,.526*b,.53*b,0x6fb9ff,alpha*.36);
          mist.line(X,Y,z,xx,yy,z,.175*b,.162*b,0xd2f9ff,alpha*.93);
          if(depth>0&&(i===3||i===6||i===8)){
             const m=i%2?1:-1;
             fork(xx,yy,xx+m*(11.04+4.865*hash2(k,i))*r,yy-14*r,seed+31*i,depth-1,r*.519);
          }
          X=xx;Y=yy;
       }
    }
    fork(x,67,x-d*16.72,-11,k,2,1);
    shine.dot(x-d*10.6,18,z,71,0x48adff,alpha*.51);
 }
 return (q,t,lens)=>{
    mist.clear();shine.clear();
    const free=lens.freed||0;
    if(lens.rain!==false)rain(q,t,free);
    if(lens.wakes!==false)twist(q,t);
    lightning(q,t,free);
    mist.finish();shine.finish();
 };
}
