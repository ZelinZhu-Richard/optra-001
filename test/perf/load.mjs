// Watch the rest of the machine during timed runs. A pair starts only in a
// quiet window and is thrown out when something heavy starts beside it.
// The decision reads this log and nothing from the timings.
import {execFile} from 'node:child_process';
import os from 'node:os';

// Thresholds in cores, fixed before the first timed run.
export const limits={one:.5,all:1.5,idle:2.5,settle:5,every:1000};
const ours=/^\/Applications\/Claude\.app\/|\/WindowServer$|\/MTLCompilerService$/;
const seconds=t=>t.split(/[:-]/).reduce((sum,v)=>sum*60+Number(v),0);
function processes(){
 return new Promise((resolve,reject)=>execFile('ps',['-Ao','pid=,ppid=,time=,comm='],{maxBuffer:8e6},(e,text)=>{
    if(e)return reject(e);
    const all=new Map();
    for(const line of text.split('\n')){
       const m=line.match(/^\s*(\d+)\s+(\d+)\s+([\d:.-]+)\s+(.*)$/);
       if(m)all.set(+m[1],{parent:+m[2],used:seconds(m[3]),name:m[4]});
    }
    resolve(all);
 }));
}
const busy=()=>os.cpus().reduce((sum,{times:t})=>{
 const work=t.user+t.sys+t.nice+(t.irq||0);
 return [sum[0]+work,sum[1]+work+t.idle];
},[0,0]);
// The browser, its Metal shader compiler, the window compositor and this
// server belong to the test.
// Everything else counts, including work started by other Claude sessions.
export function judge(rows,limit=limits){
 const others=rows.filter(r=>!r.own).sort((a,b)=>b.cores-a.cores);
 const all=others.reduce((n,r)=>n+r.cores,0);
 const heavy=others[0]?.cores>=limit.one?others[0].name+' '+others[0].cores.toFixed(2)+' cores':
    all>=limit.all?'combined background '+all.toFixed(2)+' cores':'';
 return {all:+all.toFixed(2),top:others.slice(0,4).map(r=>[r.name,r.pid,+r.cores.toFixed(2)]),heavy};
}
export function watchLoad(store){
 const samples=[],waiting=[];
 let before,stopped=false;
 async function tick(){
    try{
       const at=Date.now(),clock=performance.now(),now=await processes(),cpu=busy();
       if(before){
          const wall=(clock-before.clock)/1000,rows=[];
          for(const [pid,p] of now){
             const cores=(p.used-(before.now.get(pid)?.used??0))/wall;
             if(cores>0)rows.push({pid,name:p.name.split('/').at(-1),cores,
                own:ours.test(p.name)||pid===process.pid||p.parent===process.pid});
          }
          const total=(cpu[0]-before.cpu[0])/(cpu[1]-before.cpu[1])*os.cpus().length;
          const row={from:before.at,at,busy:+total.toFixed(2),...judge(rows)};
          samples.push(row);if(samples.length>4000)samples.shift();
          store?.(row);
          for(const f of waiting.splice(0))f();
       }
       before={at,clock,now,cpu};
    }catch(e){console.error('Load sample failed',e.message);before=null;}
    if(!stopped)setTimeout(tick,limits.every);
 }
 tick();
 return {
    stop(){stopped=true;},
    next:()=>new Promise(resolve=>waiting.push(resolve)),
    // Quiet needs an unbroken run of recent light samples. The page is
    // idle while it waits, so the whole machine's use counts here too and
    // catches processes that come and go between two samples.
    get quiet(){
       const last=samples.slice(-limits.settle);
       return last.length===limits.settle&&Date.now()-last.at(-1).at<3*limits.every&&
          !last.some(r=>r.heavy||r.busy>limits.idle);
    },
    get reason(){
       const row=samples.slice(-limits.settle).findLast(r=>r.heavy||r.busy>limits.idle);
       return row?row.heavy||'whole machine '+row.busy+' cores':'collecting load samples';
    },
    during(from,to){return samples.filter(r=>r.at>=from&&r.from<=to);}
 };
}
