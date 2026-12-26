/* The photographic plate lives outside the save. A shutter press locks
   the view until the requested exposures are complete. Orbit and focus
   changes discard a preview. Only the final image comes back from the GPU. */
function wetPrintSize(){
 const limit=renderer.capabilities.maxTextureSize;
 return wetDimensions(waterAspect(),TOUCHY||limit<3840,limit);
}
function photoHelp(){
 const p=diving?.photo;
 if(!p)return;
 const busy=!!p.job;
 const hd=TOUCHY||renderer.capabilities.maxTextureSize<3840;
 const heading=padUI?'Stick to orbit · Triggers zoom · X lens · Y focus':
    touchUI?'Drag to orbit · Pinch to zoom · Tap to focus':'Drag to orbit · Scroll to zoom · Click to focus';
 setText('bathPhotoHint',heading);
 setText('bathPaper',(padUI?'A  ':'')+(hd?'Save HD':'Save still'));
 setText('bathExit',busy?'Cancel':'Back');
 setText('bathLens',(padUI?'X  ':'')+wetLenses[p.mode]);
 setText('bathFocus',(padUI?'Y  ':'')+(p.focus===0?'Minnow':p.focus===130?'Far':p.focus.toFixed(1)+' m'));
 const {width,height}=wetPrintSize();
 $('bathPaper').title='Save a '+width+' × '+height+' PNG';
 $('bathLens').title='Change depth of field · J';
 $('bathFocus').title='Focus on Minnow or the distance · F';
 show('bathPhotoHint',!busy);show('bathPaper',!busy);
 show('bathLens',!busy);show('bathFocus',!busy);show('bathPrintStatus',busy);
}
function dropWetPlate(p){
 if(p.plate){p.plate.buffer.dispose();p.plate=null;}
}
function closeWetPhoto(w){
 if(!w.photo)return;
 dropWetPlate(w.photo);w.photo=null;
 show('bathSpot',false);
}
function cancelWetPhoto(w){
 const p=w.photo;
 if(!p)return;
 dropWetPlate(p);
 p.job=null;p.saved=false;p.until=0;
 show('bathSpot',false);photoHelp();
}
function changeWetLens(w){
 const p=w.photo;
 if(!p||p.job)return;
 p.mode=(p.mode+1)%wetLenses.length;
 dropWetPlate(p);photoHelp();
}
function chooseWetFocus(w,x,y){
 const p=w.photo;
 if(!p||p.job)return;
 dropWetPlate(p);
 if(x===undefined){
    p.focus=p.focus?0:130;
    p.until=0;show('bathSpot',false);
 }else{
    // Rebuild a centred depth image. The outermost ray can see through
    // a narrow gap that is closed when looking down the optical axis.
    paintBelow(w,w.time);
    p.focus=readBathDistance(w.s,x,y);
    p.until=w.elapsed+1.23;
    const spot=$('bathSpot');
    spot.style.left=100*x+'%';spot.style.top=100*y+'%';
    spot.hidden=false;
 }
 if(!p.mode)p.mode=1;
 photoHelp();
}
function saveBathPhoto(w,receive=openWetPrint){
 const p=w.photo;
 if(!p||p.job||noPicture)return;
 // Freeze the frame the player was actually seeing, including a drag
 // interrupted halfway through a camera ease.
 p.dx=p.yaw;p.dy=p.pitch;
 emptyWaterHands(w);dropWetPlate(p);show('bathSpot',false);p.until=0;
 const size=wetPrintSize();
 p.job={...size,total:[9,33,65][p.mode],receive,encoding:false};
 setText('bathPrintStatus','Opening shutter…');photoHelp();
 canvas.focus({preventScroll:true});
}
function printError(w){
 cancelWetPhoto(w);
 show('bathPhotoHint',false);show('bathPrintStatus',true);
 setText('bathPrintStatus','Photo unavailable. Try again with the clear lens.');
}
function openWetPrint(w,png){
 const a=document.createElement('a'),url=URL.createObjectURL(png);
 a.href=url;a.download='Deckle-Underprint-'+Math.floor(w.d.q.tick/120)+'.png';
 const view=$('imageView'),picture=$('imageCard'),alt=picture.alt;
 picture.src=url;picture.alt='A photograph from the Underprint';
 view.addEventListener('close',()=>{
    if(picture.src===url){picture.removeAttribute('src');picture.alt=alt;}
    URL.revokeObjectURL(url);
 },{once:true});
 view.showModal();
 document.body.append(a);a.click();a.remove();
}
function finishWetPrint(w,p,job){
 job.encoding=true;
 const image=developBathPhoto(w.s,p.plate);
 setText('bathPrintStatus','Developing '+job.width+' × '+job.height+'…');
 image.toBlob(blob=>{
    if(diving!==w||w.photo!==p||p.job!==job)return;
    if(!blob){printError(w);return;}
    cancelWetPhoto(w);
    job.receive(w,blob);
 },'image/png');
}
function exposeWetPhoto(w,force=false){
 const p=w.photo,{job}=p,s=w.s;
 if(p.until&&w.elapsed>=p.until){show('bathSpot',false);p.until=0;}
 if(job?.encoding)return;
 const busy=Math.abs(angDiff(p.yaw,p.dx))>.0005||Math.abs(p.pitch-p.dy)>.0005;
 if(!job&&busy){
    dropWetPlate(p);paintBelow(w,w.time);return;
 }
 renderer.getDrawingBufferSize(s.screen);
 const preview=wetDimensions(s.screen.x/s.screen.y,true);
 const width=job?.width||Math.min(s.screen.x,preview.width);
 const height=job?.height||Math.min(s.screen.y,preview.height);
 if(width<1||height<1)return;
 if(p.plate&&!job&&(p.plate.width!==width||p.plate.height!==height||
    s.lens.position.distanceToSquared(p.plate.eye)>1e-10))dropWetPlate(p);
 const goal=job?.total||[5,17,33][p.mode];
 try{
    const plate=p.plate||=bathNegative(w,width,height,goal);
    if(plate.count>=goal){if(force)displayNegative(s,plate);return;}
    if(plate.count===0)paintBelow(w,w.time,plate);
    else renderBasin(s,w.d,w.time,plate);
    displayNegative(s,plate);
    if(!job)return;
    setText('bathPrintStatus','Exposing  '+plate.count+' / '+goal);
    if(plate.count===goal)finishWetPrint(w,p,job);
 }catch(error){
    console.warn('Underprint camera',error);
    if(job){printError(w);return;}
    dropWetPlate(p);p.mode=0;p.until=0;
    paintBelow(w,w.time);photoHelp();
 }
}
