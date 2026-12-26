/* Golden tracer paths. Draw from fixed, deterministic seeds, so a
   saved gust can be rebuilt at any age, independent of display rate.
   Integrate the same vortex at the midpoint of each 1/30 s interval.
   The background wind stays at its strength on the first stroke. */
function fireflyPrint(){
 const root=new THREE.Group();
 scene.add(root);
 const rays=chaseInk(root,18,2692),glow=chaseGlows(root,19,304);
 const n=144,steps=16,span=4;
 const tints=[0xffe28a,0xfff2ca,0xffa629,0x6bf8d2,0xffed92];
 const motes=Array.from({length:n},(_,i)=>({
    i,xyz:new Float32Array(steps*3),start:0,end:0,life:0,last:0,
    u:hash2(114,i),v:hash2(87,i),phase:hash2(i,164),lot:0,
    hue:tints[i%5],x:0,y:0,z:0,vy:0
 }));
 let target=null,tick=0;
 const a={},b={},vel={},base={};
 const dt=span*STEP;
 function seed(f,s,h){
    const age=tick*STEP,turn=s.phase*TAU+s.lot*2.47;
    const r=1.21+5.184*s.u;
    s.x=h.x+Math.cos(turn)*r;
    s.z=h.z+Math.sin(turn)*r;
    s.y=f.y+.519+1.356*s.v;
    s.end=0;s.last=0;s.start=tick;
    s.life=243+142*s.v;
    s.xyz[0]=s.x;s.xyz[1]=s.y;s.xyz[2]=s.z;
    s.lot++;
 }
 function local(f,h,x,y,z){
    vel.x=f.wx/.143;vel.z=f.wz/.143;vel.lift=0;
    fanAir(f,x,y,z,vel,h);
 }
 function move(f,s,begin,mid){
    const {x,y,z}=s;
    local(f,begin,x,y,z);
    local(f,mid,x+dt*.5*vel.x,y+dt*.5*vel.lift,z+dt*.5*vel.z);
    s.x+=dt*vel.x;s.y+=dt*vel.lift;s.z+=dt*vel.z;
    s.xyz[3*s.end]=s.x;s.xyz[3*s.end+1]=s.y;s.xyz[3*s.end+2]=s.z;
    s.last=Math.min(steps-1,s.last+1);
 }
 function solve(f){
    if(target!==f||f.tick<tick){
       target=f;tick=0;
       for(const s of motes){
          s.start=s.i%4===0?0:Math.floor(s.phase*235);
          s.lot=0;s.life=0;s.last=0;
       }
    }
    while(tick+span<=f.tick){
       fireflyAxis(f,a,tick*STEP);
       fireflyAxis(f,b,tick*STEP+dt*.5);
       for(const s of motes){
          if(tick<s.start)continue;
          if(tick-s.start>=s.life||s.y<f.y-.074)seed(f,s,a);
          s.end=(s.end+1)%steps;
          move(f,s,a,b);
       }
       tick+=span;
    }
 }
 function trails(f){
    const k=ss(0,24,f.tick)*ss(0,132,fireflyTicks-f.tick);
    const skip=CALM?4:1;
    for(let i=0;i<n;i+=skip){
       const s=motes[i];
       if(!s.last||s.start>tick)continue;
       const age=f.tick-s.start;
       const opacity=k*ss(0,19,age)*ss(0,58,s.life-age)*ss(-.102,.59,s.y-f.y);
       if(opacity<.008)continue;
       const t=s.xyz,p=3*s.end,y=t[p+1],x=t[p],z=t[p+2];
       const size=.38+s.v*.68;
       const alpha=(.782+.212*Math.cos(age*.087+i))*opacity;
       glow.dot(x,y,z,.813*size,s.hue,alpha);
       const thread=s.i%7===0;
       const count=thread?s.last:Math.min(s.last,8);
       for(let j=0;j<count;j++){
          const a=3*((s.end-j+steps)%steps),b=a===0?t.length-3:a-3;
          const m=1-j/count,k=alpha*(thread?.85:.59);
          const w=m*(thread?.036:.017)*size;
          rays.line(t[a],t[a+1],t[a+2],t[b],t[b+1],t[b+2],w,w*.941,s.hue,k*m,k*(m-1/count));
       }
       rays.line(x-.054*size,y-.074*size,z-.016,x+.054*size,y+.074*size,z+.016,.056*size,0,s.hue,alpha);
    }
 }
 function spread(f){
    const shift=f.tick*STEP;
    fireflyAxis(f,base);
    const hue=0xffe484;
    const heat=base.power*ss(116,13,f.tick);
    if(heat>.01)glow.dot(base.x,f.y+.82,base.z,6.227,hue,heat*.997);
    const n=CALM?2:5;
    for(let r=0;r<n;r++){
       const k=(shift*.53+r/n)%1;
       const opacity=(1-k)*ss(.01,.24,k)*base.power;
       const w=(.027+.017*opacity)*(CALM?.657:1);
       const color=r===1?0x68ffee:hue;
       let x0=0,y0=0,z0=0;
       for(let i=0;i<=45;i++){
          const t=i/45,a=r*.4+f.spin*(k*3.702+t*4.93);
          const h=1+14.406*k+7.046*t;
          const rad=3.751+.824*Math.cos(h*.221)+1.894*ss(15,25,h);
          const x=base.x+Math.cos(a)*rad,z=base.z+Math.sin(a)*rad,y=f.y+h;
          const alpha=Math.sin(Math.PI*t)*opacity;
          if(i)rays.line(x0,y0,z0,x,y,z,w*alpha,w*alpha,color,.547*alpha);
          if(i%4===0)glow.dot(x,y,z,1.68,color,.47*alpha);
          x0=x;y0=y;z0=z;
       }
    }
 }
 return ()=>{
    const f=liveFirefly();
    root.visible=!!f&&(mode==='play'||mode==='pause'||mode==='photo')&&!caravan.duty&&!passage;
    if(!root.visible){if(!f)target=null;return;}
    solve(f);rays.clear();glow.clear();
    trails(f);spread(f);rays.finish();glow.finish();
 };
}
let fireflyArt=null;
function paintFirefly(){
 if(liveFirefly()&&!fireflyArt)fireflyArt=fireflyPrint();
 if(fireflyArt)fireflyArt();
}
