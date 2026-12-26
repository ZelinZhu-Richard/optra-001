/* The film and live screening set the same type over the same shots.
   These captions are a letter to Tuck, one line for each turn. */
function minuteInscription(g,d,w,h,film=false){
 const i=d.view,r=d.reel,s=(r.at-i*MIN_CUT)*STEP,home=i===8;
 const fade=home?ss(.24,.86,s)*(film?1-ss(3.67,4,s):1):
    ss(i?.39:.08,i?1.03:.67,s)*(1-ss(4.81,5.61,s));
 const on=home||r.hands[i]!==MIN_AUTO&&s>5.57;
 if(fade===0&&!on)return;
 const portrait=w<h*.945,edge=Math.min(w*.063,h*.081);
 const scale=portrait?w/914:Math.min(h/1080,w/1580);
 const x=portrait?w/2:edge,y=h-(portrait?1.82:1.35)*edge;
 const k=home?1:Math.max(fade,.71*ss(5.57,6.02,s)*(1-ss(6.52,6.94,s)));
 g.save();
 const shade=g.createLinearGradient(0,h*.61,0,h);
 shade.addColorStop(0,'#05142300');shade.addColorStop(.68,'#06182793');shade.addColorStop(1,'#081727c6');
 g.globalAlpha=k;g.fillStyle=shade;g.fillRect(0,h*.61,w,h*.39);
 g.globalAlpha=fade;
 g.shadowColor='#071729ae';g.shadowBlur=scale*9;g.shadowOffsetY=scale*3;
 g.textAlign=portrait?'center':'left';
 const top=home?'DECKLE   /   THE LAST LIGHT  ·  THE MINUTE MAIL':
    '0'+(i+1)+'     /     '+minuteActs[i].place.toUpperCase();
 const ink=minuteLetter[i];
 g.fillStyle='#ffdf9b';
 g.font='700 '+scale*(portrait?25:23)+'px Body,sans-serif';
 if(!home){
    const letter=Array.from(top).join(' ');
    g.fillText(letter,x,y-78*scale,w-2*edge);
 }
 g.fillStyle='#fff5db';
 g.font='italic 600 '+scale*(portrait?61:69)+'px Book,Georgia,serif';
 if(!home){
    const rise=CALM?0:scale*16*(1-ss(.34,1.62,s));
    if(portrait&&g.measureText(ink).width>w-2*edge){
       const mid=Math.round(ink.length*.42),space=ink.indexOf(' ',mid);
       g.fillText(ink.slice(0,space),x,y+rise,w-2*edge);
       g.fillText(ink.slice(space+1),x,y+rise+66*scale,w-2*edge);
    }else g.fillText(ink,x,y+rise,w-2*edge);
 }else{
    g.textAlign='center';
    const base=h-Math.max(h*.057,66*scale);
    g.font='600 '+scale*(portrait?144:115)+'px Deck,Georgia,serif';
    g.fillText('Deckle',w/2,base-109*scale,w-edge*2);
    g.font='700 '+scale*(portrait?25:21)+'px Body,sans-serif';g.fillStyle='#ffdd99';
    g.fillText('T H E    L A S T    L I G H T',w/2,base-61*scale);
    g.font='italic 600 '+scale*42+'px Book,Georgia,serif';g.fillStyle='#fff5dc';
    g.fillText(ink,w/2,base,w-2*edge);
 }
 if(on&&!home&&s>5.78){
    const win=minuteResult(r)===2;
    g.globalAlpha=ss(5.81,6.07,s)*(1-ss(6.52,6.89,s));
    g.font='600 '+scale*42+'px Book,Georgia,serif';
    g.fillStyle=win?'#ffe09f':'#fff4d1';
    g.fillText(win?minuteActs[i].success:minuteRead(r.m),x,y,w-edge*2);
 }
 g.restore();
}
function minuteVerse(d,active){
 const screen=$('minuteVerse');
 if(screen.hidden===active)screen.hidden=!active;
 if(!active)return;
 const w=Math.round(innerWidth*Math.min(devicePixelRatio,2)),h=Math.round(innerHeight*Math.min(devicePixelRatio,2));
 if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h;}
 const g=screen.getContext('2d');g.clearRect(0,0,w,h);
 minuteInscription(g,d,w,h,false);
 if(d.caption!==d.view)screen.setAttribute('aria-label',minuteLetter[d.caption=d.view]);
}
function minuteFilmFrame(d,g,t,plan){
 minutePicture(d,t,true);
 const {width:w,height:h}=plan;
 g.drawImage(canvas,0,0,w,h);
 minuteInscription(g,d,w,h,true);
 const fade=Math.max(1-ss(0,43,t),ss(MIN_END-59,MIN_END,t));
 if(fade>0){
    g.fillStyle='rgba(9,21,32,'+fade+')';g.fillRect(0,0,w,h);
 }
}
async function minuteMix(job,plan){
 const mix=printStudio(plan.samples,1225,true,true);
 const notes=minuteScope('postcard',()=>minuteNotes(plan));
 onSoundStage(mix,()=>{
    for(const {at,i,k,what} of notes){
       mix.now=at*STEP;
       if(what==='beat'){minuteBeat(i,k);minuteAir(i,k);}
       else minuteHit(i,what);
    }
 });
 checkPrint(job);
 const sound=await mix.ctx.startRendering();
 checkPrint(job);masterFilm(sound.getChannelData(0),sound.getChannelData(1));
 return sound;
}
async function recordMinute(job,size,settings,progress){
 const d=job.room,prev=d.reel;
 const plan=minutePlan(prev.hands,prev.at,size);
 checkPrint(job);
 await document.fonts.ready;checkPrint(job);
 if(!settings?.video)throw Error('Encoder unavailable');
 // The renderer has one active island. Carry the receipt, then rebuild
 // the live frame after mixing, cancellation or a lost encoder.
 const before=prev.at;
 d.printing=true;d.reel=minuteStrip(plan.hands);d.view=-1;
 d.fold.clear();prev.m=null;
 try{
    let audio=null;
    if(settings.audio){
       progress(0,plan.frames);
       const sound=await minuteMix(job,plan);
       audio=await queueSound(job,sound,settings.audio);
    }
    checkPrint(job);
    const video=await queueRenderedFrames(job,plan,settings.video,progress,plan.keyCuts,(g,t)=>minuteFilmFrame(d,g,t,plan));
    checkPrint(job);
    const file=movieBlob(video,audio,plan);
    const {minute}=await openDeckleMedia(file);
    checkPrint(job);
    if(!minute||minute.shutter!==before||minute.hands.some((v,i)=>v!==plan.hands[i]))throw Error('Missing minute');
    return file;
 }finally{
    d.printing=false;d.reel=prev;d.view=-1;d.fold.clear();d.dirty=true;
    if(d===minuteDesk&&mode==='minute'&&!noPicture){
       fit();minutePicture(d,before);minuteUI(d);Q.skip=24;
    }
 }
}
