/* DI2 stores only a loaned loadout, five weather values, a shutter
   and a bounded stream of button samples. Every event, actor, cut,
   moving wing and ending is reconstructed by the receiving game. */
const CREW_SKY_WIND=['dx','dz','u','rain','cloud'];
function crewSkyCanPrint(q){
 const b=q?.watchTape,first=b?.pages[0]?.state.alba;
 return !!(b?.closed&&!b.start&&b.end>0&&b.end<=CREW_SKY_MAX&&
    first?.mode==='arrive'&&first.t===930&&!first.options.bank&&first.options.hp==null&&first.options.wait==null&&q.field.paper?.air);
}
// A 120 Hz lock-on can change angle on every step. Encode exact
// bearings as one of three instructions: literal, hold, face Iro.
// Only coalesce lossless matches. A hand-aimed shot keeps all 64 bits.
function crewSkyControls(b){
 const runs=[];
 let last;
 for(const p of b.pages)for(const f of p.frames){
    const yaw=f.steer?0:f.yaw;
    if(last&&!f.tap&&!last.tap&&last.clear===f.clear&&last.steer===f.steer&&last.yaw===yaw&&
       last.x===f.x&&last.y===f.y&&last.pitch===f.pitch&&last.held===f.held&&last.focus===f.focus)
       last.until=f.until;
    else{last={...f,yaw};runs.push(last);}
 }
 return runs;
}
function crewSkyPack(q,w,crc){
 if(!crewSkyCanPrint(q))return null;
 const b=q.watchTape,first=b.pages[0].state,z=first.alba;
 const all=[crewSkyControls(b)],count=all[0].length;
 if(!count||count>b.end)return null;
 const bytes=new Uint8Array(CREW_SKY_HEADER+count*CREW_AFTER_RUN+4);
 const v=new DataView(bytes.buffer);
 const flags=+!!w.tall+2*+z.home+4*+z.letter+8*+crewAfterWin(q);
 bytes.set([68,73,2,first.level,first.front,first.hand,w.shutter?3:w.lens,flags]);
 v.setUint16(8,b.end);v.setUint16(10,clamp(Math.round(w.at),0,b.end));
 v.setFloat64(12,w.angle%TAU);v.setFloat64(20,w.tilt);v.setFloat64(28,w.zoom??1);
 v.setUint16(36,count);bytes[38]=q.book.pleat.wing;
 for(const a of first.roster)bytes[40+crewRole(a)]=a.arm;
 for(const [i,key] of CREW_SKY_WIND.entries())v.setFloat64(48+i*8,q.field.paper.air[key]);
 v.setUint32(88,q.stats.damage);v.setUint32(92,q.stats.taken);
 v.setUint16(96,q.alba.duration);v.setUint16(98,z.keeper.id);
 v.setUint16(100,q.stats.perfect);
 return crewAfterWrite(bytes,all,crc);
}
function crewSkyRead(bytes,crc){
 if(bytes.length<CREW_SKY_HEADER+CREW_AFTER_RUN+4||bytes.length>CREW_AFTER_BYTES||
    bytes[0]!==68||bytes[1]!==73||bytes[2]!==2||bytes[3]>2||
    bytes[4]>3||bytes[5]>15||bytes[6]>3||bytes[7]>15||bytes[38]>4||
    bytes[39]||bytes[102]||bytes[103])return null;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const end=v.getUint16(8),at=v.getUint16(10),count=v.getUint16(36),flags=bytes[7];
 const angle=v.getFloat64(12),tilt=v.getFloat64(20),zoom=v.getFloat64(28);
 const duration=v.getUint16(96),id=v.getUint16(98);
 if(!count||count>end||end>CREW_SKY_MAX||at>end||!duration||duration>=end||!id||id>1024||
    !(Math.abs(angle)<=TAU&&tilt>=.02&&tilt<=1.5&&zoom>=.65&&zoom<=1.65)||
    bytes.length!==CREW_SKY_HEADER+count*CREW_AFTER_RUN+4||
    v.getUint32(bytes.length-4)!==crc(bytes,0,bytes.length-4))return null;
 const arms=Array.from(bytes.subarray(40,48));
 if(arms.some((k,i)=>k>=CREW_ROSTER[i].arms.length))return null;
 const air={};
 for(const [i,key] of CREW_SKY_WIND.entries())air[key]=v.getFloat64(48+i*8);
 const {dx,dz,u,rain,cloud}=air;
 if(!(Math.abs(Math.hypot(dx,dz)-1)<1e-6&&u>=0&&u<=16&&rain>=0&&rain<=1&&cloud>=0&&cloud<=1))return null;
 const frames=crewAfterCommands(v,end,true);
 if(!frames)return null;
 return {sky:true,level:bytes[3],front:bytes[4],hand:bytes[5],lens:bytes[6],tall:!!(flags&1),
    home:!!(flags&2),letter:!!(flags&4),win:!!(flags&8),wing:bytes[38],arms,air,
    damage:v.getUint32(88),taken:v.getUint32(92),perfect:v.getUint16(100),duration,id,
    angle,tilt,zoom,at,end,frames};
}
function crewSkyLoad(data,world){
 const field=(world?.quirePaper||quirePaper)(false,data.air);
 const book=crewReadRecord({front:data.front,level:data.level,hand:data.hand});
 // This temporary paper belongs to the fight, never to the viewer.
 book.arms=data.arms.slice(0,4);book.otherArms=data.arms.slice(4);
 book.pleat.wing=data.wing;
 const ledger=(world?.readCarbonLedger||readCarbonLedger)({visited:true,lead:data.front});
 const q=crewCarbonBegin(field,book,ledger,{x:0,y:field.bed(0,187),z:187,yaw:0},{quiet:true});
 const w=crewAlbaBegin(q,{arrive:true,letter:data.letter,home:data.home});
 w.practice=true;
 if(w.keeper.id!==data.id||!crewWatchRecord(q))return null;
 return {q,data,i:0};
}
function crewSkyMatches(q,d){
 return q.watchTape.closed&&q.watchTape.end===d.end&&crewAfterWin(q)===d.win&&
    q.alba.duration===d.duration&&q.stats.damage===d.damage&&
    q.stats.taken===d.taken&&q.stats.perfect===d.perfect;
}
