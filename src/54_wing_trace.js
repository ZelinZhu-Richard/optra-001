/* A personal flight is stitched onto the moving bird, so a route can
   be raced in a different wind. Samples live in the wake, not the sky.
   Halve the sampling rate on very long flights without losing any split. */
const traceStride=15,traceKnots=720;
function newWingTrace(){
 return {stride:traceStride,path:[],splits:[],eyes:0};
}
function stitchWingTrace(r){
 const g=r.trace;if(!g)return;
 const tick=Math.round(r.time/STEP);
 if(tick%g.stride)return;
 if(g.path.length===traceKnots*3){
    for(let j=0;j<g.path.length;j+=6){
       const i=j/2;
       g.path[i]=g.path[j];g.path[i+1]=g.path[j+1];g.path[i+2]=g.path[j+2];
    }
    g.path.length/=2;g.stride*=2;
 }
 g.path.push(Math.round(r.a*10)||0,Math.round(r.d*10)||0,Math.round(r.h*10)||0);
}
function copyWingTrace(g){
 return g?{stride:g.stride,eyes:g.eyes,path:g.path.slice(),splits:g.splits.slice()}:null;
}
function readWingTrace(g,time,n){
 if(!Number.isFinite(time)||time<0||time>1e9||!Number.isInteger(n)||n<0||n>3||
    !g||!Array.isArray(g.path)||!Array.isArray(g.splits)||!Number.isSafeInteger(g.stride)||
    g.stride<traceStride||!Number.isInteger(Math.log2(g.stride/traceStride))||
    !Number.isInteger(g.eyes)||g.eyes<0||g.eyes>=(1<<n)||g.splits.length!==n)return null;
 const ticks=Math.round(time/STEP);
 let stride=traceStride;
 while(ticks>=stride*traceKnots)stride*=2;
 if(stride!==g.stride||g.path.length!==3*(1+Math.floor(ticks/stride)))return null;
 for(let j=0;j<g.path.length;j++){
    const v=g.path[j];
    if(!Number.isInteger(v)||(j%3===2?v< -60||v>820:Math.abs(v)>1101))return null;
 }
 let prior=0;
 for(const tick of g.splits){
    if(!Number.isSafeInteger(tick)||tick<=prior||tick>ticks)return null;
    prior=tick;
 }
 return copyWingTrace(g);
}
function tracePlace(g,time,out={}){
 const path=g.path;
 const sample=clamp(time/(STEP*g.stride),0,path.length/3-1);
 const i=Math.floor(sample)*3,j=Math.min(path.length-3,i+3),k=sample-i/3;
 out.a=lerp(path[i],path[j],k)*.1;
 out.d=lerp(path[i+1],path[j+1],k)*.1;
 out.h=lerp(path[i+2],path[j+2],k)*.1;
 return out;
}
function showWingTrace(r){
 const a=relayOpponent();
 return !r.home&&a?.echo&&a.trace&&r.time<=a.best?a.trace:null;
}
function splitFlight(r){
 const g=relayOpponent()?.trace,i=r.n-1;
 if(!g||!r.trace||i<0)return '';
 const gap=(r.trace.splits[i]-g.splits[i])*STEP;
 return Math.abs(gap)<.01?'Even':Math.abs(gap).toFixed(1)+' s '+(gap>0?'behind':'ahead');
}
