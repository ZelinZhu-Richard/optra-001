/* Controller-level field test. Set one approach point in the clearing,
   then use measured input pulses, ground and air travel at 120 Hz.
   Never set a hit, wound, phase, target, or blade position. */
import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export function runWild(W,index,options={}){
 const {P,trip,IN}=W,d=W.wildDens[index],bearing=options.angle??0,distance=options.distance??9;
 const x=d.x+Math.sin(bearing)*distance,z=d.z+Math.cos(bearing)*distance;
 W.resetRun();
 if(!options.keep)W.freshJournal();
 W.journal.wild.calm=!!options.help;
 if(options.start){W.setT(options.start);W.readWeather(options.start);}
 Object.assign(P,{x,y:W.groundAt(x,z),z,yaw:bearing});
 IN.cam=bearing;W.step();
 const seen=[],pulse=options.every??10,side=options.side??1;
 W.onWild((event,w)=>{
    seen.push([event,+W.clock.toFixed(3),w?.move||'',w?.left||0]);
 });
 if(!W.inviteWild(true))return {ok:false,why:'entry',x,z,seen};
 const w=trip.wild;
 let wet=0,heel=0,planted=0,longest=0,tick=0;
 for(;tick<120*79&&W.wildEngaged();tick++){
    const b=trip.wing;
    if(tick%pulse===0){
       IN.cam=Math.atan2(P.x-w.x,P.z-w.z);
       const m=w.move;
       IN.x=IN.y=0;IN.sprint=false;
       if(!options.still&&(w.phase==='wind'||w.phase==='strike')){
          IN.sprint=true;
          if(m==='moon'||m==='eclipse')IN.y=1;
          else if(m!=='crest'&&m!=='surge')IN.x=side;
       }
       if(!options.still&&w.waves.some(q=>!q.hit&&W.wildNear(P,q)>q.r&&W.wildNear(P,q)-q.r<4.63)&&P.state==='ground')IN.jump=1;
       const ready=b?W.waxCanRecall(b)||W.waxCanCatch(b)&&!options.noCatch:!trip.waxTime&&W.wildOpen(w);
       if(ready&&!options.idle)IN.wing=1;
    }
    W.step();wet+=+(W.SKY.rain>.05);
    if(tick%5===0||options.audit){
       for(const p of w.paw){
          if(p.y<W.groundAt(p.x,p.z)+.05)heel++;
          const q=p.knee,a=p.root,l=Math.hypot(q.x-a.x,q.y-a.y,q.z-a.z)/d.size;
          longest=Math.max(longest,l);
          if(p.stance)planted++;
       }
    }
 }
 W.onWild(()=>{});
 return {ok:w.phase==='free',why:w.phase,seen,wet,heel,planted,longest,tick,time:w.real,
    hits:w.hits,coat:w.coat,perfect:w.perfect,left:w.left,travel:W.STAT.foot};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const W=boot(),n=Number(process.argv[2]||10),rain=process.argv.includes('--rain');
 const day=i=>new Date(Date.UTC(2026,11,25+i)).toISOString().slice(0,10);
 const totals=[0,0,0],bad=[],motion=new Set(),wet=new Set(),retries=[];
 let heel=0,longest=0,planted=0,coats=0,perfect=0,tick=0,hits=0;
 for(let i=0;i<n;i++){
    const stamp=day(i),weather=W.makeWeather(stamp);W.setWX(weather);
    const start=rain?weather.rain[0].t0+8:0;
    for(let id=0;id<3;id++){
       const a=((i*139+id*17)%360)*Math.PI/180,period=9+i%9;
       let q=runWild(W,id,{start,angle:a,distance:8+(i%5)*.76,side:i%2?1:-1,every:period});
       for(let j=0;j<=1;j++){
          if(q.seen.some(([kind])=>kind==='tell'))for(const [e,,m] of q.seen)if(e==='tell')motion.add(m);
          if(q.wet>0)wet.add(stamp);
          heel+=q.heel??0;hits+=q.hits??0;planted+=q.planted??0;perfect+=q.perfect??0;
          longest=Math.max(longest,q.longest??0);tick+=q.tick??0;
          if(q.ok){totals[id]++;coats+=+(q.hits===0);break;}
          if(j===0){
             retries.push([stamp,id,q.why]);
             q=runWild(W,id,{start,every:12});
          }else{
             bad.push([stamp,id,q.why,q.hits,q.left]);
             if(bad.length<5)console.log('Miss',...bad.at(-1));
          }
       }
    }
    if((i+1)%30===0||i+1===n)console.log('Dates',i+1,totals.join('/'),'second attempts',retries.length,'failed',bad.length);
 }
 console.log({attacks:[...motion],wet:wet.size,tick,heel,longest,planted,coats,hits,perfect});
 if(rain)assert.equal(wet.size,n);
 assert.equal(bad.length,0);assert.equal(heel,0);assert.ok(longest<1.83);
 console.log('All dens passed',day(0),day(n-1));
}
