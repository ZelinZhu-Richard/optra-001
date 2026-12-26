/* Always paint the full route onto a fresh canvas, even mid-reveal. */
function postcard(){
 const cv=document.createElement('canvas'),c=cv.getContext('2d'),card=journal.summit;
 cv.width=1536; cv.height=1080;
 c.fillStyle='#fff6df';c.fillRect(0,0,cv.width,cv.height);
 airmail(c,cv.width,cv.height,16);
 const full=document.createElement('canvas');full.width=full.height=1000;
 drawBigMap(full,1);c.drawImage(full,40,40);
 c.strokeStyle='#b39a71';c.lineWidth=1;c.strokeRect(40,40,1000,1000);
 c.save();c.translate(1082,124);
 c.fillStyle='#172f3d';c.font='600 97px Deck,Georgia,serif';c.fillText('Deckle',-4,56);
 c.fillStyle='#ae402c';c.font='700 20px Body,sans-serif';c.fillText('T H E   L A S T   L I G H T',2,110);
 c.fillStyle='#172f3d';c.font='italic 600 42px Book,serif';
 c.fillText('Dear night keeper,',0,222);
 c.fillText('The lamp is lit.',0,280);
 c.fillText('Here is how I got there.',0,338,390);
 c.fillText('— Tuck',2,406);
 c.strokeStyle='#b59f76';c.beginPath();c.moveTo(0,473);c.lineTo(384,473);c.stroke();
 c.font='700 30px Body,sans-serif';c.fillText(fmtTime(card.time)+'   ·   '+card.day.label,0,543,370);
 c.font='500 23px Body,sans-serif';
 const cols=['#23375f','#d8402c','#2489a8','#ee7a18','#c79300','#3fa79a'];
 ['On foot','Climbing','Gliding','Hot air','Lantern','Swimming'].forEach((s,i)=>{
  const x=(i%2)*191,y=617+Math.floor(i/2)*52;
  c.fillStyle=cols[i];c.fillRect(x,y-13,23,6);c.fillStyle='#18384b';c.fillText(s,x+35,y);
 });
 if(STAT.track.some(p=>p[3]==='a')){
   c.fillStyle=MODE.a.c;c.fillRect(0,755,23,6);
   c.fillStyle='#18384b';c.fillText('Nightjar',35,768);
 }
 if(STAT.track.some(p=>p[3]==='k')){
   c.fillStyle=MODE.k.c;c.fillRect(191,755,23,6);
   c.fillStyle='#18384b';c.fillText('Kite',226,768);
 }
 c.translate(190,STAT.track.some(p=>p[3]==='a'||p[3]==='k')?844:823);c.rotate(-.063);c.strokeStyle=c.fillStyle='#a33a26';
 c.lineWidth=3;c.strokeRect(-182,-39,364,78);c.strokeRect(-175,-32,350,64);
 c.textAlign='center';c.font='700 23px Body,sans-serif';c.fillText('MOUNT QUIRE   •   No. '+card.day.n,0,9);
 c.restore();return cv;
}
function exportCard(){
 const data=postcard().toDataURL('image/png');
 const img=$('imageCard');img.src=data;
 $('imageView').showModal();
 const link=document.createElement('a');link.download='Deckle-'+journal.summit.day.key+'.png';link.href=data;
 document.body.append(link);link.click();link.remove();
}
async function copySummary(){
 const t=$('sum');let ok=false;
 try{await navigator.clipboard.writeText(t.value);ok=true;}
 catch{
   t.hidden=false;t.focus();t.select();
   try{ok=document.execCommand('copy');}catch{}
   if(ok)t.hidden=true;
 }
 $('copy').textContent=ok?'Copied':'Select text below';
}
