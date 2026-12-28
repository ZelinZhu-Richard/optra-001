// Read only the game files needed by the focused CPU comparisons.
// An old revision need not be checked out or have any packages installed.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const root=fileURLToPath(new URL('../../',import.meta.url));
export const baseline='43a771b5a14d5ff1be0315f389c065ea8370851b9e1418b6ab3be5610247b402';
const git=(args,options)=>execFileSync('git',args,{cwd:root,maxBuffer:32e6,...options});
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
export function sources(ref,extra=/^$/){
 const work=ref==='work';
 const sha=work?ref:git(['rev-parse','--verify','--end-of-options',ref+'^{commit}']).toString().trim();
 const core=work?read('test/core.mjs'):git(['show',sha+':test/core.mjs']).toString();
 const files=Array.from(core.matchAll(/'(\d\d_[\w-]+\.js)'/g),m=>m[1]);
 assert(files.length>20,'Missing reference engine');
 const stub=core.split('const stub=`')[1].split('`;')[0];
 const names=work?fs.readdirSync(path.join(root,'src')):git(['ls-tree','--name-only',sha+':src']).toString().split('\n');
 const art=names.filter(n=>n.endsWith('.js')&&extra.test(n)&&!files.includes(n)).sort();
 const all=files.concat(art),code={};
 if(work){
    for(const f of all)code[f]=read('src/'+f);
 }else{
    const data=git(['cat-file','--batch'],{input:all.map(f=>sha+':src/'+f+'\n').join('')});
    let at=0;
    for(const f of all){
       const end=data.indexOf(10,at),[,type,n]=data.toString('utf8',at,end).split(' ');
       assert.equal(type,'blob',f);at=end+1;
       code[f]=data.toString('utf8',at,at+Number(n));
       at+=Number(n)+1;
    }
 }
 return {sha,core,files,stub,art,code};
}
export function three(){
 const exports={};
 const source=read('vendor/three-0.160.0/build/three.min.js');
 new Function('exports','module','console',source)(exports,{exports},{...console,warn(){}});
 return exports;
}
