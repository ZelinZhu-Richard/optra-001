'use strict';
const el=id=>document.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function post(url,data){
 const res=await fetch(url,{method:'POST',body:data instanceof Blob?data:JSON.stringify(data)});
 if(!res.ok)throw Error('Could not store '+url+' '+res.status);
 return res;
}
function device(){
 const c=document.createElement('canvas');
 const gl=c.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL 2 unavailable');
 const d=gl.getExtension('WEBGL_debug_renderer_info');
 const info={renderer:gl.getParameter(d?.UNMASKED_RENDERER_WEBGL||gl.RENDERER),
    vendor:gl.getParameter(d?.UNMASKED_VENDOR_WEBGL||gl.VENDOR),gl:gl.getParameter(gl.VERSION),
    timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2'),parallel:!!gl.getExtension('KHR_parallel_shader_compile'),
    cores:navigator.hardwareConcurrency,userAgent:navigator.userAgent,dpr:devicePixelRatio,
    observer:PerformanceObserver.supportedEntryTypes,visible:document.visibilityState};
 gl.getExtension('WEBGL_lose_context')?.loseContext();
 return info;
}
// Chromium may report "visible" before an occluded panel resumes
// frame callbacks. Check the panel before starting a new navigation.
// One frame a second is enough for the fixed-clock proofs. Timings also
// need cadence() below.
// No navigation or game time is paused or subtracted from a result.
function hasFrames(){
 return new Promise(resolve=>{
    let frame=requestAnimationFrame(()=>{
       frame=requestAnimationFrame(()=>{clearTimeout(timer);resolve(true);});
    });
    const timer=setTimeout(()=>{cancelAnimationFrame(frame);resolve(false);},5000);
 });
}
// A covered panel can stay "visible" at one frame a second. Require a
// steady display rate just before and just after each timing.
async function cadence(){
 const times=[];
 while(times.length<25){
    const t=document.hidden?null:await Promise.race([new Promise(requestAnimationFrame),sleep(400).then(()=>null)]);
    if(t===null)return 0;
    times.push(t);
 }
 const gaps=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
 return gaps[21]>25?0:Math.round(1000/gaps[12]);
}
async function control(){
 const info=device(),label=el('status');
 el('gpu').textContent=info.renderer;
 await post('/info',info);
 label.textContent='Ready to measure';
 el('progress').value=0;
 const name=await (await fetch('/current')).text();
 let done=false,waiting=false;
 for(;;){
    if(name&&!done&&!document.hidden&&!(await hasFrames())){
       if(!waiting)await post('/info',{...info,visible:document.visibilityState,waitingForFrames:true});
       label.textContent='Waiting for animation frames';
       waiting=true;
    }else if(name&&!done&&!document.hidden){
       if(waiting)await post('/info',{...info,visible:document.visibilityState,waitingForFrames:false});
       waiting=false;
       await navigator.locks.request('deckle-bench',{ifAvailable:true},async lock=>{
          if(!lock||document.hidden)return;
          // Read the cursor only once we hold the lock. The server
          // counts completed samples, so a new tab can resume safely.
          const plan=await (await fetch('/plan')).json();
          if(!plan||name!==plan.name)return;
          if(plan.finished){
             label.textContent=plan.finished;done=true;return;
          }
          try{
             done=await run(plan,{...info,visible:document.visibilityState});
          }catch(e){
             label.textContent=String(e);done=true;
             if((await (await fetch('/current')).text())===plan.name)
                await post('/result?set='+plan.name,{error:String(e),stack:String(e.stack)});
          }
       });
    }
    await sleep(800);
    const id=await (await fetch('/current?rate='+(document.hidden?0:done?1:await cadence()))).text();
    if(id!==name){location.reload();return;}
 }
}
control().catch(async e=>{
 el('status').textContent=String(e);
 // Come back by itself after the server restarts.
 for(;;){await sleep(2000);if(await fetch('/current').then(r=>r.ok,()=>false))return location.reload();}
});

// The instrumented iframe initiates the connection before parsing CSS.
const stamp=Date.UTC(2026,11,25,16);
const nextFrame=w=>new Promise(resolve=>w.requestAnimationFrame(resolve));
const q=(values,p)=>{
 const s=values.filter(Number.isFinite).sort((a,b)=>a-b);
 if(!s.length)return null;
 const i=(s.length-1)*p,k=i|0;
 return s[k]+(s[Math.min(k+1,s.length-1)]-s[k])*(i-k);
};
const sample=values=>({p50:q(values,.5),p95:q(values,.95),max:q(values,1)});
function setup(w,o,control){
 const lab={marks:[],mark(file,t){this.marks.push({file,t});}};
 if(o.kind==='beach-profile'){
    const totals=lab.times={};
    lab.wrap=(name,fn)=>function(...args){
       const now=performance.now();
       const v=fn.apply(this,args);
       totals[name]=(totals[name]||0)+(performance.now()-now);
       return v;
    };
 }
 const perf=w.performance;
 const observers=[];
 const seen={};
 const watch=(type,fn)=>{
    if(!w.PerformanceObserver.supportedEntryTypes.includes(type))return;
    const po=new w.PerformanceObserver(list=>list.getEntries().forEach(fn));
    po.observe({type,buffered:true});
    observers.push(po);seen[type]=true;
 };
 const tasks=o.tasks=[],paints=o.paints=[];
 watch('longtask',e=>tasks.push([e.startTime,e.duration]));
 watch('paint',e=>{if(e.name==='first-contentful-paint')o.fcp=e.startTime;});
 watch('element',e=>{
    if(e.identifier==='deckle-cover'&&e.renderTime>0){
       o.element??=e.renderTime;paints.push(['background',e.renderTime]);
    }
 });
 watch('largest-contentful-paint',e=>{
    const id=e.id||e.element?.id||e.element?.tagName;
    paints.push([id,e.startTime,e.size]);if(id==='firstPrint')o.lcp=e.startTime;
 });
 w.addEventListener('error',e=>{if(e.message)control.fail(Error(e.message+' line '+e.lineno));});
 w.addEventListener('unhandledrejection',e=>control.fail(Error(String(e.reason))));
 const mo=new w.MutationObserver(()=>{
    if(w.document.body?.classList.contains('noRenderer'))control.fail(Error('Renderer failed'));
    if(w.document.body&&!w.document.body.classList.contains('folding')&&lab.end&&!o.ready){
       o.ready=perf.now();mo.disconnect();control.ready();
    }
 });
 mo.observe(w.document.documentElement,{subtree:true,attributes:true,attributeFilter:['class']});
 const inactive=()=>{
    if(w.document.hidden){o.hidden=true;control.fail(Error('Sample interrupted, tab hidden'));}
 };
 w.document.addEventListener('visibilitychange',inactive);
 lab.close=()=>{
    w.document.removeEventListener('visibilitychange',inactive);
    mo.disconnect();observers.forEach(po=>po.disconnect());
 };
 // All storage operations still go to the browser. Each page has a
 // private namespace, even if the server port was used for another game.
 const prefix='deckle-perf-'+crypto.randomUUID()+'-';
 const keys=[];
 const proto=w.Storage.prototype;
 for(const method of ['getItem','removeItem','setItem']){
    const real=proto[method];
    proto[method]=function(k,...args){
       if(method==='setItem')keys.push(prefix+k);
       return real.call(this,prefix+k,...args);
    };
 }
 lab.cleanup=()=>{for(const k of new Set(keys))localStorage.removeItem(k);};
 if(['beach','bench','beach-profile','shots','hash','flight'].includes(o.kind)){
    const D=w.Date;
    w.Date=class extends D{
       constructor(...args){super(...(args.length?args:[stamp]));}
       static now(){return stamp;}
    };
    w.localStorage.setItem('deckle-quality','"detail"');
    if(['shots','hash','flight'].includes(o.kind)){
       lab.after=()=>{lab.api.HOLD.on=true;lab.after=null;};
       if(o.kind==='flight')w.localStorage.setItem('deckle-calm',JSON.stringify(o.calm));
       if(o.width===844||o.touch){
          const match=w.matchMedia.bind(w);
          w.matchMedia=query=>query==='(pointer: coarse)'?{matches:true}:match(query);
       }
       let seed=9499;
       w.Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    }
 }
 o.longTasks=!!seen.longtask;
 return lab;
}
function dimensions(frame,width,height){
 Object.assign(frame,{width,height});
 const sync=()=>{const scale=Math.min(1,innerWidth/width,Math.max(120,innerHeight-frame.offsetTop)/height);
    frame.style.transform='scale('+scale+')';};
 frame.style.display='block';el('stage').replaceChildren(frame);sync();
 return sync;
}
function finish(w,l,o){
 const perf=w.performance,n=perf.getEntriesByType('navigation')[0];
 Object.assign(o,{cover:o.element||o.lcp||null,init:l.end-l.start,start:l.start,end:l.end,
    waitGraphics:l.context-l.end,graphics:l.warm-l.context,ink:l.warmed-l.warm,
    firstFrame:l.first,firstDraw:o.ready-l.first,
    startupTask:Math.max(0,...o.tasks.filter(([t])=>t<o.ready).map(([,ms])=>ms)),
    nav:n&&{latency:n.responseStart,received:n.responseEnd,dom:n.domInteractive,bytes:n.encodedBodySize},
    quality:{ratio:l.api.Q.ratio,far:l.api.Q.far,setting:l.api.Q.preferred,w:l.api.canvas.width,h:l.api.canvas.height},
    route:l.api.mode,destination:l.api.part});
 if(l.marks.length){
    o.compile=l.compile;o.links=l.linkTimes;o.calls=l.calls;
    o.marks=l.marks.map(({file,t},i)=>[file,(l.marks[i+1]?.t||l.end)-t]);
 }
}
async function liveFrame(w,g){
 await nextFrame(w);
 if(g.mode==='pause')throw Error('Sample interrupted, game paused on blur');
}
async function begin(w,l,o,natural=false){
 const d=w.document,perf=w.performance,g=l.api;
 const rows=[];
 l.after=(m,t,b,c)=>{
    if(m==='play'&&g.clock>0)rows.push([t,b,c]);
 };
 await nextFrame(w);
 o.clicked=perf.now();
 d.getElementById('begin').click();
 o.clickSync=perf.now()-o.clicked;
 if(!natural&&g.mode==='dispatch'){
    await nextFrame(w);
    o.skipped=perf.now()-o.clicked;
    tapSpace(w,g.canvas);
 }
 while(!rows.length)await liveFrame(w,g);
 o.play=rows[0][2]-o.clicked;
 o.clock=g.clock;
 return rows;
}
async function observePlay(w,l,o){
 const rows=await begin(w,l,o,o.kind==='natural'||o.kind==='natural-slow');
 const duration=o.kind==='quick'?1050:10000;
 while(rows.at(-1)[0]-rows[0][0]<duration)await liveFrame(w,l.api);
 l.after=null;
 const {ratio,far,preferred}=l.api.Q;
 o.qualityEnd={ratio,far,setting:preferred};
 const delta=rows.map(([t],i)=>i?t-rows[i-1][0]:null).slice(1);
 o.playFrames=rows.length;o.playGap=sample(delta);
 o.playCPU=sample(rows.map(([,b,c])=>c-b));o.hitches=delta.filter(ms=>ms>50);
 o.stalls=o.tasks.filter(([t])=>t>=rows[0][2]&&t<rows[0][2]+duration);
}
// The island is drawn straight to the canvas in some views, and when auto
// quality drops during play. Time the first such frame from normal play.
async function direct(w,l,o){
 const rows=await begin(w,l,o),g=l.api;
 while(rows.at(-1)[0]-rows[0][0]<4000)await liveFrame(w,g);
 const n=rows.length;
 o.programs=[g.renderer.info.programs.length];
 g.Q.far=.782;
 while(rows.length<n+40)await liveFrame(w,g);
 l.after=null;
 o.programs.push(g.renderer.info.programs.length);
 o.directCPU=Math.max(...rows.slice(n,n+3).map(([,b,c])=>c-b));
 o.directGap=Math.max(...rows.slice(n,n+4).map(([t],i)=>t-rows[n+i-1][0]));
}
async function execute(spec,ix,plan,info,extra={}){
 const {kind}=spec;
 const o={...spec,case:ix,...extra,recordedAt:new Date().toISOString(),
    heap:performance.memory?.usedJSHeapSize};
 const frame=document.createElement('iframe');
 const resize=dimensions(frame,o.width||688,o.height||600);
 window.addEventListener('resize',resize);
 const route=extra.view||kind.replace('-slow','');
 const hash=['bellwater','press','thread'].includes(route)?'#'+route:'';
 let w,l,timer,inactive;
 try{
    let ready,fail;
    const started=new Promise((yes,no)=>{ready=yes;fail=no;});
    const problem=new Promise((_,no)=>{
       const f=fail;fail=e=>{f(e);no(e);};
       timer=setTimeout(()=>{
          o.timeout={state:w?.document.readyState,visibility:w?.document.visibilityState,
             start:l?.start,end:l?.end,warm:l?.warm,first:l?.first,
             width:w?.innerWidth,height:w?.innerHeight};
          fail(Error('Page timeout, active tab required'));
       },90000);
    });
    window.attach=child=>{w=child;l=setup(child,o,{ready,fail});return l;};
    inactive=()=>{if(document.hidden)fail(Error('Sample interrupted, tab hidden'));};
    document.addEventListener('visibilitychange',inactive);
    if(document.hidden)throw Error('Sample interrupted, tab hidden');
    frame.src='/?set='+plan.name+'&case='+ix+hash;
    await Promise.race([problem,(async()=>{
       await started;
       await nextFrame(w);await nextFrame(w);
       finish(w,l,o);
       if(['open','slow','quick','natural','natural-slow'].includes(kind))await observePlay(w,l,o);
       if(kind==='direct')await direct(w,l,o);
       if(['beach','beach-profile','bench'].includes(kind))await beach(w,l,o,info);
       if(['shots','hash'].includes(kind))await proof(w,l,o,plan);
       if(kind==='flight')await flight(w,l.api,o);
       await sleep(100);
       o.cover=o.element||o.lcp||null;
       o.resources=w.performance.getEntriesByType('resource').filter(e=>/^https?:/.test(e.name)).length;
       if(o.resources)throw Error('Unexpected network resources in the game');
       o.longest=Math.max(0,...o.tasks.map(([,ms])=>ms));
       if(o.ready==null||o.init<=0)throw Error('No ready sample');
       o.startupTask=Math.max(0,...o.tasks.filter(([t])=>t<o.ready).map(([,ms])=>ms));
       if(o.hidden||document.hidden||w.document.hidden)throw Error('Sample interrupted, tab hidden');
    })()]);
 }catch(e){o.error=String(e);o.stack=e?.stack;}
 finally{
    clearTimeout(timer);
    document.removeEventListener('visibilitychange',inactive);
    l?.close();l?.cleanup();
    const renderer=l?.api?.renderer;
    const context=renderer?.getContext()?.getExtension('WEBGL_lose_context');
    l?.api?.release?.();renderer?.dispose();context?.loseContext();
    window.removeEventListener('resize',resize);
    frame.remove();delete window.attach;
 }
 return o;
}
async function run(plan,info){
 const out='/result?set='+plan.name,label=el('status'),p=el('progress');
 const total=plan.runsheet.length;
 if(!plan.device)await post(out,{status:'device',info});
 else if(info.renderer!==plan.device.renderer||info.dpr!==plan.device.dpr)
    throw Error('Graphics device changed during run');
 let cursor=0;
 for(const [i,job] of plan.runsheet.entries()){
    const variants=job.kind==='shots'?['title','beach','bellwater'].flatMap(route=>(plan.sizes||[[1280,720],[844,390]]).map(([width,height])=>({view:route,width,height}))):job.kind==='hash'?[{touch:false},{touch:true}]:job.kind==='flight'?[{calm:false},{calm:true}]:[{}];
    for(const extra of variants){
       if(cursor++<plan.completed)continue;
       if(document.hidden||!(await hasFrames())||document.hidden)return false;
       if((await (await fetch('/current')).text())!==plan.name)return true;
       const timed=!['shots','hash','flight'].includes(job.kind);
       let rate=null;
       if(timed){
          for(;;){
             rate=await cadence();
             const gate=await (await fetch('/gate?set='+plan.name+'&case='+i+'&rate='+rate)).json();
             if(gate.go)break;
             label.textContent='Waiting '+gate.waited+' s for a quiet machine · '+gate.reason;
             await sleep(1000);
             if(document.hidden||(await (await fetch('/current')).text())!==plan.name)return false;
          }
       }
       label.textContent='Measuring '+(extra.view||job.kind)+' · '+job.key+' · '+(i+1)+' of '+total;
       const row=await execute(job,i,plan,info,extra);
       if(row.error?.includes('Sample interrupted')){
          await post(out,{status:'interrupted',observation:row});
          label.textContent='Waiting for a visible game';
          return false;
       }
       row.finishedAt=new Date().toISOString();
       if(timed){
          row.rate=rate;row.rateAfter=await cadence();
          if(!row.error&&!row.rateAfter){
             await post(out,{status:'interrupted',observation:{...row,error:'Sample interrupted, panel stopped drawing'}});
             label.textContent='Waiting for a visible game';
             return false;
          }
       }
       const {again}=await (await post(out,row)).json();
       if(row.error){label.textContent=row.error;return true;}
       if(again){location.reload();return true;}
       await sleep(250);
    }
    p.value=(i+1)/total;
    // Dispose the parent realm too. Large embedded pages and event
    // listeners from an earlier frame must not accumulate across trials.
    if(cursor>plan.completed&&i+1<total){
       location.reload();
       return true;
    }
 }
 label.textContent='Completed '+plan.name;
 await post(out,{status:'complete'});
 return true;
}

function gpuMeter(gl,enabled){
 const ext=enabled&&gl.getExtension('EXT_disjoint_timer_query_webgl2');
 let current=null,disjoint=0;
 const pending=[],values=[];
 return {
   start(){
     if(!ext||pending.length>=64)return;
     current=gl.createQuery();
     gl.beginQuery(ext.TIME_ELAPSED_EXT,current);
   },
   end(){
     if(!current)return;
     gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push(current);current=null;
   },
   // Reading the disjoint flag clears it. Meters that share a context
   // must be told what the first reader saw.
   read(lost){
     if(!pending.length)return;
     if(lost??gl.getParameter(ext.GPU_DISJOINT_EXT)){
       disjoint++;while(pending.length)gl.deleteQuery(pending.pop());return;
     }
     while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
       const q=pending.shift();
       const ms=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;
       if(ms>0)values.push(ms);
       gl.deleteQuery(q);
     }
   },
   get pending(){return pending.length;},
   report(o){
     if(values.length)o.gpu=sample(values);
     o.gpuSamples=values.length;o.disjoint=disjoint;
     while(pending.length)gl.deleteQuery(pending.pop());
   }
 };
}
// Diagnostic only. Measure whole Three render passes independently of
// the normal frame query. Sample draw attribution on one frame so the
// per-draw wrapper does not affect steady-state CPU timings.
function passProfile(l,g,gl,enabled){
 const {stage,label}=l.views(),r=g.renderer,render=r.render,direct=r.renderBufferDirect;
 const meters={},draws={},nodes={total:0,visible:0,zeroOpacity:0};
 g.scene.traverse(()=>nodes.total++);
 g.scene.traverseVisible(()=>nodes.visible++);
 const shadow=r.shadowMap,world=g.scene,matrices=world.updateMatrixWorld,cast=shadow.render;
 world.updateMatrixWorld=l.wrap('world matrices',matrices);
 shadow.render=l.wrap('shadow pass',cast);
 const drawWorld=l.wrap('world with shadows',render);
 let frame=0,inPass=false;
 r.renderBufferDirect=function(camera,scene,geometry,material,mesh,...args){
    const info=r.info.render,c=info.calls,t=info.triangles;
    const v=direct.call(this,camera,scene,geometry,material,mesh,...args);
    if(info.calls>c){
       const group=scene===world?label(mesh):'other passes';
       if(scene===world&&material.transparent&&!material.depthWrite&&material.opacity===0)nodes.zeroOpacity++;
       const row=draws[group]??={calls:0,tris:0};
       row.calls+=info.calls-c;row.tris+=info.triangles-t;
    }
    return v;
 };
 r.render=function(view,camera){
    const draw=view===world?drawWorld:render;
    if(inPass||frame%4!==1)return draw.call(this,view,camera);
    const name=stage(view);
    const meter=meters[name]??=gpuMeter(gl,enabled);
    inPass=true;meter.start();
    try{return draw.call(this,view,camera);}
    finally{meter.end();inPass=false;}
 };
 return {
    start(){frame++;},
    end(){if(frame===1)r.renderBufferDirect=direct;},
    read(){
       const ext=enabled&&gl.getExtension('EXT_disjoint_timer_query_webgl2');
       if(!ext||!this.pending)return;
       const lost=gl.getParameter(ext.GPU_DISJOINT_EXT);
       for(const m of Object.values(meters))m.read(lost);
    },
    get pending(){return Object.values(meters).some(m=>m.pending);},
    report(o){
       r.render=render;r.renderBufferDirect=direct;
       world.updateMatrixWorld=matrices;shadow.render=cast;
       o.geometry=draws;o.nodes=nodes;o.passes={};
       for(const [name,m] of Object.entries(meters))m.report(o.passes[name]={});
    }
 };
}
async function beach(w,l,o,info){
 const g=l.api,gl=g.renderer.getContext();
 const tag=gl.getExtension('WEBGL_debug_renderer_info');
 o.renderer=gl.getParameter(tag?.UNMASKED_RENDERER_WEBGL||gl.RENDERER);
 const hardware=!/swiftshader|llvmpipe/i.test(o.renderer);
 const profile=o.kind==='beach-profile';
 let gpu=profile?null:gpuMeter(gl,hardware&&info.timer);
 const rows=await begin(w,l,o);
 while(rows.at(-1)[0]-rows[0][0]<1500)await liveFrame(w,g);
 if(g.Q.preferred!=='detail')throw Error('Quality must be fixed to detail');
 o.spawn=g.body;
 if(profile)gpu=passProfile(l,g,gl,hardware&&info.timer);
 const frames=[],cpu=[],calls=[],tris=[];
 let frameNo=0,prev;
 const record=(t,b,c)=>{
    if(t!==null&&prev!==undefined)frames.push(t-prev);
    prev=t;
    cpu.push(c-b);
    calls.push(g.cost?.calls??g.renderer.info.render.calls);
    tris.push(g.cost?.tris??g.renderer.info.render.triangles);
    frameNo++;
 };
 if(l.times)for(const key of Object.keys(l.times))l.times[key]=0;
 if(o.kind==='bench'){
    // Separate diagnostic of steady-state throughput, never count
    // this as presented frame time. Synchronize once per batch.
    g.HOLD.on=true;l.after=null;
    const pixels=new Uint8Array(4);
    const drain=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    drain();
    const batch=25,batches=[];
    for(let j=0;j<18;j++){
       const start=performance.now();
       for(let k=0;k<batch;k++){
          const b=performance.now();g.tickFrame(1/60);record(null,b,performance.now());
       }
       drain();batches.push((performance.now()-start)/batch);
       await sleep(1);
    }
    if(hardware)o.throughput=sample(batches);
 }else{
    // Read past queries after CPU timing. The page's own GPU meter
    // is inactive at fixed quality. Query one frame in four.
    l.before=()=>{if(profile||frameNo%4===0)gpu.start();};
    l.after=(m,t,b,c)=>{
       gpu.end();record(t,b,c);gpu.read();
    };
    do{await liveFrame(w,g);}while(frames.length<60||prev-rows.at(-1)[0]<5000);
    l.before=null;l.after=null;
    if(hardware)o.frame=sample(frames);
 }
 if(l.times)o.costs=Object.fromEntries(Object.entries(l.times).map(([k,t])=>[k,t/frameNo]));
 o.samples=frameNo;o.cpu=sample(cpu);o.calls=sample(calls);o.tris=sample(tris);
 o.endPosition=g.body;o.elapsed=g.clock;
 if(g.mode!=='play'||g.Q.ratio!==o.quality.ratio||g.Q.far!==o.quality.far)throw Error('Beach changed during sample');
 for(let j=0;j<12&&gpu.pending;j++){await nextFrame(w);gpu.read();}
 gpu.report(o);
}

const utf=s=>new TextEncoder().encode(s);
const bytes=a=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
async function digest(a){
 const buf=await crypto.subtle.digest('SHA-256',a);
 return Array.from(new Uint8Array(buf),v=>v.toString(16).padStart(2,'0')).join('');
}
async function attributes(list){
 const blocks=[];
 let count=0,size=0;
 for(const [key,array] of list){
    const b=bytes(array),info=utf([key,array.constructor.name,b.length].join('/')+'\n');
    blocks.push(info,b);count++;size+=b.length;
 }
 const hash=await digest(await new Blob(blocks).arrayBuffer());
 return {count,size,hash};
}
async function snapshot(g){
 const out={};
 for(let [name,array] of Object.entries(g.arrays())){
    if(name==='solidCells'||name==='reefs')array=utf(JSON.stringify(array));
    if(!ArrayBuffer.isView(array))array=Float64Array.from(array);
    out[name]={size:array.byteLength,hash:await digest(bytes(array))};
 }
 const groups={ground:[],grass:[],scene:[],textures:[]};
 const seen=new Set(),maps=new Set();
 const grass=new Set(g.grass);
 const map=t=>{
    if(!t?.isDataTexture||maps.has(t)||!t.image?.data)return;
    maps.add(t);groups.textures.push(['data',t.image.data]);
 };
 g.scene.traverse(m=>{
    const geo=m.geometry;
    if(!geo||seen.has(geo))return;
    seen.add(geo);
    const group=grass.has(m)?'grass':geo.attributes.aFold&&geo.attributes.aOcc?'ground':'scene';
    const a=groups[group];
    if(geo.index)a.push(['index',geo.index.array]);
    for(const [key,attr] of Object.entries(geo.attributes)){
       if(attr.array)a.push([key,attr.array]);
    }
    if(geo.boundingSphere&&group==='grass'){
       const b=geo.boundingSphere;
       a.push(['bound',new Float64Array([b.center.x,b.center.y,b.center.z,b.radius])]);
    }
    for(const mat of [m.material].flat()){
       map(mat?.map);
       for(const u of Object.values(mat?.uniforms||{}))map(u?.value);
    }
 });
 for(const [key,list] of Object.entries(groups))out[key]=await attributes(list);
 if(!out.ground.size||!out.grass.size)throw Error('No terrain geometry');
 return out;
}
function tapSpace(w,canvas){
 for(const name of ['keydown','keyup'])canvas.dispatchEvent(new w.KeyboardEvent(name,{key:' ',code:'Space',bubbles:true,cancelable:true}));
}
// Compare resolved images, including the art behind closed dialogs.
// This runs after array capture, never during startup measurements.
async function printStyles(w){
 const d=w.document,entries={};
 const read=async(name,node,pseudo=null)=>{
    const image=w.getComputedStyle(node,pseudo).backgroundImage;
    if(!image.includes('data:image/'))throw Error('Missing embedded art '+name);
    entries[name]=await digest(utf(image));
 };
 // The game drops its cover 650 ms after ready, which a busy machine can
 // reach during the array hashes. The same rule styles a fresh one.
 let cover=d.getElementById('firstPrint');
 if(!cover){cover=d.createElement('div');cover.id='firstPrint';d.getElementById('view').append(cover);}
 await read('wide',cover);
 for(const id of ['reelOne','studioMail','studioStorm'])await read(id,d.getElementById(id),'::before');
 const face=d.createElement('span');
 face.className='crFace';face.style.cssText='--cell:0%;--spread:800%';
 d.body.append(face);
 await read('crew',face,'::after');
 face.classList.add('crIroPrint');
 await read('iro',face,'::after');
 face.remove();
 const frame=w.frameElement;
 frame.width=390;frame.height=844;
 frame.getBoundingClientRect();
 if(!cover.isConnected)d.getElementById('view').append(cover);
 await read('tall',cover);
 if(entries.wide===entries.tall)throw Error('Cover did not change in portrait');
 return entries;
}
async function proof(w,l,o,plan){
 const g=l.api;
 if(!g.HOLD.on)throw Error('Fixed clock is not active');
 if(o.kind==='hash'){
    o.arrays=await snapshot(g);
    o.prints=await printStyles(w);
    return;
 }
 await w.document.fonts.ready;
 if(o.view==='beach'){
    w.document.getElementById('begin').click();
    if(g.mode==='dispatch')tapSpace(w,g.canvas);
    if(g.mode!=='play')throw Error('Not at the beach '+g.mode);
 }
 for(let i=0;i<60;i++)g.tickFrame(1/60);
 o.fixed={view:o.view,mode:g.mode,part:g.part,clock:g.clock,pose:g.body};
 await photograph(w,g,o,plan);
}

// Capture the in-app WebGL buffer synchronously (preserveDrawingBuffer
// is false). Also rasterize a copy of the actual HTML overlays, including
// their embedded fonts, SVGs and 2D canvases. Neither requires a driver.
async function photograph(w,g,o,plan){
 const {width:W,height:H}=o,d=w.document;
 const name=o.key+'-'+o.view+'-'+W;
 const sheet=(width,height)=>{
    const c=document.createElement('canvas');
    c.width=width;c.height=height;return c;
 };
 const send=(c,tag)=>new Promise(resolve=>c.toBlob(resolve,'image/png')).then(blob=>
    post('/image?set='+plan.name+'&name='+name+tag,blob));
 const raw=sheet(g.canvas.width,g.canvas.height);
 const rc=raw.getContext('2d',{willReadFrequently:true});
 rc.drawImage(g.canvas,0,0);
 const webgl=rc.getImageData(0,0,raw.width,raw.height);
 const body=d.body.cloneNode(true);
 body.querySelectorAll('script,style,noscript,#firstPrint').forEach(n=>n.remove());
 const source=[...d.body.querySelectorAll('canvas')];
 for(const [i,c] of [...body.querySelectorAll('canvas')].entries()){
    const original=source[i];
    if(!original.getClientRects().length)continue;
    const photo=d.createElement('img');
    for(const attr of c.attributes)photo.setAttribute(attr.name,attr.value);
    photo.setAttribute('data-film','');
    photo.src=(original===g.canvas?raw:original).toDataURL();
    c.replaceWith(photo);
 }
 const styles=[...d.querySelectorAll('style')].map(s=>s.textContent).join('\n');
 const style=d.createElement('style');
 style.textContent=styles.replace(/\bcanvas\b(?=[\s.,:#>\{])/g,'[data-film]')+
    '\n*,*:before,*:after{transition:none!important;animation-delay:-1s!important;animation-play-state:paused!important;caret-color:transparent!important}';
 const page=d.createElement('html');
 page.setAttribute('lang','en');page.append(style,body);
 const markup=new XMLSerializer().serializeToString(page);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><foreignObject x="0" y="0" width="100%" height="100%">'+markup+'</foreignObject></svg>';
 const image=new Image();
 image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 await image.decode();
 const result=sheet(W,H),ctx=result.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(image,0,0);
 o.pixels=await digest(webgl.data);
 o.composite=await digest(ctx.getImageData(0,0,W,H).data);
 await send(raw,'-webgl');await send(result,'');
}
// Exercise visibility changes at a fixed rate, including the glider,
// a full camera orbit, the launch grate and crossing meadow boundaries.
async function flight(w,g,o){
 if(!g.HOLD.on||g.calm!==o.calm)throw Error('Fixed flight controls unavailable');
 const gl=g.renderer.getContext(),width=g.canvas.width,height=g.canvas.height;
 const pixels=new Uint8Array(width*height*4);
 const key=(code,held)=>g.canvas.dispatchEvent(new w.KeyboardEvent(held?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const tap=code=>{key(code,true);key(code,false);};
 w.document.getElementById('begin').click();
 if(g.mode==='dispatch')tapSpace(w,g.canvas);
 const states=new Set();
 o.path=[];
 for(let i=0;i<600;i++){
    if(i===15)tap('KeyF');
    if(i===35||i===56||i===412)tap('Space');
    if(i===72||i===435)key('KeyW',true);
    if(i===144)tap('KeyR');
    if(i===191||i===575)key('KeyW',false);
    if(i===286)tap('KeyQ');
    if(i===312||i===432)key('KeyD',i===312);
    if(i===435||i===575)key('ShiftLeft',i===435);
    if(i>=192&&i<372)g.turn(-1,Math.sin(i*.1)*.08,Math.PI/90);
    g.tickFrame(1/60);
    if(g.mode!=='play')throw Error('Flight interrupted by '+g.mode);
    states.add(g.state);
    if(i%15===14){
       gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
       o.path.push({frame:i+1,pose:g.body,state:g.state,pixels:await digest(pixels)});
    }
 }
 o.states=[...states];
 if(!states.has('glide')||!states.has('ground'))throw Error('Flight did not leave the ground: '+o.states);
}
