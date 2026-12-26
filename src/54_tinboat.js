/* A miniature paper theatre. Coordinates are metres on the tabletop.
   The lens, fish and boat have independent inertia. The hull must cross
   the line between the lanterns, even when a turn comes very late. */
const tinStep=1/120,tinRange=6.18,tinMarks=[-.639,.493,-.218];
const tinTitles=['The long brass eye','A fish in the sky','Three little voices','The child in the tin boat'];
function newTin(seed=0){
 const round=Number.isSafeInteger(seed)?Math.abs(seed%6):0;
 return {age:0,stage:-1,t:0,pan:0,v:0,aim:0,sweep:0,focus:0,start:round%2?-.624:.616,
    boat:round%2?-.624:.616,vessel:.001,lean:0,pitch:0,heave:0,tide:0,
    gate:0,phase:0,coast:0,safe:0,lag:0,miss:0,flare:0,oops:0,
    order:[[2,0,1],[1,0,2],[0,2,1],[1,2,0],[2,1,0],[0,1,2]][round],
    bell:1,shown:0,heard:0,echo:-1,pulse:[0,0,0],echoTime:0,
    watch:false,calm:false,passed:0,notes:[]};
}
function tinWave(x,z,time){
 return .168*Math.sin(x*1.517+z*.809-time*1.53)+
        .113*Math.cos(x*.724-z*1.423+time*2.16)+.049*Math.cos(x*2.134+z*1.923-time*3.38);
}
function tinTarget(q,i=q.gate){
 const sign=q.start<0?-1:1;
 return sign*(tinMarks[i]||0);
}
function tinTrack(q){
 const {stage:i,t}=q;
 if(i<0)return .99;
 if(i>=4)return 3.59;
 if(!i)return .99+.23*Math.sin(q.tide*.764);
 if(i===1)return lerp(.99+.23*Math.sin(q.tide*.764),2.09,ss(0,2.07,t));
 if(i===2)return lerp(2.09,.97,ss(0,2.58,t));
 return lerp(.97,3.59,ss(.07,5.31,t));
}
const tinGateZ=q=>2.09+(q.phase-.786)*4.073;
function tinX(q){
 return q.boat*tinRange;
}
const tinOrderReady=q=>q.stage===2&&q.shown===3&&q.echoTime>=.91&&q.heard<3&&q.oops<=0;
function tinChange(q,i){
 q.t=0;q.stage=i;q.coast=0;q.echo=-1;q.echoTime=0;q.pan=q.aim=0;q.v=0;
 if(i===1){q.pan=q.aim=q.boat;q.vessel=0;}
 q.notes.push(['lens','fish','bells','dock','credit'][i]);
}
function tinRing(q,j){
 q.echoTime=0;q.echo=j;q.pulse[j]=1;q.notes.push('chime'+j);
}
function tinAgain(q){
 if(q.stage!==2||q.heard>=3)return false;
 q.shown=q.heard=0;q.echoTime=0;q.echo=-1;q.pulse.fill(0);q.oops=0;
 return true;
}
function tinStrike(q,j){
 if(!tinOrderReady(q)||!Number.isSafeInteger(j)||j<0||j>2)return false;
 q.bell=j;
 if(q.order[q.heard]===j){
    tinRing(q,j);q.echoTime=.789;q.heard++;
    if(q.heard===3)q.flare=1;
 }else{
    q.pulse[j]=.53;
    q.oops=1.24;q.notes.push('miss');
 }
 return true;
}
function tinNext(q,control=null){
 const dt=tinStep;
 if(q.stage>=4)return;
 let {stage}=q;
 q.t+=dt;q.age+=dt;
 q.tide+=dt*(q.calm?.31:1);
 q.flare=Math.max(0,q.flare-dt*.79);q.oops=Math.max(0,q.oops-dt);
 for(let j=0;j<3;j++)q.pulse[j]=Math.max(0,q.pulse[j]-dt*1.09);
 if(stage<0){
    if(q.t>(q.calm?.78:3.26))tinChange(q,0);
    return;
 }
 if(stage<2){
    if(q.watch){
       q.aim=stage?tinTarget(q,Math.min(2,q.gate)):q.t<1.4?-q.start*(1-Math.cos(q.t*2.244))*.499:q.start;
    }else if(Number.isFinite(control?.target))q.aim=clamp(control.target,-1,1);
    else if(Number.isFinite(control?.x))q.aim=clamp(q.aim+clamp(control.x,-1,1)*dt*(stage?1.349:1.011),-1,1);
    const sp=stage?11:15;
    q.v+=((q.aim-q.pan)*sp*sp-2*sp*q.v)*dt;
    q.pan=clamp(q.pan+q.v*dt,-1,1);
 }
 if(stage===0){
    const err=Math.abs(q.start-q.pan);
    q.sweep=1-ss(.053,.275,err);
    q.focus=clamp(q.focus+dt*(err<.145?1.23:-1.89),0,1);
    if(q.focus>=1&&!q.passed){q.flare=1;q.passed=q.t;q.notes.push('found');}
    if(q.passed){q.aim=q.start;q.focus=1;}
    if(q.passed&&q.t-q.passed>1.18)tinChange(q,1);
 }else if(stage===1){
    const a=ss(0,1.27,q.t);
    const drift=(.26*Math.sin(q.age*3.879)+.21*Math.sin(q.age*1.738))*a;
    q.vessel+=(17*(q.pan-q.boat)-6.93*q.vessel+drift)*dt;
    q.boat=clamp(q.boat+q.vessel*dt,-1,1);
    const before=q.phase;
    if(q.gate===3){
       q.coast+=dt;
       if(q.coast>1.38)tinChange(q,2);
    }else if(q.t>1.72){
       q.phase+=dt/(4.215+Math.min(q.miss*.43,1.24));
       if(before<.786&&q.phase>=.786){
          const gap=Math.abs(q.boat-tinTarget(q));
          q.lag=gap;
          q.safe=gap<.197+Math.min(.073,q.miss*.029)?1:-1;
          q.notes.push(q.safe>0?'gate':'miss');
          if(q.safe>0)q.flare=1;else{q.miss++;q.oops=1.62;}
       }
       if(q.phase>=1){
          if(q.safe>0){q.gate++;q.miss=0;}
          q.safe=0;q.phase=0;
       }
    }
 }else if(stage===2){
    q.boat=damp(q.boat,0,2.16,dt);q.vessel=damp(q.vessel,0,2.9,dt);
    if(q.heard===3){
       q.coast+=dt;
       if(q.coast>=1.54)tinChange(q,3);
    }else if(q.t>1.33){
       q.echoTime+=dt;
       if(q.oops>0&&q.oops<=dt)tinAgain(q);
       if(q.shown<3&&q.echoTime>=(q.shown?.915:.527)){
          tinRing(q,q.order[q.shown++]);
       }else if(q.watch&&tinOrderReady(q)&&q.echoTime>1.581)tinStrike(q,q.order[q.heard]);
    }
 }else if(stage===3){
    q.boat=damp(q.boat,-.054,1.83,dt);q.vessel=0;
    if(q.t>12.6)tinChange(q,4);
 }
 const x=tinX(q),z=tinTrack(q);
 const climb=tinWave(x,z,q.tide),slope=(tinWave(x+.59,z,q.tide)-tinWave(x-.59,z,q.tide))/1.18;
 q.heave=damp(q.heave,climb,12,dt);
 q.pitch=damp(q.pitch,(tinWave(x,z-.53,q.tide)-tinWave(x,z+.53,q.tide))*.623,6.8,dt);
 q.lean=damp(q.lean,.754*slope-.186*q.vessel,7.66,dt);
}
