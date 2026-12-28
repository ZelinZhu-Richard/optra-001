/* Rolling 300-step pages. The clock holds 100 s, the crane 5 min.
   Re-run the actual fight, including hit stop and slow motion. Never
   step the result, store rendered frames, or write to a save file. */
const CREW_WATCH_BLOCK=300,CREW_WATCH_PAGES=40;
function crewWatchRecord(q){
 if(!(q.vigil||q.alba?.keeper&&q.alba.mode!=='cover')||q.real||typeof structuredClone!=='function')return false;
 q.watchTape={pages:[],older:[],marks:[],clear:false,start:0,end:0};
 if(q.alba)crewSkyBegin(q);
 return true;
}
function crewWatchCapture(q,input){
 const b=q.watchTape;
 if(b.closed)return;
 if(!b.pages.length||q.real%CREW_WATCH_BLOCK===0){
    // Scene objects and listeners must never cross the simulation
    // boundary. Preserving shared references inside the clone lets
    // a crown, a target and its capsule keep the same identity.
    const {watchTape,onSample,field,book,...state}=q;
    let snap;
    try{
       if(b.scenes){
          // The story is advanced in simulation time even if the
          // live player pressed Skip. Replay one tick at a time.
          const {field,onTick,...sky}=q.alba;
          state.alba={...sky,skip:false};
       }
       snap=structuredClone(state);
    }catch{
       // A future host may not support cloning the current actors.
       // Replays are optional. The live game must remain playable.
       q.watchTape=null;return;
    }
    b.pages.push({tick:q.real,state:snap,frames:[],track:[]});
    if(b.pages.length>(b.scenes?CREW_SKY_PAGES:CREW_WATCH_PAGES)){
       // Discard the heavy snapshot. Retain only original inputs for
       // mailing a complete, bounded performance on a photograph.
       const past=b.pages.shift();
       if(b.older&&q.real<CREW_AFTER_MAX)b.older.push(past.frames);
       else b.older=null;
    }
    b.start=b.pages[0].tick;
    if(b.scenes)crewSkyTrim(b);
    while(b.marks.length&&b.marks[0].t<b.start)b.marks.shift();
 }
 const {frames,track}=b.pages[b.pages.length-1];
 if(q.real%CREW_SHOT_SAMPLE===0)track.push(crewShotSample(q));
 const key=input.tap||0,held=input.held||0,x=input.x||0,y=input.y||0;
 const yaw=input.yaw??q.controls.yaw,pitch=input.pitch??q.controls.pitch;
 const last=frames[frames.length-1];
 const steer=!b.scenes?0:input.yaw==null||input.steer===1&&yaw===q.controls.yaw?1:
    yaw===crewYaw(crewLead(q),q.alba.keeper)?2:yaw===q.controls.yaw?1:0;
 if(!key&&!b.clear&&last&&!last.tap&&!last.clear&&last.x===x&&last.y===y&&last.held===held&&
       last.yaw===yaw&&last.pitch===pitch&&last.focus===q.focus&&(!b.scenes||last.steer===steer))last.until++;
 else{
    const run={x,y,tap:key,held,yaw,pitch,focus:q.focus,clear:b.clear,until:q.real+1};
    if(b.scenes)run.steer=steer;
    frames.push(run);
 }
 b.clear=false;b.end=q.real+1;
}
function crewWatchMark(q,e){
 const b=q.watchTape;
 if(!b||b.closed)return;
 const sky=b.scenes?crewSkyMark(b,e):null;
 const label=sky||(e.type==='turnBack'?'Clock reversed':e.type==='gearFall'?'Crown cracked':
    e.type==='bellRound'?e.round===2?'Harrow':'Second bell':e.type==='vigilChange'?'Three bells':
    e.type==='burst'?crewCharacter(e.role??e.slot)?.burst:e.type==='chorus'?e.eight?'Eightfold':'Four signatures':
    e.type==='fall'?crewCharacter(e.role??e.slot)?.name+' fell':e.type==='perfect'?'Perfect dodge':
    e.type==='canopy'?'Parasol catch':e.type==='tag'&&e.timed?'Timed switch':null);
 if(!label)return;
 const last=b.marks[b.marks.length-1];
 if(last&&e.at-last.t<31){
    if(sky||['fall','turnBack','gearFall','vigilChange','bellRound'].includes(e.type))b.marks.pop();
    else return;
 }
 b.marks.push({t:e.at,label,kind:e.type});
}
function crewWatchRestore(result,page){
 const q=structuredClone(page.state);
 q.field=result.field;q.book=result.book;
 // structuredClone deliberately converts accessors to data. Re-link
 // the shared vitals before any held command or late strike can fire.
 for(let i=0;i<4;i++)crewBindVitals(q.roster[i+4],q.roster[i]);
 if(q.keeper)crewBindVitals(q.keeper,q.roster[0]);
 if(q.alba)crewSkyRestore(q,result);
 return q;
}
function crewWatchSeek(result,previous,to,bind){
 const b=result.watchTape;
 if(!b?.pages.length)return null;
 const t=clamp(Math.round(to),b.start,b.end);
 let q=previous;
 if(!q||q.real>t||q.real<t-463){
    // Rebuild motion trails from an earlier page at a page boundary.
    let j=b.pages.length-1;
    while(j>0&&b.pages[j].tick>t-63)j--;
    q=crewWatchRestore(result,b.pages[j]);
    if(bind)bind(q);
 }
 let i=0;
 while(i+1<b.pages.length&&b.pages[i+1].tick<=q.real)i++;
 while(q.real<t&&!q.outcome){
    if(i+1<b.pages.length&&q.real>=b.pages[i+1].tick)i++;
    const commands=b.pages[i].frames;
    for(const input of commands){
       if(input.until<=q.real)continue;
       while(q.real<t&&q.real<input.until&&!q.outcome){
          if(input.clear)crewClear(q);
          q.focus=input.focus;
          crewSeriesStep(q,input);
       }
       if(q.real>=t||q.outcome)break;
    }
 }
 return q;
}
