/* The keeper stays on the ground, while the courier moves freely.
   The canopy meets the ascending heel then falls away on landing. */
function crewRainShow(v,q){
 const z=q.rainward,t=z?.start?q.t-z.start:-1;
 if(t<3||t>136||q.plane||q.keeper?.fade||z.bolts[0]?.role===8){
    if(v.rainGuest)v.rainGuest.mesh.visible=false;
    return;
 }
 if(!v.rainGuest){
    const r=v.rainGuest=crewIroRig();
    v.sc.add(r.mesh);
    r.mesh.castShadow=false;
 }
 const r=v.rainGuest,base=z.foot;
 const cover=ss(2,19,t)*ss(131,91,t),h=crewLead(q);
 const at=crewGap(h,base)<1.679?Math.min(0,h.y-base.y-2.937):0;
 const show=ss(3,17,t)*ss(132,96,t)*ss(-2.7,-.614,at);
 const guest={...base,y:base.y+at,vx:0,vz:0,stride:0,second:true,flash:0,stun:0,
    iro:{canopy:cover,glance:.694*ss(44,21,t),height:0},
    plan:{age:t,wind:39,form:'wheel',sign:1}};
 crewIroPose(r,guest,q.clock*CREW_DT);
 r.show.x=show;r.show.z=1.174;
 r.mesh.visible=show>.004;
}
function crewRainInk(fx,q){
 const z=q.rainward,t=q.t-z.start;
 const {add,paint}=fx;
 const h=crewLead(q),blue=0x38edff;
 if(z.ready){
    const origin=crewV(h.x,h.y+.072,h.z);
    const k=sat((z.ready-q.t)/174),spin=q.t*.039;
    for(const side of [-1,1]){
       crewCloudCircle(fx,origin,.86,blue,.796,.056,spin+(side<0?Math.PI:0),2.72*k,crewV(1,0,0),crewV(0,0,1));
    }
    return;
 }
 if(t<=91){
    const base=z.foot,k=ss(91,31,t);
    for(let i=0;i<(fx.level?14:7);i++){
       const a=i*2.4+q.clock*.057,u=((i*17+t)%69)/69;
       const y=u*4.81,rad=.69+u*1.273;
       const at=crewV(base.x+Math.cos(a)*rad,base.y+y,base.z+Math.sin(a)*rad);
       const to=crewV(base.x+Math.cos(a-.31)*rad,base.y+y-.47,base.z+Math.sin(a-.31)*rad);
       add.dash(at,to,.036,blue,.714*k*(1-u),.47*k);
    }
 }
 for(const b of z.bolts){
    const u=q.t-b.impact,age=q.t-b.t;
    if(u>72)continue;
    const c=crewCharacter(b.role),hot=b.last?crewFoil:c.bright;
    const cold=b.last?0xff8e32:c.color,seed=b.t+b.role*63;
    const d=crewV(b.point.x,b.point.y+.116,b.point.z);
    const from=crewVec(b.from);
    const n=ss(-14,0,u)*ss(19,2,u);
    if(u<0){
       const k=ss(0,b.impact-b.t,age);
       crewCloudCircle(fx,d,1.396-1.064*k,hot,.91,.063,0,TAU,crewV(1,0,0),crewV(0,0,1));
       add.dash(from,crewVec(from).lerp(d,k),.031,cold,.611,.43);
    }
    if(n&&b.foe){
       const k=CALM?.352*n:n;
       const top=d.clone().add(crewV(.28+Math.sin(seed)*1.017,16.57,.832));
       crewIroBolt(fx,d,top,seed,k,false,b.last?1.3:.796,hot,cold);
       add.card(d,1.971,2.086,hot,k*.547);
    }
    if(u>=0&&b.hits){
       const k=ss(72,3,u);
       crewCloudCircle(fx,d,lerp(.276,b.last?4.39:2.96,ss(0,57,u)),cold,k,.061,0,TAU,crewV(1,0,0),crewV(0,0,1));
       crewSplinters(fx,d,seed,u/72,23,cold,hot,4.21,.044,.118);
    }
 }
}
