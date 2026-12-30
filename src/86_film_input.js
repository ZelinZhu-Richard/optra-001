function filmTransport(e){
 const k=e.code,d=filmRoom,key=e.target;
 if(k==='Escape'){cinemaBack();return true;}
 if(key.tagName==='SELECT')return false;
 if(['Enter','Space'].includes(k)&&key.tagName==='BUTTON'&&key.matches(':focus-visible'))return false;
 if(key.tagName==='INPUT'&&!['cutScrub','showScrub'].includes(key.id)&&
    ['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return false;
 const clip=d.editing?{min:0,max:d.book.end}:filmRange(d);
 if(k==='Home')filmSeek(clip.min);
 else if(k==='End')filmSeek(clip.max);
 else if(k==='ArrowLeft'||k==='ArrowRight'){
    filmSeek(d.head+(k==='ArrowLeft'?-1:1)*(e.shiftKey?1:30));
 }else if(e.repeat)return ['Space','KeyP','KeyC','KeyS','KeyT','KeyX','KeyF','KeyJ'].includes(k);
 else if(k==='Space'||k==='KeyP')playCinema();
 else if(k==='KeyF'||k==='KeyJ')takeCinema();
 else if(k==='KeyC')filmDisplay(!d.editing);
 else if(k==='KeyM'){toggleAudio();d.dirty=true;}
 else if(d.editing){
    if(k==='KeyZ')cutCommand(e.shiftKey?'redo':'undo');
    else if(k==='KeyY')cutCommand('redo');
    else if(k==='KeyS')splitShot();
    else if(k==='Backspace'||k==='Delete')mergeShot();
    else if(k==='KeyI')markCinema('start');
    else if(k==='KeyO')markCinema('stop');
    else if(k==='BracketLeft'||k==='BracketRight')stepCamera(k==='BracketLeft'?-1:1);
    else if(/^Digit[1-9]$/.test(k))selectCamera(Number(k.at(-1))-1);
    else return false;
 }else if(k==='KeyT')traceCinema();
 else if(k==='KeyX')speedCinema();
 else if(k==='ArrowUp'||k==='BracketRight')nextMoment(d);
 else return false;
 return true;
}
function cinemaKey(e){
 const d=filmRoom;if(!d||d.printing)return;
 const acted=filmTransport(e);
 if(acted)e.preventDefault();
 if(d===filmRoom&&mode==='cinema')filmAwake(d);
}
function cinemaPad(f,dt,first){
 const d=filmRoom;if(!d||d.printing)return;
 filmAwake(d);
 const {tap}=f;
 if(tap&PAD.x){takeCinema();return;}
 if(tap&PAD.y){filmDisplay(!d.editing);return;}
 if(tap&PAD.menu){playCinema();return;}
 if(tap&(PAD.lb|PAD.rb)){
    const by=tap&PAD.lb?-1:1;
    if(d.editing)stepCamera(by);else filmSeek(d.head+by*240);
    return;
 }
 if(Math.abs(f.rx)>.28){
    filmSeek(d.head+f.rx*dt*450);return;
 }
 const root=d.editing?$('cutting'):$('screening');
 if(tap&PAD.a&&!root.contains(document.activeElement)){playCinema();return;}
 menuPad(root,f,dt,first);
}
function followFilmLink(){
 if(mode!=='title'||document.querySelector('dialog[open]'))return;
 const hash=location.hash;
 if(hash!=='#film'&&!hash.startsWith('#film='))return;
 const demo=hash==='#film';
 const piece=unrollFilm(demo?firstMatinee:hash.slice(6));
 if(!piece)return;
 const d=newCinema(piece,demo?'matinee':'shared');
 if(demo)d.head=FILM_FIRST;
 openCinema(d,false);
}
addEventListener('hashchange',followFilmLink);
function filmRequest(){
 holdCinema();finishDraft(filmRoom);showFilmShelf();$('filmLibrary').showModal();
}
async function receiveFilm(file){
 const d=filmRoom;
 if(!d||mode!=='cinema'||!file||d.printing)return false;
 holdCinema();
 const {film:piece}=await openDeckleMedia(file);
 if(filmRoom!==d||mode!=='cinema'||d.job)return false;
 if(!piece){
    filmNote('No flight found. Use the original Cutting Room MP4 or PNG. Some sites remove the controls.');return false;
 }
 finishDraft(d);
 const next=newCinema(piece,'shared',d,d.host);limitTakes(next);
 openCinema(next,false);return true;
}
$('readFilm').onchange=e=>receiveFilm(e.target.files?.[0]);
$('showOpen').onclick=$('cutFiles').onclick=filmRequest;
let filmDrags=0;
$('filmRoom').addEventListener('dragenter',e=>{
 if(!e.dataTransfer?.types.includes('Files'))return;
 e.preventDefault();filmDrags++;show('filmDrop',true);holdCinema();
});
$('filmRoom').addEventListener('dragover',e=>e.preventDefault());
$('filmRoom').addEventListener('dragleave',()=>{
 if(--filmDrags<1){filmDrags=0;show('filmDrop',false);}
});
$('filmRoom').addEventListener('drop',e=>{
 e.preventDefault();filmDrags=0;show('filmDrop',false);receiveFilm(e.dataTransfer?.files?.[0]);
});

// Inspect a bounded prefix first. A movie's video data is never needed.
// Decoding the controls does not draw pixels supplied by another user.
async function openDeckleMedia(file){
 if(!file||file.size<1)return {};
 try{
    const head=new Uint8Array(await file.slice(0,moviePrefix).arrayBuffer());
    if(head[0]===137&&file.size<=cardPngLimit){
       const png=file.size===head.length?head:new Uint8Array(await file.arrayBuffer());
       const bound=Math.max(CREW_AFTER_BYTES,CREW_LAST_BYTES);
       return readPaperPng(png,cardPngLimit,bytes=>{
          if(bytes[0]===68&&bytes[1]===85)return {cup:cupRead(bytes)};
          return bytes.length<=bound?readPressTape(bytes):null;
       })||{};
    }
    return readMovieNegative(head,readPressTape)||{};
 }catch{return {};}
}
let titleDrags=0,titleDropTimer=0,titleRequest=0;
function titlePaper(text){
 clearTimeout(titleDropTimer);
 show('titleDrop',!!text);
 setText('titleDrop',text||'');
}
async function openAtTitle(file){
 const req=++titleRequest;
 titlePaper('Opening…');
 const {film,card,turn,yesterday,minute,ticket,folio,post,after,wing,noon,sun,dawn,quill,cup,cuts}=await openDeckleMedia(file);
 if(req!==titleRequest)return;
 titlePaper('');
 if(mode!=='title'||document.querySelector('dialog[open]'))return;
 if(cuts&&wakeCutInvite())return;
 if(cup){await cupInvite(cup,req);return;}
 if(quill){
    titlePaper('Checking the winning cut…');
    const valid=()=>req===titleRequest&&mode==='title'&&!document.querySelector('dialog[open]');
    const work=await quillCheck(quill,valid);
    if(req!==titleRequest)return;
    titlePaper('');
    if(!valid())return;
    if(work&&!noPicture){quillOpen(work);return;}
 }
 if(after){
    titlePaper('Replaying the clock…');
    const valid=()=>req===titleRequest&&mode==='title'&&!document.querySelector('dialog[open]');
    let opened=false;
    try{opened=await crewAfterVisit(after,null,valid);}catch{}
    if(req!==titleRequest)return;
    titlePaper('');
    if(opened||!valid())return;
 }
 if(dawn){morrowOpen(dawn);return;}
 if(sun){startSunFilm(false,sun);return;}
 if(noon){borrowNoon(noon);return;}
 if(wing){
    startWingbeat();
    if(trip.kind==='wingbeat'&&atHelm()){
       unsent.rival=wing;launchWingRelay();moveCamera(1);
    }
    return;
 }
 if(post){crewLastOpen(false,post);return;}
 if(folio){folioOpen(folio.page,false,folio);return;}
 if(ticket){openTicket(ticket,'shared');return;}
 if(minute){openMinute(minute);return;}
 if(yesterday){openYesterday(yesterday);return;}
 if(turn){openRibbon(turn);return;}
 if(film){openCinema(newCinema(film,'shared'),false);return;}
 if(card){loadCard(card.index,card);return;}
 titlePaper('Choose an original Deckle PNG or MP4 with the play data intact.');
 titleDropTimer=setTimeout(()=>titlePaper(''),2800);
}
$('title').addEventListener('dragenter',e=>{
 if(!e.dataTransfer?.types.includes('Files'))return;
 e.preventDefault();titleDrags++;titlePaper('Drop a Deckle MP4 or PNG');
});
$('title').addEventListener('dragleave',()=>{
 if(--titleDrags<1){titleDrags=0;titlePaper('');}
});
$('title').addEventListener('dragover',e=>e.preventDefault());
$('title').addEventListener('drop',e=>{
 e.preventDefault();titleDrags=0;openAtTitle(e.dataTransfer?.files?.[0]);
});
