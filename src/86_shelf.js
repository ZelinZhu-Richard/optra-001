/* Three recent edits have their own small local shelf. No imported title,
   picture or saved game state is displayed on the shelf. */
const cutKey='deckle-cuts-1';
let tabDrafts=null,cutSerial=0;
function recentCuts(){
 const list=tabDrafts||store.get(cutKey);
 return Array.isArray(list)?list.slice(0,3).filter(row=>row&&typeof row.key==='string'&&
    row.key.length<=64&&typeof row.tape==='string'&&row.tape.length<=88406):[];
}
function saveCutSoon(d){
 if(!d||d!==filmRoom)return;
 clearTimeout(d.due);
 d.changed=true;
 d.due=setTimeout(()=>finishDraft(d),310);
}
function finishDraft(d){
 if(!d?.changed)return;
 clearTimeout(d.due);d.changed=false;
 const bytes=packFilm(d.book,d.rack.current,filmAt(d));
 if(!bytes)return;
 const now=Date.now();
 d.draft=d.draft||now.toString(36)+'-'+(cutSerial++);
 const fresh={key:d.draft,when:now,tape:filmCode(bytes)};
 const copy=[fresh,...recentCuts().filter(row=>row.key!==d.draft)].slice(0,3);
 try{
    localStorage.setItem(cutKey,JSON.stringify(copy));tabDrafts=null;d.saved='Saved';
 }catch{tabDrafts=copy;d.saved='In this tab';}
 if(d===filmRoom&&d.editing){
    show('savedCut',true);setText('savedCut',d.saved);
 }
}
function loadDraft(piece,code=null){
 const d=filmRoom;
 $('filmLibrary').close();
 if(!piece||!d)return;
 finishDraft(d);
 const next=newCinema(piece,code?'own':'matinee',d,d.host);
 if(code){next.draft=code;next.saved=tabDrafts?'In this tab':'Saved';}
 else next.head=FILM_FIRST;
 limitTakes(next);openCinema(next,!!code);
}
function showFilmShelf(){
 const box=$('filmDrafts');box.replaceChildren();
 const drafts=[];
 for(const row of recentCuts()){
    const reel=unrollFilm(row.tape);
    if(reel)drafts.push({row,reel});
 }
 if(!drafts.length)return;
 const head=document.createElement('p');
 head.textContent=tabDrafts?'Recent cuts in this tab':'Recent cuts on this device';
 box.append(head);
 drafts.forEach(({row,reel},i)=>{
    const item=document.createElement('button');
    item.className='filmItem';item.type='button';
    const date=new Date(Number.isSafeInteger(row.when)?row.when:0);
    const tag=stormRules[reel.book.entries[0].anchor.level].name;
    const stamp=filmTime(reel.edit.stop-reel.edit.start,true);
    item.innerHTML=`<svg><use href="#iCut"/></svg><span>${tag} · ${stamp}<small></small></span><svg><use href="#iNext"/></svg>`;
    const day=Number.isFinite(date.valueOf())?date.toLocaleString(undefined,{dateStyle:'short',timeStyle:'short'}):'Draft '+(i+1);
    item.querySelector('small').textContent=reel.edit.cuts.length+' shots  ·  '+day;
    item.onclick=()=>loadDraft(reel,row.key);box.append(item);
 });
}
$('filmOriginal').onclick=()=>loadDraft(unrollFilm(firstMatinee));
$('filmLibraryClose').onclick=()=>$('filmLibrary').close();
$('filmBrowse').onclick=()=>{
 $('filmLibrary').close();
 const file=$('readFilm');file.value='';file.click();
};
addEventListener('pagehide',()=>finishDraft(filmRoom));
