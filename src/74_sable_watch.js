/* The island answers with the clock from under your feet. Each
   brass hand starts on the bell its player rang. When they meet,
   the seconds come loose as paper swallows and fly to the pier. */
function sablePinion(d){
 const a=new Sheet(false);
 const ivory=0xffedae,red=0xc8221a,blue=0x123454,teal=0x02abab,gold=0xffb23b;
 const fill=d<0?[0x123952,0x0e6477,0x14b9aa,0x63ebd3,0xfff8c7]:
    [0x4a2537,0xbb1c26,0xee451a,0xff8a2b,0xffefb5];
 const v=(x,y,z)=>[x*d,y,z];
 for(let j=10;j>=0;j--){
    const u=j/10,span=19.68-11.828*Math.pow(u,1.47),rise=13.38-20.076*u;
    const p=(k,h,f)=>v((1-u)*2.275+span*k,rise*k+1.613-3.64*u-2.97*Math.sin(Math.PI*k)+h,f-j*.167);
    const root=p(0,0,.4),rib=p(.673,0,1.864),tip=p(1,0,-.614);
    const aft=p(.557,-2.276,-.664),fore=p(.612,1.675,.341);
    const ink=fill[j===0?4:j<4?3:2],dark=fill[j<4?2:1];
    a.tri(root,fore,rib,ink).tri(fore,rib,tip,j%2?ink:ivory);
    a.tri(root,rib,aft,fill[0]).tri(rib,aft,tip,dark);
    a.tri(root,rib,p(.577,-.354,1.733),gold);
    const barb=p(.819,-.732,.268);
    a.tri(rib,barb,tip,j%3?gold:ivory);
    a.tri(root,p(.457,.491,1.415),rib,dark);
 }
 for(let j=7;j>=0;j--){
    const x=6.862-4.837*j/7,y=3.767-1.341*j;
    const w=v(0,0,1.17),u=v(x,y,2.364),f=v(.68*x,y*.64-1.382,2.778);
    const l=v(.794*x,y*.838+.568,1.464);
    a.tri(w,u,f,j%2?fill[1]:fill[2]).tri(w,u,l,ivory);
    a.tri(f,u,v(2,-3.187,1.98),j%3?gold:d<0?teal:red);
 }
 a.tri(v(-1,1,2.08),v(3.967,-.66,3.16),v(-.82,-4.26,2.481),blue);
 return a;
}
function sableBrass(){
 const a=new Sheet(false).at(0,0,0);
 const gold=0xffbc39,lip=0xffed9c,night=0x1b183c,red=0xb22216;
 a.ring(48,8.643,-.822,8.317,.391,0xa54924,night,.028);
 a.ring(48,8.318,.389,7.942,.419,gold,lip);
 a.ring(48,7.942,.419,7.631,.055,night,red);
 a.ring(12,1.957,.291,1.356,1.109,gold,0xb04c17);
 a.ring(12,1.356,1.109,1.062,1.363,red,0xff621c);
 a.disc(12,1.063,1.364,0xd3210b);
 for(let j=0;j<12;j++){
    a.at(0,0,0,j*TAU/12);
    const flare=j%3===0;
    const tip=flare?-10.691:-9.071;
    a.tri([0,.748,-7.93],[-.678,.21,-8.427],[0,.072,tip],gold);
    a.tri([0,.748,-7.93],[.678,.21,-8.427],[0,.072,tip],lip);
    if(flare)a.tri([0,.791,-8.046],[.315,.519,-8.693],[0,.417,-9.319],red);
 }
 for(const d of [-1,1]){
    a.at(0,0,0,d*.18);
    a.tri([-.132,1.39,0],[0,1.39,1.028],[.07,1.39,-.96],lip);
    a.tri([-.061,1.39,-.438],[d*.873,1.39,-.147],[.037,1.393,.173],lip);
    a.at(0,-.76,0,d*.387);
    a.tri([-1.133,0,7.231],[.683,0,7.47],[0,1.631,14.318],d<0?0x0aaea6:0xe53519);
    a.tri([.117,.155,8.103],[.696,.04,7.471],[0,1.668,14.318],lip);
 }
 return a;
}
function sableSkywork(root){
 const dial=branch(root),base=flatModel(sableDial(),dial),casework=flatModel(sableBrass(),dial);
 for(const m of [base,casework])m.rotation.x=Math.PI*.5;
 base.scale.setScalar(4.411);
 const wings=[-1,1].map(d=>{
    const joint=branch(dial,d*4.931,0,-1.924);
    flatModel(sablePinion(d),joint);
    return joint;
 });
 const flocks=[3,4,2].map(i=>kindredFlight(root,1,114,otherPaper(i)));
 return {dial,wings,flocks};
}
function sableHands(v,s,t,calm,size,y){
 const c=v.lines,w=v.shine,watch=v.watch;
 const finish=calm?4:s.finish*STEP,leaving=ss(0,1.426,s.sail*STEP);
 const k=size*ss(.808,2.537,finish)*(1-leaving);
 const dial=watch.dial;
 dial.visible=k>.001;
 if(!dial.visible)return;
 const x=-112,z=278;
 dial.position.set(x,y,z);dial.scale.setScalar(k);
 const tilt=-.163+.066*Math.sin(.67*t),sway=.147*Math.sin(.573*t);
 dial.rotation.set(tilt,sway,0,'YXZ');
 const ink=s.score===7?0xffc033:0x8df4eb;
 w.dot(x,y,z,44*k,ink,.618);
 for(let j=0;j<2;j++){
    const d=j?1:-1,up=Math.sin(3.168*t+.944),u=ss(1.455,2.984,finish)*(1-leaving);
    watch.wings[j].rotation.set(.071*up,d*(.26+.217*up+(1-u)*.73),d*(.121*up-(1-u)*1.3),'ZYX');
 }
 const pos=(a,r,h=.759)=>crewV(Math.sin(a)*r,Math.cos(a)*r,h)
    .multiplyScalar(k).applyQuaternion(dial.quaternion).add(dial.position);
 const hand=(a,r,width,deep,ink,light)=>{
    const start=pos(a,-.957,deep),p=pos(a,r,deep);
    c.line(...start,...p,k*width,k*.103,ink,1);
    c.star(...p,k*.163,k*.739,light,.99,-a);
    w.dot(...p,k*3.769,ink,.704);
 };
 for(let j=0;j<3;j++){
    const i=s.traces[j]?.i??s.last;
    const a=(i-1)*Math.PI/2-TAU*(2+j);
    const u=ss(1.366+.188*j,3.736+.173*j,finish);
    const to=[-1.051,0,.99][j];
    hand(lerp(a,to,u),[5.032,6.943,5.993][j],.387-.047*j,.614+j*.16,sableTone[i],0xffefad);
 }
 const h=ss(3.437,4.267,finish)*ss(4.983,4.417,finish);
 if(!calm&&h>0){
    const tip=pos(0,0,1.713);
    c.star(...tip,.742*k,6.138*k,0xffea93,h*.861,t*.339);
    w.dot(...tip,18*k,0xff761b,h*.983);
 }
 for(let j=0;j<12;j++){
    const a=j*TAU/12,p=pos(a,j%3===0?10.678:9.245,.327);
    w.dot(...p,3.67*k,0xffc533,.638);
    c.star(...p,.157*k,.779*k,0xffedae,.763,t*.617+a);
 }
}
function sableSkyBirds(v,s,t,calm){
 const finish=calm?6:s.finish*STEP,sail=s.sail*STEP;
 const show=!!s.finish&&sail<7.562;
 const {watch}=v;
 if(!watch&&!show)return;
 if(!v.watch)v.watch=sableSkywork(v.root);
 if(!show){
    v.watch.dial.visible=false;
    for(const group of v.watch.flocks)group.flock.visible=false;
    return;
 }
 const c=v.lines,w=v.shine;
 const phone=ss(1.39,.417,camera.aspect);
 const size=1-.413*phone,y=28.16-2.716*phone+.53*Math.sin(t*1.686);
 sableHands(v,s,t,calm,size,y);
 const drift=ss(0,1.483,sail);
 const off=ss(7.562,5.712,sail);
 const fwd=s.sail?otherLine(s.route,Math.min(7.917,sail+.723)):P;
 const bearing=s.sail?Math.atan2(-fwd.vx,-fwd.vz):0;
 const away=Math.sin(bearing),north=Math.cos(bearing);
 for(let i=0;i<3;i++){
    const group=v.watch.flocks[i],hue=sableTone[i];
    const b=sableBells[i];
    group.flock.visible=true;
    let n=0;
    for(let j=0;j<114;j++){
       const f=j/114,side=j%2?1:-1;
       const launch=ss(.08+f*.737,2.099+f*1.24,finish);
       if(!launch)continue;
       const q=hash2(j+72,i+764),r=hash2(j*37,9+i),angle=i*TAU/3+f*TAU+t*.432;
       const span=(16.48+q*3.671)*size;
       const u=ss(.086+q*.728,1.536+q*1.112,sail);
       const bias=9.128*Math.sin(Math.PI*launch);
       const wing=1.362*Math.sin(angle*8+t*1.426);
       const x=lerp(b.x,-112+Math.sin(angle)*span*1.736,launch)+bias*Math.sin(j);
       const h=lerp(b.y+1.541,y+Math.cos(angle)*span*.81+wing,launch)+bias*(q+.41);
       const z=lerp(b.z,273.28+14.9*Math.sin(angle*2.017)+7.14*r,launch);
       const width=side*(3.161+f*24.571+3.724*r+wing);
       const lead=3.115+f*15.7+9.748*q;
       const a=lerp(x,P.x+width*north-lead*away,u);
       const m=lerp(h,P.y+2.914+(r-.465)*13.418+wing+3.174*Math.sin(angle),u);
       const l=lerp(z,P.z-width*away-lead*north,u);
       const k=launch*off*ss(2.316,8.714,Math.hypot(a-camera.position.x,m-camera.position.y,l-camera.position.z));
       const yaw=angle+Math.PI*.5;
       const quat=Q4.setFromEuler(E3.set(.41*Math.cos(angle*3),yaw+angDiff(bearing,yaw)*u,
          .462*Math.sin(angle+q+2.63*t),'YXZ'));
       const scale=k*(.143+.335*q+drift*.127);
       setInst(group.flock,n,a,m,l,quat,scale);
       group.flap.setX(n++,.971*Math.sin(j*2.464+t*(10.017+q*5.46)));
       if(j%5===2){
          w.dot(a,m,l,3.871*scale,hue,k*.632);
          c.star(a,m,l,.169*scale,1.052*scale,0xffed9c,k*.91,angle);
       }
    }
    group.flock.count=n;group.flock.instanceMatrix.needsUpdate=group.flap.needsUpdate=true;
 }
}
