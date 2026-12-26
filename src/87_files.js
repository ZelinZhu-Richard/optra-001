/* Keep the game paused until a fully checked file has been accepted.
   The title and the journal share this same little paper dossier. */
let filePending=null,fileShowing=null,fileEpoch=0,fileRevision='';
const fileDateText=s=>Number.isFinite(s.date)&&s.date>0?new Date(s.date).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):s.day?'Forecast of '+s.day:'Earlier journey';
function filePortrait(s){
 const cv=$('fileMap'),c=cv.getContext('2d'),S=cv.width,t=s.S.track;
 c.fillStyle='#fff7de';c.fillRect(0,0,S,S);
 c.drawImage(islandPrint(PM),0,0,S,S);
 inkRoute(c,S,t,0,t.length,4,'#fffbe0');inkRoute(c,S,t,0,t.length,2.5,'#aa3027');
 for(const m of MAIL)if(s.S.delivered.includes(m.id)){
   c.beginPath();c.arc(...mapPt(S,m.x,m.z),8,0,TAU);c.lineWidth=3;c.strokeStyle='#fffbe0';c.stroke();c.fillStyle=sealColor(m);c.fill();
 }
 const fine=allowedSpot(s.S.done);
 const [x,,z]=fine([s.P.x,s.P.y,s.P.z])?[s.P.x,s.P.y,s.P.z]:s.P.safe.filter(fine).at(-1);
 const wide=s.S.done>0&&(Math.hypot(x,z)>228||s.P.state==='sail');
 const view=wide&&mapWindow(1,0,0,CHARTX);
 if(wide)seaPlate(c,S,view,copySeaLog(s.book?.sea,true),true);
 const [a,b]=wide?view.toPaper(x,z).map(v=>v*S):mapPt(S,x,z);
 c.save();c.translate(a,b);c.rotate(-s.P.yaw);
 c.strokeStyle='#fff9e9';c.lineWidth=6;c.fillStyle='#132e42';c.beginPath();c.moveTo(0,-19);
 c.lineTo(13,15);c.lineTo(0,10);c.lineTo(-13,15);c.closePath();c.stroke();c.fill();c.restore();
 airmail(c,S,S,9);
}
function describeFile(s){
 show('fileRecord',!!s);show('fileEmpty',!s);
 if(!s)return;
 const d=fileSummary(s);filePortrait(s);
 setText('filePlace',d.place);setText('fileStamp',d.status);setText('fileTally',d.tally);
 setText('fileDate',fileDateText(s));
}
function showFileItem(id,label,s,kind){
 const e=$(id);show(id,!!s);
 if(!s){e.onclick=null;return;}
 const a=document.createElement('strong'),b=document.createElement('small');
 a.textContent=label;b.textContent=fileSummary(s).place+' · '+fileDateText(s);
 e.innerHTML='<svg><use href="#iArrow"/></svg>';e.prepend(a,b);
 e.onclick=()=>previewFile(s,label,kind);
}
function fileList(message=''){
 fileEpoch++;filePending=null;
 const s=fileShowing=saved(),fork=saveDesk.conflict;
 fileRevision=saveDesk.sharedRevision;
 const auto=saveDesk.auto(),previous=saveDesk.previous(),other=fork&&saveDesk.shared();
 const distinct=auto&&s&&auto.revision!==s.revision&&Math.abs(auto.clock-s.clock)>1;
 setText('fileTitle','Saved journeys');setText('fileSource',s?(fork?'This tab':'Current adventure'):'The post office');
 describeFile(s);
 show('fileActions',true);show('fileConfirm',false);show('fileExport',!!s);show('fileImport',!fork);show('filePost',mode==='title'&&!fork);
 const notice=fork?'Another tab saved this journey. Download a copy before closing this tab, or choose which version to keep.':
    volatileSave.has(BOOK_KEY)?'Browser storage is unavailable. Download your journey before leaving this tab.':
    s?'Download a copy to play on another device. Choose a Deckle save file to preview it here.':'';
 setText('fileExplain',notice);
 showFileItem('fileRestore','Recovery point',!fork&&distinct&&auto,'recovery');
 showFileItem('fileUndo','Previous journey',!fork&&previous,'previous');
 showFileItem('fileOther','Switch to the other tab’s journey',other,'switch');
 showFileItem('fileCommit','Keep this tab’s journey',fork&&s,'keep');
 show('fileAlternates',fork||!!previous||!!distinct);
 setText('fileFeedback',message);$('files').scrollTop=0;
}
function openFiles(){
 if(mode!=='title'&&(mode!=='pause'||!isAdventure()))return;
 fileList();$('files').showModal();
}
function previewFile(data,source,kind){
 const copy=recordCopy(data);
 if(!copy||copy.v!==2){
   setText('fileFeedback','That file isn’t a complete Deckle save. Your current journey is safe.');return;
 }
 if(fileRevision!==saveDesk.sharedRevision)return fileList('Another tab just saved. Review the new copy before you choose.');
 filePending={copy,kind};
 setText('fileSource',source);setText('fileTitle',kind==='keep'?'Keep this journey?':'Open this journey?');
 setText('fileFeedback','');describeFile(copy);
 show('fileAlternates',false);show('fileActions',false);show('fileConfirm',true);
 const note=kind==='keep'?'This will replace the other tab’s save and move it to Previous journey.':
   kind==='switch'?'This tab’s version will move to Previous journey. Close the other tab to avoid saving twice.':
   fileShowing?'Your current adventure will move to Previous journey, replacing the copy there.':'This will become your current adventure.';
 const merge=kind==='import'&&copy.couriers?' The couriers will travel with you. Keep earned weapons, stamps and best times from both saves.':'';
 setText('fileExplain',note+merge);setText('filePlay',kind==='keep'?'Keep journey':'Open journey');
 $('files').scrollTop=0;$('fileCancel').focus({preventScroll:true});
}
function acceptJourney(){
 if(!filePending||!$('files').open)return;
 if(fileRevision!==saveDesk.sharedRevision)return fileList('Another tab just saved. Review the new copy before you choose.');
 const {copy,kind}=filePending;
 if(!validRecord(copy))return fileList('This save could not be opened. Your current journey is safe.');
 turnPage();
 if(!loadRun(copy))return fileList('This save could not be opened. Your current journey is safe.');
 if(kind==='import'&&copy.couriers)store.set(CREW_BOOK_KEY,crewJoinBooks(store.get(CREW_BOOK_KEY),copy.couriers));
 saveDesk.enter({replace:true,adopt:kind});
 $('files').close();startSound();arriveOnIsland('adventure',copy);
}
function downloadJourney(data=fileShowing,status='fileFeedback'){
 const raw=packJourney(data,store.get(CREW_BOOK_KEY));
 if(!raw){setText(status,'This journey could not be packed. Keep this tab open.');return;}
 let url;
 try{
   url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
   const a=document.createElement('a');a.download='Deckle-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.json';
   a.href=url;document.body.append(a);a.click();a.remove();
   setText(status,'Check your downloads for '+a.download+'.');
 }catch{setText(status,'This browser could not start a download. Keep this tab open.');}
 if(url)setTimeout(()=>URL.revokeObjectURL(url),45000);
}
async function readJourneyFile(file){
 if(!file||!$('files').open||filePending)return;
 const token=++fileEpoch;
 if(file.size>MAX_ARCHIVE_BYTES){setText('fileFeedback','That file is larger than 3 MB. Choose a Deckle save.');return;}
 setText('fileFeedback','Reading the save…');
 let data=null;
 try{data=unpackJourney(await file.text());}catch{}
 if(token!==fileEpoch||!$('files').open||filePending)return;
 previewFile(data,'From a file','import');
}
$('titleFiles').onclick=$('saveFiles').onclick=openFiles;
$('fileClose').onclick=()=>$('files').close();
$('fileCancel').onclick=()=>{fileList();$('fileImport').hidden?$('fileExport').focus():$('fileImport').focus();};
$('files').addEventListener('close',()=>{fileEpoch++;filePending=fileShowing=null;$('saveInput').value='';if(mode==='title')refreshTitle();});
$('files').addEventListener('cancel',e=>{if(filePending){e.preventDefault();$('fileCancel').click();}});
$('fileExport').onclick=()=>downloadJourney();
$('fileImport').onclick=()=>{$('saveInput').value='';$('saveInput').click();};
$('saveInput').onchange=e=>readJourneyFile(e.target.files?.[0]);
$('filePost').onclick=()=>{$('filePostInput').value='';$('filePostInput').click();};
$('filePostInput').onchange=e=>{
 const file=e.target.files?.[0];
 if(!file||mode!=='title'||!$('files').open||filePending||saveDesk.conflict)return;
 $('files').close();openAtTitle(file);
};
$('filePlay').onclick=acceptJourney;
addEventListener('storage',e=>{
 if(e.key!==BOOK_KEY)return;
 if(mode==='title'&&!$('files').open)refreshTitle();
 else if(isAdventure()&&mode!=='title'&&!onLoosePaper()&&!yesterdayLoose()&&saveDesk.check()){
   lastSaved=false;
   setText('storageWarning','Another tab saved. Download this journey in Settings before you leave.');
   show('storageWarning',true);
   if(mode==='pause')setText('home','Return to title');
 }
});
