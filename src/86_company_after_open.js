/* Import in short slices. Nothing on the current desk changes until a
   complete performance finishes on the claimed last control sample. */
async function crewAfterVisit(data,from=null,valid=()=>true){
 const job=crewAfterLoad(data);
 if(!job)return false;
 let status=0;
 do{
    if(!valid())return false;
    const start=performance.now();
    do{status=crewAfterFeed(job,77);}while(!status&&performance.now()-start<7);
    if(!status)await new Promise(next=>requestAnimationFrame(next));
 }while(!status);
 if(status<0||!valid())return false;
 if(from&&(from!==companyDesk||from.part!=='crane'||!(from.q?.vigil||from.q?.alba)))return false;
 if(!from&&(mode!=='title'||document.querySelector('dialog[open]')))return false;
 const d=from||openCompany(true,'island');
 if(!d)return false;
 if(!from)crewAlbaOpen(d,'direct',!data.sky);
 crewDropHands(d);crewSilence(d);
 const q=job.q;
 if(!!d.q.alba!==!!q.alba)crewTakeStage(d,q.field);
 if(q.alba){
    d.view.cam.far=1700;
    $('company').setAttribute('aria-label','One More Circle');
 }else $('company').setAttribute('aria-label','Borrowed Thunder');
 q.imported=true;d.q=q;d.suspended=false;d.retake=null;
 if(!data.sky)d.crane.glass=data.glass;
 d.crane.level=data.level;
 crewReadyPortrait(d);crewResetHUD(d);
 const {lens,tall,angle,tilt,zoom,at}=data;
 crewWatchOpen(d,{lens,tall,angle,tilt,zoom,at,play:false},true);
 return true;
}
function crewAfterPick(d){
 if(d.part!=='crane'||!(d.q?.vigil||d.q?.alba)||d.openingPrint)return;
 const f=document.createElement('input'),source=d.q;
 f.type='file';f.accept='.png,.mp4,image/png,video/mp4';
 f.onchange=async()=>{
    if(!f.files?.length||d.openingPrint)return;
    const valid=()=>companyDesk===d&&source===d.q&&d.part==='crane';
    if(!valid())return;
    const hint=s=>{if(valid())$('crPage').querySelector('.crRainInfo').textContent=s;};
    d.openingPrint=true;
    hint('Reading this fight…');
    try{
       const {after}=await openDeckleMedia(f.files[0]);
       if(after&&await crewAfterVisit(after,d,valid))return;
    }catch{}
    finally{d.openingPrint=false;}
    hint('Choose an original Deckle duel or trial PNG or MP4.');
 };
 f.click();
}
