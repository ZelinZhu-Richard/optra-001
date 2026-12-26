/* A local MP4 writer for the fixed-rate recorder. WebCodecs supplies
   length-prefixed AVC and raw AAC. A small private UUID box holds the
   playable original, outside the media samples. A normal video player
   can skip the box. The game reads at most the first 67 KB of a movie. */
const negativeID=Uint8Array.of(191,232,220,96,87,61,75,35,135,49,216,246,61,26,99,113);
const moviePrefix=filmTapeLimit+256;
const isoText=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
function isoJoin(blocks){
 const size=blocks.reduce((n,b)=>n+b.length,0);
 const bytes=new Uint8Array(size);
 let n=0;
 for(const b of blocks){bytes.set(b,n);n+=b.length;}
 return bytes;
}
function isoWords(...values){
 const bytes=new Uint8Array(4*values.length),v=new DataView(bytes.buffer);
 for(let i=0;i<values.length;i++)v.setUint32(i*4,values[i]);
 return bytes;
}
function isoHeader(kind,n){
 return isoJoin([isoWords(n+8),isoText(kind)]);
}
function isoBox(kind,...body){
 const head=isoHeader(kind,body.reduce((n,b)=>n+b.length,0));
 return isoJoin([head,...body]);
}
function movieLabel(tape){
 return isoJoin([
    isoBox('ftyp',isoText('isom'),isoWords(512),isoText('isomiso2avc1mp41')),
    isoBox('uuid',negativeID,tape)
 ]);
}
function readMovieNegative(b,decode=unpackFilm){
 if(!(b instanceof Uint8Array)||b.length<91)return null;
 const v=new DataView(b.buffer,b.byteOffset,b.length);
 if(v.getUint32(4)!==0x66747970)return null;
 const head=v.getUint32(0);
 if(head!==32||v.getUint32(head+4)!==0x75756964)return null;
 const start=head+24,end=head+v.getUint32(head);
 if(end<start+31||end>start+filmTapeLimit||b.length<end+8||
    negativeID.some((n,i)=>b[head+8+i]!==n)||v.getUint32(end+4)!==0x6d6f6f76)return null;
 return decode(b.subarray(start,end));
}
function isoDescriptor(type,...data){
 const bytes=isoJoin(data);
 let n=bytes.length;
 const sizes=[n&127];
 while(n>127){n>>>=7;sizes.unshift(128|(n&127));}
 return isoJoin([Uint8Array.of(type,...sizes),bytes]);
}
function isoSound(config){
 const aac=config?.length?config:Uint8Array.of(0x11,0x90);
 const desc=isoDescriptor(4,Uint8Array.of(0x40,0x15,0,6,0),isoWords(192000,160000),isoDescriptor(5,aac));
 const es=isoDescriptor(3,Uint8Array.of(0,2,0),desc,isoDescriptor(6,[2]));
 return isoBox('mp4a',isoWords(0,1,0,0,0x00020010,0,48000*65536),isoBox('esds',isoWords(0),es));
}
function isoImage(width,height,config){
 if(!config||config.length<7||config[0]!==1)throw Error('Missing AVC description');
 const name=isoText('Deckle'),title=new Uint8Array(32);
 title[0]=name.length;title.set(name,1);
 return isoBox('avc1',isoWords(0,1,0,0,0,0,width*65536+height,0x480000,0x480000,0),
    [0,1],title,isoWords(0x0018ffff),isoBox('avcC',config));
}
function movieBlob(video,audio,options){
 const {width,height,rate,tape}=options;
 const timescale=60000,vStep=timescale/rate;
 if(!Number.isInteger(vStep)||!video.frames.length||!video.frames[0].key)throw Error('Invalid start frame');
 const duration=video.frames.length*vStep;
 const count=audio?.frames.length||0;
 const prime=count?(audio.delay??Math.max(0,Math.round(-audio.frames[0].stamp*.048))):0;
 if(audio&&(!count||Math.abs((count*1024-prime)/48000-duration/timescale)>.128)){
    throw Error('Unequal picture and sound lengths');
 }
 for(const track of [video,audio]){
    if(!track)continue;
    let stamp=-Infinity;
    for(const f of track.frames){
       if(!Number.isFinite(f.stamp)||f.stamp<=stamp||!f.bytes?.length)throw Error('Encoder reordered frames');
       stamp=f.stamp;
    }
 }
 const prefix=movieLabel(tape),ordered=[...video.frames,...(audio?.frames||[])].sort((a,b)=>a.stamp-b.stamp);
 const cursor=new Map();let span=0;
 for(const frame of ordered){cursor.set(frame,span);span+=frame.bytes.length;}
 if(span>0x7fffffff)throw Error('Clip too large');
 const matrix=isoWords(65536,0,0,0,65536,0,0,0,0x40000000);
 const mvhd=isoBox('mvhd',isoWords(0,0,0,timescale,duration,65536,0x01000000,0,0),
    matrix,isoWords(0,0,0,0,0,0,count?3:2));
 function track(sound,offset){
    const src=sound?audio:video,list=src.frames,n=list.length;
    const tkhd=isoBox('tkhd',isoWords(7,0,0,sound?2:1,0,duration,0,0,0,sound?0x01000000:0),
       matrix,isoWords(sound?0:width*65536,sound?0:height*65536));
    const step=sound?1024:vStep,units=sound?48000:timescale;
    const mdhd=isoBox('mdhd',isoWords(0,0,0,units,n*step,0x55c40000));
    const hdlr=isoBox('hdlr',isoWords(0,0),isoText(sound?'soun':'vide'),isoWords(0,0,0),isoText(sound?'Deckle audio\0':'Deckle picture\0'));
    const mh=sound?isoBox('smhd',isoWords(0,0)):isoBox('vmhd',isoWords(1,0,0));
    const dinf=isoBox('dinf',isoBox('dref',isoWords(0,1),isoBox('url ',isoWords(1))));
    const sample=sound?isoSound(src.desc):isoImage(width,height,src.desc);
    const tables=[isoBox('stsd',isoWords(0,1),sample),isoBox('stts',isoWords(0,1,n,step)),
       isoBox('stsc',isoWords(0,1,1,1,1)),
       isoBox('stsz',isoWords(0,0,n,...list.map(f=>f.bytes.length))),
       isoBox('stco',isoWords(0,n,...list.map(f=>offset+cursor.get(f))))];
    if(!sound){
       const key=[];list.forEach((f,i)=>{if(f.key)key.push(i+1);});
       tables.push(isoBox('stss',isoWords(0,key.length,...key)));
    }
    const minf=isoBox('minf',mh,dinf,isoBox('stbl',...tables));
    const edts=sound?isoBox('edts',isoBox('elst',isoWords(0,1,duration,prime,65536))):[];
    return isoBox('trak',tkhd,edts,isoBox('mdia',mdhd,hdlr,minf));
 }
 const header=offset=>isoBox('moov',mvhd,track(false,offset),count?track(true,offset):[]);
 const reserve=header(0).length;
 const moov=header(prefix.length+reserve+8);
 return new Blob([prefix,moov,isoHeader('mdat',span),...ordered.map(e=>e.bytes)],{type:'video/mp4'});
}

// Match the decoded attack against the original mix. Some AAC encoders
// begin at timestamp zero but prepend more than two frames of priming.
// Correlation lets us find it at sample precision without a platform test.
function primingDelay(source,decoded,room){
 const top=clamp(Math.floor(room),0,4096);
 const n=Math.min(source.length,decoded.length-top,12672);
 if(n<640)return null;
 function similarity(shift,by){
    let dot=0,mag=0,ref=0;
    for(let i=0;i<n;i+=by){
       const a=source[i],b=decoded[i+shift];
       dot+=a*b;ref+=a*a;mag+=b*b;
    }
    return dot/Math.sqrt(Math.max(1e-15,ref*mag));
 }
 let best=-1,chosen=-1;
 for(let j=0;j<=top;j++){
    const test=similarity(j,9);
    if(test>best){best=test;chosen=j;}
 }
 return best>.73&&similarity(chosen,1)>.71?chosen:null;
}
