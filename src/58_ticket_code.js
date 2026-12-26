/* The Second Ticket • DL1.
   Until fork the driver's hands are implied by this edition of the
   film. The rest is entirely stick and button data at 120 Hz. No pose,
   clock, award, terrain or other mutable state is read from a ticket.
   The original 4,140 pictures need just 18 bytes in a movie. */
const TICKET_END=8280,TICKET_MAX=18000,TICKET_BYTES=36864;
function firstTicket(shutter=2){
 return {shutter,fork:TICKET_END,end:TICKET_END,lens:0,pan:0,tilt:18,distance:48,words:new Uint16Array()};
}
function ticketLegal(r){
 return r&&[r.shutter,r.fork,r.end,r.lens,r.pan,r.tilt,r.distance].every(Number.isInteger)&&
   r.fork>=0&&r.fork<=TICKET_END&&r.end>=r.fork&&r.end<=TICKET_MAX&&
   (r.end>r.fork||r.fork===TICKET_END)&&r.shutter>=0&&r.shutter<=r.end&&
   r.lens>=0&&r.lens<=2&&Math.abs(r.pan)<=180&&r.tilt>=-45&&r.tilt<=85&&
   r.distance>=8&&r.distance<=252;
}
function ticketPack(r){
 if(!ticketLegal(r)||!(r.words instanceof Uint16Array)||r.end-r.fork!==r.words.length||
    r.words.some(w=>(w&31)===16||((w>>>5)&31)===16))return null;
 const bytes=[68,76,1,r.lens];
 for(const n of [r.shutter,r.fork,r.end,r.pan])bytes.push(n&255,n>>8&255);
 bytes.push(r.tilt&255,r.distance);
 writeCardWords(bytes,r.words);
 const crc=cardCrc(bytes);
 bytes.push(crc>>>24,crc>>>16,crc>>>8,crc);
 return Uint8Array.from(bytes);
}
function ticketUnpack(b){
 if(!(b instanceof Uint8Array)||b.length<18||b.length>TICKET_BYTES||
    b[0]!==68||b[1]!==76||b[2]!==1)return null;
 const end=b.length-4,v=new DataView(b.buffer,b.byteOffset,b.length);
 const r={lens:b[3],shutter:v.getUint16(4,true),fork:v.getUint16(6,true),end:v.getUint16(8,true),
    pan:v.getInt16(10,true),tilt:v.getInt8(12),distance:b[13]};
 if(!ticketLegal(r)||v.getUint32(end)!==cardCrc(b,0,end))return null;
 r.words=readCardWords(b,14,end,r.end-r.fork,0);
 return r.words?r:null;
}
function ticketCode(r){
 const bytes=ticketPack(r);
 return bytes?filmCode(bytes):'';
}
function ticketReadCode(code){
 if(typeof code!=='string'||code.length<24||code.length>TICKET_BYTES*4/3||
    !/^[a-zA-Z0-9_-]+$/.test(code))return null;
 try{
    const b=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    return filmCode(b)===code?ticketUnpack(b):null;
 }catch{return null;}
}
