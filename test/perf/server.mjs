// Local-only instrumented copies. The generated HTML never contains the lab.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {root,baseline as base} from './sources.mjs';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {instrument} from './instrument.mjs';
import {watchLoad} from './load.mjs';
import {special,progress} from './pairs.mjs';

const out=path.join(root,'test/out/perf'),active=path.join(out,'active.json');
const port=Number(process.env.PORT||8872),host='127.0.0.1:'+port,origin='http://'+host;
const [mode='serve',name,suite='all',repeat='10',next='dist/index.html',old=base]=process.argv.slice(2);
const sha=b=>createHash('sha256').update(b).digest('hex');
const valid=s=>typeof s==='string'&&/^[\w-]{1,44}$/.test(s);
const folder=name=>path.join(out,name);
const config=()=>fs.existsSync(active)?JSON.parse(fs.readFileSync(active,'utf8')):null;
const id=()=>config()?.name||'';
const json=x=>JSON.stringify(x,null,2);
fs.mkdirSync(out,{recursive:true});
if(mode==='run'){
 if(!valid(name)||!Number.isInteger(+repeat)||+repeat<1||+repeat>100)throw Error('Use run NAME SUITE COUNT [new] [old]');
 const tests=suite==='all'?['open','slow','natural','natural-slow','bellwater','press','thread',
    'bellwater-slow','press-slow','thread-slow','direct','beach','bench','shots','hash','flight']:suite.split(',');
 const cases='open slow quick load load-slow natural natural-slow bellwater press thread bellwater-slow press-slow thread-slow direct beach bench shots hash flight profile beach-profile'.split(' ');
 if(!tests.every(test=>cases.includes(test)))throw Error('Cases: '+cases.join(', '));
 if(tests.length!==1&&tests.some(test=>test.endsWith('profile')))throw Error('Run profiles separately');
 const runs=Number(repeat),d=folder(name);
 fs.mkdirSync(d);
 const builds={};
 for(const [key,ref] of [['A',old],['B',next]]){
    if(ref==='-')continue;
    const bytes=ref.endsWith('.html')?fs.readFileSync(path.resolve(root,ref)):
       execFileSync('git',['show','--end-of-options',ref+':index.html'],{cwd:root,maxBuffer:32e6});
    const lab=instrument(bytes.toString(),tests,root,ref);
    fs.writeFileSync(path.join(d,key+'.html'),lab);
    builds[key]={ref,digest:sha(bytes),bytes:bytes.length,gzip:gzipSync(bytes).length,instrumentedGzip:gzipSync(lab).length};
 }
 if(!Object.keys(builds).length)throw Error('No versions selected');
 const runsheet=[];
 for(const kind of tests){
    for(let i=0;i<(special(kind)?1:runs);i++){
       // Alternate which version leads, so that steady drift and any
       // carry-over from the previous page cancel across the pairs.
       const order=Object.keys(builds);
       if(i%2)order.reverse();
       for(const key of order)runsheet.push({kind,key,i});
    }
 }
 const cfg={name,builds,runsheet};
 if(tests.includes('shots'))cfg.sizes=[[1280,720],[844,390],[390,844]];
 fs.writeFileSync(path.join(d,'plan.json'),json(cfg));
 fs.writeFileSync(active+'.tmp',json(cfg));fs.renameSync(active+'.tmp',active);
 console.log(name,runsheet.length,'cases',origin,builds);
}else if(mode==='serve'){
 const cache=new Map();
 const shell='<!doctype html><meta charset=utf-8><title>Deckle · Performance</title>'+
 '<style>body{margin:0;background:#08182c;color:#fff7df;font:15px system-ui}main{padding:18px 24px}h2{margin:0 0 6px;font:600 27px Georgia}p{margin:.5em 0;color:#f3cb81}small{color:#b0d7de}iframe{border:0;position:absolute;transform-origin:top left;display:block}progress{width:100%;accent-color:#e3b557}</style>'+
 '<main><h2>Deckle</h2><small id="gpu"></small><p id="status">Checking graphics</p><progress id="progress" max="1"></progress></main><div id="stage"></div><script>';
 // Cross-origin isolation gives both builds the browser's fine clock.
 // Without it every CPU time falls on a 0.1 ms step.
 const isolated={'cache-control':'no-store','cross-origin-opener-policy':'same-origin',
    'cross-origin-embedder-policy':'require-corp','cross-origin-resource-policy':'same-origin'};
 const page=job=>{
    const token=job.name+'-'+job.key;
    if(cache.has(token))return cache.get(token);
    if(cache.size>=4)cache.clear();
    const code=fs.readFileSync(path.join(folder(job.name),job.key+'.html'),'utf8');
    const body=gzipSync(code);
    cache.set(token,body);
    return body;
 };
 // Shape the compressed representation. A single request incurs one
 // 40 ms wait. Send 10,000 bytes per 8 ms after that, on a monotonic clock.
 function pace(res,b){
    const t=performance.now()+40,rate=1250;
    const run=offset=>{
       if(res.destroyed)return;
       const end=Math.min(b.length,offset+10000);
       setTimeout(()=>{
          if(res.destroyed)return;
          const part=b.subarray(offset,end);
          if(end===b.length)return res.end(part);
          if(res.write(part))run(end);else res.once('drain',()=>run(end));
       },Math.max(0,t+end/rate-performance.now()));
    };
    run(0);
 }
 // Timed pairs start in a quiet window. After every timing the load log
 // decides whether the pair stands. A spoilt pair goes back to its first
 // version, so neither half is ever matched with a run from another time.
 let load=null,waiting=null;
 const logOf=c=>path.join(folder(c.name),'measurements.jsonl');
 const append=(c,row)=>fs.appendFileSync(logOf(c),JSON.stringify(row)+'\n');
 const rowsOf=c=>fs.existsSync(logOf(c))?fs.readFileSync(logOf(c),'utf8').trim().split('\n').filter(Boolean).map(line=>JSON.parse(line)):[];
 const pairOf=(c,{kind,i})=>progress(rowsOf(c)).filter(r=>r.kind===kind&&r.i===i);
 let drawing=null;
 function panel(rate){
    if(!Number.isFinite(rate)||!!rate===drawing)return;
    drawing=!!rate;
    console.log(drawing?'Panel visible':'Panel hidden',new Date().toISOString());
 }
 function gate(c,job,rate){
    panel(rate);
    if(!rate)return {go:false,waited:0,reason:'panel not drawing'};
    load??=watchLoad(row=>{
       const now=config();
       if(now)fs.appendFileSync(path.join(folder(now.name),'load.jsonl'),JSON.stringify(row)+'\n');
    });
    // The second half follows at once. Waiting here would separate a pair.
    if(pairOf(c,job).length||load.quiet){
       if(waiting)console.log('Quiet after',((Date.now()-waiting)/1000).toFixed(0)+' s');
       waiting=null;
       return {go:true};
    }
    waiting??=Date.now();
    return {go:false,waited:Math.round((Date.now()-waiting)/1000),reason:load.reason};
 }
 async function record(c,d,row){
    if(row.status==='interrupted'){
       append(c,row);
       const {kind,i}=row.observation;
       if(special(kind))return true;
       const n=pairOf(c,{kind,i}).length;
       append(c,{status:'discarded',pair:{kind,i},rows:n,why:'interrupted',reason:row.observation.error});
       return true;
    }
    append(c,row);
    if(row.status==='complete'){load?.stop();load=null;}
    if(!row.kind||row.error||special(row.kind)||!load)return false;
    await load.next();
    const pair=pairOf(c,row),from=Date.parse(pair[0].recordedAt);
    const seen=load.during(from,Date.parse(row.finishedAt));
    const bad=seen.find(s=>s.heavy);
    if(!seen.length||seen[0].from>from||bad){
       append(c,{status:'discarded',pair:{kind:row.kind,i:row.i},rows:pair.length,why:'load',
          reason:bad?.heavy||'no load samples',at:bad&&new Date(bad.at).toISOString()});
       console.log('Discarded pair',row.kind,row.i,bad?.heavy);
       return true;
    }
    if(pair.length===Object.keys(c.builds).length)append(c,{status:'pair',pair:{kind:row.kind,i:row.i},
       samples:seen.length,background:Math.max(...seen.map(s=>s.all))});
    return false;
 }
 const server=http.createServer(async (req,res)=>{
   const reply=(status,body='',type='text/plain')=>{
       res.writeHead(status,{...isolated,'content-type':type+'; charset=utf-8'});
       res.end(body);
    };
    try{
       if(req.headers.host!==host)return reply(403);
       const {pathname,searchParams:q}=new URL(req.url,origin);
       if(req.method==='GET'){
          if(pathname==='/'&&!q.has('case')){
             const script=fs.readFileSync(new URL('driver.js',import.meta.url),'utf8');
             return reply(200,shell+script+'</script>','text/html');
          }
          if(pathname==='/current'){panel(q.has('rate')?Number(q.get('rate')):NaN);return reply(200,id());}
          if(pathname==='/plan'){
             const c=config();
             if(!c)return reply(200,'null');
             for(const key of Object.keys(c.builds))page({name:c.name,key});
             const f=path.join(folder(c.name),'measurements.jsonl');
             const rows=fs.existsSync(f)?fs.readFileSync(f,'utf8').trim().split('\n').map(line=>JSON.parse(line)):[];
             c.device=rows.find(r=>r.status==='device')?.info;
             c.completed=progress(rows).length;
             c.finished=rows.at(-1)?.error||(rows.at(-1)?.status==='complete'?'Completed '+c.name:'');
             return reply(200,JSON.stringify(c));
          }
          if(pathname==='/gate'){
             const c=config(),job=c?.runsheet[Number(q.get('case'))];
             if(!job||q.get('set')!==c.name)return reply(409);
             return reply(200,JSON.stringify(gate(c,job,Number(q.get('rate')))));
          }
          if(pathname==='/'&&q.has('case')){
             const c=config(),job=c?.runsheet[Number(q.get('case'))];
             if(!job||q.get('set')!==c.name)return reply(404);
             const b=page({name:c.name,...job});
             res.writeHead(200,{...isolated,'content-type':'text/html; charset=utf-8','content-encoding':'gzip','content-length':b.length});
             if(job.kind==='slow'||job.kind.endsWith('-slow'))return pace(res,b);
             return res.end(b);
          }
          return reply(404);
       }
       if(req.method!=='POST'||req.headers.origin!==origin)return reply(403);
       const data=[];let size=0;
       for await(const chunk of req){if((size+=chunk.length)>15e6)return reply(413);data.push(chunk);}
       const b=Buffer.concat(data);
       if(pathname==='/info'){
          const info=JSON.parse(b);console.log('Renderer',info.renderer);
          fs.writeFileSync(path.join(out,'device.json'),json(info));return reply(204);
       }
       const c=config();
       if(!c||q.get('set')!==c.name)return reply(409);
       const d=folder(c.name);
       if(pathname==='/image'){
          const image=q.get('name');
          if(!valid(image)||b.readUInt32BE(0)!==0x89504e47)return reply(400);
          fs.writeFileSync(path.join(d,image+'.png'),b);
       }else if(pathname==='/result'){
          const result=JSON.parse(b);
          const again=await record(c,d,result);
          console.log(c.name,result.case,result.key,result.kind,result.error||result.ready||result.status||'');
          return reply(200,JSON.stringify({again}));
       }else return reply(404);
       reply(204);
    }catch(e){console.error(e);reply(500,'Error');}
 });
 server.listen(port,'127.0.0.1',()=>console.log('Open',origin));
}else throw Error('Choose serve or run');
