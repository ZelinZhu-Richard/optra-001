/* Expose the living model once at postcard resolution. Set the print
   target's colour encoding explicitly. Restore both projection and
   render target, including when a device cannot allocate the paper. */
function folioNegative(d,width,height,samples){
 const old=renderer.getRenderTarget(),cam=d.view.cam;
 const output=new THREE.WebGLRenderTarget(width,height,{depthBuffer:true,samples});
 output.texture.colorSpace=THREE.SRGBColorSpace;
 const bytes=new Uint8Array(width*height*4);
 const plate={x:0,y:height*.033,width:width*.943,height:height*.934};
 try{
    renderer.setRenderTarget(output);
    folioCamera(d.view,d.s,width,height,plate,CALM);
    const t=d.s.time;
    folioLift(d.view,t,1,CALM);
    renderer.render(d.view.sc,cam);
    renderer.readRenderTargetPixels(output,0,0,width,height,bytes);
 }finally{
    renderer.setRenderTarget(old);output.dispose();
    folioCamera(d.view,d.s,d.w,d.h,d.slot,CALM);
 }
 return bytes;
}

const FOLIO_LINES=[
 'One match is enough to lift a letter.',
 'At high water, take the roofs.',
 'Fifty-seven birthdays. One last delivery.',
 'The last train is a dragon.',
 'Listen for a bell beneath the sea.',
 'A page with one edge and two skies.',
 'Twenty kites. One last loop for home.',
 'The last mile, we flew in chorus.',
 'The street sprang up to catch the moon.'
];
function folioBorder(d,small){
 const w=small?1440:2400,h=w*5/8,k=w/2400,pad=54*k,y=pad+h;
 const c=document.createElement('canvas');c.width=w+(pad*2|0);c.height=h+Math.round(288*k);
 const g=c.getContext('2d',{alpha:false});
 const x=c.width*.5,t=FOLIO_INKS[d.s.page];
 const bytes=folioNegative(d,w,h,small?0:Math.min(4,renderer.capabilities.maxSamples));
 if(!bytes[(Math.floor(h/2)*w+Math.floor(w/2))*4+3])throw Error('Unable to render the miniature');
 const picture=g.createImageData(w,h);
 for(let i=0;i<h;i++){
    const j=(h-i-1)*w*4;
    picture.data.set(bytes.subarray(j,j+w*4),i*w*4);
 }
 g.fillStyle='#fff1ce';g.fillRect(0,0,c.width,c.height);
 const grain=rng(7371);
 for(let i=0;i<24001;i++){
    g.fillStyle=i%2?'#c1884218':'#ffffff47';
    g.fillRect(c.width*grain(),c.height*grain(),k*(3+5*grain()),k*(1+grain()));
 }
 g.lineWidth=2*k;g.strokeStyle='#b8884c';
 for(let j of [14,21])g.strokeRect(k*j,k*j,c.width-j*k*2,c.height-j*k*2);
 g.fillStyle='#ac753c';g.fillRect(pad-4*k,pad-4*k,w+8*k,h+8*k);
 g.putImageData(picture,Math.round(pad),Math.round(pad));
 g.translate(0,y);
 g.scale(k,k);
 g.fillStyle='#a43521';g.font='700 24px Body,sans-serif';
 g.fillText('WORLD ATLAS     /     PLATE  '+t[2],83,65);
 g.font='600 91px Book,Georgia,serif';g.fillStyle='#172e3e';
 g.fillText(t[3],78,159,793);
 g.font='italic 600 44px Book,Georgia,serif';g.textAlign='center';
 g.fillText(FOLIO_LINES[d.s.page],x/k,92,751);
 g.font='700 19px Body,sans-serif';g.fillStyle='#91533d';
 g.fillText('OPEN THIS POSTCARD IN DECKLE   ·   '+fmtTime(d.s.time),x/k,146);
 g.textAlign='right';g.fillStyle='#213a48';g.font='600 93px Deck,Georgia,serif';
 g.fillText('Deckle',2188,114);
 g.font='700 21px Body,sans-serif';g.fillStyle='#9c3620';g.fillText('T H E    L A S T    L I G H T',2184,158);
 printSeal(g,2324,108,71,d.s.page);
 return c;
}
async function folioCardBlob(d,small=false){
 const c=folioBorder(d,small),raw=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
 if(!raw)throw Error('Unable to print');
 c.width=c.height=1;
 return raw;
}
async function folioSave(){
 const d=folioReader;
 if(!d?.s.look||d.printing||document.querySelector('dialog[open]'))return;
 const packet=folioStamp(d),btn=$('foSave');
 d.printing=true;btn.disabled=true;
 folioEndPrint(d);
 folioStatus('Making a new print…');
 try{
    const size=renderer.capabilities.maxTextureSize;
    d.s.open=1;folioFrame(0);
    const small=Q.small||size<2400;
    let picture;
    try{picture=await folioCardBlob(d,small);}
    catch(error){
       if(small||folioReader!==d)throw error;
       picture=await folioCardBlob(d,true);
    }
    const bytes=stampPng(new Uint8Array(await picture.arrayBuffer()),packet);
    if(bytes.length>cardPngLimit||d!==folioReader||!d.s.look||packet[3]!==d.s.page)return;
    const file=new Blob([bytes],{type:'image/png'}),name=FOLIO_INKS[packet[3]][3].replaceAll(' ','-');
    d.url=URL.createObjectURL(file);$('imageCard').src=d.url;
    $('imageView').showModal();
    const a=document.createElement('a');
    a.href=d.url;a.download='Deckle-Atlas-'+name+'.png';
    document.body.append(a);a.click();a.remove();
    folioStatus('Drop the original PNG onto Deckle’s title screen to reopen this scene.');
 }catch{
    if(d===folioReader)folioStatus('This print could not be made. Close another open game and try again.');
 }finally{
    d.printing=false;btn.disabled=false;
 }
}
$('foSave').onclick=folioSave;
