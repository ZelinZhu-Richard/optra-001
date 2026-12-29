/* Each loose wick sits on the ball of a pendulum. The trailing
   beads are laid along the same arc as the swinging boots. */
function wishLights(v,q){
 const t=CALM?.25:q.tick*STEP;
 for(let j=0;j<3;j++){
    const n=wishTimes[j],side=wishSide(q,j);
    const l=q.tick-n,stamp=q.marks[j]||0,age=q.tick-stamp;
    if(l< -251||stamp&&age>=122)continue;
    const p=wishLamp(q,j),a=crewV(p.x,p.y+.933,p.z);
    const hit=q.lit&1<<j;
    const seen=ss(-251,-153,l),k=seen*(stamp?ss(32,0,age):1);
    const lamp=v.stars[j]??=starLamp(v.root),r=lamp.root;
    r.visible=k>.002;
    r.position.copy(a);
    r.rotation.set(.062*Math.cos(2.74*t),Math.atan2(camera.position.x-p.x,camera.position.z-p.z),.125*Math.sin(3.883*t),'YXZ');
    const colour=lamp.lantern.material.color;
    colour.setRGB(.233,2.737,14.1);
    const scale=.668+.071*Math.sin(5*t);
    r.scale.setScalar(k*scale);
    if(k>.01){
       const spread=(1.706+.371*ss(-168,0,l))*k;
       v.shine.dot(a.x,a.y,a.z,9.617*k,0x29fbff,.836);
       for(let i=0;i<13;i++){
          const link=TAU*i/13+.649*t;
          const dx=Math.sin(link)*spread;
          const c=crewV(a.x+Math.cos(p.yaw)*dx,a.y+Math.cos(link)*spread,a.z-Math.sin(p.yaw)*dx);
          const large=i%3===0;
          v.lines.star(c.x,c.y,c.z,(large?.079:.043)*k,(large?.31:.146)*k,large?0xffef9b:0x6cffff,k,link);
          if(large)v.shine.dot(c.x,c.y,c.z,2.38*k,0x33fafe,.628);
       }
       let prev=a;
       for(let i=1;i<=19;i++){
          const w=i/19,b=wishSpot(q,n-w*131,side*.946);
          const next=crewV(b.x,b.y+.933,b.z);
          const dot=1-w;
          if(q.tick<n-w*131-13){
             const width=.052*dot*k;
             wickStitch(v,prev,next,width,width,0x3af7ff,.745*dot*k);
             if(i%3===1)v.lines.star(next.x,next.y,next.z,.061*k,.235*k,0xffef9a,dot*k,t+i);
          }
          prev=next;
       }
    }
    if(!hit||CALM)continue;
    if(age>=0&&age<66){
       // A spark runs up the bridle and sets the corresponding jewel.
       const flame=v.crab.shell.localToWorld(crewV(Math.sin((j-1)*.341),.421,.966));
       const fire=u=>{
          const b=crewV(P.x,P.y+1.176,P.z).lerp(flame,u);
          b.x+=Math.cos(p.yaw)*Math.sin(Math.PI*u)*.673*side;
          b.y+=Math.sin(Math.PI*u)*.398;
          b.z-=Math.sin(p.yaw)*Math.sin(Math.PI*u)*.673*side;
          return b;
       };
       const rise=ss(0,49,age),fade=ss(66,46,age),top=fire(rise);
       let a=top;
       for(let i=1;i<=12;i++){
          const f=i/12,b=fire(ss(0,49,age-24*f));
          wickStitch(v,a,b,.055*(1-f),.043*(1-f),0x76fff8,fade*(1-f));a=b;
       }
       v.lines.star(top.x,top.y,top.z,.078,.307,0xffffdf,fade,t*6);
       v.shine.dot(top.x,top.y,top.z,2.764*fade,0x5affef,.723);
    }
    const u=ss(0,122,age);
    const f=ss(0,27,age)*ss(112,51,age);
    for(let i=0;i<40;i++){
       const ang=i*2.39997+1.207*u;
       const d=(2.381+4.382*hash2(i,1323))*Math.sqrt(u);
       const dr=Math.cos(ang)*d;
       const z=wishSpot(q,Math.max(n,q.tick-i*.73));
       const b=crewV(z.x+Math.cos(p.yaw)*dr,z.y+.953+Math.sin(ang)*d+u*1.344,z.z-Math.sin(p.yaw)*dr);
       b.lerp(a,1-ss(0,29,age));
       const r=(.046+.036*hash2(i,332))*f;
       v.lines.star(b.x,b.y,b.z,r,r*3.03,i%2?0xfff293:0xff7a31,.97,ang+u*3.32);
       if(!(i%3))v.shine.dot(b.x,b.y,b.z,1.593*f,0xff9f28,.459);
    }
 }
}
