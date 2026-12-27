/* The clockwork plays a separate part against the live blows. Set a
   partial bank once per instrument per performance. A choir has a
   different bank in each register to keep the vowel in the same place. */
let crewPostParts;
function crewPostPipe(m,id,hz){
 const group=id==='choir'?Math.round(hz/55):0;
 const name=id+group;
 const cache=m.pipes??=new Map();
 if(cache.has(name))return cache.get(name);
 const re=new Float32Array(34),im=new Float32Array(34);
 for(let k=1;k<re.length;k++){
    const edge=1-k/re.length;
    let power=0;
    if(id==='bass')power=[0,1,.426,.364,.221,.153,.062,.037,.021][k]||0;
    if(id==='bow')power=Math.pow(k,-1.246)*(.953+.387*Math.cos(k*2.5))*(k===4?1.42:1);
    if(id==='horn')power=[0,.841,.596,.381,.42,.256,.103,.054,.018,.009][k]||0;
    if(id==='stroke')power=Math.pow(k,-1.117)*(.781+.294*Math.sin(k*3.372));
    if(id==='flute')power=[0,1,.251,.112,.042,.036,.015,.004][k]||0;
    if(id==='gut')power=Math.pow(k,-1.241)*(.763+.234*Math.sin(k*3.3));
    if(id==='wire')power=[0,1,.233,.138,.045,.076,.031,.014,.052,.017,.009,.004][k]||0;
    if(id==='choir'){
       const p=group*55*k;
       const band=(f,r)=>Math.exp(-(((p-f)/r)**2));
       power=(.43+1.36*band(636,219)+1.513*band(1113,174)+1.421*band(2538,333))/k;
    }
    const offset=k*.943+.299*Math.sin(k*1.376);
    re[k]=Math.cos(offset)*power*edge;
    im[k]=Math.sin(offset)*power*edge;
 }
 const wave=AC.createPeriodicWave(re,im);cache.set(name,wave);return wave;
}
function crewPostInstrument(m,note,time,rate){
 const {id,n,side,w}=note,pan=side;
 const v=note.v,p=crewScaleStep(n),sec=note.span/Math.sqrt(rate);
 if(id==='gear'){
    crewHiss(m,4610,2123,v,sec,time,side,1.211);
    crewPitch(m,1011,v*.082,.056,time,'sine',718,side);return;
 }
 if(id==='drum'){
    crewHull(m,time,n!==0,v);
    crewPitch(m,n?141:114,v*.115,.543,time,'sine',n?55:39,side);
    crewHiss(m,354,96,v*.31,.171,time,side,.835);return;
 }
 if(id==='bell'){
    for(const [ratio,gain,span] of [[.502,.52,.984],[1,.819,1],[1.192,.224,.574],[2.007,.324,.776],[2.614,.241,.295],[3.996,.138,.32],[5.764,.088,.121],[8.318,.036,.044]]){
       const pitch=p*ratio;
       crewPitch(m,pitch,v*gain,sec*span,time,'sine',pitch*.998,side,.002);
    }
    crewHiss(m,1124,471,v*.547,.081,time,side);
    return;
 }
 if(id==='impact'){
    crewPitch(m,73,v*.659,sec,time,'sine',28,0,.022);
    crewHiss(m,246,39,v*1.328,.794,time,side,.897);
    crewHiss(m,1724,168,v*.44,.423,time+.021,side,.743);return;
 }
 if(id==='wind'){
    const o=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();
    o.buffer=noiseBuf;f.type='bandpass';
    f.frequency.setValueAtTime(149,time);f.frequency.exponentialRampToValueAtTime(1572,time+sec*.763);
    f.frequency.exponentialRampToValueAtTime(429,time+sec);
    g.gain.setValueAtTime(.0002,time);g.gain.exponentialRampToValueAtTime(v*1.364,time+sec*.817);
    g.gain.exponentialRampToValueAtTime(.0002,time+sec);
    o.connect(f);f.connect(g);g.connect(crewVoice(m,pan));o.start(time);o.stop(time+sec+.008);return;
 }
 const struck=id==='gut'||id==='wire',short=id==='stroke',choir=id==='choir',bow=id==='bow';
 const layers=bow||choir||id==='horn'?2:1;
 const attack=Math.min(sec*.232,struck?.0031:short?.016:choir?.349:bow?.198:id==='flute'?.121:.088);
 const seed=note.tick*.84491+p;
 const shape=crewPostPipe(m,id,p);
 for(let k=0;k<layers;k++){
    const o=AC.createOscillator(),g=AC.createGain();
    const t=time+k*.019,sign=k?1:-1;
    const tone=p*(layers>1?1+sign*(.002184+.00171*Math.sin(seed))+.00037*k:1);
    o.setPeriodicWave(shape);
    const top=v*(layers>1?.661:1);
    const air=choir?.0038:bow?.00291:id==='flute'?.00272:.00136;
    o.frequency.setValueAtTime(tone*(struck?1.006:short?.972:.982),t);
    o.frequency.linearRampToValueAtTime(tone,t+attack*.937);
    if(!struck&&!short){
       const speed=.078+.017*Math.sin(seed+k);
       for(let j=0;t+attack+(j+1)*speed<t+sec;j++){
          const vibrato=(j%2?-1:1)*air*(.79+.206*Math.cos(j*2.4+seed));
          o.frequency.linearRampToValueAtTime(tone*(1+vibrato),t+attack+(j+1)*speed);
       }
    }
    g.gain.setValueAtTime(.00001,t);
    g.gain.linearRampToValueAtTime(top*(bow||choir?.77:1),t+attack);
    if(!struck&&!short){
       g.gain.linearRampToValueAtTime(top*(.622+.38*w),t+sec*.368);
       g.gain.linearRampToValueAtTime(top*(.726+.098*Math.cos(seed)),t+sec*.726);
    }
    g.gain.exponentialRampToValueAtTime(.00007,t+sec);
    o.connect(g);g.connect(crewVoice(m,layers>1?pan+sign*.267:pan));
    o.start(t);o.stop(t+sec+.022);
 }
 if(choir||id==='flute')crewHiss(m,2121,413,v*.124,sec*.71,time,pan,.81);
 if(id==='wire'){
    crewPitch(m,p*2.009,v*.212,sec*.526,time,'sine',p*2.002,pan);
    crewPitch(m,p*4.116,v*.101,sec*.223,time,'sine',p*4.027,-pan);
 }
}
function crewPostPlay(m,staff,tick,rate,now){
 const parts=crewPostParts??=crewPostScore();
 if(staff.next==null){
    const first=parts.findIndex(e=>e.tick>=tick-2);
    staff.next=first<0?parts.length:first;
    // Give an isolated middle frame a soft string entrance on resume.
    if(tick>12)for(let j=staff.next-1;j>=0&&parts[j].tick>tick-458;j--){
       const n=parts[j],span=n.span-(tick-n.tick)*CREW_DT;
       if(span>.352&&['bass','bow','choir'].includes(n.id))
          crewPostInstrument(m,{...n,span},now+.012,rate);
    }
 }
 while(staff.next<parts.length&&parts[staff.next].tick<=tick+12*rate){
    const n=parts[staff.next++];
    if(n.tick>=tick-23)crewPostInstrument(m,n,now+.012+Math.max(0,n.tick-tick)*CREW_DT/rate,rate);
 }
}
function crewPostCues(desk,staff,q,v,now){
 // The orchestra and the action share a reverb but not a volume
 // fader. Quiet the repeat volleys without losing the solo bell.
 let m=desk.foley;
 if(!m){
    const bus=AC.createGain();
    bus.connect(desk.bus);
    m=desk.foley={bus,count:0,sides:new Map(),cursors:{},heard:new Set()};
 }
 m.count=0;
 if(staff.q!==q){
    const gain=q.hart?.462:q.archive?.mode==='duel'?.381:q.thread?.478:q.pod?.878:q.plane?.526:.639;
    m.bus.gain.setValueAtTime(gain,now);
    staff.q=q;staff.serial=0;m.minute=null;m.heard.clear();
 }
 if(q.plane||m.engine)crewPropeller(m,q,now+.006);
 if(q.archive)crewArchiveHear(m,v,q,now+.006);
 let j=q.events.length;
 while(j&&q.events[j-1].id>staff.serial&&q.real-q.events[j-1].at<=23)j--;
 for(;j<q.events.length;j++)crewCue(m,v,q,q.events[j]);
 staff.serial=q.serial;
}
function crewLastMusic(d){
 if(!AC||muted||AC.state!=='running')return;
 const p=d.post,m=d.audio||crewSoundGate(d),staff=p.music??={};
 m.count=0;
 crewPostPlay(m,staff,p.tick,p.rate,AC.currentTime);
 crewPostCues(m,staff,d.q,d.view,AC.currentTime);
}

/* The recorder schedules the very same instruments and spatial
   sources against a sample clock. No frame capture or microphone. */
async function crewLastStem(job,start,end){
 const mix=printStudio((end-start)*400,893177),bus={},staff={};
 let run=null,tick=start;
 const view={eye:{yaw:0}};
 while(tick<end){
    const stop=Math.min(tick+240,end);
    onSoundStage(mix,()=>{
       const m=bus.audio||crewSoundGate(bus);
       for(;tick<stop;tick+=5){
          mix.now=(tick-start)*CREW_DT;
          const c=crewLastSplice(tick);
          if(!run||run.i!==c.i){
             run=crewLastRoll(c.i,crewLastIsland);
             crewLastWind(run,c.input);
          }
          const q=crewLastWind(run,c.input,crewLastCuePass);
          view.eye.yaw=q.plane?.yaw??crewLead(q).yaw;
          m.count=0;
          crewPostPlay(m,staff,tick,1,mix.now);
          crewPostCues(m,staff,q,view,mix.now);
       }
    });
    await printBreath(job);
 }
 const sound=await mix.ctx.startRendering();checkPrint(job);
 return sound;
}
// Keep the work of each offline graph bounded. Pre-roll lets bowed
// notes, reflections and the propeller reach the join before we take
// a new channel. Linear crossfades preserve the common musical signal.
async function crewLastMaster(job,progress=null){
 const count=CREW_LAST_END*400,step=900,head=375,tail=101,join=26;
 const data=[new Float32Array(count),new Float32Array(count)];
 const out={length:count,duration:count/48000,sampleRate:48000,getChannelData:i=>data[i]};
 for(let at=0;at<CREW_LAST_END;at+=step){
    const begin=Math.max(0,at-head);
    const next=Math.min(CREW_LAST_END,at+step),finish=Math.min(CREW_LAST_END,next+tail);
    const buf=await crewLastStem(job,begin,finish);
    const first=(at-begin)*400,stop=(Math.min(CREW_LAST_END,next+join)-begin)*400;
    const overlap=at===0?0:join*400;
    for(let j=0;j<2;j++){
       const track=buf.getChannelData(j),to=data[j];
       for(let k=0;k<overlap;k++){
          const i=at*400+k;
          to[i]=lerp(to[i],track[first+k],ss(0,overlap,k));
       }
       to.set(track.subarray(first+overlap,stop),at*400+overlap);
    }
    progress?.(next/CREW_LAST_END);
    await printBreath(job);
 }
 masterFilm(data[0],data[1],-16.63);
 return out;
}
