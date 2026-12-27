/* A browser may deliver very few frames even when the GPU finishes
   quickly. Only measure under pressure. Never wait for a result, hold
   more than one query, or use a disjoint sample. */
function frameCostMeter(gl,now=()=>performance.now()){
 let ext;
 try{ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');}catch{return null;}
 if(!ext||typeof gl.createQuery!=='function')return null;
 const timer=ext.TIME_ELAPSED_EXT;
 let query=null,active=false,disabled=false,open=0,age=0,cool=0,period=0;
 let subject=null,cpu=0,ready=false;
 const costs=[];
 const meter={read,begin,end,clear,cpu:0,gpu:0};
 function release(){
    if(query)gl.deleteQuery(query);
    query=null;age=0;
 }
 function clear(){
    if(active)end();
    release();costs.length=0;period=cool=0;
    ready=false;subject=null;
    meter.cpu=meter.gpu=0;
 }
 function fail(){
    disabled=true;
    try{if(query)gl.deleteQuery(query);}catch{}
    ready=active=false;query=null;costs.length=0;
 }
 function collect(){
    if(!query)return;
    if(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
       if(++age>40){release();costs.length=0;cool=120;}
       return;
    }
    const broken=gl.getParameter(ext.GPU_DISJOINT_EXT);
    const gpu=broken?0:gl.getQueryParameter(query,gl.QUERY_RESULT)*1e-6;
    release();
    if(!Number.isFinite(gpu)||gpu<=0||!Number.isFinite(cpu)||cpu<0){
       costs.length=0;cool=30;return;
    }
    meter.gpu=gpu;meter.cpu=cpu;
    // A second expensive sample should allow a cheaper tier to settle.
    const cost=Math.max(cpu,gpu);
    if(cost>=14&&costs.at(-1)>=14)cool=180;
    costs.push(cost);
    if(costs.length>6)costs.shift();
 }
 function read(label,ms){
    if(disabled||active)return false;
    try{
       if(subject!==label){clear();subject=label;}
       collect();
       if(cool>0)cool--;
       if(ms>40&&ms<=790)period=Math.min(30,period+1);
       else period=Math.max(0,period-2);
       if(!period){costs.length=0;ready=false;return false;}
       const spare=!cool&&period>=5&&costs.length>=4&&costs.every(c=>c<13)&&costs.filter(c=>c<9).length>=4;
       ready=!query&&!cool&&(period%2===1||period===30);
       if(costs.length>=6&&period>=12){
          // Sample once in eight presented frames after stabilising.
          if(period>=20)period=12;
          ready=!query&&!cool&&period===12;
       }
       return spare;
    }catch{fail();return false;}
 }
 function begin(){
    if(!ready||active||disabled||query)return false;
    try{
       ready=false;
       if(gl.getQuery(timer,gl.CURRENT_QUERY))return false;
       query=gl.createQuery();
       if(!query){fail();return false;}
       gl.beginQuery(timer,query);active=true;open=now();
       return true;
    }catch{fail();return false;}
 }
 function end(){
    if(!active)return;
    try{
       cpu=now()-open;
       gl.endQuery(timer);active=false;
    }catch{fail();}
 }
 return meter;
}
