function crewLetterwingSeat(v,n,time,size){
 if(!v.letterwing||v.letterwing.gold!==n.gold){
    if(v.letterwing)crewDropRig(v.letterwing);
    v.letterwing=crewLetterwingRig(n.gold);
    v.sc.add(v.letterwing.mesh);
 }
 crewLetterwingPose(v.letterwing,n,time,size);
 return v.letterwing;
}
function crewNinthShow(v,q){
 const n=q.ninth;
 if(!n||n.age<n.call||q.plane||q.archive?.line)return;
 const t=n.path?n.path.age-n.path.span:-171;
 const opacity=ss(n.call,n.call+8,n.age)*ss(45,22,t);
 const bank=n.path?.attack?-.376*ss(-47,0,t):.216;
 const size=.693+.247*ss(-28,0,t);
 crewLetterwingSeat(v,{...n,opacity,bank},q.clock*CREW_DT,size);
}
function crewWingLights(fx,r,alpha,w=1){
 const t=fx.time,k=alpha*r.show.x;
 for(const d of [-1,1]){
    const p=r.j['end'+d].getWorldPosition(crewV());
    crewFlair(fx,p,.649+t*d*.473,k,.548*w,crewGold,crewShine);
    const tail=r.j['silk'+d+'-3'].localToWorld(crewV(0,0,.351));
    fx.add.card(tail,.289*w,.28*w,0xff4f36,k*.736);
    for(let j=0;j<5;j++){
       const u=(t*1.369+j*.2)%1,phase=d*(t+3.151*j);
       const dot=crewPolar(tail,phase,u*.322*w,-u*.41*w);
       fx.add.card(dot,.067*w,.081*w,crewGold,k*(1-u),1,phase);
    }
 }
}
function crewNinthInk(fx,v,q){
 const n=q.ninth,r=v.letterwing;
 if(!n||!r?.mesh.visible)return;
 const t=fx.time,c=n.gold?0xffad41:0xffefbc,p=r.mesh.position;
 const k=ss(n.call,n.call+41,n.age)*r.show.x;
 const path=n.path;
 const light=n.light,hot=path?.attack?0xff6141:0x70ffda;
 crewWingLights(fx,r,k,.777);
 fx.add.card(p,1.497,1.495,c,k*(.217+.15*light));
 if(crewNinthOpen(n)){
    const f=1-(n.age-n.ready)/CREW_NINTH_WINDOW;
    const mid=crewV(n.x,n.y-.186,n.z);
    crewArc3D(fx.add,mid,.883,.921,c,k*.673,t*-1.936,f*Math.PI,0,41,.154);
 }
 let prev=p;
 const count=n.ribbon.length;
 for(let i=0;i<count;i++){
    const point=n.ribbon[(n.cursor+15-i)%16],f=1-i/count;
    if(crewGap(point,prev)>4)break;
    const size=(n.path?.267:.102)*f;
    fx.add.dash(prev,point,size,c,k*f*.846,k*f*.539,3,.68,hot);
    if(i%3===1)fx.add.card(point,.128*f,.189*f,hot,k*f*.838,1,i+t);
    prev=point;
 }
}
function crewNinthBloom(fx,e,age){
 const t=age/84,k=ss(1,.43,t),strike=e.type==='ninthSeal';
 const c=strike?0xff8239:0x3af29f;
 const p=crewV(e.x,e.y+1.03,e.z),r=strike?4.11:2.64,d=r*ss(-.16,.71,t);
 for(let i=0;i<8;i++){
    const a=i*TAU/8+2.76*t,colour=CREW_BEASTS[i].tone;
    crewMarkArc(fx,fx.add,e,d*.917,d,colour,k*.788,a,.358,.086,11);
    const b=crewPolar(e,a,d,.31+Math.sin(Math.PI*t)*1.137);
    crewFlair(fx,b,a,k*.95,.481,colour,crewShine);
    fx.add.dash(crewPolar(e,a-.291,d*.632,.634),b,.145,colour,k*.342,k*.718);
 }
 crewFlair(fx,p,1.177,k*.61,1.477,c,crewShine);
 crewSplinters(fx,p,e.id,t,24,c,crewGold,r,.139,.513,true);
}
