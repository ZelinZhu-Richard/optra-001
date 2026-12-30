/* DU1 is a three-court programme. Each panel is a normal playable duel.
   Times, damage and even the state at handoff come from re-simulation.
   Do not carry a winner's name, a score, or any part of a save file. */
function cupFileLimit(){return 20+3*quillMaxBytes;}
function cupPacket(a){
 if(!a.pen||!a.tape?.length)return null;
 const i=a.d.index;
 const [subject,angle,rise,zoom,back]=[
    [2,-.843,.101,1.037,7],[0,.862,-.128,1.923,11],[2,1.205,.061,1.161,7]
 ][i];
 return quillPack(a,{tape:a.tape,at:Math.max(0,a.tape.length-1-back),subject,angle,rise,zoom,still:true});
}
function cupPack(parts,full){
 if(parts.length!==3||!parts.every(p=>p instanceof Uint8Array&&p.length<=quillMaxBytes))return null;
 const bytes=new Uint8Array(20+parts.reduce((n,p)=>n+p.length,0));
 const v=new DataView(bytes.buffer);
 bytes.set([68,85,1,full?1:0]);
 let pos=16;
 for(const [i,part] of parts.entries()){
    v.setUint32(4+i*4,part.length);
    bytes.set(part,pos);pos+=part.length;
 }
 v.setUint32(pos,cardCrc(bytes,0,pos));
 return bytes;
}
// The short race inherits the house run until the bell. A perfectly
// legal victory with a different approach is a good single challenge,
// but cannot set a new target on the Cup's starting line.
function cupSameStart(a,b){
 if(a.start!==b.start)return false;
 // quillAttempt releases the sender’s held inputs on this exact tick.
 // A borrowed hold must never carry an attack through the handoff.
 const i=a.pen.runs.findIndex(cmd=>cmd.until>a.start);
 if(i<0||(i?a.pen.runs[i-1].until:0)!==a.start||a.pen.runs[i].taps?.[0]!=='clear')return false;
 if(!a.start)return true;
 const left=quillPrefix(a.pen,a.start).runs,right=quillPrefix(b.pen,b.start).runs;
 return left.length===right.length&&left.every((v,i)=>{
    const u=right[i];
    return v.until===u.until&&v.x===u.x&&v.y===u.y&&v.held===u.held&&
      v.taps?.length===u.taps?.length&&(!v.taps||v.taps.every((key,j)=>key===u.taps[j]));
 });
}
function cupRead(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<20||bytes.length>cupFileLimit()||
    bytes[0]!==68||bytes[1]!==85||bytes[2]!==1||bytes[3]>1)return null;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),end=bytes.length-4;
 if(v.getUint32(end)!==cardCrc(bytes,0,end))return null;
 const full=bytes[3]===1,items=[];
 let pos=16;
 for(let i=0;i<3;i++){
    const count=v.getUint32(4+i*4);
    if(count>quillMaxBytes||pos+count>end)return null;
    const item=quillRead(bytes.subarray(pos,pos+count));
    const base=cupEntry(i,full);
    if(!item||!base||item.index!==i||item.level!==base.level||item.dawn||!cupSameStart(item,base))return null;
    items.push(item);pos+=count;
 }
 return pos===end?{items,full}:null;
}
// Use the postcard fragment budget. Never round a stick or drop a
// button to fit a link. Longer takes travel in the PNG alone.
function cupCode(bytes){
 return bytes&&bytes.length<=cardTapeLimit?cardLinkCode(bytes):'';
}
function cupDecode(code){
 return duelLink(code,cardTapeLimit*4/3,cupRead);
}
