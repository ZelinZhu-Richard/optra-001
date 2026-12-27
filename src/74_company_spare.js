/* The spare second opens as a small twelve-point dial over the
   dodging courier. A single amber copy enters on the other flank. */
function crewSpareInk(fx,v,q){
 const s=q.spare,{add}=fx;
 const near=s.offer,h=crewLead(q),gold=0xffbd47,ice=0x6bffdc;
 if(near&&near.until>q.t){
    const k=(near.until-q.t)/65;
    const p=crewV(h.x,h.y+h.height+.592,h.z);
    for(let i=0;i<12;i++){
       const a=i*TAU/12,b=p.clone().addScaledVector(add.across,.243*Math.sin(a)).addScaledVector(add.up,.243*Math.cos(a));
       add.card(b,.031,.059,i<k*12?gold:0x64cbd3,i<k*12?.986:.353,1,-a);
    }
    add.card(p,.086,.161,ice,.978,1,-TAU*k);
    add.card(p,.481,.51,gold,.618);
 }
 const u=s.live;
 if(!u||!u.pos)return;
 const t=u.age,k=ss(0,14,t)*ss(u.life,u.life-27,t);
 if(!k)return;
 const hit=u.hit,info=CREW_ROSTER[hit.role];
 const {x,y,z,yaw}=u.pos;
 const a={...q.roster[hit.role],x,y,z,yaw,arm:hit.arm,vx:0,vy:0,vz:0,stun:0,travel:null,climb:null,
    fade:k*.879,follow:0,glide:false,flight:0,hp:1,ground:true,stride:0,flash:0,pips:hit.pips,
    action:{key:hit.key,age:Math.max(0,hit.at+t-u.delay),heading:yaw,aim:u.place,spent:hit.spent,prior:0}};
 const r=crewSpirit(fx,v,hit.role,hit.arm,22+hit.role);
 crewPose(r,a,fx.time,{wind:5.318});
 r.mesh.material.userData.u.uSilk.value.set(gold);
 r.show.set(.927*k,0,.796,1);
 const c=crewV(x,y+info.height*.593,z),delta=t-u.delay;
 const back=crewPolar(c,yaw,-.318);
 const X=crewV(Math.cos(yaw),0,-Math.sin(yaw));
 let prev=null;
 for(let i=0;i<=24;i++){
    const turn=TAU*i/24-.019*t;
    const at=(a,r)=>back.clone().addScaledVector(X,r*Math.sin(a)).addScaledVector(crewUp,r*Math.cos(a));
    const p=at(turn,.973),b=at(turn,i%4?.867:.736);
    if(prev)add.dash(prev,p,.019,gold,k);
    if(i%2===0)add.dash(p,b,.033,ice,k*.859,k);
    prev=p;
 }
 if(Math.abs(delta)<16){
    const strength=1-Math.abs(delta)/16;
    const tip=crewRanged(a)?crewPolar(c,yaw,.828):crewBladeWorld(a).tip;
    const end=crewVec(u.place);
    add.dash(tip,end,.116,gold,k*.644,strength);
    add.dash(tip,end,.051,crewShine,k,strength);
    add.card(end,.937,.883,ice,.746*strength);
    add.card(end,.631,.642,crewShine,strength,5,t*.021);
 }
}
