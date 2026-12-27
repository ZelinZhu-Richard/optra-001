import {speaker} from './crew-speaker.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {meetLumi,rescue,harbour,playGarden,playHands,saveWharf} from './crew-pleat-visit.mjs';
const C=crewBoot();
test('lamp tones, tension and film cues share the real audio gate, pause and mute',()=>{
 const {api,d,pump,calls,positions,amps,delays,peak}=speaker(C);
 const run=meetLumi(C,{cinema:true,call:1}),{q,tick,K}=run;
 for(let i=0;i<875;i++){tick();if(!(i%6))pump(q);}
 tick({tap:K.use});
 const m=rescue(C,run,'all',(_,i)=>{if(!(i%6))pump(q);});
 assert.equal(m.mode,'out');
 for(let i=0;i<2317;i++){tick();if(!(i%6))pump(q);}
 assert.equal(m.mode,'won');
 assert.ok(peak()<=46&&calls.length>1280);
 assert.ok(positions.some(n=>n.pan.value<0)&&positions.some(n=>n.pan.value>0));
 assert.ok(amps.every(n=>n<1));
 const len=calls.length;
 api.mute();pump(q);
 assert.ok(!d.audio&&calls.length===len&&delays.length&&d.soundSerial===q.serial);
});
test('each harbour game schedules its own sounds and a stopped mix schedules nothing',()=>{
 for(const n of [0,1,2,3]){
    const {api,d,pump,calls,delays}=speaker(C);
    const run=harbour(C),{tick,q,K}=run;
    const sample=(_,j=q.t)=>{if(!(j%6))pump(q);};
    if(!n){
       const m=run.meet(n);
       for(let i=0;i<3173&&!['miss','won'].includes(m.mode);i++){
          tick({tap:i===25?K.use:i===99?K.jump:0,x:m.mode==='ribbon'?m.gates[m.next]?.side||0:0});sample(null,i);
       }
    }else if(n===1)saveWharf(C,run,{sample});
    else if(n===2)playGarden(C,run,'error',()=>pump(q));
    else playHands(C,run,{sample});
    assert.ok(calls.length>24,[n,calls.length].join(' / '));
    api.stop(d);
    assert.ok(!d.audio&&delays.length);
 }
});

test('canopy casts and follow-up impacts travel through the same bounded stereo output gate',()=>{
 const K=C.CREW_KEY;
 for(let wing=1;wing<=4;wing++){
    const {api,d,pump,calls,delays,positions,peak}=speaker(C);
    const q=C.crewPortBegin(C.crewReadRecord({port:{visited:true},pleat:{lit:15,gliders:15,wing}}));
    q.port.dialog=null;
    const a=C.crewLead(q),o=C.crewFoe(q,'snip',a.x,a.z-5.43,{hp:5000});o.stun=730;
    let tag=false;
    for(let j=0;j<551;j++){
       const boost=wing===4&&q.glider?.marks?.length&&!tag;
       if(boost)tag=true;
       C.crewSeriesStep(q,{tap:j===2||j===25||wing===4&&j===49?K.jump:j===39?K.cut:boost?K.next:0,
          held:wing===4&&j>74?K.cut:0,yaw:0,
          y:j<29||wing===4&&j>53&&C.crewGap(C.crewLead(q),o)>1.49?1:0});
       if(!(j%5))pump(q);
    }
    assert.ok(calls.length>18&&peak()<=46);
    assert.ok(positions.length);
    assert.ok(q.events.some(v=>v.type==='sailCast'));
    if(wing===4)assert.ok(q.events.some(v=>v.type==='sailEcho'&&v.swap));
    api.stop(d);assert.ok(!d.audio&&delays.length);
 }
});
