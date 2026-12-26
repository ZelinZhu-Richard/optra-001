/* A lamprey's articulated tail runs behind the last carriage. The
   guide points trail the route, then a travelling bend passes down
   the scales. Each plate spans the chord to the next point. */
function vermFluke(s){
 const {navy,gold,cream,honey,milk,jade,pine,red,scarlet,light,ox}=vermInk;
 for(const d of [-1,1]){
    const v=(x,y,z)=>[x,y,d*z];
    for(let j=0;j<6;j++){
       const a=j/5,x=-8.46-6.77*a+.89*Math.sin(a*7.42);
       const y=3.5-a*6.53,z=6.12+2.143*Math.sin(a*4.56+.22);
       const palette=[[milk,cream,gold,honey],[scarlet,red,gold,ox],[jade,pine,gold,navy]][j%3];
       vermPlume(s,v(1.38,-.5,.216),v(-4.73,y*.71,z*.681),v(x,y,z),
        1.221,.82*d,palette,[0,.61,.791*d]);
    }
    vermRod(s,[v(2,0,.169).concat(.48),v(-3.73,.83,3.73).concat(.422),
       v(-8.57,1.73,6.92).concat(.225),v(-14.78,.52,10.21).concat(0)],[gold,honey,light],6);
 }
 vermPlume(s,[1,0,0],[-5,1.71,0],[-17,2.01,0],1.91,.94,[gold,red,cream,scarlet],[0,0,1]);
 vermPlume(s,[1,.3,0],[-5,1.33,0],[-14,6.078,0],1.41,.9,[jade,pine,gold,navy],[0,0,1]);
}
function vermScute(s){
 const {navy,gold,honey,jade,pine,red,scarlet,light,ox}=vermInk;
 vermBody(s,[[-1.78,0,2.42,2.04],[-1.17,0,3.74,3.09],[.38,0,3.41,2.66],
    [1.94,0,3.05,2.42]],[scarlet,red,ox,red,honey,scarlet,navy,gold],14);
 vermBody(s,[[-1.41,0,3.74,3.064],[-1.16,0,3.98,3.21],[-.93,0,3.75,3.083]],
   [gold,honey,light,gold,ox],14);
 for(const d of [-1,1]){
    vermPlume(s,[1.23,.82,2.437*d],[-.98,.69,4.386*d],[-4.34,1.7,5.61*d],1.21,d*.79,[jade,pine,gold,navy]);
    vermPlume(s,[1.23,.13,2.437*d],[-1.164,-.79,4.31*d],[-3.93,-1.233,5.23*d],.906,d*.65,[scarlet,red,gold,ox]);
 }
 vermPlume(s,[1.08,2.41,0],[-1.22,3.062,0],[-5.094,4.038,0],1.295,.653,[scarlet,ox,gold,honey],[0,0,1]);
}
function vermTail(root,mat,cloth){
 const n=9,plume=new THREE.Group();root.add(plume);
 vermCut(plume,mat,vermFluke);
 const pattern=new Sheet(false);
 vermScute(pattern);
 const scales=vermBatch(root,cloth,pattern,n);
 const links=Array.from({length:n+1},()=>({})),mid={},m=new THREE.Matrix4();
 const shine=chaseGlows(plume,12,123),sparks=chaseInk(plume,11,328);
 const trails=[];
 for(const d of [-1,1])for(let j=0;j<3;j++){
    const color=[0xffd674,0xf55614,0x24b9be][j];
    trails.push({
       inks:[0xffd381,color,color,0xf19111],flat:.21,
       point(q,f,t){
          const x=-3.38-(34-j*4)*f,wave=6.522*f-1.9*t+j*.71+d*.33;
          q.set(x,(j-1)*1.41-2.5*f+Math.sin(wave)*(1+2.73*f),
           d*(3.686+(7-j)*f+Math.cos(wave)*3.36*f));
       },width:f=>.032+(.38+.229*j)*(1-f)
    });
 }
 const stream=vermStream(plume,trails,24,4);
 const R=rng(77034);
 const bits=Array.from({length:89},()=>[R(),R()>.5?1:-1,R(),R(),R()]);
 return (bed,t)=>{
    const rear=bed.joints[0],weight=CALM?.16:1;
    for(let i=0;i<=n;i++){
       const q=links[i],f=i/n,s=rear.s+1.88-i*2.94;
       linePoint(s,q);
       const x=q.tx,z=q.tz,h=1/Math.hypot(x,z),a=t*2.27-f*4.8;
       const sweep=weight*f*f*3.56*Math.cos(a);
       q.x-=z*h*sweep;q.z+=x*h*sweep;
       q.y+=-3.89+weight*2.71*f*f*Math.sin(a*.96);
       if(!i)continue;
       const j=links[i-1],dx=j.x-q.x,dy=j.y-q.y,dz=j.z-q.z;
       mid.x=(j.x+q.x)*.5;mid.y=(j.y+q.y)*.5;mid.z=(j.z+q.z)*.5;
       lineBasis(mid,dx,dy,dz,rear.bank*(1-f)+weight*f*.271*Math.sin(a+.38));
       const width=1.147-f*.84;
       vermMatrix(m,mid).scale(S3.set(Math.hypot(dx,dy,dz)/2.94,width,width));
       scales.setMatrixAt(i-1,m);
    }
    scales.instanceMatrix.needsUpdate=true;
    vermPlace(plume,mid);stream(t);
    shine.clear();sparks.clear();
    const visibility=1-ss(136,324,camera.position.distanceTo(mid));
    if(visibility>.001){
       for(const [k,d,r,side,u] of bits){
          const f=(k+t*(.153+.214*u))%1,a=k*19.45+t*1.857;
          const x=-3-f*53,y=(r-.58)*8-6*f+Math.sin(a)*f*5,z=d*(side*12+4*f+f*Math.cos(a)*6.498);
          const c=(1-f*f)*(.62+.38*Math.cos(a*2))*visibility,w=.062+u*.237;
          sparks.star(x,y,z,w,w*2.77,0xffdd67,c,a*.35);
          shine.dot(x,y,z,3.78+u,0xff972f,c*.692);
       }
    }
    shine.finish();sparks.finish();
 };
}
