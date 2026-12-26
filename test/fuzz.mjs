import {boot} from './core.mjs';import {rngOf} from './rng.mjs';
const W=boot('2026-12-28'),{P,IN,STAT}=W;const rnd=rngOf(99);
const calm={key:'t',wind:[{t:0,a:1,u:6},{t:9999,a:1,u:6}],rain:[],salt:3,tune:[]};W.setWX(calm);
let below=0,nan=0,maxPen=0,worst=null,fades={},jumps=0;const why={};
const place=(x,z,y,st='air')=>Object.assign(P,{x,z,y,vx:0,vy:0,vz:0,state:st,stam:P.max,tired:false,fade:0,burning:0,heat:0,scorch:0,stun:0,carry:null,on:null,wet:0,pin:0,wedge:0,safe:[[0,W.groundAt(0,187)+.05,187]]});
const check=tag=>{const g=W.groundAt(P.x,P.z);if(!(P.x===P.x&&P.y===P.y&&P.z===P.z)){nan++;why[tag+' nan']=(why[tag+' nan']||0)+1;return;}const pen=g-P.y;if(pen>maxPen){maxPen=pen;worst=[tag,P.x.toFixed(1),P.y.toFixed(1),P.z.toFixed(1),P.state];}if(pen>.12)below++;};
// 1. drop from height all over the island
let settled=0,N1=2600,slow=[];for(let i=0;i<N1;i++){const x=(rnd()-.5)*400,z=(rnd()-.5)*400;if(Math.hypot(x,z)>205)continue;place(x,z,Math.max(0,W.groundAt(x,z))+2+rnd()*10);IN.x=IN.y=0;let ok=false;for(let k=0;k<700;k++){W.step();check('drop');if(['ground','swim'].includes(P.state)&&k>60){ok=true;break;}}settled++;if(!ok)slow.push([x.toFixed(1),z.toFixed(1),P.state,P.y.toFixed(1),W.groundAt(P.x,P.z).toFixed(1)]);}
console.log('drops',settled,'not settled in 6 s',slow.length,JSON.stringify(slow.slice(0,8)));
// 2. dive bombs: fast into anything from any direction
for(let i=0;i<1500;i++){const a=rnd()*6.283,r=rnd()*150,x=Math.cos(a)*r,z=-45+Math.sin(a)*r,y=Math.max(0,W.groundAt(x,z))+4+rnd()*60;place(x,z,y);const b=rnd()*6.283,v=14+rnd()*16;P.vx=Math.cos(b)*v;P.vz=Math.sin(b)*v;P.vy=-rnd()*26;IN.cam=b;IN.y=rnd()<.5?1:0;for(let k=0;k<240;k++){W.step();check('dive');}}
// 3. long random play: random keys every quarter second, from many starts
let stuckRuns=[],faded=0;for(let i=0;i<260;i++){const x=(rnd()-.5)*330,z=(rnd()-.5)*330;if(Math.hypot(x,z)>185||W.waterAt(x,z)>W.groundAt(x,z))continue;{const q={x,y:W.groundAt(x,z)+.55,z},y0=q.y;W.pushOut(q,.42);if(Math.hypot(q.x-x,q.y-y0,q.z-z)>.5)continue;}/* not inside a wall */place(x,z,W.groundAt(x,z)+.1,'ground');let far=0;const f0=STAT.falls;for(let k=0;k<120*22;k++){if(k%30===0){IN.x=rnd()<.4?rnd()*2-1:0;IN.y=rnd()<.8?1:-1;IN.sprint=rnd()<.3;if(rnd()<.3)IN.cam=rnd()*6.283;if(rnd()<.28)IN.jump=1;if(rnd()<.05)IN.drop=1;if(rnd()<.07)IN.grab=1;if(rnd()<.05){IN.use=1;P.matches=3;}}W.step();check('play');far=Math.max(far,Math.hypot(P.x-x,P.z-z));}if(STAT.falls>f0)faded++;if(far<4)stuckRuns.push([x.toFixed(0),z.toFixed(0),P.state,far.toFixed(1),W.REGION(x,W.groundAt(x,z),z)]);}
console.log('random play done; hardly moved:',stuckRuns.length,JSON.stringify(stuckRuns.slice(0,10)),'runs with a reset',faded);
console.log('frames below ground >12cm',below,'NaN',nan,'deepest',maxPen.toFixed(3),worst,why);
if(nan||below)process.exitCode=1;
