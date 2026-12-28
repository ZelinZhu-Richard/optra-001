// Standalone replay comparison. Never writes to a checkout under test.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {boot} from '../core.mjs';
import {rngOf} from '../rng.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const git=(args,options)=>execFileSync('git',args,{cwd:root,maxBuffer:32e6,...options});
const ref=process.argv[2]||'43a771b5a14d5ff1be0315f389c065ea8370851b9e1418b6ab3be5610247b402';
const base=git(['rev-parse','--verify','--end-of-options',ref+'^{commit}']).toString().trim();
const dir=path.join(root,'test/out/perf',base);
const core=git(['show',base+':test/core.mjs']).toString();
const files=Array.from(core.matchAll(/'(\d\d_[\w-]+\.js)'/g),m=>m[1]);
assert(files.length>20,'Missing reference engine');
fs.mkdirSync(path.join(dir,'src'),{recursive:true});
fs.mkdirSync(path.join(dir,'test'),{recursive:true});
fs.writeFileSync(path.join(dir,'test/core.mjs'),core);
const data=git(['cat-file','--batch'],{input:files.map(f=>base+':src/'+f+'\n').join('')});
let at=0;
for(const name of files){
 const end=data.indexOf(10,at),[,type,n]=data.toString('utf8',at,end).split(' ');
 assert.equal(type,'blob',name);at=end+1;
 fs.writeFileSync(path.join(dir,'src',name),data.subarray(at,at+Number(n)));
 at+=Number(n)+1;
}
const {boot:before}=await import(pathToFileURL(path.join(dir,'test/core.mjs')));
const raw=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
const fields='cH cMat cConf cCover cWet cChar cRest cFire cFuel cHot cHeat cReach flag LEE SMOOTH'.split(' ');
// Separate engine instances have distinct callback identities.
function comparable(item,seen=new Map()){
 if(typeof item==='function')return String(item);
 if(!item||typeof item!=='object'||ArrayBuffer.isView(item))return item;
 if(seen.has(item))return seen.get(item);
 const copy=Array.isArray(item)?[]:{};
 seen.set(item,copy);
 for(const key of Object.keys(item))copy[key]=comparable(item[key],seen);
 return copy;
}
const daily=['2026-12-25','2026-12-28','2027-03-11'];
const n=Number(process.argv[3]||7200);
assert(Number.isInteger(n)&&n>0);
for(const day of daily){
 const a=before(day),b=boot(day),rng=rngOf(99);
 const trace=createHash('sha256');
 const states=new Set();
 const input={x:0,y:1,sprint:true,pitch:-.1,cam:0};
 for(let i=0;i<n;i++){
    if(i>900&&i%113===0)Object.assign(input,{x:rng()*2-1,y:rng()*2-1,cam:rng()*6.28-3.14,pitch:rng()-.5,sprint:rng()<.6});
    Object.assign(input,{jump:+(i%221===0||i%221===52),drop:+(i%371===232),use:+(i%479===4),grab:+(i%597===410)});
    for(const w of [a,b]){
       Object.assign(w.IN,input);
       w.step();
    }
    // Strict object checks catch +0 vs -0. Also compare raw double
    // encodings, including any differences hidden by decimal formatting.
    const state=w=>comparable([w.clock,w.P,w.STAT,w.SKY]);
    assert.deepStrictEqual(state(a),state(b),'Player/weather at '+day+' tick '+i);
    const numeric=w=>raw(Float64Array.from([w.clock,...Object.values(w.P),...Object.values(w.STAT),...Object.values(w.SKY)].filter(v=>typeof v==='number')));
    const bytes=numeric(a);
    assert(bytes.equals(numeric(b)),'Numeric state at '+day+' tick '+i);
    trace.update(bytes);states.add(a.P.state);
    if(i%12===0||i===n-1){
       for(const key of fields){
          const bytes=raw(a[key]);
          assert(bytes.equals(raw(b[key])),key+' at '+day+' tick '+i);
          if(i%120===0||i===n-1)trace.update(bytes);
       }
       for(const key of ['groupOn','FIRES','THINGS','ROPES','trip','journal']){
          const view=w=>comparable(w[key]);
          assert.deepStrictEqual(view(a),view(b),key+' at '+day+' tick '+i);
       }
    }
 }
 console.log(day,n,'identical ticks',Array.from(states).join(','),trace.digest('hex'));
}
