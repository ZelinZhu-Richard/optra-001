/* An atlas card is a camera and a clock, never a command, a location
   to fetch, or a save. The two decoration bytes affect paper ornaments
   alone. A 20-byte packet can travel inside a PNG or a link. */
function folioPacket(s,paint,calm=false){
 const bytes=new Uint8Array(20),data=new DataView(bytes.buffer);
 const yaw=s.yaw+(calm?0:.043*Math.sin(.326*s.time));
 const azimuth=Math.atan2(Math.sin(yaw),Math.cos(yaw));
 bytes.set([68,65,1,s.page]);
 data.setUint32(4,Math.round(s.time*240));
 data.setInt16(8,Math.round(azimuth*10000));
 data.setInt16(10,Math.round(s.tilt*10000));
 data.setUint16(12,Math.round(sat(s.magnify)*65535));
 bytes[14]=paint.bells;
 bytes[15]=(paint.lit?1:0)+(paint.birthday?2:0)+(s.page===6&&paint.thread?4:0)+
    (s.page===7?(paint.wing===2?8:paint.wing===1?4:0):0);
 if(s.page===8){
    const lamps=paint.lamps&15;
    bytes[15]|=(lamps<<2)|(lamps===15&&paint.mother?(paint.reply?192:64):0);
 }
 data.setUint32(16,cardCrc(bytes,0,16));
 return bytes;
}
function folioDecode(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length!==20||bytes[0]!==68||bytes[1]!==65||
    bytes[2]!==1||bytes[3]>=FOLIO_LEAVES)return null;
 const page=bytes[3],flags=bytes[15],motif=flags>>2,detail={};
 if(page===8){
    const lamps=motif&15;
    if(motif>15&&lamps!==15||motif>31&&motif!==63)return null;
    if(lamps)detail.lamps=lamps;
    if(flags&64)detail.mother=true;
    if(flags&128)detail.reply=true;
 }else if(page===7){
    if(motif>2)return null;
    if(motif)detail.wing=motif;
 }else if(page===6){
    if(motif>1)return null;
    if(motif)detail.thread=true;
 }else if(motif)return null;
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
 if(d.getUint32(16)!==cardCrc(bytes,0,16))return null;
 const yaw=d.getInt16(8),tilt=d.getInt16(10);
 if(Math.abs(yaw)>31416||tilt< -3290||tilt>7410)return null;
 return {page:bytes[3],time:d.getUint32(4)/240,yaw:yaw*.0001,tilt:tilt*.0001,zoom:d.getUint16(12)/65535,
   paint:{bells:bytes[14],lit:!!(flags&1),birthday:!!(flags&2),...detail}};
}
function folioReadLink(code){
 if(typeof code!=='string'||!/^[A-Za-z0-9_-]{27}$/.test(code))return null;
 try{
    const raw=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    return cardLinkCode(raw)===code?folioDecode(raw):null;
 }catch{return null;}
}
function folioRestore(s,p,calm){
 s.frozen=true;s.open=1;s.time=p.time;
 s.yaw=s.lean=p.yaw-(calm?0:.043*Math.sin(.326*p.time));
 s.tilt=s.pitch=p.tilt;s.zoom=s.magnify=p.zoom;
}
