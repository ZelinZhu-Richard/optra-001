/* Let the player see which ink was actually swept away. A distant
   strike stitches the two impact points together for the instant of
   contact. A miss cannot draw that line, even if the bird drifts in. */
function courtGust(v,d,t){
 const {p,events}=d;
 const column=events.findLastIndex(e=>e.type==='gale'&&e.t<=t);
 const e=events[column],age=e?t-e.t:1;
 if(p.action==='gale'&&!p.spent&&!CALM)courtWindUp(v,p);
 if(!e||age>.476)return;
 const hit=events[column+1];
 if(!CALM&&hit?.type==='hit'&&hit.t===e.t&&age<.363)courtWindCut(v,e,hit,age);
 const marks=clearedInk.get(e);
 if(!marks)return;
 const {lines}=v;
 const f=1-ss(.046,CALM?.197:.461,age);
 const fall=CALM?0:1-(1-sat(age/.417))**3;
 const shard=(x,y,z,angle,lit,w,k)=>{
    const a=Math.cos(angle),b=-Math.sin(angle);
    const l=w*f;
    const h=.155+.315*fall;
    const cut=[x-a*l,y-h*l,z-b*l],tip=[x+a*l,y+h*l,z+b*l];
    const mid=[x,y+.16*l,z];
    lines.line(...cut,...mid,0,.291*l,0x103751,k*f);
    lines.line(...tip,...mid,0,.291*l,0x103751,k*f);
    lines.line(...cut,...mid,0,.164*l,lit?0xffed9b:0x71ffff,k*f);
    lines.line(...tip,...mid,0,.164*l,0xfaffeb,k*f);
 };
 for(const [i,q] of marks.quills.entries()){
    const turn=q.angle+.53*fall,step=Math.sin(age*11.34+i);
    for(const s of [-1,1]){
       const span=(.197+.67*fall)*s,up=age*(3.96+1.491*step+1.071*s-7.62*age);
       const x=q.x+span*Math.cos(turn),z=q.z-span*Math.sin(turn);
       shard(x,1.012+(CALM?0:up),z,turn+s*(.871+1.416*fall),s>0,.619,1);
    }
    lines.star(q.x,1.013,q.z,.079*f,.649*f,0xbffff6,.936*f,i*2.618);
 }
 for(const ring of marks.rings){
    if(ring.age<0)continue;
    const n=Math.min(47,Math.ceil(ring.r*4.73));
    for(let i=0;i<n;i++){
       const a=i*TAU/n,spin=hash2(i,37),r=ring.r+(spin-.32)*1.887*fall;
       const x=ring.x+Math.sin(a)*r,z=ring.z+Math.cos(a)*r;
       if(Math.hypot(x,z)>ARENA+.71)continue;
       shard(x,.174+fall*(.327+spin*.913),z,a+(.927-spin*1.74)*fall,i%4===0,.497,.952);
    }
 }
}
function courtWindUp({lines,shine},p){
 const u=ss(0,SWORD_MOVES.gale.wind,p.age);
 const dx=Math.cos(p.yaw),dz=-Math.sin(p.yaw);
 for(const s of [-1,1]){
    for(let j=0;j<3;j++){
       const at=(f,v)=>{
          const a=s*(f*3.441+.617*j+u*2.317);
          const r=.626+.684*j+f*.847-u*.327;
          const x=r*Math.sin(a),z=r*Math.cos(a);
          v.x=p.x+dx*x-dz*z;v.z=p.z+dz*x+dx*z;
          v.y=.19+.734*Math.sin(Math.PI*f)+u*(.32+.263*j)+.376*j;
       };
       lines.trail(at,15,.094*u,0x0b5279,.976*u);
       lines.trail(at,15,.06*u,j===1?0xffed85:0xa1ffff,.986*u);
    }
 }
 shine.dot(p.x,1.26,p.z,3.136,0x36faff,.748*u);
}
function courtWindCut({lines,shine},from,hit,age){
 const x=hit.x-from.x,z=hit.z-from.z,r=Math.hypot(x,z);
 if(r<.89)return;
 const rise=ss(0,.314,age),spread=ss(.361,.038,age);
 const peak=ss(.526,8,r);
 for(const side of [-1,1]){
    for(let j=0;j<3;j++){
       const ribbon=(f,p)=>{
          const u=1-f+f*rise*.924;
          const a=(u-.5)*3.817+rise*4.363+j*.811;
          const h=(.103+.131*j+.616*rise+.547*peak)*Math.sin(u*Math.PI);
          const w=side*h*Math.cos(a)/r;
          p.x=from.x+x*u+w*z;p.z=from.z+z*u-w*x;
          p.y=1.202+side*h*Math.sin(a)+h*.431;
       };
       const width=spread*(j===1?.162:.112)*(.526+.53*peak);
       lines.trail(ribbon,16,width,0x125674,spread);
       lines.trail(ribbon,16,.714*width,j===1?0x33e5fe:0xffdc6d,spread);
       if(j===1)lines.trail(ribbon,16,.37*width,0xfcffe8,spread);
    }
 }
 shine.dot(hit.x,1.243,hit.z,3.06,0xc5fffd,.513*spread);
}
