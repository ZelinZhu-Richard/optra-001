/* The Grand Press. The mail travels in level trays pinned to the big
   gear. A tray passes the loading mark every three seconds. It rises
   fifty-one metres to deliver its cargo to the clerk's gallery. */
const CREW_MILL={x:0,y:69.54,z:-208.13,hand:26.48,trays:12,period:4320};
function crewMillPhase(clock){
 return TAU*(clock%CREW_MILL.period)/CREW_MILL.period;
}
function crewMillStep(f,t){
 if(!f.mill)return;
 const p=CREW_MILL;
 f.mill.angle=crewMillPhase(t);
 for(const s of f.mill.seats){
    const a=f.mill.angle+TAU*s.extra.pin/p.trays;
    crewShiftDeck(f,s,p.x+Math.sin(a)*p.hand,p.y-Math.cos(a)*p.hand,p.z+8.29);
 }
}
function crewMill(f){
 f.zone=7;
 const p=CREW_MILL;
 const m=f.mill={seats:[],angle:0,main:[],top:[],corners:[]};
 const support=(x,y,z,w,d,b,bevel=0,style=0)=>{
    const s=crewBlock(f,p.x+x,y,p.z+z,w,d,{kind:'mill',base:b,bevel,palette:style});
    m.main.push(s);return s;
 };
 support(0,97.037,-1.438,53.99,11.18,41.863,1.52);
 support(0,97.181,2.691,32.33,6.617,95.461,.37,1);
 // Actual rotation cannot change the radius of a wheel. The lens and
 // climbers see the face of the drum, including the raised centre seal.
 for(let i=0;i<18;i++){
    const mid=i*3-25.5;
    const w=Math.sqrt(27.13**2-mid**2),b=Math.abs(mid)<9?6.282:5.828;
    crewBlock(f,0,p.y+mid+1.5,p.z+(b+3.6)/2,2*w,b-3.6,
       {kind:'drum',base:p.y+mid-1.5});
 }
 for(const sign of [-1,1]){
    const x=sign*30.117;
    support(x,100.47,-2.04,8.631,12.67,41.716,1.04);
    const a=crewTowerAt(f,x,100.31,p.z-2.04,4.116,12.27,'press');
    m.corners.push(a);
    crewSoarPost(f,x*.514,97.412,p.z+3.53,'mast');
    for(const part of [-1,1])crewBlock(f,25.835*sign,p.y+part*21.68+6.716,p.z+4.981,12.91,1.702,
       {kind:'drum',base:p.y+part*21.68-6.716});
 }
 support(0,98.201,-1.863,29.22,9.791,97.001,.411);
 const tower=crewTownPt(7,0,p.z-2.65-CREW_QUARTERS[7].z);
 crewTowerAt(f,tower.x,98.107,tower.z,6.827,15.733,'clock');
 crewSoarPost(f,0,97.361,p.z+4.969,'mast');
 // The trays are open on every side, so one can drop through the
 // underside or run off into a glide without trapping a swimmer.
 for(let i=0;i<p.trays;i++){
    const s=crewBlock(f,0,0,0,6.994,4.314,{kind:'tray',bevel:.662,pass:true,
       moving:true,extra:{pin:i},deep:.383});
    m.seats.push(s);
 }
 crewMillStep(f,0);
}
function crewMillVents(f){
 for(const p of f.towers){
    f.zone=p.town;
    if(p.type==='stack'){
       crewChimney(f,p.x,p.z,p.y+32.11,p.width+1.478,'forge',p.y+p.h);
    }
    if(p.type==='wind'){
       const at=p.rotor+4.623;
       const x=p.x+Math.sin(p.windYaw)*at,z=p.z+Math.cos(p.windYaw)*at;
       const ground=Math.max(-2,f.floor(x,z));
       crewChimney(f,x,z,p.y+26.73,5.24,'sail',ground);
    }
 }
}
