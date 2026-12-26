/* The print contains a complete, bounded instruction tape and the
   shutter tick. The receiver re-simulates the walk from step zero. */
function yesterdayPhoto(d){
 const q=d.r.q,ratio=renderer.getPixelRatio(),old=renderer.getSize(new THREE.Vector2());
 const aspect=clamp(camera.aspect,.672,1.89),length=TOUCHY?1480:2048;
 const w=Math.round(Math.min(1,aspect)*length),h=Math.round(Math.min(1,1/aspect)*length);
 const before=camera.aspect,opening=d.open;
 const out=document.createElement('canvas');out.width=w+80;out.height=h+203;
 const g=out.getContext('2d');
 g.fillStyle='#fff3d5';g.fillRect(0,0,out.width,out.height);
 airmail(g,out.width,out.height,14);
 d.printing=true;d.open=4;
 try{
    renderer.setSize(w/ratio,h/ratio,false);
    camera.aspect=w/h;
    yesterdayCamera(d);draw(0);g.drawImage(canvas,40,40,w,h);
 }finally{
    d.printing=false;d.open=opening;
    renderer.setSize(old.x,old.y,false);camera.aspect=before;
    yesterdayCamera(d);draw(0);
 }
 g.strokeStyle='#b37f4f';g.lineWidth=2;g.strokeRect(40,40,w,h);
 g.fillStyle='#ae3924';g.font='700 20px Body,sans-serif';
 g.fillText('DEAR  YESTERDAY     /     '+yesterdayIndex(q.page.id),54,h+88);
 g.fillStyle='#102c40';g.font='600 55px Deck,Georgia,serif';g.fillText(q.page.title,50,h+150,w*.527);
 g.font='italic 600 37px Book,Georgia,serif';g.textAlign='right';
 g.fillText('A walk in Deckle',w-106,h+108,w*.26);
 g.font='700 19px Body,sans-serif';g.fillStyle='#235568';
 g.fillText(yesterdayTime(q.tick)+'     ·     '+(q.duo?'TWO PLAYERS':'SOLO'),w-106,h+144,w*.26);
 printSeal(g,w-31,h+104,48,q.page.id);
 return out;
}
async function yesterdayPng(d){
 const tape=yesterdayPack(d.r,true);
 const image=yesterdayPhoto(d);
 const blob=await new Promise(resolve=>image.toBlob(resolve,'image/png'));
 if(!blob||blob.size+tape.length+12>cardPngLimit)throw Error('Print size');
 const bytes=stampPng(new Uint8Array(await blob.arrayBuffer()),tape);
 if(!readYesterdayPng(bytes))throw Error('Print');
 return bytes;
}
function yesterdayStatus(d,line){
 if(d===yesterdayDesk)setText(d.cursor?'dyStudyHelp':'dyFoot',line);
}
async function yesterdayPrint(d){
 if(!d||d.busy||d.pending)return;
 d.pending=true;
 const q=d.r.q,name='Deckle-Dear-Yesterday-'+yesterdayIndex(q.page.id)+'-'+q.tick+'.png';
 yesterdayStatus(d,'Sealing your walk…');
 try{
    const bytes=await yesterdayPng(d);
    if(d!==yesterdayDesk)return;
    const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
    const el=document.createElement('a');el.href=url;el.download=name;
    document.body.append(el);el.click();el.remove();
    $('imageCard').src=url;$('imageView').showModal();
    $('imageView').addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),30000),{once:true});
    yesterdayStatus(d,'Drop the original PNG on the title screen to play this walk.');
 }catch{yesterdayStatus(d,'This browser couldn’t make the PNG. Your walk is still here.');}
 finally{d.pending=false;d.dirty=true;}
}
async function yesterdayShare(d){
 if(!d||d.pending)return;
 const code=cardLinkCode(yesterdayPack(d.r,true));
 const hosted=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[::1\])/.test(location.hostname);
 try{
    await navigator.clipboard.writeText(hosted?location.origin+location.pathname+'#dear='+code:'#dear='+code);
    yesterdayStatus(d,hosted?'Link copied. Anyone with it can replay the walk.':
       'Copied a #dear code. Append it to the game’s web address or share a PNG.');
 }catch{yesterdayStatus(d,'Clipboard unavailable. A playable PNG also carries this walk.');}
}
function yesterdayReplay(data){
 if(!data)return null;
 return yesterdayRestore(data);
}
async function yesterdayImport(file){
 const d=yesterdayDesk;
 if(!d||!file||d.reading||!yesterdayMenu(d))return;
 d.reading=true;const part=d.part;
 const {yesterday}=await openDeckleMedia(file);
 d.reading=false;if(d!==yesterdayDesk||d.part!==part)return;
 if(!yesterday){
    yesterdayStatus(d,'Choose an original Dear Yesterday PNG. Messaging apps can remove the walk.');return;
 }
 yesterdayKeep(d);yesterdayClear(d);
 const v=yesterdayDesk=yesterdayNew(yesterday,d.home,d.origin,d.book,true);
 v.wait=false;v.lock=true;v.started=true;
 yesterdayPart(v,'visiting');yesterdayFrame(0,true);
}
$('dyFile').onchange=e=>yesterdayImport(e.target.files?.[0]);
function followYesterdayLink(){
 if(mode!=='title'||document.querySelector('dialog[open]')||!location.hash.startsWith('#dear='))return;
 const r=yesterdayReplay(yesterdayRead(location.hash.slice(6)));
 if(r)openYesterday(r);
 else{
    titlePaper('This walk is incomplete. Try the original PNG.');
    titleDropTimer=setTimeout(()=>titlePaper(''),3300);
 }
}
addEventListener('hashchange',followYesterdayLink);
