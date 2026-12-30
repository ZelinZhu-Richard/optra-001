/* DQ 1. A finished guardian challenge contains its rules, lens and
   control holds. Keep full precision on an analogue stick. Only the
   duel verifier may create the live actors for this photograph. */
// Silver Feather. The same inputs travel inside the finished film.
// The shortcut must pass the same reader and simulation as a shared link.
const quillFeather='RFEBAAABBAIGFqwBvrLHer_qeDoojockP8an752yLQ8_8KHKwIMSb8AFPLF4k2xVv9WhysCDEm8EqgAgAABkQAcBTkAJADJAAwCgQAoAgkABAA8QALkAAApRAQBfAQCcAABpQAMAPBAAPFEBAA8BADNBDHdkEDo';
const quillHead=58,quillMaxBytes=quillHead+quillSteps*(19+quillMaxTaps)+4;
function quillFits(cmd){
 const x=morrowFlag(cmd.x),y=morrowFlag(cmd.y);
 return 3+(x===3?8:0)+(y===3?8:0)+(cmd.taps?.length||0);
}
function quillPack(a,q){
 const {d,pen}=a;
 if(!pen||d.outcome!=='won'||!pen.ticks||pen.ticks>quillSteps||
    Math.round(d.real*120)!==pen.ticks||q.tape.at(-1).real!==d.real)return null;
 let size=quillHead+4;
 for(const cmd of pen.runs)size+=quillFits(cmd);
 if(size>quillMaxBytes)return null;
 const bytes=new Uint8Array(size),v=new DataView(bytes.buffer),s=d.dawn;
 bytes.set([68,81,1,d.index,d.level,s?s.side+2:0,s?s.save+2:0,s?(s.roll??3):0]);
 v.setUint16(8,pen.ticks);bytes[10]=q.at;
 bytes[11]=q.subject+(q.still?4:0);
 v.setUint32(12,quillResult(d));
 v.setUint16(56,a.race?.start??quillGate(pen.ticks));
 v.setFloat64(16,Math.abs(q.angle)>64?q.angle%TAU:q.angle);
 v.setFloat64(24,q.rise);v.setFloat64(32,q.zoom);
 if(q.subject===1){
    if(!q.portrait)return null;
    v.setFloat64(40,q.portrait.turn);v.setFloat64(48,q.portrait.tilt);
 }
 let p=quillHead,at=0;
 for(const {until,x,y,held,taps} of pen.runs){
    const nx=morrowFlag(x),ny=morrowFlag(y),n=taps?.length||0;
    const hold=quillHolds.indexOf(held);
    if(hold<0||n>quillMaxTaps||until<=at||until>pen.ticks)return null;
    // The high bit is reserved. In the two-byte count, 0 spans
    // are invalid. An optional tap list uses 1..16 low nibbles.
    v.setUint16(p,until-at);p+=2;at=until;
    bytes[p++]=hold|(nx<<2)|(ny<<4)|(n?64:0);
    if(nx===3){v.setFloat64(p,x);p+=8;}
    if(ny===3){v.setFloat64(p,y);p+=8;}
    if(n)for(let i=0;i<n;i++){
       const key=quillKeys.indexOf(taps[i]);
       if(key<0)return null;
       bytes[p++]=key+(i+1<n?16:0);
    }
 }
 if(at!==pen.ticks||p!==size-4)return null;
 v.setUint32(p,cardCrc(bytes,0,p));
 return bytes;
}
function quillRead(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<quillHead+7||bytes.length>quillMaxBytes||
    bytes[0]!==68||bytes[1]!==81||bytes[2]!==1)return null;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),end=bytes.length-4;
 if(v.getUint32(end)!==cardCrc(bytes,0,end))return null;
 const index=bytes[3],level=bytes[4],ticks=v.getUint16(8),at=bytes[10],flags=bytes[11];
 if(!GUARDIANS[index]||!DUEL_RULES[level]||!ticks||ticks>quillSteps||at>182||
    flags>=8||(flags&3)===3)return null;
 let dawn=null;
 if(bytes[5]){
    const side=bytes[5]-2,save=bytes[6]-2,roll=bytes[7];
    if(index||level||Math.abs(side)!==1||![-1,1,2].includes(save)||roll>3)return null;
    dawn={side,save,roll:roll===3?null:roll};
 }else if(bytes[6]||bytes[7])return null;
 const angle=v.getFloat64(16),rise=v.getFloat64(24),zoom=v.getFloat64(32);
 const turn=v.getFloat64(40),tilt=v.getFloat64(48),subject=flags&3;
 // Hero pose can pick a lower angle than its initial portrait.
 // The largest automatic drop is -.338 minus .253 radians.
 if(!(Math.abs(angle)<=64&&rise>=(subject===1?-.592:-.53)&&rise<=1.036&&zoom>=.6&&zoom<=3.2&&
    Math.abs(turn)<=9&&Math.abs(tilt)<=.5)||subject!==1&&(turn!==0||tilt!==0))return null;
 const start=v.getUint16(56);
 if(start>=ticks||start%2)return null;
 const pen=quillBlank(),check=v.getUint32(12);
 let p=quillHead;
 function axis(code){
    if(code!==3)return code===2?-1:code;
    if(p+8>end)return NaN;
    const x=v.getFloat64(p);p+=8;
    return x&&Math.abs(x)<1?x:NaN;
 }
 while(p<end){
    if(p+3>end)return null;
    const span=v.getUint16(p);p+=2;
    const cmd=bytes[p++],held=quillHolds[cmd&3];
    if(!span||cmd>=128||held===undefined||pen.ticks+span>ticks)return null;
    const x=axis(cmd>>2&3),y=axis(cmd>>4&3);
    if(!Number.isFinite(x+y))return null;
    let taps=null;
    if(cmd&64){
       taps=[];
       for(;;){
          if(p>=end||taps.length>=quillMaxTaps)return null;
          const code=bytes[p++];
          if(code>31)return null;
          taps.push(quillKeys[code&15]);
          if(code<16)break;
       }
    }
    pen.ticks+=span;pen.runs.push({x,y,held,taps,until:pen.ticks});
 }
 if(pen.ticks!==ticks)return null;
 const view={angle,rise,zoom,subject,still:!!(flags&4)};
 if(subject===1)view.portrait={turn,tilt};
 return {index,level,dawn,pen,at,check,view,start};
}

function quillCode(packet){
 return packet&&packet.length<=1305?cardLinkCode(packet):'';
}
function duelLink(code,limit,read){
 if(typeof code!=='string'||code.length>limit||!/^[A-Za-z0-9_-]+$/.test(code))return null;
 try{
    const raw=atob(code.replaceAll('-','+').replaceAll('_','/'));
    const packet=Uint8Array.from(raw,c=>c.charCodeAt(0));
    return cardLinkCode(packet)===code?read(packet):null;
 }catch{return null;}
}
function quillDecode(code){
 return duelLink(code,1740,quillRead);
}
