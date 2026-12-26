/* Reproduce the two flights in the short film One Match.
   Use a navigation agent only to record an input tape. Neither replay can
   steer to correct a mistake, alter the wind or set a player position. */
import {strict as assert} from 'node:assert';
import {boot} from './core.mjs';
import {Bot} from './bot.mjs';
import {R} from './routes.mjs';

const date='2026-12-25',frequency=120;
const controls=['x','y','cam','pitch','jump','sprint','use','grab','drop','gust','slash'];
function record(){
  const frames=[],checks=[],original=Bot.prototype.tick;
  let tick=0,previous=[];
  Bot.prototype.tick=function(n=1){
    while(n-->0){
      const row=controls.map(key=>this.IN[key]||0);
      if(row.some((v,i)=>v!==previous[i]))frames.push({tick,row});
      previous=row;
      original.call(this,1);tick++;
      if(tick%(frequency/2)===0){
        const {x,y,z,state}=this.P;
        checks.push({tick,x,y,z,state});
      }
    }
  };
  try{
    const b=R.flue(date);
    assert(b.ok,'Lamp missed during the recording');
    return {frames,checks,duration:tick};
  }finally{Bot.prototype.tick=original;}
}

function measure({frames,checks,duration},lit){
  const {P,IN,SKY,STAT,step}=boot(date);
  let at=0,ref=0,jump=0,lift=0,land=0,high=-Infinity,takeoff=-Infinity;
  let uses=0,maxDrift=0;
  const weather=[];
  for(let tick=0;tick<duration;tick++){
    if(frames[at]?.tick===tick){
      const {row}=frames[at++];
      for(let i=0;i<row.length;i++)IN[controls[i]]=row[i];
    }
    if(IN.use&&!jump){
      uses++;
      if(!lit)IN.use=0;
    }
    if(uses===2&&!jump&&IN.jump&&P.state==='ground'){
      jump=tick+1;takeoff=P.y;
    }
    step();
    if(tick<frequency*210&&!(tick%12))weather.push(SKY.u,SKY.a,SKY.rain);
    const sample=checks[ref];
    if(sample?.tick===tick+1){
      if(lit||!uses){
        maxDrift=Math.max(maxDrift,Math.hypot(P.x-sample.x,P.y-sample.y,P.z-sample.z));
        assert.equal(P.state,sample.state,'State diverged at '+sample.tick);
      }
      ref++;
    }
    if(jump&&!land){
      high=Math.max(high,P.y);lift=Math.max(lift,P.air.fire||0);
      if(P.state==='ground')land=tick+1;
    }
    if(!lit&&tick>frequency*210)break;
  }
  assert.equal(uses,2,'Expected one strike and one throw before the jump');
  assert(jump&&land&&land>jump,'Missed flight');
  assert(maxDrift<.002,'Inputs drifted by '+maxDrift+' m');
  return {jump,land,high,takeoff,rise:high-takeoff,lift,weather,maxDrift,finish:STAT.done,checks:ref};
}

const tape=record(),cold=measure(tape,false),warm=measure(tape,true);
assert.equal(warm.jump,cold.jump);
assert(Math.abs(warm.takeoff-cold.takeoff)<.00001);
assert.deepEqual(warm.weather,cold.weather);
assert(cold.lift===0&&warm.lift>10&&warm.rise>80&&cold.rise<2);
assert(warm.finish>0&&warm.checks===tape.checks.length);
const summary=q=>({gainMetres:+q.rise.toFixed(2),peakAltitude:+q.high.toFixed(2),
 firstLandingSeconds:+((q.land-q.jump)/frequency).toFixed(3),fireUpdraft:+q.lift.toFixed(2)});
console.log(JSON.stringify({date,frequency,ticks:tape.duration,checkpoints:warm.checks,
 jumpTick:warm.jump,withMatch:summary(warm),withoutMatch:summary(cold),summitSeconds:+warm.finish.toFixed(3),
 maxDriftMetres:warm.maxDrift},null,2));
