/* A strict clock for the real Web Audio scheduler. The game receives
   no DOM and every ramp must have a valid target and timestamp. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../src/',import.meta.url);
const source=['00_util.js',...fs.readdirSync(root).filter(s=>s.startsWith('71_company_')).sort()]
   .map(s=>fs.readFileSync(new URL(s,root),'utf8')).join('\n');

export function speaker(C){
 const calls=[],positions=[],amps=[],delays=[];
 const assertTime=(...v)=>v.forEach(x=>assert.ok(Number.isFinite(x)&&x>=0));
 const ramp=(x,t)=>{assertTime(x,t);assert.ok(x>0);};
 const param=()=>({value:0,setValueAtTime:assertTime,linearRampToValueAtTime:assertTime,
    exponentialRampToValueAtTime:ramp,setTargetAtTime:(...args)=>{assertTime(...args);delays.push(args);}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),pan:param(),connect(){},
    start:(...a)=>{assertTime(...a);calls.push(a);},stop:assertTime});
 const ac={currentTime:31,state:'running',createOscillator:node,createBufferSource:node,
    createGain(){const g=node();g.gain.linearRampToValueAtTime=(x,t)=>{assertTime(x,t);amps.push(x);};return g;},
    createBiquadFilter:node,createStereoPanner(){const g=node();positions.push(g);return g;}};
 const deps={AC:ac,OUT:node(),WET:node(),noiseBuf:{},muted:false,touchUI:false,soundScatter:()=>.43,...C};
 const api=new Function(...Object.keys(deps),'"use strict";\n'+source+
    '\nreturn {frame:crewAudioFrame,stop:crewSilence,cue:crewPleatCue,mute:()=>muted=true};')(...Object.values(deps));
 const d={view:{eye:{yaw:.714}}};
 let peak=0;
 const pump=(q,dt=.05)=>{
    ac.currentTime+=dt;api.frame(d,q);
    peak=Math.max(d.audio?.count||0,peak);
 };
 return {api,d,calls,positions,amps,delays,pump,peak:()=>peak};
}
