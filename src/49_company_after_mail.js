/* DI1. A playable print carries the loan terms, shutter, lens and
   physical controls. The reader builds the combatants, clock and
   score locally. No scene graph, player save, code or string enters
   through this format. Every record advances at least one tick. */
const CREW_AFTER_MAX=180*CREW_HZ;
const CREW_AFTER_HEADER=40,CREW_AFTER_RUN=44;
const CREW_SKY_HEADER=104,CREW_SKY_MAX=300*CREW_HZ;
const CREW_AFTER_BYTES=CREW_SKY_HEADER+CREW_AFTER_RUN*CREW_SKY_MAX+4;
function crewAfterPack(q,w,crc=cardCrc){
 if(q?.alba)return crewSkyPack(q,w,crc);
 const b=q?.watchTape;
 if(!q?.vigil||!b?.older||!q.outcome||b.end!==q.real||!b.end||b.end>CREW_AFTER_MAX)return null;
 const all=b.older.concat(b.pages.map(p=>p.frames));
 const count=all.reduce((n,a)=>n+a.length,0);
 if(!count||count>b.end)return null;
 const bytes=new Uint8Array(CREW_AFTER_HEADER+count*CREW_AFTER_RUN+4);
 const v=new DataView(bytes.buffer);
 bytes.set([68,73,1,q.level,q.vigil.glass,q.book.hand,w.lens,w.tall?1:0]);
 v.setUint16(8,b.end);v.setUint16(10,clamp(Math.round(w.at),b.start,b.end));
 v.setFloat64(12,w.angle%TAU);v.setFloat64(20,w.tilt);
 v.setFloat64(28,w.zoom??1);
 v.setUint16(36,count);
 return crewAfterWrite(bytes,all,crc);
}
function crewAfterWrite(bytes,all,crc){
 const v=new DataView(bytes.buffer),sky=bytes[2]===2;
 let i=sky?CREW_SKY_HEADER:CREW_AFTER_HEADER;
 for(const list of all)for(const f of list){
    v.setUint16(i,f.until|(!sky&&f.clear?32768:0));
    v.setUint16(i+2,f.focus|(sky&&f.clear?32768:0)|(sky?f.steer<<12:0));
    v.setUint32(i+4,f.tap);v.setUint32(i+8,f.held);
    v.setFloat64(i+12,f.x);v.setFloat64(i+20,f.y);
    v.setFloat64(i+28,f.yaw);v.setFloat64(i+36,f.pitch);
    i+=CREW_AFTER_RUN;
 }
 v.setUint32(i,crc(bytes,0,i));
 return bytes;
}
function crewAfterRead(bytes,crc=cardCrc){
 if(bytes instanceof Uint8Array&&bytes[2]===2)return crewSkyRead(bytes,crc);
 if(!(bytes instanceof Uint8Array)||bytes.length<CREW_AFTER_HEADER+CREW_AFTER_RUN+4||
    bytes.length>CREW_AFTER_BYTES||bytes[0]!==68||bytes[1]!==73||bytes[2]!==1||
    bytes[3]>2||bytes[4]>1||bytes[5]>15||bytes[6]>2||bytes[7]>1||bytes[38]||bytes[39])return null;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const end=v.getUint16(8),at=v.getUint16(10),count=v.getUint16(36);
 const angle=v.getFloat64(12),tilt=v.getFloat64(20),zoom=v.getFloat64(28);
 const start=Math.max(0,(Math.ceil(end/CREW_WATCH_BLOCK)-CREW_WATCH_PAGES)*CREW_WATCH_BLOCK);
 if(!count||count>end||end>CREW_AFTER_MAX||at<start||at>end||
    !(Math.abs(angle)<=TAU&&tilt>=.031&&tilt<=1.241&&zoom>=.65&&zoom<=1.65)||
    bytes.length!==CREW_AFTER_HEADER+count*CREW_AFTER_RUN+4||
    v.getUint32(bytes.length-4)!==crc(bytes,0,bytes.length-4))return null;
 const frames=crewAfterCommands(v,end,false);
 if(!frames)return null;
 return {level:bytes[3],glass:bytes[4],hand:bytes[5],lens:bytes[6],tall:!!bytes[7],angle,tilt,zoom,at,end,frames};
}
function crewAfterCommands(v,end,sky){
 const frames=[];
 let prior=0;
 for(let i=sky?CREW_SKY_HEADER:CREW_AFTER_HEADER;i<v.byteLength-4;i+=CREW_AFTER_RUN){
    const tick=v.getUint16(i),target=v.getUint16(i+2);
    const until=sky?tick:tick&32767,clear=!!((sky?target:tick)&32768);
    const steer=sky?(target>>12)&3:0;
    const focus=sky?target&0x4fff:target,tap=v.getUint32(i+4),held=v.getUint32(i+8);
    const x=v.getFloat64(i+12),y=v.getFloat64(i+20),yaw=v.getFloat64(i+28),pitch=v.getFloat64(i+36);
    if(until<=prior||until>end||focus>1024||tap>=4194304||held>=4194304||
       (tap||!sky&&clear)&&until!==prior+1||steer===3||steer&&yaw!==0||
       !(Math.abs(x)<=1&&Math.abs(y)<=1&&Math.abs(yaw)<=128&&Math.abs(pitch)<=2))return null;
    const cmd={until,clear,focus,tap,held,x,y,yaw,pitch};
    if(sky)cmd.steer=steer;
    frames.push(cmd);
    prior=until;
 }
 return prior===end?frames:null;
}
function crewAfterLoad(data,world){
 if(data.sky)return crewSkyLoad(data,world);
 const q=crewVigilBegin(crewReadRecord({hand:data.hand}),data.level,data.glass);
 q.vigil.practice=true;
 if(!crewWatchRecord(q))return null;
 return {data,q,i:0};
}
function crewAfterFeed(job,budget=241){
 const {q,data}=job;
 while(q.real<data.end&&budget-->0){
    const f=data.frames[job.i];
    if(!f||q.outcome||q.watchTape?.closed)return -1;
    if(f.clear)crewClear(q);
    q.focus=f.focus;
    if(data.sky&&f.steer){
       const yaw=f.steer===2?crewYaw(crewLead(q),q.alba.keeper):q.controls.yaw;
       crewSeriesStep(q,{...f,yaw});
    }else crewSeriesStep(q,f);
    if(q.real===f.until)job.i++;
 }
 if(!q.watchTape)return -1;
 if(q.real<data.end)return q.outcome?-1:0;
 if(job.i!==data.frames.length)return -1;
 if(data.sky)return crewSkyMatches(q,data)?1:-1;
 return q.outcome?1:-1;
}
