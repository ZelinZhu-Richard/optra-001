/* Export happens entirely on the device. Keep the original editing
   decision list with both the movie and its cover. */
let printDesk=null;
function releasePrint(s){
 if(!s)return;
 for(const url of [s.movie,s.cover]){
    if(url)setTimeout(()=>URL.revokeObjectURL(url),24000);
 }
}
function closePrint(){
 const s=printDesk;
 if(!s)return;
 if(s.d.job)s.d.job.cancel=true;
 $('proofPlayer').pause();$('proofPlayer').removeAttribute('src');$('proofPlayer').load();
 $('filmPoster').removeAttribute('src');
 releasePrint(s);printDesk=null;
 if(s.turn&&ribbonRide===s.d){
    s.d.dirty=true;pace.mode='';
 }
}
function dismissPrint(){
 const s=printDesk;if(s?.d.job)s.d.job.cancel=true;
 $('filmExchange').close();
}
function selectPrint(kind){
 const s=printDesk;if(!s||s.d.job)return;
 const video=kind==='mp4',index=+$('filmPreset').value;
 const options=s.support[index],canSound=!!options?.audio;
 const done=video&&s.movie;
 s.kind=kind;
 $('asMovie').setAttribute('aria-pressed',String(video));
 $('asCover').setAttribute('aria-pressed',String(!video));
 show('movieOptions',video);show('cancelMovie',false);
 show('filmFormats',!done);show('newPrint',!!done);
 show('filmProgress',false);
 show('filmPoster',!done&&!!s.cover);show('proofPlayer',!!done&&!s.broken);
 $('filmVoices').disabled=!canSound;
 $('filmVoices').setAttribute('aria-pressed',String(canSound&&s.sound));
 setText('filmVoices',canSound?s.sound?'Stereo on':'Stereo off':'Video only');
 $('printNow').disabled=video?!options:!s.cover;
 setText('printNow',done?'Save MP4':video?'Make MP4':'Save PNG');
 const note=s.turn?s.tape.length.toLocaleString()+' bytes carry both laps.':`${s.tape.length.toLocaleString()} bytes hold the flight and ${s.d.rack.current.cuts.length} camera shot${s.d.rack.current.cuts.length===1?'':'s'}.`;
 let detail;
 if(done){
    detail=`${(s.size/1e6).toFixed(1)} MB  ·  ${s.frames} frames  ·  ${s.voice?'Stereo':'Silent'}`;
 }else if(video&&s.turn){
    const plan=planTurnPrint(s.d.run,printSizes[index]);
    detail=filmTime(plan.frames*120/plan.rate,true)+'  ·  One continuous shot · Both laps';
 }else if(video){
    const plan=planPrint(s.d,printSizes[index]);
    const full=plan.min<0;
    detail=`${filmTime(plan.frames*120/plan.rate,true)}  ·  ${full?'Includes the opening'+(s.d.last.won?' and ending':''):'Selected clip'}`;
 }else detail='1920 × 1080   ·   '+note;
 setText('filmDetail',detail);
 setText('printStatus',done?'Drop this MP4 onto the Deckle title screen to play it.':video?
    (s.turn?'Drop the original film onto the title screen to race this route.':'Even a short clip carries the complete playable flight.'):
    (s.support.some(Boolean)?'':'MP4 encoding unavailable here. ')+'Keep the original PNG. A screenshot loses the flight.');
}
async function openPrint(){
 const turn=mode==='loop',d=turn?ribbonRide:filmRoom;
 if(!d||d.job||printDesk)return;
 if(turn){
    if(!d.run||!twinDone(d.run.q)||d.part!=='end')return;
    silenceWeather();
 }else{
    if(mode!=='cinema')return;
    holdCinema();finishDraft(d);
 }
 setText('printSource',turn?'The Endless Letter':'The Cutting Room');
 setText('filmShareName',turn?'Share your flight':'Share your film');
 const s=printDesk={d,turn,kind:'mp4',sound:true,movie:null,cover:null,support:[],
    tape:turn?sealTurn(d.run):packFilm(d.book,d.rack.current,filmAt(d))};
 for(const k of ['filmPoster','proofPlayer','newPrint','filmFormats','printNow','cancelMovie'])show(k,false);
 $('filmMeter').removeAttribute('value');
 show('filmProgress',true);setText('filmCount','Preparing a cover…');
 const hosted=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[::1\])/.test(location.hostname);
 show('copyFilm',hosted&&s.tape.length<4350);
 setText('printStatus','');setText('filmDetail','');
 $('filmExchange').showModal();
 try{
    await document.fonts.ready;
    if(s!==printDesk)return;
    const [cover,options]=await Promise.all([turn?turnPoster(d,s.tape):printNegative(d),Promise.all(printSizes.map(filmOptions))]);
    if(s!==printDesk)return;
    s.cover=URL.createObjectURL(cover);s.support=options;
    $('filmPoster').src=s.cover;
    const menu=$('filmPreset');
    for(let i=0;i<options.length;i++)menu.options[i].disabled=!options[i];
    if(!options[+menu.value])menu.selectedIndex=Math.max(0,options.findIndex(Boolean));
    $('asMovie').disabled=!options.some(Boolean);
    show('printNow',true);
    selectPrint(options.some(Boolean)?'mp4':'png');
 }catch{
    if(s!==printDesk)return;
    show('filmProgress',false);
    setText('printStatus','The cover could not be printed. Close this window and try another frame.');
 }
}
function savePrint(s){
 const link=document.createElement('a');
 link.href=s.kind==='mp4'?s.movie:s.cover;
 const file=s.turn?'Endless-Letter-'+s.d.run.q.seed:'Threadstorm-'+filmAt(s.d);
 link.download='Deckle-'+file+'.'+s.kind;
 document.body.append(link);link.click();link.remove();
 setText('printStatus','Look for '+link.download+' in your downloads.');
}
async function startPrint(){
 const s=printDesk;if(!s||s.d.job)return;
 if(s.kind==='png'||s.movie){savePrint(s);return;}
 const d=s.d,job=d.job={room:d,cancel:false,turn:!!s.turn};
 for(const k of ['printNow','filmFormats','copyFilm'])show(k,false);
 show('filmProgress',true);$('filmMeter').removeAttribute('value');
 show('cancelMovie',true);$('cancelMovie').disabled=false;
 setText('filmCount','Preparing frames…');setText('printStatus','Keep this tab open. You can cancel at any time.');
 const index=+$('filmPreset').value;
 const voice=s.sound&&!!s.support[index]?.audio;
 let last=-1,began=0,base=0;
 function update(n,total){
    if(printDesk!==s||job.cancel||n===last)return;
    s.frames=total;last=n;
    if(n>0)$('filmMeter').value=n*100/total;
    if(!began&&n>=8){began=performance.now();base=n;}
    const elapsed=(performance.now()-began)/1000;
    const left=elapsed*(total-n)/Math.max(1,n-base);
    const eta=began&&elapsed>2&&n>base+35&&n<total&&left<900?' · '+filmTime(Math.ceil(left)*120)+' left':'';
    setText('filmCount',n?`${n} / ${total} frames${eta}`:'Mixing stereo sound…');
 }
 try{
    const blob=await (s.turn?recordTurn:recordCinema)(d,job,printSizes[index],voice,update);
    if(s!==printDesk||job.cancel)return;
    s.movie=URL.createObjectURL(blob);s.size=blob.size;s.voice=voice;
    $('proofPlayer').src=s.movie;
 }catch(e){
    if(s===printDesk&&!job.cancel)s.failed=true;
 }finally{
    if(d.job===job)d.job=null;
    if(s===printDesk){
       show('printNow',true);selectPrint('mp4');
       if(s.failed||job.cancel)setText('printStatus',job.cancel?(s.turn?'Cancelled. Your flight is safe.':'Cancelled. Your edit is safe.'):
          'This encoder stopped. Try a lower resolution, turn stereo off or save the PNG.');
       s.failed=false;
    }
 }
}
$('proofPlayer').addEventListener('error',()=>{
 const s=printDesk;if(!s?.movie||!$('proofPlayer').hasAttribute('src'))return;
 s.broken=true;show('proofPlayer',false);show('filmPoster',true);
 setText('printStatus','The browser cannot preview this MP4. You can still save it.');
});
$('filmExchange').addEventListener('close',closePrint);
$('finishPrint').onclick=dismissPrint;
$('cancelMovie').onclick=()=>{
 const job=printDesk?.d.job;
 if(!job)return;
 job.cancel=true;$('cancelMovie').disabled=true;
 setText('filmCount','Closing the encoder…');
};
$('showPack').onclick=$('cutPack').onclick=openPrint;
$('printNow').onclick=startPrint;
$('asMovie').onclick=()=>selectPrint('mp4');
$('asCover').onclick=()=>selectPrint('png');
$('filmPreset').onchange=()=>selectPrint('mp4');
$('filmVoices').onclick=()=>{if(printDesk){printDesk.sound=!printDesk.sound;selectPrint('mp4');}};
$('newPrint').onclick=()=>{
 const s=printDesk;if(!s)return;
 $('proofPlayer').pause();$('proofPlayer').removeAttribute('src');$('proofPlayer').load();
 releasePrint({movie:s.movie});s.movie=null;s.broken=false;
 selectPrint('png');
};
$('copyFilm').onclick=async()=>{
 const s=printDesk;if(!s)return;
 try{
    await navigator.clipboard.writeText(location.origin+location.pathname+(s.turn?'#turn=':'#film=')+filmCode(s.tape));
    if(s===printDesk)setText('printStatus','Playable link copied. Share it with the same game edition.');
 }catch{
    if(s===printDesk)setText('printStatus','Could not copy here. The PNG and MP4 both carry the flight.');
 }
};
