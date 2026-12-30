/* A result may be replayed, retried or left without printing anything.
   Only the labelled Save button delivers a file. A closed dialog revokes
   both the render job and any outstanding PNG encoder callback. */
function cupPressEnd(){
 const a=duel;
 if(!a?.cupJob)return;
 a.cupJob=null;
 $('cupSave').disabled=true;
 show('cupLink',false);
 cupDry(a);
 if($('cupPress').open)$('cupPress').close();
 $('cupPaper').width=$('cupPaper').height=1;
 if(!noPicture&&mode==='duelResult')$('cupMail')?.focus({preventScroll:true});
}
$('cupPress').addEventListener('close',()=>{if(!$('cupPress').open)cupPressEnd();});
$('cupStop').onclick=cupPressEnd;
addEventListener('resize',()=>{if(duel?.plating)cupPressEnd();});
$('cupLink').onclick=async()=>{
 const job=duel?.cupJob;
 if(!job?.url||noPicture||!$('cupPress').open)return;
 let note='Couldn’t copy here. Save the playable PNG instead.';
 try{
    await navigator.clipboard.writeText(job.url);
    note='Link copied with your duel inputs. Open it to race all three.';
 }catch{}
 if(duel?.cupJob===job)setText('cupCaption',note);
};
$('cupSave').onclick=()=>{
 const file=duel?.cupJob?.file;
 if(!file||noPicture||!$('cupPress').open)return;
 cupPressEnd();
 offerStill(file,'Deckle-Quill-Cup.png','A playable Quill Cup with three duel times');
};
async function cupCompose(a,job,works,hd,valid){
 const paper=$('cupPaper'),write=cupMount(paper,hd,works,a.race.cup.full);
 for(let i=0;i<3;i++){
    if(!valid())return null;
    setText('cupPrinting','Printing '+GUARDIANS[i].name+' · '+(i+1)+' / 3');
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(!valid())return null;
    let image;
    try{image=await cupDevelop(a,works[i],hd,false,valid);}
    catch{
       if(valid())image=await cupDevelop(a,works[i],hd,true,valid);
    }
    if(!valid()||!image)return null;
    write(i,image);
    image.width=image.height=1;
 }
 setText('cupPrinting','Sealing your three duels…');
 const png=await new Promise(resolve=>paper.toBlob(resolve,'image/png'));
 if(!valid()||!png||png.size+12+job.bytes.length>cardPngLimit)return null;
 const pixels=new Uint8Array(await png.arrayBuffer());
 if(!valid())return null;
 const page=stampPng(pixels,job.bytes);
 const tape=readPaperPng(page,cupFileLimit(),b=>b);
 if(!tape||tape.length!==job.bytes.length||!tape.every((b,i)=>b===job.bytes[i]))return null;
 return new Blob([page],{type:'image/png'});
}
async function cupPressOpen(){
 const a=duel,cup=a?.race?.cup;
 if(mode!=='duelResult'||!cup||cup.single||a.edit||a.cupJob||noPicture||
    a.d.outcome!=='won'||cup.prints.length!==2||document.querySelector('dialog[open]'))return;
 const bytes=cupPack([...cup.prints,cupPacket(a)],cup.full);
 const panel=$('cupPress'),job=a.cupJob={bytes,file:null};
 const valid=()=>duel===a&&a.cupJob===job&&mode==='duelResult'&&panel.open&&!noPicture;
 $('cupSave').disabled=true;
 show('cupLink',false);
 setText('cupCaption','Your duel inputs travel with this PNG. Open it in Film studio to race.');
 show('cupPrinting',true);setText('cupPrinting','Checking all three duels…');
 panel.showModal();$('cupStop').focus({preventScroll:true});
 try{
    const works=await cupVerify(cupRead(bytes),valid);
    if(!works||!valid())throw Error('No verified Cup');
    const code=cupCode(bytes);
    if(code&&/^https?:$/.test(location.protocol)){
       job.url=location.origin+location.pathname+'#cup-'+code;
       show('cupLink',true);
    }
    const times=works.map(w=>GUARDIANS[w.item.index].name+' '+cupTime(w.item.pen.ticks-w.start));
    $('cupPaper').setAttribute('aria-label','Three finishing shots. '+times.join(', '));
    await document.fonts.ready;
    const small=TOUCHY||Q.small||renderer.capabilities.maxTextureSize<3840;
    for(const hd of small?[true]:[false,true]){
       if(!valid())return;
       try{job.file=await cupCompose(a,job,works,hd,valid);}
       catch{if(hd)throw Error('Could not print');}
       if(!valid())return;
       if(job.file){
          show('cupPrinting',false);
          $('cupSave').disabled=false;
          if(document.activeElement===$('cupStop'))$('cupSave').focus({preventScroll:true});
          return;
       }
    }
    throw Error('No print');
 }catch{
    if(valid())setText('cupPrinting','Couldn’t print the Cup. Close and try again.');
 }
}
