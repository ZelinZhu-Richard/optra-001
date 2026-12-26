/* Bell tenders watch a visitor approach, then wave on their own
   beat. Turns remember their heading to keep the short arc when a
   courier circles the bell. No bell tenders or shadows off island. */
function crewCivilians(v,q){
 if(!v.folk){
    v.folk=[];
    v.live.push(()=>v.folk.forEach(crewDropRig));
 }
 const a=crewLead(q),time=q.clock*CREW_DT;
 for(const o of q.field.keepers||[]){
    const d=crewGap(o,a),i=o.town;
    let r=v.folk[i];
    if(d>(v.level?48:29)){
       if(r)r.mesh.visible=false;
       continue;
    }
    if(!r){
       v.folk[i]=r=crewCivilRig(o);v.sc.add(r.mesh);
    }
    if(r.tick===undefined||q.real<r.tick||!r.mesh.visible){
       r.yaw=d>10?o.yaw:crewYaw(o,a);r.tick=q.real;
    }
    const elapsed=clamp(q.real-r.tick,0,12);
    r.tick=q.real;
    const visiting=ss(12,6,d)*ss(9,4,Math.abs(a.y-o.y));
    const aiming=crewYaw(o,a);
    if(visiting>.2)crewFace(r,aiming,1-Math.exp(-.052*elapsed));
    else crewFace(r,o.yaw,1-Math.exp(-.026*elapsed));
    const glance=visiting*clamp(angDiff(aiming,r.yaw),-.734,.734);
    const hail=visiting*ss(.174,.563,Math.sin(time*1.314+i*2.472));
    crewCivilPose(r,time,r.yaw,glance,0,hail);
 }
}
function crewCivilShade(fx,v){
 for(const r of v.folk)if(r?.mesh.visible){
    const o=r.o;
    const at=crewV(o.x,o.y+.012,o.z),w=o.scale;
    fx.paint.card(at,.94*w,.61*w,0x1d1726,.642,7,r.yaw,crewAside,crewBack);
 }
}
function crewSpeaking(v,q,o,t,k){
 for(const r of v.heroes)if(r)r.mesh.visible=false;
 const actor=v.folk[o.town];
 const a=crewLead(q);
 let yaw=a.z<o.z?.19:Math.PI-.271;
 const n=o.scale;
 const clear=angle=>[-.44,.44].every(x=>q.field.clip(
    crewV(o.x,o.y+1.102*n,o.z),crewPoint({...o,yaw:angle},x*n,1.399*n,3.157*n),.468)===1);
 if(!clear(yaw))yaw=a.z<o.z?Math.PI-.271:.19;
 const talk=t>3.782?0:.676*Math.max(0,Math.sin(t*21.77)*.847+Math.sin(t*8.714)*.563);
 crewCivilPose(actor,q.clock*CREW_DT+t,yaw,.144-.33*k,talk,ss(.16,.5,t)*ss(1.89,1.21,t)*.38);
 const at=crewV(o.x,o.y+n*1.102,o.z);
 const from=crewVec(crewPoint({...o,yaw},(.39-.67*k)*n,1.399*n,(2.839-.518*k)*n));
 return [at,from];
}
