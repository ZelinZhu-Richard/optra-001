function crewAfterDispose(w){
 if(!w?.paper)return;
 w.paper.target.dispose();
 w.paper=null;
}
function crewAfterDraw(d,sheet,width,height){
 const w=d.watch;
 if(!w.paper||w.paper.width!==width||w.paper.height!==height){
    crewAfterDispose(w);
    const target=new THREE.WebGLRenderTarget(width,height,{depthBuffer:true,generateMipmaps:false});
    target.texture.colorSpace=THREE.SRGBColorSpace;
    w.paper={target,width,height,pixels:new Uint8Array(width*height*4),frame:new ImageData(width,height)};
 }
 const {target,pixels,frame}=w.paper;
 const old=renderer.getRenderTarget();
 try{
    renderer.setRenderTarget(target);
    crewWatchCamera(d.view,w.q,w,width/height);
    renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
 }finally{renderer.setRenderTarget(old);}
 if(sheet.width!==width||sheet.height!==height){sheet.width=width;sheet.height=height;}
 const c=sheet.getContext('2d',{alpha:false});
 const stride=width*4;
 for(let y=0;y<height;y++){
    const start=(height-y-1)*stride;
    frame.data.set(pixels.subarray(start,start+stride),y*stride);
 }
 c.putImageData(frame,0,0);
 if(!w.plain)crewAfterImprint(c,w.q,width,height,d.q.alba?crewSkyCanPrint(d.q):!!d.q.watchTape.older&&d.q.real<=CREW_AFTER_MAX);
}
function crewAfterPreview(d,w){
 const image=$('crOrbit');
 try{
    crewAfterDraw(d,image,w.tall?540:960,w.tall?960:540);
    const cell=$('crPage').querySelector('[data-cr="watchlens"]');
    cell.lastChild.nodeValue=CREW_WATCH_LENS[w.shutter?3:w.lens];
    $('crAfterTime').textContent=crewTime(w.q.real);
 }catch{
    crewAfterDispose(w);
    $('crPage').querySelector('.crAfterTip').textContent='No preview available. Return to the replay and try another frame.';
 }
}
async function crewAfterPng(d){
 const w=d.watch,q=d.q;
 const tape=crewAfterPack(q,{...w,at:w.q.real});
 const sheet=document.createElement('canvas');
 try{
    crewAfterDraw(d,sheet,w.tall?1080:1920,w.tall?1920:1080);
 }finally{crewAfterDispose(w);}
 const png=await new Promise(done=>sheet.toBlob(done,'image/png'));
 if(!png||png.size+12+(tape?.length||0)>cardPngLimit)throw Error('Print size');
 const image=new Uint8Array(await png.arrayBuffer());
 if(!tape)return {bytes:image,playable:false};
 const bytes=stampPng(image,tape);
 const item=readPaperPng(bytes,CREW_AFTER_BYTES,readPressTape)?.after;
 if(!item||item.end!==q.watchTape.end)throw Error('Print check');
 return {bytes,playable:true};
}
async function crewAfterSave(d){
 const w=d.watch;
 if(!w?.print||w.busy)return;
 w.busy=true;
 const note=text=>{
    w.status=text;
    if(companyDesk===d&&d.watch===w&&w.print)$('crPage').querySelector('.crAfterTip').textContent=text;
 };
 note('Printing this moment…');
 const name=(w.q.alba?'Deckle-Second-Sky-':'Deckle-Afterimage-')+w.q.real+(w.tall?'-tall':'')+'.png';
 try{
    const {bytes,playable}=await crewAfterPng(d);
    if(companyDesk!==d||d.watch!==w||!w.print)return;
    const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
    const a=document.createElement('a');
    a.download=name;a.href=url;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    note(playable?'PNG ready. Drop it on the Deckle title screen to play it.':'Photo ready. The performance was too long for a playable print.');
 }catch{note('Couldn’t print. Return to the replay and try again.');}
 finally{w.busy=false;}
}
