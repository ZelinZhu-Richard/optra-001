/* A postcard identifies a quarter of a film frame (one display tick).
   The long edition also carries the original actions. Only the known
   print can open. A file cannot supply arbitrary controls or a save. */
function sunEnvelope(frame=0,movie=false){
 if(!Number.isFinite(frame)||frame<0||frame>sunLength||movie&&frame!==0)return null;
 const press=cleanPrint(),data=new Uint8Array(press.data.buffer);
 const bytes=new Uint8Array(18+(movie?data.length:0)),v=new DataView(bytes.buffer);
 bytes.set([68,83,1,+movie]);v.setUint16(4,Math.floor(4*frame));
 v.setUint32(6,cardCrc(data));
 v.setUint32(10,cardCrc(new TextEncoder().encode(JSON.stringify([press.weather.key,press.ring,sunScenes]))));
 if(movie)bytes.set(data,14);
 v.setUint32(bytes.length-4,cardCrc(bytes,0,bytes.length-4));
 return bytes;
}
function readSunEnvelope(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<18||bytes.length>filmTapeLimit||
    bytes[0]!==68||bytes[1]!==83||bytes[2]!==1||bytes[3]>1)return null;
 const movie=bytes[3]===1;
 if(movie===(bytes.length===18))return null;
 const frame=(bytes[4]*256+bytes[5])/4;
 const right=sunEnvelope(frame,movie);
 if(!right||right.length!==bytes.length||right.some((v,i)=>bytes[i]!==v))return null;
 return {frame,movie};
}
