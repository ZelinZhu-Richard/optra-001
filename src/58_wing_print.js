/* The picture carries only a line through the wake and the times at the
   three knots. No save, personal details, executable controls or awards.
   A visitor can pace a practice flight but cannot write a record. */
const wingPrintHeader=20;
function wingPrintPack(best,trace){
 const ticks=Math.round(best/STEP);
 if(ticks<960||ticks>0xffffffff||!readWingTrace(trace,best,3))return null;
 const bytes=new Uint8Array(wingPrintHeader+trace.path.length*2);
 const v=new DataView(bytes.buffer);
 bytes.set([68,87,1,trace.eyes]);v.setUint32(4,ticks);
 for(let i=0;i<3;i++)v.setUint32(8+i*4,trace.splits[i]);
 for(let i=0;i<trace.path.length;i++)v.setInt16(wingPrintHeader+i*2,trace.path[i]);
 return bytes;
}
function wingPrintRead(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<wingPrintHeader+6||
    bytes.length>wingPrintHeader+traceKnots*6||(bytes.length-wingPrintHeader)%6||
    bytes[0]!==68||bytes[1]!==87||bytes[2]!==1||bytes[3]>7)return null;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const ticks=v.getUint32(4);
 if(ticks<960)return null;
 const best=ticks/120,g=newWingTrace();
 g.eyes=bytes[3];
 while(ticks>=g.stride*traceKnots)g.stride*=2;
 for(let i=0;i<3;i++)g.splits.push(v.getUint32(8+i*4));
 for(let i=wingPrintHeader;i<bytes.length;i+=2)g.path.push(v.getInt16(i));
 if(!readWingTrace(g,best,3))return null;
 const h=g.path,dt=g.stride*STEP;
 if(Math.hypot(h[0],h[1])>9||Math.abs(h[2])>27)return null;
 for(let j=3;j<h.length;j+=3){
    if(Math.hypot(h[j]-h[j-3],h[j+1]-h[j-2])>10*dt*38+2)return null;
 }
 for(const [i,tick] of g.splits.entries()){
    const q=silkNests[i],p=tracePlace(g,tick*STEP);
    if(tick-(g.splits[i-1]||0)<120||Math.hypot(q.a-p.a,q.d-p.d)>18+dt*21)return null;
 }
 if(Math.hypot(h.at(-3),h.at(-2))>79+dt*380)return null;
 return {best,trace:g,echo:true};
}
function wingPrintRival(){
 return trip.kind==='wingbeat'?unsent.rival:null;
}
function relayOpponent(){
 return wingPrintRival()||unsent.race;
}
