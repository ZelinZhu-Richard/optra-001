/* The shutter stores one 18-byte original under the photograph. The
   recipient never needs the sender's world state or a frame of video. */
function minutePaper(d,edge=2048){
 const r=d.reel,i=d.view,old=renderer.getSize(new THREE.Vector2()),ratio=renderer.getPixelRatio();
 const previous=camera.aspect,a=clamp(previous,.637,1.91);
 const w=Math.round(edge*Math.min(1,a)),h=Math.round(edge*Math.min(1,1/a));
 const cv=document.createElement('canvas');cv.width=w+80;cv.height=h+204;
 const g=cv.getContext('2d',{alpha:false});
 g.fillStyle='#fff2d5';g.fillRect(0,0,cv.width,cv.height);
 airmail(g,cv.width,cv.height,14);
 try{
    d.printing=true;
    renderer.setSize(w/ratio,h/ratio,false);camera.aspect=w/h;
    if(i>0&&r.at-i*MIN_CUT<minuteLeafSpan)d.fold.clear();
    minutePicture(d,r.at);
    g.drawImage(canvas,40,40,w,h);
 }finally{
    renderer.setSize(old.x,old.y,false);camera.aspect=previous;
    d.printing=false;d.dirty=true;d.fold.clear();minutePicture(d,r.at);
 }
 g.strokeStyle='#b27e4d';g.lineWidth=2;g.strokeRect(40,40,w,h);
 g.fillStyle='#a73723';g.font='700 20px Body,sans-serif';
 g.fillText('THE  MINUTE  MAIL     /     '+filmTime(r.at,true),53,h+88,w*.45);
 g.fillStyle='#112b3d';g.font='600 55px Deck,Georgia,serif';
 g.fillText(i===8?'The letter home':minuteActs[i].name,49,h+150,w*.486);
 g.textAlign='right';g.font='italic 600 38px Book,Georgia,serif';
 g.fillText('A playable minute in Deckle',w-112,h+104,w*.311);
 g.fillStyle='#215363';g.font='700 18px Body,sans-serif';
 g.fillText('DROP  ON  THE  TITLE  TO  PLAY',w-112,h+145,w*.318);
 printSeal(g,w-33,h+104,48,i);
 return cv;
}
async function minutePng(d,edge){
 const {hands,at}=d.reel;
 const tape=minutePack(hands,at),paper=minutePaper(d,edge);
 const image=await new Promise(resolve=>paper.toBlob(resolve,'image/png'));
 if(!image||image.size+tape.length+12>cardPngLimit)throw Error('Print size');
 const b=stampPng(new Uint8Array(await image.arrayBuffer()),tape);
 const record=readPaperPng(b,minuteBytes,readPressTape);
 if(!record?.minute||record.minute.shutter!==at)throw Error('Print');
 return b;
}
async function minutePrint(d){
 if(!d||d.busy||!d.menu)return;
 const at=d.reel.at;
 d.busy=true;setText('minuteNote','Folding this minute into a playable photograph…');
 try{
    const bytes=await minutePng(d,TOUCHY?1540:2048);
    if(d!==minuteDesk)return;
    const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
    const el=document.createElement('a');
    el.download='Deckle-The-Minute-Mail-'+at+'.png';el.href=url;
    document.body.append(el);el.click();el.remove();
    $('imageCard').src=url;$('imageView').showModal();
    $('imageView').addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),30000),{once:true});
    setText('minuteNote','Drop this original PNG on the title screen to play from this frame.');
 }catch{
    if(d===minuteDesk)setText('minuteNote','This browser couldn’t make a PNG. Use Link to share the same choices.');
 }finally{d.busy=false;}
}
async function minuteShare(d){
 if(!d||d.busy)return;
 const code='#minute='+minuteCode(d.reel.hands,d.reel.at);
 const hosted=/^https?:$/.test(location.protocol)&&!/^(localhost$|127\.|\[::1\]$)/.test(location.hostname);
 const link=hosted?location.origin+location.pathname+code:code;
 try{
    await navigator.clipboard.writeText(link);
    if(d===minuteDesk)setText('minuteNote',hosted?'Copied. Open the link to play from this frame.':
       'Code copied. Append it to the game’s address or send a playable PNG.');
 }catch{
    if(d!==minuteDesk)return;
    setText('minuteNote','Add this code to the game’s address  '+code);
    const range=document.createRange();range.selectNodeContents($('minuteNote').firstChild);
    range.setStart($('minuteNote').firstChild,$('minuteNote').textContent.length-code.length);
    const select=getSelection();select.removeAllRanges();select.addRange(range);
 }
}
$('minutePrint').onclick=()=>minutePrint(minuteDesk);
$('minuteShare').onclick=()=>minuteShare(minuteDesk);
