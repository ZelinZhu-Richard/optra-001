/* Pocket-sized input tape. Small packets interleave verbatim stick
   samples and long holds. Each control word has two signed 5-bit axes,
   jump, action (match or cast) and run. Five-bit -16 and the top three bits are reserved.
   No object deserialisation. Max allocation is one known scene duration. */
const cardTapeLimit=4608,cardPngLimit=16*1024*1024;
function cardCrc(bytes,start=0,end=bytes.length){
 let c=-1;
 for(let i=start;i<end;i++){
    c^=bytes[i];
    for(let b=0;b<8;b++)c=(c>>>1)^(c&1?0xedb88320:0);
 }
 return (~c)>>>0;
}
function packCard(index,words,shutter=0){
 const n=words.length,bytes=[68,75,1,index,n&255,n>>8,shutter&255,shutter>>8];
 writeCardWords(bytes,words);
 const crc=cardCrc(bytes);
 return Uint8Array.from([...bytes,crc>>>24,crc>>>16,crc>>>8,crc]);
}
function writeCardWords(bytes,words){
 const n=words.length;
 const emit=v=>bytes.push(v&255,v>>8);
 const hold=i=>i+1<n&&words[i]===words[i+1];
 for(let i=0;i<n;){
    let j=i+1;
    if(hold(i)){
       while(j<n&&words[j]===words[i]&&j-i<128)j++;
       bytes.push(127+j-i);emit(words[i]);
    }else{
       while(j<n&&!hold(j)&&j-i<128)j++;
       bytes.push(j-i-1);
       for(let k=i;k<j;k++)emit(words[k]);
    }
    i=j;
 }
}
function unpackCard(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<15||bytes.length>cardTapeLimit)return null;
 if(bytes[0]!==68||bytes[1]!==75||bytes[2]!==1)return null;
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const index=bytes[3],length=view.getUint16(4,true),shutter=view.getUint16(6,true);
 const end=bytes.length-4;
 if(postcardActs[index]?.length!==length||shutter>length||view.getUint32(end)!==cardCrc(bytes,0,end))return null;
 const words=readCardWords(bytes,8,end,length,57344);
 return words?{index,words,shutter}:null;
}
function readCardWords(bytes,p,end,length,reserved){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const words=new Uint16Array(length);
 let n=0;
 while(p<end){
    const tag=bytes[p++],repeat=tag>=128,total=(tag&127)+1;
    if(n+total>length||p+(repeat?2:total*2)>end)return null;
    const count=repeat?1:total;
    for(let i=0;i<count;i++){
       const v=view.getUint16(p,true);p+=2;
       if((v&reserved)||(v&31)===16||((v>>>5)&31)===16)return null;
       if(repeat){words.fill(v,n,n+total);n+=total;}
       else words[n++]=v;
    }
 }
 return n===length?words:null;
}
function cardLinkCode(bytes){
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function readCardCode(code){
 if(typeof code!=='string'||code.length>cardTapeLimit*4/3||!/^[A-Za-z0-9_-]+$/.test(code))return null;
 try{return unpackCard(Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)));}
 catch{return null;}
}
// PNG ancillary chunk deCk. Image viewers can skip it. The game never
// decodes or displays someone else's pixels, even when given a huge IHDR.
const postcardPngHeader=[137,80,78,71,13,10,26,10];
function stampPng(png,tape){
 const chunk=new Uint8Array(12+tape.length),view=new DataView(chunk.buffer);
 view.setUint32(0,tape.length);chunk.set([100,101,67,107],4);chunk.set(tape,8);
 view.setUint32(8+tape.length,cardCrc(chunk,4,8+tape.length));
 const out=new Uint8Array(png.length+chunk.length);
 // Keep all IDAT chunks contiguous, immediately before our private chunk.
 out.set(png.subarray(0,-12),0);out.set(chunk,png.length-12);out.set(png.subarray(-12),out.length-12);
 return out;
}
function readCardPng(png){return readPaperPng(png,cardTapeLimit,unpackCard);}
function readPaperPng(png,limit,decode){
 if(!(png instanceof Uint8Array)||png.length<57||png.length>cardPngLimit||
    postcardPngHeader.some((b,i)=>png[i]!==b))return null;
 const view=new DataView(png.buffer,png.byteOffset,png.byteLength);
 let tape=null,image=false;
 for(let p=8,n=0;p+12<=png.length&&n<4096;n++){
    const size=view.getUint32(p),end=p+8+size;
    if(end+4>png.length)return null;
    const kind=view.getUint32(p+4);
    if(p===8&&(kind!==0x49484452||size!==13))return null; // IHDR
    if(kind===0x49444154)image=true; // IDAT
    if(kind===0x6465436b){
       if(tape||size>limit||view.getUint32(end)!==cardCrc(png,p+4,end))return null;
       tape=png.subarray(p+8,end);
    }
    if(kind===0x49454e44)return image&&size===0&&end+4===png.length&&tape?decode(tape):null;
    p=end+4;
 }
 return null;
}
