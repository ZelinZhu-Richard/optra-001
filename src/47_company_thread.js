/* The red thread. The same moving samples drive the silk, the glints
   and contact. Both loops use the 120 Hz actor clock, including during
   hit stop and slow motion. */
const CREW_THREAD_STEPS=24;
const crewThreadReady=t=>!!(t.spark[0]&&t.spark[1]&&!t.unpick&&!t.rung);
function crewThreadClasp(a,sign){
 const k=a.hp<=0?.25:.583;
 return crewPoint(a,sign*a.r*.52,a.height*k,.031);
}
function crewThreadString(q,reset=false){
 const t=q.thread,line=t.silk,n=CREW_THREAD_STEPS;
 const a=crewThreadClasp(crewThreadPlayer(q,0),1),b=crewThreadClasp(crewThreadPlayer(q,1),-1);
 const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),tight=crewThreadReady(t);
 const spare=tight?.061:clamp(1.91-d*.185,.231,1.432);
 const len=(d+spare)/n;
 const now=q.clock/120;
 if(!line.length)reset=true;
 if(reset){
    line.length=0;
    for(let i=0;i<=n;i++){
       const s=i/n,x=lerp(a.x,b.x,s),z=lerp(a.z,b.z,s);
       const y=lerp(a.y,b.y,s)-.322*Math.sin(Math.PI*s);
       line.push({x,y,z,ox:x,oy:y,oz:z});
    }
 }
 const head=line[0],tail=line[n];
 const ax=a.x-head.x,ay=a.y-head.y,az=a.z-head.z;
 const bx=b.x-tail.x,by=b.y-tail.y,bz=b.z-tail.z;
 // Transport the moving boundary into the interior. A burst can carry
 // a knot several times its own diameter between consecutive solves.
 const wind=q.climate;
 for(let i=0;i<=n;i++){
    const p=line[i],f=i/n;
    const vx=p.x-p.ox,vy=p.y-p.oy,vz=p.z-p.oz;
    p.ox=p.x;p.oy=p.y;p.oz=p.z;
    if(!i||i===n)continue;
    const s=1-4*f*(1-f),carry=.051+.756*s*s;
    const pull=tight?.113:.0041;
    const drag=(tight?.702:.947)*(1-.59*carry);
    const x=p.x+vx*drag+carry*lerp(ax,bx,f)+(.34*(wind.windX||0)+Math.sin(4.11*now-3*f))*.00039;
    const z=p.z+vz*drag+carry*lerp(az,bz,f)+(.34*(wind.windZ||0)+Math.sin(7*f+now*2.13))*.00045;
    p.x=lerp(x,lerp(a.x,b.x,f),pull);
    p.z=lerp(z,lerp(a.z,b.z,f),pull);
    p.y=lerp(p.y+vy*drag+carry*lerp(ay,by,f)-.00176,lerp(a.y,b.y,f),pull);
 }
 for(const [p,anchor] of [[head,a],[tail,b]]){
    p.x=anchor.x;p.y=anchor.y;p.z=anchor.z;
 }
 // Gently resist very sharp bends. A loose span can fold freely, but
 // it cannot push its neighbours away. This keeps the resting line
 // smooth when the couriers approach one another.
 for(let pass=0;pass<2;pass++){
    for(let k=1;k<n;k++){
       const i=pass?n-k:k,p=line[i],l=line[i-1],r=line[i+1];
       p.x+=(l.x+r.x-2*p.x)*.117;
       p.y+=(l.y+r.y-2*p.y)*.117;
       p.z+=(l.z+r.z-2*p.z)*.117;
    }
 }
 // Project alternating spans. The two clasps are fixed, so the free
 // endpoint takes the entire correction at the ends of the chain.
 for(let pass=0;pass<6;pass++){
    for(let k=0;k<n;k++){
       const i=pass&1?n-k-1:k,p=line[i],r=line[i+1];
       const x=r.x-p.x,y=r.y-p.y,z=r.z-p.z;
       const dist=Math.sqrt(x*x+y*y+z*z);
       if(dist<=len)continue;
       const scale=(dist-len)/dist*(!i||i===n-1?1:.5);
       if(i){p.x+=x*scale;p.y+=y*scale;p.z+=z*scale;}
       if(i!==n-1){r.x-=x*scale;r.y-=y*scale;r.z-=z*scale;}
    }
 }
 let arc=0;
 for(let i=1;i<=n;i++){
    const p=line[i-1],r=line[i];
    if(i<n)r.y=Math.max(r.y,crewFloor(q,r.x,r.z)+.11);
    arc+=Math.hypot(p.x-r.x,p.y-r.y,p.z-r.z);
 }
 // A fast change of sides can outrun the local constraint sweeps.
 // The bobbin takes up slack globally, contracting deviations from
 // the straight chord. Convexity bounds the new length by
 // d + keep * (arc-d), even when the clasps pass one another.
 const budget=spare+.324;
 if(arc>d+budget){
    const keep=budget/(arc-d);arc=0;
    for(let i=1;i<=n;i++){
       const p=line[i-1],r=line[i],f=i/n;
       if(i<n){
          r.x=lerp(lerp(a.x,b.x,f),r.x,keep);
          r.y=lerp(lerp(a.y,b.y,f),r.y,keep);
          r.z=lerp(lerp(a.z,b.z,f),r.z,keep);
       }
       arc+=Math.hypot(p.x-r.x,p.y-r.y,p.z-r.z);
    }
 }
 t.length=arc;t.gap=d;
}
function crewThreadTouch(t,o){
 const line=t.silk,n=CREW_THREAD_STEPS,r=o.r+.171;
 const first=line[0],last=line[n];
 // Exclude the knots themselves. Running together to the same side
 // with two drawn blades should not count as surrounding the target.
 const oldGap=Math.hypot(first.ox-last.ox,first.oz-last.oz);
 if(Math.max(t.gap,oldGap)<2.33)return false;
 const ox=o.ox??o.x,oy=o.oy??o.y,oz=o.oz??o.z;
 const sweep=Math.hypot(ox-o.x,oy-o.y,oz-o.z);
 const drag=Math.hypot(first.ox-first.x,first.oz-first.z)+Math.hypot(last.ox-last.x,last.oz-last.z);
 if(crewGap(first,o)+crewGap(last,o)>t.length+2*(r+sweep+drag)+1)return false;
 const start=clamp(Math.ceil(.644*n/t.length),1,7);
 for(let i=start;i<n-start;i++){
    const a=line[i],b=line[i+1];
    const dx=Math.max(Math.abs(a.x-a.ox),Math.abs(b.x-b.ox));
    const dz=Math.max(Math.abs(a.z-a.oz),Math.abs(b.z-b.oz));
    const dy=Math.max(Math.abs(a.y-a.oy),Math.abs(b.y-b.oy));
    const travel=Math.hypot(dx+Math.abs(o.x-ox),dy+Math.abs(o.y-oy),dz+Math.abs(o.z-oz));
    const steps=clamp(Math.ceil(travel/(r*.41)),1,36);
    for(let j=steps;j>=0;j--){
       const u=j/steps;
       if(crewBladeDistance(
          lerp(a.ox,a.x,u),lerp(a.oy,a.y,u),lerp(a.oz,a.z,u),
          lerp(b.ox,b.x,u),lerp(b.oy,b.y,u),lerp(b.oz,b.z,u),
          lerp(ox,o.x,u),lerp(oy,o.y,u),lerp(oz,o.z,u),o.r,Math.max(o.r,o.height-o.r))<=r*r){
          const x=lerp(ox,o.x,u),z=lerp(oz,o.z,u);
          const px=lerp(first.ox,first.x,u)-x,pz=lerp(first.oz,first.z,u)-z;
          const qx=lerp(last.ox,last.x,u)-x,qz=lerp(last.oz,last.z,u)-z;
          if(px*qx+pz*qz<=0)return true;
       }
    }
 }
 return false;
}
function crewThreadLight(q,a,o,h,n){
 const t=q.thread;
 if(h.passive||h.reaction||!a.hp||t.unpick||t.rung>125||!n||h.key==='chorus')return;
 const i=crewThreadSeat(q,a.slot);
 crewThreadCharge(q,a,i);t.split[i]+=n;
}
function crewThreadCharge(q,a,i){
 const t=q.thread;
 if(!t.spark[i])crewEvent(q,'lit',a,{side:i,slot:a.slot});
 t.spark[i]=561;t.lit[i]=q.t;t.hue[i]=a.slot;
}
function crewThreadCounter(q,a){
 const t=q.thread,i=crewThreadSeat(q,a.slot);
 if(t.unpick||t.down[i]||t.steps[i]===q.t)return;
 t.steps[i]=q.t;
 crewThreadCharge(q,a,i);
 if(q.t-t.steps[1-i]>49||t.down[1-i])return;
 // A second perfect answer lets both vault again. Consume both
 // timings even when a later hit in this attack would also qualify.
 t.steps.fill(-121);t.paired++;t.pass=t.rung=0;
 crewThreadCharge(q,crewThreadPlayer(q,1-i),1-i);
 crewEvent(q,'inStep',a,{slot:a.slot});
}
function crewThreadDouse(q,a){
 const t=q.thread,i=crewThreadSeat(q,a.slot);
 t.steps[i]=-121;
 if(!t.spark[i])return;
 t.spark[i]=0;
 crewEvent(q,'doused',a,{side:i,slot:a.slot});
}
function crewThreadCut(q,targets){
 const t=q.thread,a=crewThreadPlayer(q,0),b=crewThreadPlayer(q,1);
 const both=Math.abs(t.lit[0]-t.lit[1])<=32;
 t.spark[0]=t.spark[1]=0;t.rung=196;t.cuts++;
 if(t.firstCut<0)t.firstCut=q.t;
 t.lastCut=q.t;
 if(both)t.perfect++;
 const source=t.lit[0]>t.lit[1]?a:b;
 const power=both?534:381;
 for(const o of targets){
    if(o.hp<=0||o.gone)continue;
    o.shield=0;
    if(o.spool)crewThreadSnip(q,o,both);
    else if(!o.open&&!o.statue)crewCrack(q,o,source,o.poise+1);
    crewDeal(q,source,o,{kind:'ribbon',key:'silk',reaction:true,element:0,bypass:true,
       power,guard:111,passive:true});
    crewEvent(q,'threadCut',o,{foe:o.id,perfect:both,side:t.hue[0],tip:t.hue[1],y:o.y+o.height*.53});
 }
 for(const h of [a,b]){crewEnergy(h,both?19:12);h.skill=Math.max(0,h.skill-(both?173:109));}
 crewPower(q,both?18:12);q.jolt=Math.max(q.jolt,.48);
 crewFreeze(q,both?6:4,both?24:12,.57);
}
function crewThreadBeat(q){
 const t=q.thread;
 if(q.outcome)return;
 if(t.cross&&q.t-t.cross.start>=t.cross.span)t.cross=null;
 if(t.pass)t.pass--;
 if(t.rung)t.rung--;
 for(let j=0;j<2;j++)if(t.spark[j])t.spark[j]--;
 if(t.unpick&&(--t.unpick===0||crewGap(crewThreadPlayer(q,0),crewThreadPlayer(q,1))<3.29)){
    t.unpick=0;crewEvent(q,'mended',crewLead(q));
 }
 crewThreadString(q);
 if(t.bird?.plan)crewTailorSever(q,t.bird);
 if(!crewThreadReady(t)||t.down[0]||t.down[1])return;
 const struck=[];
 for(const o of q.foes){
    if(o.hp<=0||o.safety||o.asleep||o.gone||!crewThreadTouch(t,o))continue;
    struck.push(o);
 }
 if(struck.length)crewThreadCut(q,struck);
}
