/* Render the original in-game voices on a sample clock. Install each
   offline graph only for a synchronous batch, restoring the live rig
   before yielding to the browser. There is no microphone or capture. */
function printStudio(samples,seed,sea=false,wing=false){
 const hz=48000,rand=rng(seed+919711),ctx=new OfflineAudioContext(2,samples,hz);
 const compressor=ctx.createDynamicsCompressor(),master=ctx.createGain();
 compressor.threshold.value=-19;compressor.knee.value=12;compressor.ratio.value=4;
 compressor.attack.value=.006;compressor.release.value=.252;
 compressor.connect(master);master.connect(ctx.destination);
 const duration=samples/hz;
 master.gain.setValueAtTime(0,0);
 master.gain.linearRampToValueAtTime(1,Math.min(.035,duration*.17));
 master.gain.setValueAtTime(1,duration-Math.min(.43,duration*.33));
 master.gain.linearRampToValueAtTime(.0001,duration);
 const mix={now:0,ctx,rand,loops:{},out:ctx.createGain(),wet:ctx.createGain(),
    texture:ctx.createBuffer(1,hz*3,hz),weather:makeWeather(seed===1225?'2026-12-25':'flight/'+seed)};
 mix.output=new Proxy(ctx,{get(host,k){
    if(k==='currentTime')return mix.now;
    if(k==='state')return 'running';
    const v=Reflect.get(host,k,host);
    return typeof v==='function'?v.bind(host):v;
 }});
 mix.out.gain.value=.98;mix.out.connect(compressor);
 const ir=ctx.createBuffer(2,Math.round(hz*2.6),hz),cv=ctx.createConvolver();
 for(let c=0;c<2;c++){
    const a=ir.getChannelData(c);
    for(let i=0;i<a.length;i++)a[i]=(rand()*2-1)*(1-i/a.length)**3.2*Math.min(1,i/980);
 }
 cv.buffer=ir;cv.connect(compressor);mix.wet.gain.value=.48;mix.wet.connect(cv);
 const data=mix.texture.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=rand()*2-1;
 function bed(name,type,hz,q,high,side){
    const s=ctx.createBufferSource(),g=ctx.createGain();
    s.buffer=mix.texture;s.loop=true;g.gain.value=0;
    const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;s.connect(f);
    if(high){
       const h=ctx.createBiquadFilter();h.type='lowpass';h.frequency.value=high;h.Q.value=.2;
       f.connect(h);h.connect(g);
    }else f.connect(g);
    if(side&&ctx.createStereoPanner){
       const b=ctx.createStereoPanner();b.pan.value=side;
       g.connect(b);b.connect(mix.out);
    }else g.connect(mix.out);
    s.start(0,rand()*1.87);
    mix.loops[name]={s,g:g.gain,f:[f]};
 }
 bed('wind','bandpass',380,.7,900);
 bed('hiss','bandpass',1500,1.4);
 bed('rain','highpass',1500,.2,7500);
 if(sea){
    bed('sea','lowpass',520,.3);
    bed('roar','lowpass',210,.4);
 }
 if(wing){
    bed('portLeaf','bandpass',1280,1.62,0,-.78);
    bed('starLeaf','bandpass',1280,1.62,0,.78);
 }
 return mix;
}
function onSoundStage(mix,batch){
 const previous={AC,OUT,WET,noiseBuf,muted,WX,soundScatter},loops={...LOOP};
 try{
    AC=mix.output;OUT=mix.out;WET=mix.wet;noiseBuf=mix.texture;
    muted=false;WX=mix.weather;soundScatter=mix.rand;
    for(const k in LOOP)delete LOOP[k];
    Object.assign(LOOP,mix.loops);
    batch();
 }finally{
    ({AC,OUT,WET,noiseBuf,muted,WX,soundScatter}=previous);
    for(const k in LOOP)delete LOOP[k];
    Object.assign(LOOP,loops);
 }
}
async function filmMix(job,d,min,max,samples){
 const mix=printStudio(samples,d.last.seed);
 const book=d.book;
 const q=seekChase(book,Math.max(0,min)),s={q,bar:0,beat:0,mark:q.id,soundAt:0};
 for(let tick=min;tick<=max;){
    checkPrint(job);
    const end=Math.min(tick+840,max+1);
    onSoundStage(mix,()=>{
       while(tick<end){
          mix.now=(tick-min)/120;
          if(tick===FILM_FIRST)ravelCall(.86);
          if(tick>=0&&tick<=book.end&&tick>q.tick){
             const k=q.tick;
             squallStep(q,chaseHand(book.entries[Math.floor(k/stormTake)].hands[k%stormTake]));
          }
          const part=tick<0?'arrival':tick<=book.end?'chase':'free';
          if(s.part!==part){s.beat=0;s.soundAt=0;s.part=part;}
          s.time=part==='arrival'?(tick-FILM_FIRST)/120:part==='chase'?tick/120:(tick-book.end)/120;
          if(part==='chase')squallSound(s);
          else stormMusic(s);
          tick++;
       }
    });
    if(tick<=max)await printBreath(job);
 }
 checkPrint(job);
 const sound=await mix.ctx.startRendering();
 checkPrint(job);
 const a=sound.getChannelData(0),b=sound.getChannelData(1);
 masterFilm(a,b);
 return sound;
}
