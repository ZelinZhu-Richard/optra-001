/* The Sun Fleet and Blue Choir arrive from opposite sides. The fleet
   keeps clear of Blackfin's inside orbit and the two breaks in the
   rigging. Position comes from duel time, including the rewatched dive. */
function courtFleet(root){
 const ships=courtCopies(root,courtFlagship(),15,0x431d26);
 const rays=[0,1,2].map(i=>{
    const r=crewManta(i);
    root.add(r.mesh);r.mesh.castShadow=r.mesh.receiveShadow=false;
    return r;
 });
 return {ships,rays,flags:chaseInk(root,-2,236)};
}
function courtSail(i,t,phase,clear){
 const side=i%3-1;
 const row=Math.floor(i/3);
 const main=side===0;
 const base=TAU*row/5+2.837+.047*t;
 const a=base+side*.247;
 const r=94+Math.abs(side)*23+4.96*Math.sin(.257*t+i);
 const y=(main?-.76:side<0?-6.9:7.81)+4.23*Math.sin(.427*t+row*2.713+i*.715);
 const size=main?2.11:1.16;
 return {x:r*Math.sin(a),y:y-4.76*phase+clear*(12.27+side*3.593),z:r*Math.cos(a),
   yaw:a-1.337+side*.214,pitch:.064*Math.cos(t*.426+i),bank:.13*Math.sin(t*.683+row)+.077*phase,size};
}
function courtChoir(i,t,phase,clear){
 const a=i*TAU/3+3.553-.058*t+phase*.239;
 const r=72.3+4.81*Math.cos(.46*t+i);
 const wave=t*.712+i*1.161;
 return {x:r*Math.sin(a),y:5.96+6.624*Math.cos(wave)+phase*3.16+clear*7.292,z:r*Math.cos(a),
    yaw:a+1.327,pitch:-.149-.31*Math.sin(wave),bank:.392-.237*Math.cos(wave),size:.539-.061*i,pulse:.116+.472*clear};
}
function courtFleetStep(v,t,phase,clear){
 v.flags.clear();
 for(let i=0;i<15;i++){
    const m=courtSail(i,t,phase,clear);
    setInst(v.ships,i,m.x,m.y,m.z,Q4.setFromEuler(E3.set(m.pitch,m.yaw,m.bank,'YXZ')),m.size);
    if(i%3===1)courtPennant(v.flags,m,Q4,t,i);
 }
 v.flags.finish();
 v.ships.instanceMatrix.needsUpdate=true;
 v.rays.forEach((r,i)=>crewRayPose(r,courtChoir(i,t,phase,clear),t));
}

/* From below, the Sun Fleet shows the folded keel, the lights of
   the cabin and a pennant streaming from the top of the forward mast. */
function courtFlagship(){
 const s=sparkJunk();
 const gold=0xffc354,leaf=0xffea9b,navy=0x201c3f,blue=0x27526b,teal=0x027c88;
 for(const side of [-1,1]){
    const beam=(u,k)=>[side*k*Math.sin(Math.PI*u),-1.52+6.1*(u-.45)**2,12*u-6];
    for(let i=0;i<12;i++){
       const u=i/12,v=(i+1)/12;
       const bilge=t=>[0,beam(t,0)[1]-.86*Math.sin(Math.PI*t),12*t-6];
       const plank=i%2?blue:navy;
       if(!i)s.tri(beam(u,.84),beam(v,.84),bilge(v),plank);
       else if(i===11)s.tri(beam(u,.84),beam(v,.84),bilge(u),plank);
       else s.quad(beam(u,.84),beam(v,.84),bilge(v),bilge(u),plank);
       spar(s,bilge(u),bilge(v),.077,gold,0xa72b14);
       const p=t=>beam(t,.861);
       spar(s,p(u),p(v),.085,leaf,gold);
       if(i<2||i>=10)continue;
       const rail=t=>[side*1.528*Math.sin(Math.PI*t),-.306+6.1*(t-.45)**2,12*t-6];
       const low=t=>[side*1.312*Math.sin(Math.PI*t),-.814+6.1*(t-.45)**2,12*t-6];
       s.quad(rail(u+.012),rail(v),low(v),low(u+.012),i%3?leaf:teal);
       spar(s,rail(u),rail(v),.061,gold);
    }
    for(const z of [-4.95,4.95]){
       spar(s,[0,8.24,-.92],[side*1.311,.9,z],.039,navy);
       spar(s,[0,5.46,3.047],[side*1.217,.94,z],.032,blue);
    }
    vane(s,[0,-.117,-5.81],[side*1.37,1.946,-7.423],.527,.354,gold,teal,leaf);
    vane(s,[side*.571,.66,5],[side*1.138,2.947,7.445],.684,.412,navy,teal,gold);
 }
 jewel(s,0,-2.441,.257,.651,.716,.693,leaf,gold,7);
 spar(s,[0,-1.14,-4.85],[0,1.613,-7.43],.193,gold,blue);
 jewel(s,0,1.716,-7.436,.321,.531,.321,leaf,gold,6);
 return s;
}
function courtPennant(lines,m,q,t,j){
 const width=(.513+.083*Math.cos(t))*m.size;
 const point=u=>{
    const beat=4*t+j-8.1*u;
    const d=crewV(.718*u*Math.cos(beat),8.561+u*(.873*Math.sin(beat)-.346),-.92+u*9.16);
    return d.applyQuaternion(q).multiplyScalar(m.size).add(m);
 };
 let prev=point(0);
 for(let i=1;i<=14;i++){
    const at=point(i/14),k=1-.343*i/14;
    const w=k*width,h=i===14?0:w;
    lines.line(prev.x,prev.y,prev.z,at.x,at.y,at.z,w,h,0x76281a,.876);
    lines.line(prev.x,prev.y,prev.z,at.x,at.y,at.z,w*.81,h*.81,j%2?0x14838b:0xf45216,.954);
    lines.line(prev.x,prev.y,prev.z,at.x,at.y,at.z,w*.297,h*.297,0xffdf88,.96);
    prev=at;
 }
}
