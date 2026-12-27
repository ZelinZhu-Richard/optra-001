/* Each flight can travel in either a picture or a movie. Both carry
   the same bounded packet, including the frame the sender chose. */
function planCardFilm(a,size){
 const max=a.act.length,frames=Math.ceil(max*size.rate/120);
 return {...size,min:0,max,frames,shutter:a.tick,tape:packCard(a.index,a.words,a.tick),samples:Math.round(frames*48000/size.rate)};
}
function cardFilmVoice(a,d){
 const q=a.score,s=skiff,wing=paperBird.flight,glide=P.state==='glide';
 const flight=wing?wing.speed:Math.hypot(P.vx-P.air.x,P.vy-P.air.y,P.vz-P.air.z);
 const loc=wing?wing.y:P.y;
 if(trip.firstPost){
    const gates=trip.classRun;
    hillAscent(STEP);
    if(gates?.hit&&gates.hit!==d.gold)classChime(gates);
    d.gold=gates?.hit||0;
 }else if(d.beat!==q.hit&&q.stamps){
    if(trip.swallow&&trip.swoop)soundSwoop(trip.swoop,q.stamps===3);
    else{
       const over=q.stamps===3;
       if(over)noise(.48,.146,'bandpass',451,2846,.91);
       paperVoice(5,5+q.stamps,.015,1.35,.073,.24);
       if(over){paperVoice(1,11,.17,2.01,.053,-.38);paperVoice(0,7,.214,1.94,.072,.34);}
    }
 }
 d.beat=q.hit;
 if(d.state!==P.state&&glide)noise(.225,.21,'bandpass',412,2903,.69);
 if(a.index===3&&lineRide.mask!==d.mask&&lineRide.mask){
    noise(.257,.13,'bandpass',758,3501,.76);paperVoice(2,4+(q.linked||1)*2,.05,1.1,.089,-.2);
 }
 if(a.index===1&&P.match>0&&!d.match)noise(.37,.165,'highpass',3560,1300,.63);
 if(a.index===2&&d.rolling!==s.catching)noise(.37,.139,'highpass',2398,558,.59);
 d.rolling=s.catching;d.state=P.state;d.mask=lineRide.mask;d.match=P.match>0;
 if(a.tick%6)return;
 setLoop('wind',.079+SKY.u*.009+ss(0,36,flight)*.107,263+SKY.u*42+SKY.gust*140);
 setLoop('hiss',.007+.064*ss(3,27,flight),881+Math.min(3630,66*flight));
 setLoop('sea',.092*(1-ss(2,28,loc))*(.93+.24*Math.sin(clock*1.4)));
 setLoop('roar',.124*ss(0,19,P.air.fire||0));
 if(trip.swallow)soundLeaf(glide?letter.sheet:null,1.28);
}
async function mixCardFilm(job,a,plan){
 const hill=a.act.id==='hill';
 const old={...hillSong},delay=tuneT;
 if(hill)Object.assign(hillSong,{ascend:-1,rest:0,bus:null});
 try{
    return await mixPaperRoute(job,a,plan,hill);
 }finally{
    if(hill){
       Object.assign(hillSong,old);
       tuneT=delay;
    }
 }
}
async function mixPaperRoute(job,a,plan,hill){
 const mix=printStudio(plan.samples,1225,true,true),state={};
 if(hill)mix.weather=makeWeather('2026-12-27');
 const phrase=tuneI;
 try{
    onSoundStage(mix,()=>{tuneI=a.index;playPhrase(false);});
 }finally{tuneI=phrase;}
 while(a.tick<plan.max){
    checkPrint(job);
    const stop=Math.min(a.tick+240,plan.max);
    onSoundStage(mix,()=>quietSteps(()=>{
       while(a.tick<stop){
          mix.now=(a.tick-plan.min)/120;
          a.advance();
          cardFilmVoice(a,state);
       }
    }));
    if(a.tick<plan.max)await printBreath(job);
 }
 checkPrint(job);
 const buffer=await mix.ctx.startRendering();
 checkPrint(job);
 masterFilm(buffer.getChannelData(0),buffer.getChannelData(1));
 return buffer;
}
function cardFilmCaption(g,a,plan,t){
 const time=(t-plan.min)/120,remaining=(plan.max-t)/120;
 const first=time<2.9,alpha=first?ss(0,.43,time)*(1-ss(1.92,2.88,time)):1-ss(1.62,2.36,remaining);
 if(!alpha)return;
 const w=plan.width,h=plan.height;
 g.save();g.globalAlpha=alpha;
 const shadow=g.createLinearGradient(0,h*.58,0,h);
 shadow.addColorStop(0,'#10233a00');shadow.addColorStop(1,'#051a30cf');
 g.fillStyle=shadow;g.fillRect(0,h*.58,w,h*.42);
 const x=w*.054,y=h*.891;
 g.shadowColor='#1122338a';g.shadowBlur=h*.008;
 g.fillStyle='#fff6dc';g.textAlign='left';
 g.font='italic 600 '+h*.079+'px Book,Georgia,serif';
 g.fillText(first?a.act.name:'Play this film in Deckle',x,y,w*.82);
 g.fillStyle='#ffdc9f';g.font='700 '+h*.023+'px Body,sans-serif';
 g.fillText(first?'D E C K L E     /     0'+(a.index+1)+'     ·     '+a.act.place.toUpperCase():'D E C K L E     /     T H E    L A S T    L I G H T',x+2,y-h*.092,w*.69);
 for(let i=0;i<3;i++){
    g.save();g.translate(w*(.903+.021*i),y-h*.023);g.rotate(Math.PI/4);
    const k=h*.017;g.strokeStyle='#fff0c8';g.lineWidth=h*.0022;
    if(i<a.score.stamps)g.fillRect(-k/2,-k/2,k,k);
    else g.strokeRect(-k/2,-k/2,k,k);
    g.restore();
 }
 g.restore();
}
function exposeCard(a,t){
 const was=a.tick,stamp=journal.swoops.best,seals=journal.firstClass.best;
 if(t<was||t-was>12){quietSteps(()=>a.seek(t));syncCardPose();}
 else quietSteps(()=>{while(a.tick<t)a.advance();});
 const dt=t>=was&&t-was<=12?(t-was)/120:0;
 cardShot(a);
 if(Math.floor(t/12)!==Math.floor(was/12))onSim(.1);
 if(trip.swallow||trip.firstPost){
    if(trip.firstPost&&[3,5].some(n=>seals<n&&journal.firstClass.best>=n)||
       stamp<3&&journal.swoops.best>=3)printPage();
    else if(inked!==STAT.track.length)inkPage();
 }
 liveT=clock-dt;draw(dt);
}
async function recordCard(job,size,options,progress){
 const a=job.room,plan=planCardFilm(a,size);
 const d=cardDesk,startTime=liveT;
 checkPrint(job);d.rendering=true;
 let back;
 try{
    await document.fonts.ready;checkPrint(job);
    quietSteps(()=>{back=a.borrow();});
    let audio=null;
    if(options.audio){
       progress(0,plan.frames);
       const mix=await mixCardFilm(job,a,plan);
       audio=await queueSound(job,mix,options.audio);
    }
    checkPrint(job);
    quietSteps(()=>a.seek(0));
    syncCardPose();
    const video=await queueRenderedFrames(job,plan,options.video,progress,[],(g,t)=>{
       exposeCard(a,t);g.drawImage(canvas,0,0,plan.width,plan.height);
       cardFilmCaption(g,a,plan,t);
    });
    checkPrint(job);
    const blob=movieBlob(video,audio,plan);
    const loaded=await openDeckleMedia(blob);
    const slip=loaded.card;
    if(!slip||slip.index!==a.index||slip.words.length!==a.words.length||
       slip.words.some((x,i)=>x!==a.words[i])||slip.shutter!==plan.shutter)throw Error('Missing controls');
    checkPrint(job);
    return blob;
 }finally{
    d.rendering=false;
    if(mode==='postcard'&&d.reel===a){
       back?.();liveT=startTime;
       syncCardPose();fit();cardFrame(0);Q.skip=24;
    }
 }
}

const shortFilm={job:null,options:null,url:null,size:null};
const albumHint='Open an original Deckle PNG or MP4 to replay it from the same frame. Keep the file intact when sharing.';
function clearShortFilm(){
 const f=shortFilm,v=$('albumPreview');
 if(f.job)f.job.cancel=true;
 f.options=f.size=null;
 if(f.url){
    v.pause();v.removeAttribute('src');v.removeAttribute('poster');v.load();
    const u=f.url;f.url=null;
    setTimeout(()=>URL.revokeObjectURL(u),30000);
 }
 for(const id of ['albumPreview','albumMeter','albumFilm'])show(id,false);
 setText('albumFilm','Make MP4');setText('albumHelp',albumHint);
}
async function offerShortFilm(id){
 const f=shortFilm;
 for(const size of [printSizes[1],printSizes[0]]){
    const c=await filmOptions(size);
    if(id!==albumJob)return;
    if(!c?.video)continue;
    f.options={...c,audio:muted?null:c.audio};f.size=size;
    const h=size.height+'p '+(f.options.audio?'with sound. ':muted?'without sound while muted. ':'without sound in this browser. ');
    setText('albumHelp','MP4 saves the whole flight at '+h+albumHint);
    show('albumFilm',true);
    return;
 }
 if(id===albumJob)setText('albumHelp','This browser can save a playable PNG. '+albumHint);
}
function closeShortFilm(){
 if(shortFilm.job){
    shortFilm.job.leave=shortFilm.job.cancel=true;
    setText('printLine','Stopping the movie…');
 }else $('printDesk').close();
}
function saveShortFilm(){
 const b=document.createElement('a'),a=cardDesk.reel;
 b.href=shortFilm.url;b.download='Deckle-'+a.act.id+'-'+a.tick+'.mp4';
 document.body.append(b);b.click();b.remove();
 setText('printLine','Look for '+b.download+' in your downloads.');
}
function filmBusy(busy){
 const b=$('albumFilm');
 setText('albumFilm',busy?'Cancel':shortFilm.url?'Save MP4':'Make MP4');
 b.classList.toggle('busy',busy);
 $('printOpen').disabled=$('printShare').disabled=busy;
 show('albumMeter',busy);
}
$('albumFilm').onclick=async()=>{
 const f=shortFilm;
 if(f.url){saveShortFilm();return;}
 if(f.job){
    f.job.cancel=true;setText('printLine','Stopping the movie…');return;
 }
 if(!albumData||!f.options||!$('printDesk').open)return;
 const n=albumJob,job=f.job={room:cardDesk.reel,cancel:false,card:true};
 filmBusy(true);
 const meter=$('albumMeter');
 meter.value=0;setText('printLine','Preparing the flight…');
 const progress=(i,total)=>{
    if(job.cancel||n!==albumJob)return;
    meter.value=i/total;
    setText('printLine',i===0?'Mixing island sounds…':i===total?'Folding the controls into the movie…':
       'Making the movie  ·  '+Math.round(100*i/total)+'%');
 };
 try{
    const file=await recordCard(job,f.size,f.options,progress);
    if(job.cancel||n!==albumJob)return;
    const v=$('albumPreview');
    if(albumUrl)v.poster=albumUrl;
    v.src=f.url=URL.createObjectURL(file);
    show('printPhoto',false);show('albumPreview',true);
    setText('printLine','Playable MP4  ·  '+f.size.height+'p  ·  '+(file.size/1e6).toFixed(1)+' MB');
    setText('albumHelp',albumHint);
 }catch{
    if(n===albumJob)setText('printLine',job.cancel?'Movie stopped. Your flight is unchanged.':
       'This browser couldn’t make the movie. You can try again or save the playable PNG.');
 }finally{
    if(f.job===job)f.job=null;
    filmBusy(false);
    if(job.leave&&n===albumJob)$('printDesk').close();
 }
};
