/* DP1. A screening carries only its time. A performance also carries
   the handset, sampled in simulation ticks. Nobody can mail an outcome,
   a position, a score, a save file or a new scene. */
const CREW_POST_KEY='deckle-last-post-1';
const CREW_LAST_FRAME=14;
const CREW_LAST_BYTES=18+155*120*CREW_LAST_FRAME;
function crewPostRead(value){
 const stamps=[],time=[];
 for(let i=0;i<8;i++){
    const rank=value?.stamps?.[i],t=value?.time?.[i];
    stamps.push(rank===1||rank===2?rank:0);
    time.push(Number.isInteger(t)&&t>0&&t<=CREW_LAST_TAKES[i].limit*120?t:0);
 }
 return {stamps,time};
}
function crewLastCollect(post,play){
 if(!play.grade||play.result!=='won'||play.borrowed)return;
 const i=play.i;
 post.stamps[i]=Math.max(play.grade,post.stamps[i]);
 if(play.from===crewLastTime(i,0)&&(!post.time[i]||play.age<post.time[i]))post.time[i]=play.age;
}
function crewLastMerge(post,other){
 const out=crewPostRead(post),b=crewPostRead(other);
 for(let i=0;i<8;i++){
    out.stamps[i]=Math.max(out.stamps[i],b.stamps[i]);
    if(b.time[i]&&(!out.time[i]||b.time[i]<out.time[i]))out.time[i]=b.time[i];
 }
 return out;
}
function crewLastReset(q){
 crewClear(q);
 if(q.thread){crewClear(q.thread.other);q.thread.ask.fill(0);}
}
function crewLastEncode(play,input){
 const a=ang=>Math.round(clamp(ang||0,-Math.PI,Math.PI)*32767/Math.PI);
 return {
    x:Math.round(clamp(input.x||0,-1,1)*127),y:Math.round(clamp(input.y||0,-1,1)*127),
    yaw:a(input.yaw??play.aim),pitch:a(input.pitch),
    held:(input.held||0)&0x1fffff,tap:(input.tap||0)&0x1fffff,
    mode:+play.guide|(play.reset?2:0),n:1
 };
}
function crewLastSpool(play,c,count=1){
 const p=play.strip,t=p[p.length-1];
 if(t&&!c.tap&&c.mode<2&&t.mode===c.mode&&t.held===c.held&&t.tap===c.tap&&
    t.x===c.x&&t.y===c.y&&t.yaw===c.yaw&&t.pitch===c.pitch)t.n+=count;
 else p.push({...c,n:count});
}
function crewLastApply(play,c){
 if(c.mode&2)crewLastReset(play.q);
 play.guide=!!(c.mode&1);
 play.reset=false;
 return crewLastPlay(play,{x:c.x/127,y:c.y/127,yaw:c.yaw*Math.PI/32767,pitch:c.pitch*Math.PI/32767,held:c.held,tap:c.tap});
}
function crewLastCapture(play,input){
 if(play.result)return play.result;
 const c=crewLastEncode(play,input);
 crewLastSpool(play,c);
 return crewLastApply(play,c);
}
/* Rewind and replay both go through the original controller. The
   cursor holds a position inside the last run of identical samples.
   Branches own their prefix so a second recording cannot edit a friend. */
function crewLastReplay(play,strip,to,keep=true,onCue=null){
 const q=play.q;
 const sample=q.onSample;
 try{
    if(to-play.age>73)q.onSample=null;
    while(play.age<to&&!play.result){
       const c=strip[play.head];
       if(!c)break;
       const count=Math.min(c.n-play.used,to-play.age);
       let n=0;
       for(;n<count&&!play.result;n++){
          if(to-play.age===73)q.onSample=sample;
          crewLastApply(play,c);
          if(onCue)onCue(q,play.age);
          else q.events.length=0;
       }
       if(keep&&n)crewLastSpool(play,c,n);
       play.used+=n;
       if(play.used===c.n){play.used=0;play.head++;}
    }
 }finally{q.onSample=sample;}
 return play.age;
}
function crewLastEntry(tick,from){
 if(!Number.isInteger(tick)||tick<0||tick>CREW_LAST_END)return false;
 const m=crewLastSplice(tick);
 return from===crewLastOffer(m.i,m.input)||from===crewLastTime(m.i,0);
}
function crewLastPack(tick,play=null,crc=cardCrc){
 const strip=play?.strip||[],from=play?.from||0,age=play?.age||0;
 const total=18+strip.length*CREW_LAST_FRAME;
 if(!Number.isInteger(tick)||tick<0||tick>CREW_LAST_END||total>CREW_LAST_BYTES)return null;
 const i=crewLastSplice(tick).i;
 if(play&&(!crewLastEntry(tick,from)||i!==play.i||age<1||age>CREW_LAST_TAKES[i].limit*120))return null;
 const bytes=new Uint8Array(total),v=new DataView(bytes.buffer);
 bytes.set([68,80,1,+!!play]);
 v.setUint16(4,tick);v.setUint16(6,from);v.setUint16(8,age);
 v.setUint16(10,strip.length);v.setUint16(12,i);
 let p=14,used=0;
 for(const c of strip){
    v.setUint16(p,c.n);used+=c.n;
    v.setInt8(p+2,c.x);v.setInt8(p+3,c.y);
    v.setInt16(p+4,c.yaw);v.setInt16(p+6,c.pitch);
    v.setUint16(p+8,c.held);v.setUint16(p+10,c.tap);
    v.setUint8(p+12,(c.held>>16)|(c.mode<<5));v.setUint8(p+13,c.tap>>16);
    p+=CREW_LAST_FRAME;
 }
 if(age!==used)return null;
 v.setUint32(p,crc(bytes,0,p));
 return bytes;
}
function crewLastUnpack(bytes,crc=cardCrc){
 if(!(bytes instanceof Uint8Array)||bytes.length<18||bytes.length>CREW_LAST_BYTES||bytes[0]!==68||
    bytes[1]!==80||bytes[2]!==1||bytes[3]>1)return null;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
 const tick=v.getUint16(4),from=v.getUint16(6),age=v.getUint16(8),count=v.getUint16(10),i=v.getUint16(12);
 if(tick>CREW_LAST_END||crewLastSplice(tick).i!==i||18+count*CREW_LAST_FRAME!==bytes.length||
    v.getUint32(bytes.length-4)!==crc(bytes,0,bytes.length-4))return null;
 const item={tick,i,from,age,strip:[]};
 if(!bytes[3])return from||age||count?null:item;
 if(!count||!crewLastEntry(tick,from)||age<count||age>CREW_LAST_TAKES[i].limit*120)return null;
 let p=14,time=0;
 for(let j=0;j<count;j++){
    const n=v.getUint16(p),x=v.getInt8(p+2),y=v.getInt8(p+3),yaw=v.getInt16(p+4),pitch=v.getInt16(p+6);
    const held=v.getUint16(p+8)|(v.getUint8(p+12)&31)<<16,tap=v.getUint16(p+10)|v.getUint8(p+13)<<16;
    const mode=v.getUint8(p+12)>>5;
    time+=n;
    if(!n||time>age||x===-128||y===-128||yaw===-32768||pitch===-32768||mode>3||tap>0x1fffff||
       (tap||mode>1)&&n>1)return null;
    item.strip.push({n,x,y,yaw,pitch,held,tap,mode});
    p+=CREW_LAST_FRAME;
 }
 return time===age?item:null;
}
