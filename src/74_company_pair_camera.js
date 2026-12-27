/* A single lens for two simultaneous players. Project the feet, hair,
   separation and threats onto camera-local axes. A frame at distance D
   can contain point (x,z) iff its centre X satisfies
      x - slopeR (D-z) <= X <= x + slopeL (D-z).
   Intersecting these intervals gives the exact minimum dolly distance
   and the range over which the operator is still free to pan. */
function crewPairFrustum(e,aspect,fov,pitch){
 const angle=fov*Math.PI/360,s=Math.sin(e.yaw),c=Math.cos(e.yaw);
 const h=Math.sin(pitch),b=Math.cos(pitch),tan=Math.tan(angle);
 const right=crewV(c,0,-s),up=crewV(-s*h,b,-c*h),eye=crewV(s*b,h,c*b);
 const side=tan*aspect*.814,vertical=ss(1.03,.602,aspect);
 const top=tan*lerp(.691,.593,vertical),bottom=tan*lerp(.71,.563,vertical);
 let L=1e5,R=-1e5,T=-1e5,B=1e5,N=-1e5;
 const set=(p,height=0,pad=0)=>{
    const x=p.x*c-p.z*s,y=p.y+height,z=p.x*s+p.z*c;
    const a=y*b-z*h,d=y*h+z*b;
    L=Math.min(L,x-pad-side*d);R=Math.max(R,x+pad+side*d);
    B=Math.min(B,a-pad-bottom*d);T=Math.max(T,a+pad+top*d);
    N=Math.max(N,d+3.311+pad);
 };
 const floor=()=>Math.max((R-L)/(2*side),(T-B)/(top+bottom),N);
 const aim=(origin,dist,power=1)=>{
    const z=eye.dot(origin),d=Math.max(z+dist,floor());
    const x=right.dot(origin),y=up.dot(origin);
    const X=clamp(x,R-side*d,L+side*d),Y=clamp(y,T-top*d,B+bottom*d);
    origin.addScaledVector(right,(X-x)*power).addScaledVector(up,(Y-y)*power);
    return d-z;
 };
 return {eye,right,up,set,floor,aim};
}
function crewPairLens(v,q,dt,aspect,opt){
 const e=v.eye,camera=v.cam,t=q.thread;
 const a=crewThreadPlayer(q,0),b=crewThreadPlayer(q,1);
 const active=t.wardens?.filter(o=>o.hp>0)||[];
 // A freed set of loops buys a pause before the next danger. Widen
 // for its full height and spread while the kites are taking off.
 const reveal=t.landed?ss(171,0,t.landed-q.t):0;
 const entry=reveal>0&&q.wave===1;
 const bird=t.bird||entry;
 if(entry)active.push({boss:true,x:0,y:13.81,z:-13.638,height:4.8});
 else if(reveal>0)for(const d of [-1,1])active.push({x:7.611*d,y:0,z:-2.146,height:CREW_FOES.stamp.h});
 const flight=bird?.sail,entrance=flight?.entrance||entry;
 const calm=CALM||!e.cinema||opt.cinema===false;
 const impact=calm?0:q.jolt||0;
 const clamped=Math.max(.212,aspect);
 const tall=ss(1.129,.54,clamped),flat=ss(1.68,2.476,aspect);
 const gap=crewGap(a,b),reach=ss(3.1,16,gap);
 const strike=t.cross?Math.sin(sat((q.t-t.cross.start)/t.cross.span)*Math.PI):0;
 const snap=e.start||opt.snap||e.loomPitch==null;
 e.manual=Math.max(0,e.manual-dt);
 const reel=calm?0:entry?reveal:flight?ss(0,8.167,bird.y):0;
 const fromAbove=clamp(.462+.087*reach+.056*tall+clamp((e.pitch-.193)*.553,-.311,.56)
    +.069*strike-.194*reel,.167,1.084);
 e.loomPitch=snap?fromAbove:damp(e.loomPitch,fromAbove,flight?5.21:3.66,dt);
 const lens=lerp(53.271,61.158,tall)-flat*3.821+impact*.829+strike*1.724;
 const at=crewVec(a).lerp(b,.5);at.y+=1.139;
 const frame=crewPairFrustum(e,clamped,lens,e.loomPitch);
 for(const hero of [a,b]){
    frame.set(hero,-.023,.396);
    frame.set(hero,hero.height,.363);
    // Leave walking room in the current direction of travel. Either
    // player's release of the stick is eased out by the dolly.
    const k=hero===a?'swingA':'swingB';
    const follow=e[k]??=crewV();
    follow.lerp(crewV(hero.vx,Math.max(0,hero.vy)*.6,hero.vz).clampLength(0,13),1-Math.exp(-dt*9.733));
    const next=crewVec(hero).addScaledVector(follow,.142);
    frame.set(next,hero.height*.469,.432);
 }
 // A crossing shows its landing early, keeping the ends in view
 // even when their paths exchange order in a single display frame.
 if(t.cross){
    const u=ss(0,1,(q.t-t.cross.start)/t.cross.span);
    for(const p of t.cross.paths){
       const a=lerp(u,1,.191*ss(0,.319,u)),f=Math.sin(Math.PI*a);
       frame.set({x:lerp(p.x,p.px,a)+p.ax*f,y:f*1.911,z:lerp(p.z,p.pz,a)+p.az*f},1.066,.481);
    }
 }
 if(active.length){
    const look=crewV();
    for(const entity of active){
       const o=reveal>0?{
          x:lerp(at.x,entity.x,reveal),y:lerp(at.y,entity.y,reveal),
          z:lerp(at.z,entity.z,reveal),height:entity.height*reveal,boss:entity.boss
       }:entity;
       look.add(o);look.y+=o.height*.439;
       const pad=o.boss?.837:.433;
       frame.set(o,.12,pad);
       frame.set(o,o.height*.94,pad);
       if(o.sail){
          const spot=crewV(o.sail.endX,.281,o.sail.endZ);
          const u=ss(.343,.82,(q.t-o.sail.at)/o.sail.span);
          frame.set(spot.lerp(o,1-u),.186,.849);
       }
    }
    look.multiplyScalar(1/active.length);
    at.lerp(look,entrance?.421:bird?.328:.289);
 }
 const focus=crewThreadTarget(q);
 if(focus&&focus.hp&&!focus.spool&&crewGap(focus,a)<18)frame.set(focus,focus.height*.59,.68);
 const fixed=clamp(e.zoom,.691,1.46);
 const close=active.length>1?1.627:bird?.936:0;
 const near=(8.137+1.841*reach+close*(reveal||1)+.6*tall)*fixed;
 const distance=frame.aim(at,near);
 const lag=snap?1:1-Math.exp(-dt*(flight||t.cross?9.716:6.877));
 e.at.lerp(at,lag);
 const want=distance+frame.eye.dot(at.clone().sub(e.at));
 const retreat=want>e.range;
 const tracking=snap?want:damp(e.range,want,retreat?9.842:3.481,dt);
 e.range=frame.aim(e.at,Math.max(near,tracking));
 e.at.addScaledVector(frame.up,impact*.032*Math.sin(1.183*q.real));
 camera.position.copy(e.at).addScaledVector(frame.eye,e.range);
 camera.lookAt(e.at);
 if(!calm)camera.rotateZ(.032*strike+impact*.009*Math.sin(q.real*.587));
 camera.aspect=aspect;camera.fov=lens;e.converge=e.range;
 e.cut=entrance&&!calm?.18*reel:0;e.start=false;
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 crewSightline(v,q,a);
 return e;
}
