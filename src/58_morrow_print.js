/* DZ 1. Ticks to landing, then length, tap and two axes per hold.
   DZ 2 adds a shutter tick after landing time for a frame from replay.
   Most keyboard steering fits in one byte. A partial stick deflection
   keeps all 64 bits. No positions, scores, arbitrary text or save data.
   Scores and cue points are earned again by running the flight. */
const morrowBytes=11+17*morrowLimit,morrowLinkLimit=1740;
function morrowFlag(x){
 return !x?0:x===1?1:x===-1?2:3;
}
function morrowShutter(ticks,value){
 return Number.isInteger(value)&&value>Math.ceil(sparkLaunch*120)&&value<ticks;
}
function morrowPack(run,frame=run.shutter){
 const {runs,ticks}=run.tape;
 const shot=frame!=null;
 if(shot&&!morrowShutter(ticks,frame))return null;
 let cost=shot?11:9,at=0;
 for(const cmd of runs){
    cost+=1+(cmd.until-at>7?2:0)+(morrowFlag(cmd.steer)===3?8:0)+(morrowFlag(cmd.dive)===3?8:0);
    at=cmd.until;
 }
 if(cost>morrowBytes||at!==ticks||ticks>morrowLimit)return null;
 const bytes=new Uint8Array(cost),data=new DataView(bytes.buffer);
 bytes.set([68,90,shot?2:1]);data.setUint16(3,ticks);
 if(shot)data.setUint16(5,frame);
 let p=shot?7:5;at=0;
 for(const cmd of runs){
    const x=morrowFlag(cmd.steer),y=morrowFlag(cmd.dive),n=cmd.until-at;
    bytes[p++]=Math.min(n-1,7)<<5|x<<3|y<<1|+cmd.tap;
    if(n>7){data.setUint16(p,n);p+=2;}
    if(x===3){data.setFloat64(p,cmd.steer);p+=8;}
    if(y===3){data.setFloat64(p,cmd.dive);p+=8;}
    at=cmd.until;
 }
 data.setUint32(p,cardCrc(bytes,0,p));
 return bytes;
}
function morrowRead(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<10||bytes.length>morrowBytes||
    bytes[0]!==68||bytes[1]!==90||bytes[2]!==1&&bytes[2]!==2)return null;
 const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const n=data.getUint16(3),end=bytes.length-4;
 if(!n||n>morrowLimit||data.getUint32(end)!==cardCrc(bytes,0,end))return null;
 const shot=bytes[2]===2,frame=shot?data.getUint16(5):null;
 if(shot&&!morrowShutter(n,frame))return null;
 const tape=morrowTape();
 let p=shot?7:5,prev=null;
 const axis=code=>{
    if(code!==3)return code===2?-1:code;
    if(p+8>end)return NaN;
    const f=data.getFloat64(p);p+=8;
    return f&&Math.abs(f)<1?f:NaN;
 };
 while(p<end){
    const cmd=bytes[p++];
    let span=1+(cmd>>5);
    if(span===8){
       if(p+2>end)return null;
       span=data.getUint16(p);p+=2;
       if(span<8)return null;
    }
    const steer=axis(cmd>>3&3),dive=axis(cmd>>1&3),tap=!!(cmd&1);
    if(!Number.isFinite(steer+dive)||tape.ticks+span>n)return null;
    if(prev&&prev.steer===steer&&prev.dive===dive&&prev.tap===tap)return null;
    tape.ticks+=span;
    prev={steer,dive,tap,until:tape.ticks};tape.runs.push(prev);
 }
 const run=tape.ticks===n?morrowIndex(tape):null;
 if(shot&&run)run.shutter=frame;
 return run;
}
function morrowCode(run){
 const bytes=morrowPack(run);
 return bytes&&bytes.length<=morrowLinkLimit*3/4?cardLinkCode(bytes):'';
}
function morrowOpenCode(code){
 if(typeof code!=='string'||code.length>morrowLinkLimit||!/^[A-Za-z0-9_-]+$/.test(code))return null;
 try{
    const chars=atob(code.replaceAll('-','+').replaceAll('_','/'));
    const bytes=Uint8Array.from(chars,c=>c.charCodeAt(0));
    return cardLinkCode(bytes)===code?morrowRead(bytes):null;
 }catch{return null;}
}
