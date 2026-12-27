/* Eight lamp streamers. The loose end keeps its world-space inertia
   while the tip of the wing sweeps by. Constrain segment lengths
   from both ends and push the cloth under the moving paper. */
function crewAlbaRibbons(r){
 const strips=[];
 for(const [key,bone] of Object.entries(r.j)){
    const ring=key.startsWith('bell');
    if(!ring&&!key.startsWith('wingLight'))continue;
    const i=+key.slice(ring?4:9),d=ring?i:i<CREW_ALBA_HALF?-1:1;
    const panel=ring?0:Math.abs(i-CREW_ALBA_HALF)+Number(d>0);
    const scale=ring?.758:panel===3?.87:.617;
    const length=ring?13.38:panel===8?20.46:16.27;
    const points=Array.from({length:25},()=>({p:crewV(),old:crewV(),left:crewV(),right:crewV()}));
    strips.push({bone,d,ring,panel,scale,points,length,lengthPer:length/(points.length-1),
       seed:d*1.56+panel*.96,lamp:crewV(),tip:crewV(),from:crewV(),key});
 }
 return {strips,t:null,drift:crewV(),delta:crewV(),normal:crewV(),mark:{}};
}
function crewAlbaWakes(x,w,step=w.t){
 const p=w.pose,{drift,delta,normal,mark}=x;
 if(x.t===step)return;
 const skipped=step-x.t;
 const reset=x.t===null||skipped>18||skipped<0;
 const dt=CREW_DT;
 for(const a of x.strips){
    const {points,scale,lengthPer:L,seed,bone,d}=a;
    a.lamp.set(0,-3.52*scale,0);bone.localToWorld(a.lamp);
    a.tip.set(0,-5.894*scale,0);bone.localToWorld(a.tip);
    const side=a.ring?.194:.083,wet=w.storm||0;
    const cord=points[0].p;
    if(reset){
       cord.copy(a.tip);
       for(let j=1;j<points.length;j++){
          const o=points[j],last=points[j-1].p,t=j*L,phase=step*.043+seed-.69*t;
          delta.copy(p.aft).addScaledVector(p.right,side*d+.138*Math.sin(phase));
          delta.y+=-.297*(1-ss(0,6,t))-.126+.211*Math.cos(phase);
          o.p.copy(last).addScaledVector(delta.normalize(),L);
          o.old.copy(o.p);
       }
    }else{
       a.from.copy(cord);
       for(let i=1;i<=skipped;i++){
          const at=x.t+i;
          cord.lerpVectors(a.from,a.tip,i/skipped);
          for(let j=1;j<points.length;j++){
             const o=points[j],q=o.p;
             const phase=at*.048+seed-j*L*.694;
             drift.subVectors(q,o.old).multiplyScalar(.89).clampLength(0,.26);
             o.old.copy(q);
             q.add(drift).addScaledVector(p.aft,.0146);
             const air=wet*93+248;
             q.addScaledVector(p.right,air*dt*dt*(.38*Math.sin(phase*.73)+d*side));
             q.y+=dt*dt*(-39.91+air*(.556*Math.cos(phase)+.173*Math.sin(phase*1.67)));
          }
          for(let pass=0;pass<5;pass++){
             const reverse=pass%2;
             for(let k=1;k<points.length;k++){
                const j=reverse?points.length-k:k;
                const b=points[j].p,last=points[j-1].p;
                delta.subVectors(b,last);
                const err=(L/Math.max(.00001,delta.length())-1)*(j===1?1:.515);
                b.addScaledVector(delta,err);
                if(j>1)last.addScaledVector(delta,-err);
             }
          }
          // Exact final arclength. An overflying tip can descend
          // through the loose end faster than gravity.
          for(let j=1;j<points.length;j++){
             const z=points[j].p,last=points[j-1].p;
             crewAlbaUnder(p,z.x,z.z,mark);
             const trail=Math.max(0,-mark.edge);
             // Beyond the walking surface, the decorative primaries
             // can pitch down another 25 degrees.
             const guard=.96+.518*trail;
             if(trail<13)z.y-=Math.max(0,z.y-mark.y+guard)*ss(13,9,trail);
             delta.subVectors(z,last);
             const f=delta.dot(p.aft);
             delta.addScaledVector(p.aft,Math.max(L*.042,.38*L-f)).normalize();
             z.copy(last).addScaledVector(delta,L);
          }
       }
    }
    for(let j=0;j<points.length;j++){
       const o=points[j],s=j/(points.length-1);
       const w=.382*a.scale*(.636+.463*ss(0,.18,s))*(1-.67*ss(.86,1,s));
       const twist=.41*d+.93*Math.sin(seed+step*.037-s*8.663)+.59*Math.cos(step*.021-s*12.77);
       delta.copy(points[j===points.length-1?j:j+1].p).sub(points[Math.max(0,j-1)].p).normalize();
       normal.copy(p.right).multiplyScalar(Math.cos(twist)).addScaledVector(p.up,Math.sin(twist));
       normal.addScaledVector(delta,-delta.dot(normal)).normalize();
       o.left.copy(o.p).addScaledVector(normal,-w);
       o.right.copy(o.p).addScaledVector(normal,w);
    }
 }
 x.t=step;
}
function crewAlbaLanterns(fx,v,q){
 const w=q.alba,x=v.leashes||(v.leashes=crewAlbaRibbons(v.alba));
 crewAlbaWakes(x,w);
 const {paint,add}=fx;
 const t=w.t*CREW_DT;
 for(const a of x.strips){
    const {lamp,scale,points,seed}=a;
    const flame=.926+.069*Math.sin(seed+6.21*t);
    add.card(lamp,7.74*scale,6.169*scale,0xff6533,.498*flame);
    add.card(lamp,2.61*scale,2.37*scale,0xffbb38,.716*flame);
    crewFlair(fx,lamp,.14,flame*.88,2.831*scale,crewGold,crewShine);
    const dark=a.panel===6&&a.d<0?0x117897:0xc31e15;
    const silk=a.panel===6&&a.d<0?0x7ef1fe:0xff5016;
    for(let j=1;j<points.length;j++){
       const b=points[j],c=points[j-1],s=j/(points.length-1);
       const light=.537+.251*Math.sin(seed+t*4.831-s*11.316);
       const ink=j===4||j===19||j===21?crewFoil:light>.683?silk:dark;
       paint.band(c.left,c.right,b.right,b.left,ink,.987);
       add.dash(c.left,b.left,.048,crewGold,.816);
       if(fx.level>0){
          add.dash(c.right,b.right,.021,0xff9a31,.882);
          add.dash(c.p,b.p,.381*scale,silk,.514*light);
       }
    }
 }
}
