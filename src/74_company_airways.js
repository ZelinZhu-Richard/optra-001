/* A wooden embroidery hoop with foil edges, mirrored pennants and a
   postal seal. Two reusable colours, one active at a time. The others
   are drawn as trails until they become the next gate. */
function crewAirHoop(gold){
 const s=new CrewClay(),c=CREW_LARK;
 const start=gold?c.poppy:c.water,end=gold?c.honey:c.glass;
 const at=[0,0,0],axis=[0,0,1],point=(u,r,z)=>[r*Math.cos(u),r*Math.sin(u),z];
 s.gilt(.58).hoop(at,axis,10.322,.409,(i,j)=>i%8<2?crewGold:i%8<3?c.white:j===4?c.midnight:start,72,7);
 s.gilt(1).hoop(at,axis,9.89,.118,end,72,5);
 s.hoop(at,axis,10.836,.147,crewGold,72,4);
 for(let i=0;i<12;i++){
    const t=TAU*i/12;
    const a=point(t-.05,10.707,0),b=point(t+.05,10.707,0),m=point(t,9.99,.57),n=point(t,9.99,-.57);
    const tip=point(t,i%3?11.713:12.934,0);
    s.quad(a,m,b,tip,i%3?crewGold:end);
    s.quad(b,n,a,tip,i%3?crewOld:end);
 }
 for(const d of [-1,1]){
    const foot=[d*10.74,0,0],p=[d*11.098,1.021,0];
    const a=[d*15.362,2.166,.105],b=[d*14.269,.981,-.04],t=[d*11.21,-.343,0];
    s.gilt(.03).quad(foot,p,a,b,c.white);
    s.tri(foot,[d*12.751,1.395,0],a,end);
    s.tri(t,[d*14.151,.717,-.12],[d*12.85,-.256,.03],start);
    s.jewel(d*10.379,0,0,.881,.88,.694,c.midnight,8,4);
    s.gilt(1).hoop([d*10.379,0,0],axis,.822,.154,crewGold,12,4);
 }
 s.gilt(.631).jewel(0,10.33,0,1.463,1.48,.633,start,14,5);
 s.hoop([0,10.33,0],axis,1.371,.16,crewGold,18,4);
 for(const side of [-1,1]){
    s.quad([0,9.391,side*.652],[.714,10.332,side*.653],[0,11.28,side*.653],[-.714,10.332,side*.653],c.white);
 }
 const mat=crewActorMat(start);
 const gate=new THREE.Mesh(crewClothGeometry(s,null),mat);
 gate.visible=false;
 return gate;
}
function crewAirRim(fx,q,g,alpha,next,age=0){
 const {paint,add}=fx,r=g.r,t=fx.time;
 const right=crewVec(g.right),up=crewVec(g.up);
 const point=(angle,radius,depth=0)=>crewVec(g).addScaledVector(right,Math.cos(angle)*radius)
    .addScaledVector(up,Math.sin(angle)*radius).addScaledVector(g.normal,depth);
 const light=g.roll?0xffb741:0x67ffe8;
 const main=g.roll?0xff8618:0x1bd8ce;
 const n=next?32:48;
 let prev=point(0,r);
 const ring=r*(1+age*.418);
 for(let i=1;i<=n;i++){
    const p=point(i*TAU/n,ring);
    if(next&&i%4!==0||age){
       paint.dash(prev,p,next?.417:.518,main,alpha,alpha,0);
       add.dash(prev,p,next?.581:1.414,light,alpha*.544);
    }else if(!next){
       add.dash(prev,p,1.077,light,alpha*.73);
    }
    prev=p;
 }
 if(age){
    for(let i=0;i<34;i++){
       const u=i*2.412,s=hash2(i,g.i);
       const p=point(u-age*.388,ring+age*s*8,age*(4+20*s));
       paint.card(p,.627,.387,i%2?light:0xfff6cc,alpha,0,u+age*8);
       add.card(p,1.895,1.895,light,alpha*.776);
    }
    return;
 }
 if(!next){
    for(let i=0;i<10;i++){
       const ang=t*(g.roll?1.84:.92)+i*TAU/10;
       const a=point(ang,r*.963),b=point(ang+.242,r*.963);
       paint.dash(a,b,.139,0xfff6c2,alpha,.217*alpha,0);
       add.card(a,2.681,2.681,light,.782*alpha);
       if(g.roll){
          const near=point(ang+.088,r*.92);
          paint.dash(a,near,.209,0xffe2a4,alpha);
       }
    }
 }
}
function crewEchoPlane(v,fx,q,r){
 const elapsed=q.t-r.lap,t=crewGhostPose(r.reel,elapsed,r.old);
 if(!t)return;
 // Old best lines store the flight path alone. Project it through
 // this pilot's current mount, including a change in the Hangar.
 const paint=q.book.air.paint,gilt=paint===CREW_PIPER&&q.book.air.sound.gold===CREW_SOUND_FULL;
 if(!v.runner||v.runner.paint!==paint||!!v.runner.gilt!==gilt){
    if(v.runner)crewDropRig(v.runner);
    const l=v.runner=crewSkylarkRig(true,paint,gilt);
    l.paint=paint;
    l.mesh.renderOrder=2;v.sc.add(l.mesh);
 }
 const a=crewLead(q),p=v.runner;
 const d=Math.hypot(a.x-t.x,a.y-t.y,a.z-t.z);
 p.mesh.visible=d<273;
 if(!p.mesh.visible)return;
 p.mesh.position.copy(crewVec(t));p.root.rotation.set(t.pitch,t.yaw,CALM?0:t.bank,'YXZ');
 if(p.living)crewPiperBeat(p,t,fx.time,0);
 else p.j.prop.rotation.z=fx.time*58.93;
 const alpha=ss(274,171,d)*ss(0,31,elapsed);
 p.show.set((.191+.661*ss(.61,5.32,d))*alpha,0,0,1);
 for(const side of [-1,1]){
    const point=p.living?crewRayPin(p,'fin'+side+'.12',[21.24*side,1.74,3.884]):
       crewV(3.13*side,.428,0).applyQuaternion(p.root.quaternion).add(p.mesh.position);
    fx.add.card(point,.855,.855,0x61e6fe,.714*alpha);
 }
}
function crewRaceInk(fx,v,q){
 const r=q.plane.race;
 if(r.reel&&r.lap>=0&&q.book.air.show)crewEchoPlane(v,fx,q,r);
 if(r.passed&&q.t-r.passed.at<94){
    const age=(q.t-r.passed.at)/94;
    crewAirRim(fx,q,r.passed.g,ss(.92,0,age),false,age+.001);
 }
 if(!r.aim)return;
 const p=r.aim,a=crewLead(q),dir=crewVec(p.normal);
 if(!v.airHoops){
    v.airHoops=[crewAirHoop(false),crewAirHoop(true)];
    for(const g of v.airHoops)v.sc.add(g);
 }
 const g=v.airHoops[+p.roll];
 g.visible=true;g.position.copy(crewVec(p));
 g.scale.setScalar(p.r*.1);
 g.rotation.set(p.pitch,p.yaw,0,'YXZ');
 crewAirRim(fx,q,p,1,false);
 for(let i=r.gate+1;i<Math.min(r.gate+4,r.marks.length);i++){
    const b=r.marks[i];
    if(crewGap(a,b)>318)continue;
    crewAirRim(fx,q,b,.92/(i-r.gate),true);
 }
 const next=r.marks[r.gate+1];
 if(next){
    const scale=Math.min(crewGap(p,next)*.26,26);
    const front=crewVec(p).addScaledVector(dir,scale);
    const end=crewVec(next).addScaledVector(next.normal,-scale);
    // A head-on approach can project the whole path onto one
    // pixel. Give shallow angles less bloom and fewer guide lights.
    const ray=crewVec(p).sub(v.cam.position).normalize();
    const facing=Math.abs(ray.dot(crewVec(next).sub(crewVec(p)).normalize()));
    const side=ss(.999,.934,facing);
    const count=6+Math.floor(15*side);
    for(let i=0;i<count;i++){
       const t=(i+fx.time*3.041%1)/count,u=1-t;
       const x=crewVec(p).multiplyScalar(u*u*u).addScaledVector(front,3*u*u*t)
          .addScaledVector(end,3*u*t*t).addScaledVector(next,t*t*t);
       const size=i%4?.618:1.022;
       fx.add.card(x,size*2.191,size*2.191,0xffe599,.064+.314*side);
       fx.paint.card(x,size,size,0xffedbc,.475+.268*side,1);
    }
 }
}
