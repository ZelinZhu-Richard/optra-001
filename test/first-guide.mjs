/* Exercise the prompts with delayed input. Never move a gate or a wing
   to suit a line. The copied flight decides where a release actually goes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boot} from './core.mjs';

const w=boot('2026-12-29');
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const {pilotLine,pilotCue,pilotLabel}=new Function('w',read('00_util')+`
 const {sparkMarks,sparkLean,STEP}=w;
 ${read('81_first_steer')}
 return {pilotLine,pilotCue,pilotLabel};`)(w);
const {sparkNew,sparkStep,sparkMarks,sparkParting}=w;
function options(){
 return {key:{},finger:{touch:true},thumb:{pad:true}};
}
test('the roll of a released wing stays on the indicated line through a dive, flap or turn',t=>{
 let tried=0,worst=0;
 for(const side of [1,-1])for(const dive of [-1,-.43,0,.61,1])for(const tap of [false,true]){
    const q=sparkNew();
    while(q.next<6){
       const steer=side*Math.sin(q.t*.917);
       sparkStep(q,{steer,dive,tap:!q.open&&q.t>.68||tap&&q.t>1&&q.tick%201===0});
       if(!q.open||q.t<2||q.next>=6||q.tick%17)continue;
       const untouched=structuredClone(q);
       const line=pilotLine(q,{steer,dive});
       assert.deepEqual(q,untouched);
       while(untouched.next===q.next)sparkStep(untouched,{steer:0,dive});
       worst=Math.max(worst,Math.abs(untouched.x-line.coast));tried++;
    }
 }
 assert.ok(tried>2440);assert.ok(worst<.115,worst);
 t.diagnostic(JSON.stringify({tried,worst}));
});
test('choose either flock, turn and release with a delayed thumb at 15, 24, 30 or 60 Hz',t=>{
 let flights=0;
 for(const frame of [8,5,4,2])for(const side of [-1,1])for(const wait of [13,19,23,28,34,39,45,54]){
    for(const [device,{touch,pad}] of Object.entries(options()))for(const dive of [-1,0,1]){
       for(const start of [.51,1.45,3.25])for(const hesitate of [0,.381]){
          const q=sparkNew(),rate=touch?.53:pad?.73:1;
          const queued=[];
          let held=0,request=0;
          const tick=frame*Math.ceil(wait/frame);
          while(q.next<3){
             const time=q.t,turn=time>5.51&&time<sparkParting;
             if(q.open&&time-q.opened>.95&&(time<sparkParting||time>8.867&&time<11.19)&&q.tick%frame===0){
                const cue=pilotCue(q,{steer:held,dive},turn,pad,touch);
                let want=time<5.63?0:cue.both?side:cue.lift||cue.on?0:cue.dir;
                if(time-(sparkMarks[q.next-1]?.[0]||0)<hesitate)want=0;
                if(request!==want){request=want;queued.push([q.tick+tick,want]);}
             }
             while(queued.length&&queued[0][0]<=q.tick)held=queued.shift()[1]*rate;
             sparkStep(q,{steer:held,dive,tap:!q.open&&time>start});
          }
          assert.ok(q.side===side&&q.caught===3,[device,wait,frame,start,side,dive,hesitate,q.marks].join('/'));
          flights++;
       }
    }
 }
 assert.equal(flights,3456);t.diagnostic(JSON.stringify({flights}));
});
test('the key caps follow the actual action, including a change of device during the turn',()=>{
 const markup=readFileSync(new URL('../src/index.src.html',import.meta.url),'utf8');
 const keys=markup.match(/id="sparkHelm".*<kbd>(.)<\/kbd><kbd>(.)<\/kbd>/).slice(1);
 const cue={children:[...keys.map(textContent=>({textContent})),{}],dataset:{}};
 const q={...sparkNew(),t:6.775,next:1,open:true};
 const tell=(steer,pad=false,arrows=false)=>{
    const tip=pilotCue(q,{steer},true,pad,false);pilotLabel(cue,tip,pad,arrows);
    return cue.children.filter(c=>!c.hidden).map(c=>c.textContent).join(' ');
 };
 assert.equal(tell(0),'A D Choose a flock');
 for(const touch of [false,true])assert.equal(pilotCue(q,{},true,false,touch,true).words,'Choose a path');
 q.x=2.3;assert.equal(tell(1),'D Bank right');
 q.x=5.8;q.vx=9.85;assert.equal(tell(1),'D Release');
 assert.equal(tell(1,false,true),'→ Release');
 assert.equal(tell(1,true),'Stick Let go');
 const finger=pilotCue(q,{steer:1},true,false,true);
 assert.equal(finger.words,'Lift your thumb');
 assert.equal(tell(0),'On course');
 q.x=-.52;q.vx=-4.614;assert.equal(tell(-1),'A Bank left');
 q.x=q.vx=0;assert.equal(tell(0,true),'Stick Choose a flock');
 assert.equal(tell(0,false,true),'← → Choose a flock');
 assert.equal(tell(0),'A D Choose a flock');
});

test('the two flights cross in stereo once and the winning side answers a perfect turn',()=>{
 const model=new Function(read('71_first_kindred')+`
   const channels=[],taps=[],mix={},f={},level={calm:false,muted:false};
   let OUT=mix,CALM=false;
   const pan=()=>({pan:{setValueAtTime:x=>channels.push([x]),linearRampToValueAtTime:(x,time)=>channels.at(-1).push(x,time)},connect(out){this.out=out;}});
   const AC={currentTime:11,createStereoPanner:pan};
   function noise(...v){taps.push([OUT,...v]);}
   function hillVoices(batch){if(!level.muted)batch();}
   const heard=q=>{CALM=level.calm;kindredSound(f,q);return OUT===mix;};
   return {channels,taps,heard,AC,mix,level};
 `)();
 const {channels,taps,heard,AC,mix,level}=model;
 const listen=(t,tick,mark=2)=>{
    const q=Object.freeze({open:true,opened:1,side:-1,marks:[2,mark],t,tick});
    assert.ok(heard(q));
 };
 listen(2.239,40);listen(2.287,44);listen(2.287,44);listen(2.319,48);
 assert.deepEqual(channels,[[-.91,-.33,11.562],[.91,.33,11.562]]);
 assert.equal(taps.length,12);
 listen(5.94,475);listen(6.083,490);listen(6.15,499);
 assert.deepEqual(channels.slice(-2),[[-.18,-.93,11.562],[.18,.93,11.562]]);
 // A seek over the roll and an ordinary crossing both stay quiet.
 listen(9.33,925);listen(8.896,896,1);listen(8.94,903,1);
 assert.equal(taps.length,24);
 listen(8.896,896);listen(8.94,903);
 assert.equal(channels.length,5);
 assert.deepEqual(channels.at(-1),[-.91,.17,11.562]);
 assert.equal(taps.length,28);
 assert.ok(taps.every(([speaker,...a])=>speaker.out===mix&&a[1]>0&&a[1]<.19&&a.at(-1)<.5));
 for(const purpose of ['muted','calm']){
    level[purpose]=true;listen(2.239,40);listen(2.287,44);level[purpose]=false;
    assert.equal(taps.length,28);
 }
 delete AC.createStereoPanner;
 listen(2.239,40);listen(2.287,44);
 assert.equal(taps.length,40);assert.ok(taps.slice(-12).every(([out])=>out===mix));
});
