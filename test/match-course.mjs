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
