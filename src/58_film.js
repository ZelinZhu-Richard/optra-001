/* A film can replay the courier's actions but cannot load a save.
   DF1 carries a seed, difficulty, in/out points, shutter, at most 96
   shots and exactly one bounded run of the same 19-bit controls. */
const filmTapeLimit=66304;
function legalFrame(n){
 if(!Number.isInteger(n)||n<0||n>524287)return false;
 const x=(n&255)-127,y=((n>>>8)&255)-127;
 return x<128&&y<128&&x*x+y*y<=127.71**2;
}
function packFilm(book,edit,shutter){
 const words=rawFilm(book);
 if(!words||!validShots(edit,book.end)||!Number.isInteger(shutter)||shutter<0||shutter>book.end)return null;
 const q=book.entries[0].anchor;
 const b=[68,70,1,q.level];
 const short=a=>b.push(a&255,a>>>8&255);
 short(q.seed);short(book.end);short(shutter);
 short(edit.start);short(edit.stop);b.push(edit.cuts.length);
 for(const c of edit.cuts){
    short(c.tick);b.push(c.lens+(c.move?128:0));short(c.pan+180);
    b.push(c.tilt+68,c.zoom,c.roll+42);
 }
 const run=i=>i+1<words.length&&words[i]===words[i+1];
 const put=w=>b.push(w&255,(w>>8)&255,w>>>16);
 for(let i=0;i<words.length;){
    let j=i+1;
    if(run(i)){
       while(j<words.length&&j-i<128&&words[i]===words[j])j++;
       b.push(j-i+127);put(words[i]);
    }else{
       while(j<words.length&&j-i<128&&!run(j))j++;
       b.push(j-i-1);
       for(let k=i;k<j;k++)put(words[k]);
    }
    i=j;
 }
 const crc=cardCrc(b);
 b.push(crc>>>24,crc>>>16,crc>>>8,crc);
 return Uint8Array.from(b);
}
function unpackFilm(b){
 if(!(b instanceof Uint8Array)||b.length<31||b.length>filmTapeLimit||
    b[0]!==68||b[1]!==70||b[2]!==1||b[3]>=stormRules.length)return null;
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const last=b.length-4;
 if(v.getUint32(last)!==cardCrc(b,0,last))return null;
 const level=b[3],seed=v.getUint16(4,true),n=v.getUint16(6,true),shutter=v.getUint16(8,true);
 const count=b[14],cuts=[],start=v.getUint16(10,true),stop=v.getUint16(12,true);
 if(!n||n>rushLimit||shutter>n||count<1||count>cutLimit||15+8*count+4>last)return null;
 let p=15;
 for(let i=0;i<count;i++,p+=8){
    const tick=v.getUint16(p,true),kind=b[p+2];
    cuts.push({tick,lens:kind&127,move:!!(kind&128),pan:v.getUint16(p+3,true)-180,
       tilt:b[p+5]-68,zoom:b[p+6],roll:b[p+7]-42});
 }
 const edit={start,stop,cuts};
 if(!validShots(edit,n))return null;
 const words=new Uint32Array(n);
 let j=0;
 while(p<last){
    const tag=b[p++],repeat=tag&128,k=(tag&127)+1;
    const size=repeat?1:k;
    if(j+k>n||p+3*size>last)return null;
    for(let i=0;i<size;i++){
       const w=b[p]|(b[p+1]<<8)|(b[p+2]<<16);
       if(!legalFrame(w))return null;
       p+=3;
       if(repeat){words.fill(w,j,j+k);j+=k;}
       else words[j++]=w;
    }
 }
 if(j!==n)return null;
 const q=beginSquall(level,seed),book=ringArchive(q);
 for(const w of words){
    if(q.outcome)return null;
    writeStormWord(book,q,w);
 }
 return {book,edit,shutter};
}
function readFilmPng(bytes){return readPaperPng(bytes,filmTapeLimit,unpackFilm);}
function filmCode(bytes){
 // Several browsers cap the number of call arguments below 65536.
 let line='';
 for(let i=0;i<bytes.length;i+=8192)line+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(line).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function unrollFilm(code){
 if(typeof code!=='string'||code.length>Math.ceil(filmTapeLimit*4/3)||!/^[A-Za-z0-9_-]+$/.test(code))return null;
 try{
    const bytes=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    return unpackFilm(bytes);
 }catch{return null;}
}
