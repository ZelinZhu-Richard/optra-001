/* Render a fresh, HUD-free photograph without resizing the display
   buffer or taking a physics step. */
function turnPlateCanvas(r,w,h,view){
 const old=renderer.getRenderTarget(),output=brineBuffer(w,h,false);
 const pixels=new Uint8Array(w*h*4);
 try{
    renderer.setRenderTarget(output);
    paintTurnFrame(r.stage,r.q,motionSeconds(r),{...view,width:w,height:h,run:r.run,ghost:r.showGhost?r.ghost:null});
    renderer.readRenderTargetPixels(output,0,0,w,h,pixels);
 }finally{
    renderer.setRenderTarget(old);output.dispose();
 }
 const image=document.createElement('canvas');
 image.width=w;image.height=h;
 const g=image.getContext('2d'),data=g.createImageData(w,h);
 for(let j=0;j<h;j++){
    const k=(h-j-1)*w*4;
    data.data.set(pixels.subarray(k,k+w*4),j*w*4);
 }
 g.putImageData(data,0,0);
 return image;
}
function printTurn(r){
 if(!r||!['atlas','pause'].includes(r.part)||r.printing)return;
 r.printing=true;
 const el=r.part==='atlas'?'turnScale':'turnFine';
 const length=TOUCHY?1920:3200;
 const ratio=innerWidth/innerHeight;
 const w=Math.round(Math.min(1,ratio)*length),h=Math.round(Math.min(1,1/ratio)*length);
 setText(el,'Printing…');
 try{
    const a=turnPlateCanvas(r,w,h,r.view);
    const url=a.toDataURL('image/png');
    $('imageCard').src=url;$('imageView').showModal();
    const file=document.createElement('a');
    file.download='Deckle-Endless-Letter-'+r.q.tick+'.png';file.href=url;
    document.body.append(file);file.click();file.remove();
    setText(el,'Photo ready');
 }catch{setText(el,'Could not render this size. Try a smaller window.');}
 finally{r.printing=false;r.dirty=true;}
}
