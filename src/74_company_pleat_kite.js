function crewPleatLoop(fx,p,yaw,pitch,rad,col,opacity,seal=false,twist=0){
 if(opacity<.01)return;
 const {paint,add,time:t}=fx;
 const side=crewV(Math.cos(yaw),0,-Math.sin(yaw));
 const up=crewV(Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),Math.cos(yaw)*Math.sin(pitch));
 const at=(u,d)=>crewVec(p).addScaledVector(side,Math.cos(u)*d).addScaledVector(up,Math.sin(u)*d);
 const n=32;
 let from=at(0,rad);
 for(let i=1;i<=n;i++){
    const u=i*TAU/n,next=at(u,rad);
    paint.dash(from,next,.419,crewMidnight,opacity*.891);
    paint.dash(from,next,.307,i%4<2?col:crewFoil,opacity);
    add.dash(from,next,.787,col,opacity*.691);
    if(i%4===0){
       const turn=u+.33*t+twist;
       const key=at(turn,rad);
       paint.card(key,.336,.82,crewGold,opacity,1,turn+Math.PI*.5,side,up);
       add.card(key,1.89,1.89,crewGold,opacity*.661);
    }
    from=next;
 }
 if(seal){
    paint.card(p,.791,1.314,crewFoil,opacity,1,-.18,side,up);
    add.card(p,1.967,1.967,col,opacity*.641);
 }
}
function crewPleatRibbonGlow(fx,q,m,v){
 const {paint,add,time:t}=fx,a=crewLead(q);
 if(m.mode==='tow'||m.mode==='play'){
    crewPleatLoop(fx,m.launch,0,.389,6.131,0xffb622,ss(0,7.214,crewAirDistance(m.launch,a)),true);
    return;
 }
 if(m.mode!=='ribbon')return;
 const u=ss(0,14,m.progress)*ss(m.span-2,m.span-28,m.progress);
 const mount=crewV(a.x,a.y+a.height+.117,a.z);
 const pose=v.pleat.fish.mesh.position;
 for(const d of [-1,1]){
    let prev=crewV(mount.x+.491*d*Math.cos(a.yaw),mount.y,mount.z-.491*d*Math.sin(a.yaw));
    for(let i=1;i<=8;i++){
       const a=i/8;
       const end=mount.clone().lerp(pose,a);
       const hang=4*a*(1-a);
       end.y-=hang*.359;
       end.x+=hang*(.721*d+.196*Math.sin(t*7.724+a*5.49));
       paint.dash(prev,end,.039,crewFoil,u*.964);
       add.dash(prev,end,.197,0xffaf31,u*.351);
       prev=end;
    }
 }
 crewPleatTrail(fx,m.trail,0xffb627,a.height+.173,.113);
 for(const [i,g] of m.gates.entries()){
    const d=g.d-m.progress;
    if(d>176||d< -17)continue;
    const {at:p,pass}=g;
    const col=pass===false?0xfc6037:g.gold?0xffac10:pass?crewFoil:i===m.next?0x58ffdc:0x5cb7ff;
    const bright=ss(176,87,d)*ss(-16,-3,d);
    const rise=pass?ss(0,47,q.t-g.atTick):0;
    const target=crewV(p.x,p.y+.868,p.z);
    crewPleatLoop(fx,target,p.yaw,p.pitch,4.26+rise*4.69,col,bright,true,i);
    if(i!==m.next)continue;
    for(let j=0;j<17;j++){
       const w=j/17,pr=d*(1-w*w);
       const point=crewPleatRidePoint(m,m.progress+pr,g.side*7.481*ss(0,Math.max(.1,Math.min(36,d)),pr));
       const light=.481+.473*Math.sin(j*1.04+4.781*t);
       paint.card(point,.128,.247,col,bright*light,1);
       add.card(point,.57,.69,col,bright*light*.54);
    }
 }
}
