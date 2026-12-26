/* A single take. The clock starts on the flat map, then tilts down
   through the actual run and pulls out over the traced letter. Keep
   the run independent of the camera so the recipient can race it. */
const turnLead=744,turnCoda=804;
function planTurnPrint(run,size){
 const min=-turnLead,max=run.q.tick+turnCoda;
 const frames=Math.ceil((max-min)*size.rate/120);
 return {...size,min,max,frames,tape:sealTurn(run),samples:Math.round(frames*48000/size.rate)};
}
function takePosition(run,tick,aspect){
 const intro=tick<0,end=tick>=run.q.tick;
 const part=intro?'enter':end?'return':'fly';
 const age=(tick-(intro?-turnLead:end?run.q.tick:0))*TURN_TICK;
 const q=readTurn(run,tick);
 const shot={part,run,q,age,t:tick*TURN_TICK,at:intro?0:run.q.time,startAt:0,guide:false};
 const view=turnCamera(shot,aspect,true);
 // Start drifting before the stamps come into view. A slight horizontal
 // offset lets us look past the shoulder as Marble changes sides.
 view.run=run;view.fine=true;
 view.pan=CALM||part!=='fly'?0:Math.sin(.0093*q.s)*.932*
    ss(0,105,q.s)*(1-ss(TURN_LENGTH-135,TURN_LENGTH,q.s));
 view.guide=false;
 if(end){
    // Lift the orbit clear of the credit and keep both fins in frame.
    const fade=ss(3.52,5.29,age);
    view.radius*=1+.141*fade;
    view.shiftY=.153*fade;
 }
 return {q,shot,view};
}
function letterCredit(g,w,h,t,duration,run){
 const fade=Math.min(ss(0,.74,t),ss(0,.77,duration-t));
 const head=ss(0,.681,t)*(1-ss(2.21,3.14,t));
 const tail=ss(duration-3.341,duration-1.74,t);
 g.save();
 if(head>0||tail>0){
    const top=head>0,alpha=top?head:tail;
    const band=g.createLinearGradient(0,h*.676,0,h);
    band.addColorStop(0,'#08142800');band.addColorStop(1,'#081428db');
    g.globalAlpha=alpha;g.fillStyle=band;g.fillRect(0,h*.676,w,h*.324);
    g.textAlign='center';g.shadowBlur=.014*h;g.shadowColor='#0d1a2d';
    g.fillStyle='#fff2cd';g.font='600 '+Math.round(h*.079)+'px Deck,Georgia,serif';
    g.fillText(top?'Deckle':run.q.both===6?'Marble’s reply':'Homeward',w*.5,h*.853);
    g.fillStyle='#ffe6ae';g.font='600 '+Math.round(h*.023)+'px Body,sans-serif';
    g.letterSpacing=top?Math.round(h*.005)+'px':'1px';
    g.fillText(top?'THE ENDLESS LETTER':turnByline(run.q),w*.5,h*.916);
    g.shadowBlur=0;
 }
 if(fade<1){
    g.globalAlpha=1-fade;g.fillStyle='#081526';g.fillRect(0,0,w,h);
 }
 g.restore();
}
function letterFrame(r,g,tick,plan){
 const {width:w,height:h,min,rate,frames}=plan;
 const {q,view}=takePosition(r.run,tick,w/h);
 paintTurnFrame(r.stage,q,tick*TURN_TICK,{...view,width:w,height:h});
 g.drawImage(canvas,0,0,w,h);
 letterCredit(g,w,h,(tick-min)*TURN_TICK,frames/rate,r.run);
}
function turnCoverInk(c,run){
 const g=c.getContext('2d'),w=c.width,h=c.height;
 const fade=g.createLinearGradient(0,h*.526,0,h);
 fade.addColorStop(0,'#11182800');fade.addColorStop(1,'#0b192aeb');
 g.fillStyle=fade;g.fillRect(0,0,w,h);
 g.textAlign='left';g.shadowColor='#142132';g.shadowBlur=.011*w;
 g.fillStyle='#ffda85';g.font='700 '+Math.round(h*.025)+'px Body,sans-serif';
 g.letterSpacing=Math.round(.0053*w)+'px';
 g.fillText('DECKLE',.054*w,.779*h);
 g.letterSpacing='-1px';g.fillStyle='#fff2cd';
 g.font='600 '+Math.round(h*.091)+'px Deck,Georgia,serif';
 g.fillText('The Endless Letter',.05*w,.894*h,.62*w);
 g.textAlign='right';g.letterSpacing='1px';
 g.fillStyle='#ffda85';g.font='600 '+Math.round(h*.035)+'px Body,sans-serif';
 g.fillText(turnTime(run.q.time),.944*w,.843*h);
 g.fillStyle='#ffedc9';g.font='600 '+Math.round(h*.022)+'px Body,sans-serif';
 g.fillText(twinRules[run.q.level].title+'    ·    '+run.q.both+' / 6 pairs',.944*w,.894*h);
 g.shadowBlur=0;
}
async function turnPoster(r,tape){
 const run=r.run,frame=matchTrace(run,1772);
 const shot={stage:r.stage,run,part:'fly',q:readTurn(run,frame.tick)};
 const picture=turnPlateCanvas(shot,1920,1080,{guide:false});
 turnCoverInk(picture,run);
 const png=await new Promise(f=>picture.toBlob(f,'image/png'));
 if(!png)throw Error('No image');
 const bytes=stampPng(new Uint8Array(await png.arrayBuffer()),tape);
 if(!readPaperPng(bytes,turnFileMax,readTurnMedia))throw Error('No flight');
 return new Blob([bytes],{type:'image/png'});
}
async function turnTrack(job,r,plan){
 const {min,max,samples}=plan,run=r.run;
 const mix=printStudio(samples,run.q.seed,true);
 const state={part:'enter',q:readTurn(run,0),beat:0,age:0,boosted:0,bound:0};
 for(let tick=min;tick<max;){
    checkPrint(job);
    const stop=Math.min(tick+960,max);
    onSoundStage(mix,()=>{
       while(tick<stop){
          const q=state.q;
          mix.now=(tick-min)/120;
          if(tick>q.tick&&!twinDone(q))turnTick(q,run.words[q.tick]);
          state.part=tick<0?'enter':twinDone(q)?'return':'fly';
          state.age=tick<0?mix.now:twinDone(q)?(tick-run.q.tick)/120:q.time;
          if(!(tick%6)||q.next!==state.bound||q.spent!==state.boosted){
             turnAudio(state,.05);
          }
          tick++;
       }
    });
    if(tick<max)await printBreath(job);
 }
 checkPrint(job);
 const buffer=await mix.ctx.startRendering();
 checkPrint(job);
 masterFilm(buffer.getChannelData(0),buffer.getChannelData(1));
 return buffer;
}
async function recordTurn(r,job,size,voice,progress){
 const plan=planTurnPrint(r.run,size),options=await filmOptions(size);
 if(!options?.video||voice&&!options.audio)throw Error('Encoder unavailable');
 checkPrint(job);
 await document.fonts.ready;
 checkPrint(job);
 let audio=null;
 try{
    r.printing=true;
    if(voice){
       progress(0,plan.frames);
       const mix=await turnTrack(job,r,plan);
       audio=await queueSound(job,mix,options.audio);
    }
    checkPrint(job);
    const video=await queueRenderedFrames(job,plan,options.video,progress,[],(g,t)=>letterFrame(r,g,t,plan));
    checkPrint(job);
    const blob=movieBlob(video,audio,plan);
    const prefix=new Uint8Array(await blob.slice(0,moviePrefix).arrayBuffer());
    const tape=readMovieNegative(prefix,readTurnMedia);
    if(!tape||tape.q.tick!==r.run.q.tick||tape.q.score!==r.run.q.score)throw Error('Missing flight');
    return blob;
 }finally{
    r.printing=false;r.dirty=true;
    if(mode==='loop'&&r===ribbonRide)fit();
    Q.skip=25;
 }
}
