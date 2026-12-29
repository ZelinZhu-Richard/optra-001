/* Red folds advance from the breach along the water. The gaps and the
   gilt paper left inside them come from the same coordinates as the hit. */
function wakePaths(a){
 if(a.kind==='wave')return {shut:[[-1.392,1.392]],gold:[]};
 const {part:p,eye:e,edge:t}=wakeGates,b=1.299;
 if(a.kind==='eye')return {shut:[[-b,-e],[e,b]],gold:[0]};
 if(a.kind==='part')return {shut:[[-p,p]],gold:[-.703,.703]};
 return {shut:[a.side>0?[-b,t]:[-t,b]],gold:[a.side*.703]};
}
function wakeBarrier(v,q,k,h){
 const {a,d}=h,wave=a.kind==='wave';
 const {shut,gold}=wakePaths(a);
 const life=q.at-a.start;
 const t=k.time,track=k.track,lit=ss(0,27,life),active=ss(.05,.293,life/a.length);
 const coral=0xff1a2c,base=0x240f30,hot=0xffcf6a;
 const u=ss(a.length,0,d);
 const approach=1-(1-u)*.307-.693*sat(d/a.length);
 const z=-2.05-34.59*(1-approach);
 const c=v.lines,w=v.shine;
 for(const [i,[left,right]] of shut.entries()){
    const L=left*track,H=right*track;
    const m=v.folds[i]||(v.folds[i]=wakePaper(v.sea));
    m.visible=true;
    const uni=m.material.uniforms;
    uni.t.value=t;uni.span.value.set(L,H);uni.curl.value.set(z,+wave,lit*(.16+.84*active));
    // Stationary red boundaries on both sides, swept with the current.
    for(const sign of [-1,1]){
       const x=sign>0?H:L;
       for(let j=0;j<11;j++){
          const p=-1.13-j*2.771;
          c.line(x,.937,p,x,.937,p-2.684,.138,.116,base,lit);
          c.line(x,.942,p,x,.942,p-2.212,.055,.047,coral,lit);
       }
    }
    const burst=ss(.091,.342,active);
    for(let j=0;j<45;j++){
       const f=hash2(j,774),rise=(t*1.713+hash2(j,512))%1;
       const x=lerp(L,H,f),y=1.194+(wave?3.341:6.863)*active+
          1.213*Math.sin(1.116*x+t*2.411)+rise*(1.86+hash2(j,62));
       const a=z+1.463+rise*1.32;
       const glow=lit*ss(1,.12,rise)*burst;
       if(j%4===0){
          w.dot(x,y,a,3.373,coral,.624*glow);
          c.star(x,y,a,.049,.234,hot,glow,t+f);
       }
       c.line(x,y,a,x+.067,y-.381,a-.223,.039,.017,j%2?0xff4d25:0xffbc52,glow);
       c.line(x,.31,z+1.43,x,.69+1.33*rise,z+2.16*rise,.12,.064,0xfffaff,glow*.912);
    }
    if(!wave)for(const s of [-1,1]){
       // Only draw an arrow where a rider can actually fit.
       const x=s>0?H:L;
       if(Math.abs(x)>track)continue;
       for(let j=0;j<2;j++){
          const x1=x+s*(-1.862+.788*j);
          const y=4.911;
          for(const dir of [-1,1]){
             c.line(x1,y+dir*.811,z+2.393,x1+s*.626,y,z+2.393,.181,.181,base,lit);
             c.line(x1,y+dir*.811,z+2.393,x1+s*.626,y,z+2.393,.087,.096,0xffed9b,lit);
          }
       }
    }
 }
 for(const g of gold){
    const x=g*track;
    const correct=wakeSafe(a,q.x),aligned=Math.abs(q.x-g)<.205;
    const y=5.729+Math.sin(t*3.217)*.241;
    const r=(2.03-.698*k.slim)*(1+.045*Math.cos(t*7));
    const tone=aligned?0xffffc7:correct?0xffdc53:0xffaf22;
    for(const [width,color] of [[.156,0x2c1226],[.087,0xe95117],[.037,0xfffa9a]])
       c.circle(x,y,z,r,width,color,lit,0,TAU,46);
    c.star(x,y,z,.368*r,.894*r,0x3c1225,lit,t*.52,4);
    c.star(x,y,z,.312*r,.816*r,0xf88716,lit,t*.52,4);
    c.star(x,y,z,.184*r,.723*r,tone,lit,t*.52,4);
    w.dot(x,y,z,7.314,tone,.618*lit);
    for(let j=0;j<10;j++){
       const u=(j+t*6)%10/10;
       const b=z*u-.019;
       const alpha=ss(0,.16,u)*ss(1,.8,u)*lit;
       c.star(x,1.764+.543*Math.sin(u*6+t*8),b,.083,.268,tone,alpha,t);
    }
 }
}
