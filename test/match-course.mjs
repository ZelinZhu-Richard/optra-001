import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';

const read=name=>fs.readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const source=read('65_first_class');
const w=boot(),{trip,IN,P}=w;
const {heading,turn,angle,course,score,strip}=new Function('classBearing',`
 ${read('00_util')}
 ${read('88_handling')}
 ${read('65_wingmates')}
 const mode='play',classCount=5,CAM={idle:2},P={speed:8},IN={x:0,y:1};
 let padUI=false,touchUI=false,CALM=false,dragLook=true;
 const wantsAim=()=>false,touchHints=()=>touchUI;
 ${source.slice(source.indexOf('const classCompass'),source.indexOf('function classLegend'))}
 return {heading:classHeadingCue,turn:shoulderTurn,angle:angDiff,
   course:wingmateCourse,score:wingmateScore,strip(q,pad,touch,calm=false,yaw=0){
      padUI=pad;touchUI=touch;CALM=calm;CAM.yaw=yaw;
      return classStrip(q);
   }};
`)(w.classBearing);

const leg=()=>({tick:0,guide:0,hand:-1,beat:30,axis:0,bits:1,next:1});
const forward=Object.freeze({x:0,y:1});

test('Eight directions survive full turns, new flights and the phone, gamepad and keyboard labels',()=>{
 const directions=['W','W + D','D','S + D','S','S + A','A','W + A'];
 const cue={};
 for(let i=-32;i<32;i++){
    const q=Object.freeze(leg()),yaw=i*Math.PI/4;
    const k=(i+32)%8;
    assert.equal(heading(cue,q,yaw,false,forward,8),k);
    assert.equal(cue.wait,.28);
    for(const [pad,touch,caption] of [[false,false,directions[k]],[true,false,'LS'],[false,true,'Steer']]){
       const hud=strip(q,pad,touch,true,yaw);
       assert.ok(hud.endsWith('rotate('+k*45+'deg)"></i>'+caption+'</span>'));
       assert.equal((hud.match(/<b /g)||[]).length,5);
       assert.equal((hud.match(/class="hit"/g)||[]).length,1);
    }
 }
});

test('A small reversal waits, a camera turn gets through, and each requested turn can be answered once',()=>{
 const cue={},q=leg();
 const view=(n,yaw,hand=forward)=>{q.tick=n;return heading(cue,q,yaw,false,hand,8);};
 assert.equal(view(0,0),0);
 assert.equal(view(8,.7),1);
 assert.equal(view(18,.12),1);
 const answer=Object.freeze({x:.7,y:.7});
 assert.equal(view(23,.12,answer),1);
 const short=cue.wait;
 assert.ok(short<.28);
 assert.equal(view(46,.12,answer),1);
 assert.equal(cue.wait,short);
 assert.equal(view(48,0),0);
 assert.equal(view(51,-Math.PI/2),6);
 assert.equal(view(55,-Math.PI/2,{x:-.08,y:0}),6);
 assert.equal(cue.wait,short);
 assert.equal(view(145,-Math.PI/2,{x:-1,y:0}),6);
 assert.equal(cue.wait,short);
 assert.equal(view(0,0),0);
 assert.equal(cue.wait,.28);
});

// The release before the new compass. A single hysteresis threshold.
function previous(c,q,yaw){
 const bearing=(q.guide??0)+yaw,turn=Math.PI/4;
 if(c.leg!==q||Math.abs(angle(bearing,c.sector*turn))>turn*.639){
    c.leg=q;
    c.sector=(Math.round(bearing/turn)%8+8)%8;
 }
 return c.sector;
}
const keys=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
function approach(show,day,delay,follow){
 w.resetRun();w.freshJournal();
 w.setWX(w.makeWeather(new Date(Date.UTC(2028,2,1+day*11)).toISOString().slice(0,10)));
 trip.kind='adventure';
 Object.assign(IN,{x:0,y:0,cam:0,use:1,sprint:0,jump:0,cast:0});
 const cue={},past=[];
 const open=[35,27,34,44,52,34,79][day%7];
 const inland=[240,352,268,168,312,283,360,412][day%8];
 const readEvery=[12,16,24,28,32,28,36,20,36][day%9];
 let yaw=0,last=0,changed=-100,selected=0,turns=0,flips=0,q,bird;
 // Render the hint at 30 Hz. A pilot samples it every .1 to .3s
 // and may be reading an older frame. No access to the seal centres.
 for(let n=0;n<2224;n++){
    if(n===90||n===90+open)IN.jump=1;
    if(n===inland)IN.y=1;
    if(q&&n%4===0){
       const dir=show(cue,q,yaw,follow,IN,P.speed);
       past.push(dir);
       if(dir!==last){
          if(n-changed<38)flips++;
          last=dir;changed=n;turns++;
       }
       const wish=past[past.length-1-delay/4];
       if(n%readEvery===0&&wish!==undefined&&wish!==selected){
          selected=wish;
          [IN.x,IN.y]=keys[selected];
       }
    }
    IN.cam=yaw;
    const before=q?.next;
    w.step();
    if(q?.next>before)score(bird,q);
    if(follow&&n%4===3)yaw+=turn(IN.x,IN.y,P.speed,1/30);
    if(!q&&trip.classRun?.gates){
       q=trip.classRun;
       bird=course(q,P,-1);
    }
    if(q&&(q.end||trip.classRun!==q))break;
 }
 assert.ok(q);
 return {finished:+(q.hit===5),paired:+(bird.paired>=3),flips,turns};
}

test('A delayed eight-way pilot sees fewer reversals and can still earn the golden wake',t=>{
 const full=process.env.DECKLE_COMPASS==='1';
 const delays=full?[4,12,24,32,40,48,56,64]:[12,40];
 const count=full?43:8;
 w.onFirstClass(()=>{});
 const run=show=>{
    const total={runs:0,finished:0,paired:0,flips:0,turns:0};
    for(const follow of [false,true])for(const delay of delays)for(let d=0;d<count;d++){
       const r=approach(show,d,delay,follow);
       for(const [k,v] of Object.entries(r))total[k]+=v;
       total.runs++;
    }
    return total;
 };
 const before=run(previous),after=run(heading);
 t.diagnostic(JSON.stringify({before,after}));
 assert.ok(after.flips<before.flips*.5);
 assert.ok(after.turns<before.turns);
 assert.ok(after.finished>=before.finished);
 assert.ok(after.paired>=before.paired);
});

// End-to-end flight from the flags to the invitation over Pale Finch.
// Both pilots read the inland arrow before the first seal comes into view.
const coast=new Function(read('00_util')+read('65_first_handoff')+'return flyleafBearing;')();
function fieldFlight(show,day,lag,move){
 const side=day%2?-1:1,date=new Date(Date.UTC(2026,11,30+day)).toISOString().slice(0,10);
 w.setWX(w.makeWeather(date));
 w.resetRun();w.freshJournal();trip.kind='adventure';trip.focus='lamp';w.onOtherWing(()=>{});
 w.journal.wick={fall:{side,save:2,caught:6,perfect:6}};
 let bird;
 w.onFirstClass((event,q)=>{
   if(event==='begin')bird={...course(q,P,side),book:w.journal};
   if(event==='caught')score(bird,q);
 });
 Object.assign(IN,{x:0,y:0,cam:0,jump:0,use:1,sprint:0});
 let yaw=0,last=-1,at=-60,switches=0,quick=0,prev=-1,n=0,when=0;
 // Frame lengths from 60 to 24 Hz. Check for turns every 133 to
 // 267 ms, and normalize diagonals as with a circular thumbstick.
 const cue={},pending=[],period=[16,20,24,28,32][day%5],pace=[4,4,2,5,3][day%5];
 for(;n<3480;n++){
    const q=bird?.q;
    if(n%pace===0&&n>=220&&P.state==='glide'){
      let dir;
      if(q?.end){dir=0;}
      else if(q){
         const gate=q.gates[q.next];
         const dx=P.x-gate.x,dy=P.y-gate.y,dz=P.z-gate.z;
         const dist=Math.hypot(dx,dy,dz);
         // Use the same visibility limits as firstClassPrompt. A pilot
         // without a visible arrow simply keeps flying on the last line.
         const forward=dx*gate.nx+dy*gate.ny+dz*gate.nz;
         if(forward<=2.21&&dist<=32&&(q.tick<320||q.hit>0||dist<=15)){
           dir=show(cue,q,yaw,move,IN,P.speed);
           if(dir!==last){
              if(n-at<38)quick++;
              at=n;last=dir;switches++;
           }
         }
      }else if(trip.classRun){
        dir=prev=coast(P,yaw,prev);
      }
      if(dir!=null)pending.push([n+lag,dir]);
      if(n>=when&&pending.length&&pending[0][0]<=n){
         const due=pending.findLastIndex(p=>p[0]<=n);
         const chosen=pending[due][1];pending.splice(0,due+1);
         const [x,y]=keys[chosen],gain=1/Math.hypot(x,y);
         IN.x=x*gain;IN.y=y*gain;
         when=n+period;
      }
    }
    if(n===90||n===124)IN.jump=1;
    IN.cam=yaw;
    w.step();
    if(move&&(n+1)%pace===0)yaw+=turn(IN.x,IN.y,P.speed,pace/120);
    if(bird?.q.end>.7||bird&&trip.classRun!==bird.q)break;
 }
 assert.ok(bird,'launch on '+date);
 const {q}=bird;
 return {five:+(q.hit===5),stamp:+(q.hit>=3),invited:+w.otherCan(bird),quick,switches};
}

test('The inland arrow and five turns can lead to a real invitation on both camera settings',t=>{
 const days=process.env.DECKLE_COMPASS_YEAR==='1'?365:2;
 const count=()=>({runs:0,five:0,stamp:0,invited:0,quick:0,switches:0});
 const tally=(tot,row)=>{
    tot.runs++;
    for(const k in row)tot[k]+=row[k];
 };
 const before=count(),after=count();
 for(const lag of [24,40,56])for(const follow of [false,true]){
    const old=count(),now=count();
    for(let day=0;day<days;day++){
       const a=fieldFlight(previous,day,lag,follow);
       const b=fieldFlight(heading,day,lag,follow);
       tally(old,a);tally(before,a);
       tally(now,b);tally(after,b);
    }
    if(days===365)t.diagnostic(JSON.stringify({lag,follow,old,now}));
 }
 t.diagnostic(JSON.stringify({days,before,after}));
 assert.ok(after.invited>0);
 assert.ok(after.quick<before.quick);
 if(days===365){
    assert.ok(after.five>=before.five);
    assert.ok(after.stamp>=before.stamp);
    assert.ok(after.invited>=before.invited);
 }
});
