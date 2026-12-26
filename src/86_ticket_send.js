/* A second-class line ticket is a normal photograph. Its press
   record is made from the current controls and the lens, never a save. */
function ticketPaper(d,edge=2048){
 const q=d.q,aspect=camera.aspect,before=renderer.getSize(new THREE.Vector2());
 const ratio=renderer.getPixelRatio(),a=clamp(aspect,.62,2.06),mobile=a<1;
 const w=Math.round(Math.min(1,a)*edge),h=Math.round(Math.min(1,1/a)*edge);
 const cv=document.createElement('canvas'),k=w/(mobile?1152:2048),m=Math.round(29*k);
 const footer=Math.round((mobile?245:246)*k);
 cv.width=w+2*m;cv.height=h+footer+m;
 const c=cv.getContext('2d',{alpha:false});
 c.fillStyle='#fff0c9';c.fillRect(0,0,cv.width,cv.height);
 try{
    d.printing=true;renderer.setSize(w/ratio,h/ratio,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();ticketPaint(d,true);
    c.drawImage(canvas,m,m,w,h);
 }finally{
    renderer.setSize(before.x,before.y,false);
    camera.aspect=aspect;camera.updateProjectionMatrix();d.printing=false;
    d.dirty=true;ticketPaint(d,true);
 }
 c.save();c.translate(m,h+m);c.scale(k,k);
 const W=w/k,H=footer/k,border=W-(mobile?288:510),blue='#142e44',red='#b5432b';
 c.fillStyle='#e7b869';c.fillRect(border,0,W+m/k-border,H);
 c.strokeStyle=blue;c.lineWidth=3;c.strokeRect(-9,-h/k-9,W+18,h/k+H-5);
 c.beginPath();c.moveTo(0,10);c.lineTo(W,10);c.stroke();
 c.save();c.lineWidth=2;c.strokeStyle='#844923af';c.setLineDash([8,10]);
 c.beginPath();c.moveTo(border,14);c.lineTo(border,H-14);c.stroke();c.restore();
 c.textBaseline='middle';c.fillStyle=red;c.font='700 25px Body,sans-serif';c.letterSpacing='4px';
 c.fillText('DECKLE     •     FLYLEAF HALT',31,61,border*.72);
 c.letterSpacing='-3px';c.fillStyle=blue;c.font='600 94px Book,Georgia,serif';
 c.fillText('The Lantern Line',27,138,border*.87);
 c.letterSpacing='1.25px';c.font='700 20px Body,sans-serif';
 c.fillText('DROP  THIS  TICKET  ON  THE  TITLE  SCREEN  TO  PLAY',31,199,border*.93);
 if(!mobile){
    c.save();c.translate(border-225,120);c.rotate(-.081);
    c.lineWidth=3;c.strokeStyle=c.fillStyle=red;c.strokeRect(-149,-52,298,104);c.strokeRect(-142,-45,284,90);
    c.font='700 25px Body,sans-serif';c.textAlign='center';c.letterSpacing='3px';
    c.fillText('SECOND TICKET',0,-15,236);c.font='600 italic 38px Book,Georgia,serif';c.letterSpacing='0px';
    c.fillText(q.end===q.fork?'Original':'A new take',0,16);
    c.restore();
 }
 c.save();c.translate(border+28,5);
 const width=W-border-56;
 c.letterSpacing='2.1px';c.font='700 23px Body,sans-serif';c.fillStyle=blue;
 c.fillText('FRAME  '+String(Math.ceil(q.tick/2)).padStart(4,'0'),0,58,width);
 c.font='600 57px Deck,Georgia,serif';c.letterSpacing='-1px';c.fillText(shiftTime(q.tick),-2,116,width);
 c.font='700 22px Body,sans-serif';c.letterSpacing='3px';c.fillText('ADMIT  ONE',0,186,width);
 c.restore();if(!mobile)printSeal(c,W-103,120,74,1);
 c.restore();
 return cv;
}
async function ticketPng(d,edge){
 const record=ticketRecord(d.q,d.q.tick,d.view);
 const tape=ticketPack(record),cv=ticketPaper(d,edge);
 const image=await new Promise(ok=>cv.toBlob(ok,'image/png'));
 if(!image||!tape||image.size+12+tape.length>cardPngLimit)throw Error('Size');
 const b=stampPng(new Uint8Array(await image.arrayBuffer()),tape);
 const data=readPaperPng(b,TICKET_BYTES,readPressTape);
 if(!data?.ticket||ticketCode(data.ticket)!==ticketCode(record))throw Error('Ticket');
 return b;
}
function ticketShare(d){
 if(!d||d.busy||d.state!=='watch')return;
 ticketHold();
 const q=d.q,label=shiftTime(q.tick);
 setText('tkSendWhat',(q.end===q.fork?'Original film':'New take')+'  ·  '+label+'  ·  '+ticketLensNames[d.view.lens]+' camera');
 const paper=ticketPaper(d,824),preview=$('tkPrintView');
 preview.width=paper.width;preview.height=paper.height;
 preview.getContext('2d').drawImage(paper,0,0);
 setText('tkSendStatus','Drop the original PNG on the title screen to play from this frame. Your island save stays here.');
 show('tkCode',false);
 setText('tkLink',ticketHosted()?'Copy link':'Copy code');
 $('tkSend').showModal();
}
async function ticketPrint(d){
 if(!d||d.busy)return;
 d.busy=true;
 setText('tkSendStatus','Printing the ticket…');
 try{
    const b=await ticketPng(d,TOUCHY?1536:2160);
    if(d!==ticketDesk||!$('tkSend').open)return;
    const url=URL.createObjectURL(new Blob([b],{type:'image/png'}));
    const link=document.createElement('a');link.href=url;
    link.download='Deckle-Lantern-Ticket-'+d.q.tick+'.png';document.body.append(link);link.click();link.remove();
    $('imageCard').src=url;$('imageView').showModal();
    $('imageView').addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),30000),{once:true});
    setText('tkSendStatus','Use the original PNG. Some chat apps remove the playable part from pictures.');
 }catch{setText('tkSendStatus','The printer is unavailable. Copy the link or code instead.');}
 finally{d.busy=false;}
}
const ticketHosted=()=>/^https?:$/.test(location.protocol)&&!/^(localhost$|127\.|\[::1\]$)/.test(location.hostname);
async function ticketLink(d){
 const code='#ticket='+ticketCode(ticketRecord(d.q,d.q.tick,d.view));
 const online=ticketHosted(),value=online?location.origin+location.pathname+code:code;
 const fallback=()=>{
    const el=$('tkCode');
    el.value=value;el.hidden=false;el.focus();el.select();
    setText('tkSendStatus',online?'Copy the selected link.':'Append the selected code to a Deckle address.');
 };
 if(value.length>8000){
    fallback();setText('tkSendStatus','Long take. A playable PNG is easier to send.');return;
 }
 try{
    await navigator.clipboard.writeText(value);
    if(d===ticketDesk)setText('tkSendStatus',online?'Link copied. Open it to play from this frame.':
       'Code copied. Append it to a Deckle address or send a playable PNG.');
 }catch{if(d===ticketDesk&&$('tkSend').open)fallback();}
}
tkAction('tkSendBack',()=>$('tkSend').close());
tkAction('tkPng',ticketPrint);
tkAction('tkLink',ticketLink);
