/* The recorder advances the simulation clock by a fixed number of ticks
   per frame. A busy GPU changes how long a print takes, never its speed. */
const printSizes=[
 {width:854,height:480,rate:24,bitrate:3300000},
 {width:1280,height:720,rate:30,bitrate:6900000},
 {width:1920,height:1080,rate:30,bitrate:12700000}
];
const printAudio={codec:'mp4a.40.2',numberOfChannels:2,sampleRate:48000,bitrate:160000};
async function filmOptions(size){
 if(!window.VideoEncoder||!window.VideoFrame)return null;
 const {width,height,rate,bitrate}=size;
 const level=height>720?'28':'1f';
 for(const profile of ['4200','42e0','4d40','6400']){
    const video={codec:'avc1.'+profile+level,width,height,framerate:rate,bitrate,
       latencyMode:'realtime',avc:{format:'avc'}};
    try{
       if(!(await VideoEncoder.isConfigSupported(video)).supported)continue;
       let audio=null;
       if(window.AudioEncoder&&window.AudioData&&window.OfflineAudioContext){
          try{if((await AudioEncoder.isConfigSupported(printAudio)).supported)audio=printAudio;}catch{}
       }
       return {video,audio};
    }catch{}
 }
 return null;
}
function checkPrint(job){
 if(job.error)throw job.error;
 const left=job.post?companyDesk!==job.room||!companyDesk?.post||mode!=='company':job.minute?minuteDesk!==job.room||mode!=='minute':job.card?cardDesk.reel!==job.room||mode!=='postcard':job.turn?ribbonRide!==job.room||mode!=='loop':filmRoom!==job.room||mode!=='cinema';
 if(job.cancel||noPicture||left)throw Error('Print cancelled');
}
function printBreath(job){
 return new Promise(resolve=>setTimeout(resolve,0)).then(()=>checkPrint(job));
}
function filmTrack(job,codec,options){
 const line={frames:[],desc:null};
 const enc=new codec({
    output(chunk,meta){
       if(job.cancel)return;
       const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);
       const desc=meta?.decoderConfig?.description;
       if(desc){
          const raw=ArrayBuffer.isView(desc)?new Uint8Array(desc.buffer,desc.byteOffset,desc.byteLength):new Uint8Array(desc);
          if(line.desc&&(raw.length!==line.desc.length||raw.some((b,i)=>b!==line.desc[i]))){
             job.error=Error('The system changed codec during export');return;
          }
          line.desc=raw.slice();
       }
       line.frames.push({bytes,stamp:chunk.timestamp,key:chunk.type==='key'});
    },error(e){job.error=e;}
 });
 try{enc.configure(options);}catch(e){if(enc.state!=='closed')enc.close();throw e;}
 return {enc,line};
}
async function queueSound(job,buffer,codec){
 const {enc,line}=filmTrack(job,AudioEncoder,codec);
 try{
    const l=buffer.getChannelData(0),r=buffer.getChannelData(1);
    for(let i=0;i<buffer.length;i+=8192){
       checkPrint(job);
       const len=Math.min(8192,buffer.length-i),data=new Float32Array(2*len);
       data.set(l.subarray(i,i+len));data.set(r.subarray(i,i+len),len);
       const a=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:len,numberOfChannels:2,
          data,timestamp:Math.round(i*1e6/48000)});
       try{enc.encode(a);}finally{a.close();}
       if(enc.encodeQueueSize>11||i%131072===0)await printBreath(job);
    }
    await enc.flush();
    checkPrint(job);
    line.delay=await findSoundDelay(line,buffer,codec);
    return line;
 }finally{if(enc.state!=='closed')enc.close();}
}
function exposeFrame(d,t){
 const snap=filmSample(d,t,false);
 stormPicture(snap.q,snap.lens);
 return snap;
}
function filmSizeOn(width,height){
 fitSurface(renderer,viewSize,width,height,1);
 camera.clearViewOffset();camera.aspect=width/height;camera.updateProjectionMatrix();
}
function filmSizeOff(d){
 d.printing=false;d.repaint=d.dirty=true;d.forecast=null;d.future=null;
 if(mode!=='cinema'||d!==filmRoom)return;
 filmLayout();fit();cinemaFrame(0);Q.skip=25;
}
function filmWordmark(g,sample,width,height){
 const line=squallCaption(sample.part,sample.time);
 if(!line)return;
 g.save();
 const h=height,w=width,fade=g.createLinearGradient(0,h*.77,0,h);
 fade.addColorStop(0,'#07152600');fade.addColorStop(.75,'#091a2d9c');fade.addColorStop(1,'#0a132aaf');
 g.fillStyle=fade;g.fillRect(0,h*.77,w,h*.23);
 g.font='italic 600 '+Math.round(h*.057)+'px Book,Georgia,serif';
 g.textAlign='center';g.shadowColor='#102030';g.shadowBlur=h*.012;g.fillStyle='#fff6de';
 g.fillText(line,w*.5,h*.918,w*.9);g.restore();
}
async function queueFrames(job,d,plan,codec,progress){
 const keyCuts=d.rack.current.cuts.map(a=>Math.ceil((a.tick-plan.min)*plan.rate/120));
 d.forecast=null;
 return queueRenderedFrames(job,plan,codec,progress,keyCuts,(g,t)=>{
    const snap=exposeFrame(d,t);
    g.drawImage(canvas,0,0,plan.width,plan.height);
    filmWordmark(g,snap,plan.width,plan.height);
 });
}
async function queueRenderedFrames(job,plan,codec,progress,keyCuts,paintFrame){
 const {width,height,min,max,rate,frames}=plan;
 const {enc,line}=filmTrack(job,VideoEncoder,codec);
 const work=document.createElement('canvas');
 work.width=width;work.height=height;
 const g=work.getContext('2d',{alpha:false});
 const stride=120/rate;
 let paint=performance.now();
 try{
    filmSizeOn(width,height);
    for(let i=0;i<frames;i++){
       checkPrint(job);
       const t=Math.min(max,min+i*stride);
       paintFrame(g,t,i);
       const timestamp=Math.round(i*1e6/rate);
       const vf=new VideoFrame(work,{timestamp,duration:Math.round((i+1)*1e6/rate)-timestamp});
       try{enc.encode(vf,{keyFrame:i%(2*rate)===0||keyCuts.includes(i)});}finally{vf.close();}
       if(performance.now()-paint>72||enc.encodeQueueSize>5||i+1===frames){
          progress(i+1,frames);
          await printBreath(job);
          while(enc.encodeQueueSize>7)await printBreath(job);
          paint=performance.now();
       }
    }
    await enc.flush();
    checkPrint(job);
    if(line.frames.length!==frames)throw Error('A frame was dropped');
    return line;
 }finally{
    work.width=work.height=1;
    if(enc.state!=='closed')enc.close();
 }
}
function planPrint(d,size){
 const {min,max}=filmRange(d);
 const frames=Math.max(1,Math.ceil((max-min)*size.rate/120));
 const tape=packFilm(d.book,d.rack.current,filmAt(d));
 return {...size,min,max,frames,tape,samples:Math.round(frames*48000/size.rate)};
}
async function recordCinema(d,job,size,voice,progress){
 const plan=planPrint(d,size);
 const options=await filmOptions(size);
 if(!options?.video||voice&&!options.audio)throw Error('Encoder unavailable');
 checkPrint(job);
 await document.fonts.ready;
 checkPrint(job);
 const frameRoom={...d,nextForecast:0,forecast:null,future:null};
 let audio=null;
 try{
    if(voice){
       progress(0,plan.frames);
       const mix=await filmMix(job,d,plan.min,plan.max,plan.samples);
       audio=await queueSound(job,mix,options.audio);
    }
    checkPrint(job);
    d.printing=true;
    const video=await queueFrames(job,frameRoom,plan,options.video,progress);
    checkPrint(job);
    const blob=movieBlob(video,audio,plan);
    if(!readMovieNegative(new Uint8Array(await blob.slice(0,moviePrefix).arrayBuffer())))throw Error('Missing playable cut');
    return blob;
 }finally{filmSizeOff(d);}
}

async function findSoundDelay(sound,buffer,codec){
 const frames=sound.frames;
 if(!frames.length)return 0;
 const room=frames.length*1024-buffer.length;
 const stamp=clamp(Math.round(-frames[0].stamp*.048),0,Math.max(0,room));
 const surplus=frames.length-Math.ceil(buffer.length/1024);
 const usual=stamp||(surplus>=3?2112:surplus>=1?1024:0);
 if(!window.AudioDecoder||!window.EncodedAudioChunk||room<1)return usual;
 const pieces=[];
 let decoder,failed=false;
 try{
    decoder=new AudioDecoder({
       output(a){
          try{
             const data=new Float32Array(a.numberOfFrames);
             a.copyTo(data,{planeIndex:0,format:'f32-planar'});
             pieces.push(data);
          }catch{failed=true;}finally{a.close();}
       },error(){failed=true;}
    });
    decoder.configure({codec:codec.codec,numberOfChannels:2,sampleRate:48000,
       description:sound.desc?.length?sound.desc:Uint8Array.of(0x11,0x90)});
    for(const f of frames.slice(0,17))decoder.decode(new EncodedAudioChunk({type:'key',timestamp:f.stamp,data:f.bytes}));
    await decoder.flush();
    if(failed||!pieces.length)return usual;
    const decoded=new Float32Array(pieces.reduce((n,a)=>n+a.length,0));
    let at=0;
    for(const a of pieces){decoded.set(a,at);at+=a.length;}
    const measured=primingDelay(buffer.getChannelData(0),decoded,room);
    return measured??usual;
 }catch{return usual;}
 finally{if(decoder&&decoder.state!=='closed')decoder.close();}
}
