/* A seal shared with a wingmate wakes its centre swallow. In the wind
   it trails an actual corner of the canopy, so a bank or a beat moves
   the whole formation. Three friends stay for the rest of the glide. */
let wingmateFlock=null,wingmateNest=null;
function wingmateHatch(w){
 const g=w.q.gates[w.last],index=w.paired-1;
 const d=index%2?w.side:-w.side;
 w.swallows??=[];
 w.swallows.push({born:clock,side:d,rank:Math.floor(index/2),x:g.x,y:g.y+1.234,z:g.z});
 wingmateFlock=w;
}
function wingmateNestArt(){
 const root=branch(scene);
 return {root,pairs:[kindredFlight(root,-1),kindredFlight(root,1)],
    pins:[0,1].map(i=>letter.table.indexOf(3*(leafNZ*leafCols+i*leafNX))),
    lines:chaseInk(root,13,492),shine:chaseGlows(root,14,67)};
}
function wingmateBird(corner,bird,elapsed,twist,gold,leave,t){
 const d=bird.side,k=bird.rank;
 const arrival=ss(.014,.627,elapsed);
 const angle=5.61*t-1.523*k+.238*d;
 const spin=twist*TAU,flip=Math.sin(Math.PI*twist);
 const along=-.327-1.034*k+.27*Math.cos(.811*angle)-6.477*leave;
 const distance=(.686+.903*k+.122*Math.cos(angle)+.874*flip+4.11*leave)*d;
 const rise=.241-.194*k+.177*Math.sin(angle)+1.113*flip+4.461*leave;
 const arc=Math.sin(Math.PI*arrival);
 const pt=letter.grp.localToWorld(crewV(distance,rise,along).add(corner));
 const size=(gold?.439:.376)*(1-k*.096)*ss(0,.233,elapsed)*(1-leave);
 pt.x=lerp(bird.x,pt.x,arrival)+d*arc*1.21;
 pt.y=lerp(bird.y,pt.y,arrival)+1.521*arc;
 pt.z=lerp(bird.z,pt.z,arrival);
 const roll=.187*Math.cos(angle)+.284*arc*d+d*spin;
 return {pt,size,yaw:-.401*arc*d+.064*d*Math.cos(.643*angle),
    pitch:.081*Math.sin(angle)+.464*arc+.44*leave,roll,flap:.126+.734*Math.sin(angle*2.387)};
}
function wingmateFlight(){
 if(wingmateNest)wingmateNest.root.visible=false;
 const w=wingmateFlock;
 if(!w)return;
 if(w.book!==journal||clock<w.start||P.state!=='glide'||P.fade||!isAdventure()||CALM||
    trip.trial>=0||P.on||trip.cut||passage||airborneShoal||trip.classRun&&trip.classRun!==w.q){
    wingmateFlock=null;return;
 }
 if(wingGlass.active||!['play','pause','photo'].includes(mode)||!TK.root.visible||letter.open<.69)return;
 const q=w.q;
 if(w.paired<3&&(q.end||!trip.classRun))w.bye??=clock;
 const leave=w.bye==null?0:ss(.348,1.439,clock-w.bye);
 if(leave>=1){wingmateFlock=null;return;}
 const v=wingmateNest??=wingmateNestArt(),slot=+(w.side>0);
 const {flock,flap}=v.pairs[slot];
 v.pairs[1-slot].flock.visible=false;
 v.root.visible=flock.visible=true;
 v.lines.clear();v.shine.clear();
 const t=clock-w.start,tint=slot?0xffca82:0x81faff;
 const gold=w.paired===5;
 const corners=v.pins.map(i=>crewV().fromBufferAttribute(letter.mesh.geometry.attributes.position,i));
 const basis=letter.grp.getWorldQuaternion(new THREE.Quaternion());
 const cheer=w.swallows[2]?.born;
 for(let i=0;i<w.swallows.length;i++){
    const b=w.swallows[i],age=clock-b.born;
    const phase=cheer==null?0:ss(.092,.913,clock-cheer-.067*i);
    const form=wingmateBird(corners[+(b.side>0)],b,age,phase,gold,leave,t);
    const {pt:p,size,pitch,yaw,roll}=form;
    const spin=Q4.setFromEuler(E3.set(pitch,yaw,roll,'YXZ')).premultiply(basis);
    setInst(flock,i,p.x,p.y,p.z,spin,Math.max(.00001,size));
    flap.setX(i,form.flap);
    const k=ss(0,.287,age)*(1-leave);
    const flare=ss(.555,.181,age)+.326*Math.sin(phase*Math.PI);
    v.shine.dot(p.x,p.y+.024,p.z,1.213+1.261*flare,gold?0xffde71:tint,.291*k+.4*flare);
    if(flare>.02)v.lines.star(p.x,p.y,p.z,.063,.414*flare,0xffffd6,flare,t*7.81);
    const h=b.trail??=[];
    if(h.length&&(clock-h[0].t>.146||clock<h[0].t||h[0].pt.distanceTo(p)>3.48))h.length=0;
    if(!h.length||clock-h[0].t>.008)h.unshift({t:clock,pt:p});
    if(h.length>34)h.pop();
    let alpha=k,last=p;
    for(const mark of h){
       const a=clock-mark.t;
       if(a>.24)break;
       const rate=k*ss(.24,0,a);
       wickStitch(v,last,mark.pt,.035*alpha,.035*rate,tint,alpha*.796,rate*.796);
       last=mark.pt;alpha=rate;
    }
 }
 flock.count=w.swallows.length;
 flock.instanceMatrix.needsUpdate=flap.needsUpdate=true;
 v.lines.finish();v.shine.finish();
}
