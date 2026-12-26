/* DY / 1. Only control streams, sheet, partner and shutter time travel.
   A full-length four-part score fits in 30 KiB even when every stick
   changes at every step. Journal validation reads the packet once and
   does no simulation. Reopening a spread rebuilds it from tick zero. */
const yesterdayLimit=30720;
function yesterdayPack(r,all=false){
 const q=r.q,n=all?r.end:q.tick;
 const bytes=[68,89,1,q.page.id,q.copies.length,q.duo?1:0];
 const emit=m=>bytes.push(m&255,m>>8);
 emit(Math.min(n,q.tick));emit(n);
 function write(words,count){
    const same=i=>i+1<count&&words[i]===words[i+1];
    for(let i=0;i<count;){
       let end=i+1;
       if(same(i)){
          while(end<count&&end-i<128&&words[i]===words[end])end++;
          bytes.push(127+end-i);emit(words[i]);
       }else{
          while(end<count&&end-i<128&&!same(end))end++;
          bytes.push(end-i-1);for(let j=i;j<end;j++)emit(words[j]);
       }
       i=end;
    }
 }
 for(const t of q.copies){
    bytes.push(t.side===0?0:t.side<0?1:2);
    emit(t.words.length);write(t.words,t.words.length);
 }
 write(q.live,n);if(q.duo)write(q.guest,n);
 const crc=cardCrc(bytes);
 return Uint8Array.from([...bytes,crc>>>24,crc>>>16,crc>>>8,crc]);
}
function yesterdayUnpack(b,headers=false){
 if(!(b instanceof Uint8Array)||b.length<14||b.length>yesterdayLimit||
   b[0]!==68||b[1]!==89||b[2]!==1||b[3]>=yesterdayPages.length||b[4]>YDAY_MAX||b[5]>1)return null;
 const end=b.length-4,v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 const tick=v.getUint16(6,true),n=v.getUint16(8,true);
 if(tick>n||n>YDAY_END||v.getUint32(end)!==cardCrc(b,0,end))return null;
 let i=10;
 function read(count){
    const result=headers?true:new Uint16Array(count);
    for(let j=0;j<count;){
       if(i>=end)return null;
       const tag=b[i++],repeat=tag>=128,total=(tag&127)+1,size=repeat?1:total;
       if(i+size*2>end||j+total>count)return null;
       for(let k=0;k<size;k++){
          const w=v.getUint16(i,true);i+=2;
          if(!yesterdayLegal(w))return null;
          if(!headers){
             if(repeat)result.fill(w,j,j+total);
             else result[j+k]=w;
          }
       }
       j+=total;
    }
    return result;
 }
 const copies=[];
 for(let j=0;j<b[4];j++){
    if(i+3>end||b[i]>2)return null;
    const side=[0,-.89,.89][b[i++]],len=v.getUint16(i,true);i+=2;
    if(!len||len>YDAY_END)return null;
    const words=read(len);
    if(!words)return null;
    copies.push({words,side});
 }
 const live=read(n),duo=b[5]===1,guest=duo?read(n):null;
 if(!live||duo&&!guest||i!==end)return null;
 return {page:b[3],copies,duo,live,guest,tick,n};
}
function yesterdayRestore(data){
 if(!data||!(data.live instanceof Uint16Array))return null;
 const r=yesterdayRun(data.page,data.copies,data.duo);
 for(let i=0;i<data.n;i++){
    if(!yesterdayWrite(r,data.live[i],data.guest?.[i]||0))return null;
 }
 if(!yesterdaySeek(r,data.tick))return null;
 return r;
}
const yesterdayCode=r=>cardLinkCode(yesterdayPack(r));
function yesterdayRead(code,headers=false){
 if(typeof code!=='string'||code.length<19||code.length>yesterdayLimit*4/3||!/^[A-Za-z0-9_-]+$/.test(code))return null;
 try{
    const b=Uint8Array.from(atob(code.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    if(cardLinkCode(b)!==code)return null;
    return yesterdayUnpack(b,headers);
 }catch{return null;}
}
const readYesterdayPng=png=>readPaperPng(png,yesterdayLimit,yesterdayUnpack);
function yesterdayBook(v){
 const book={done:0,stamps:0,page:0,star:0,best:[],live:[],encore:null};
 for(let i=0;i<yesterdayPages.length;i++){
    const t=v?.best?.[i],clear=Number.isInteger(t)&&t>=1&&t<=YDAY_END;
    const locked=!yesterdayUnlocked(book,i);
    if(!locked&&clear){
       book.done|=1<<i;
       if(Number.isInteger(v?.stamps)&&v.stamps>=0&&v.stamps<512&&(v.stamps&1<<i))book.stamps|=1<<i;
    }
    book.best.push(!locked&&clear?t:0);
    const code=v?.live?.[i];
    const h=!locked&&code?yesterdayRead(code,true):null;
    book.live.push(h?.page===i&&(h.n||h.copies.length)?code:null);
 }
 const k=v?.page;
 if(Number.isInteger(k)&&yesterdayUnlocked(book,k))book.page=k;
 book.star=book.done===511&&v?.star===1?1:0;
 if(book.star&&v.encore){
    const tape=yesterdayRead(v.encore,true);
    if(tape?.page===8&&tape.n===tape.tick&&tape.n===book.best[8])book.encore=v.encore;
 }
 return book;
}
function yesterdayUnlocked(book,i){
 if(!Number.isInteger(i)||i<0||i>=yesterdayPages.length)return false;
 return !i||(i===8?(book.stamps&255)===255:!!(book.done&1<<(i-1)));
}
function yesterdayCommit(book,r){
 const q=r?.q;
 if(!q||!yesterdayUnlocked(book,q.page.id))return false;
 const i=q.page.id;
 book.page=i;
 if(q.done){
    book.done|=1<<i;
    if(q.stamp>0)book.stamps|=1<<i;
    book.best[i]=Math.min(q.done,book.best[i]||Infinity);
    book.live[i]=null;
    if(book.done===511)book.star=1;
    if(i===8&&q.done===book.best[8])book.encore=yesterdayCode(r);
 }else book.live[i]=q.tick||q.copies.length?yesterdayCode(r):null;
 return true;
}
