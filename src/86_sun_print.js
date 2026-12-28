/* A whole frame fits inside the white edge. No UI, rendered file
   pixels or text from the outside world ever enters the impression. */
function sunPostcard(d){
 const sheet=document.createElement('canvas'),tall=canvas.height>canvas.width;
 const edge=tall?1200:1800,pad=34;
 const scale=Math.min((edge-2*pad)/canvas.width,(tall?2760:1780)/canvas.height);
 const width=Math.round(canvas.width*scale),height=Math.round(canvas.height*scale),left=(edge-width)/2;
 sheet.width=edge;sheet.height=height+pad+(tall?342:264);
 const c=sheet.getContext('2d',{alpha:false}),red='#ad3824',ink='#122e41',gold='#ffcf76';
 c.fillStyle='#fff3d9';c.fillRect(0,0,edge,sheet.height);
 c.drawImage(canvas,left,pad,width,height);
 // The registration stripes run right around the teeth of the stamp.
 const bay=height+pad;
 c.lineWidth=3;c.strokeStyle='#f1d39b';c.strokeRect(left-2,pad-2,width+4,height+4);
 c.fillStyle=ink;c.textAlign='left';c.textBaseline='middle';
 const label=(text,x,y,font,col=ink,max=edge)=>{
    c.font=font;c.fillStyle=col;c.fillText(text,x,y,max);
 };
 const number=String(d.shot+1).padStart(2,'0');
 const s=Math.floor(d.frame/30),t=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 label('D E C K L E     /     T H E    S U N    R O A D',64,bay+(tall?62:57),'700 26px Body',red);
 label(d.cut.title,59,bay+(tall?144:123),'italic 600 '+(tall?78:90)+'px Book',ink,edge-(tall?357:401));
 label('Open in Deckle to play this moment.',64,bay+(tall?223:200),'600 '+(tall?34:32)+'px Body',ink);
 c.save();
 c.translate(edge-(tall?161:184),bay+(tall?140:118));c.rotate(-.125);
 c.textAlign='center';
 for(const r of [103,92]){
    c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=red;c.lineWidth=r>99?6:2;c.stroke();
 }
 for(let i=0;i<36;i++){
    c.fillStyle=red;c.fillRect(-1.5,-88,3,i%3?6:10);c.rotate(TAU/36);
 }
 label('SCENE',0,-48,'700 18px Body',red);
 label(number,0,-1,'600 59px Book',red);
 label(t,0,48,'700 21px Body',red);
 c.restore();
 for(let i=0;i*49<edge;i++){
    const x=i*49-34,y=sheet.height;
    c.fillStyle=[ink,red,gold][i%3];
    c.beginPath();c.moveTo(x,y);c.lineTo(x+17,y-16);c.lineTo(x+41,y-16);c.lineTo(x+25,y);c.fill();
 }
 return sheet;
}
async function sunScenePng(d){
 const ticket=sunEnvelope(d.frame);
 const page=sunPostcard(d);
 const img=await new Promise(done=>page.toBlob(done,'image/png'));
 if(!img)throw Error('Could not print');
 const bytes=stampPng(new Uint8Array(await img.arrayBuffer()),ticket);
 if(!readPaperPng(bytes,cardTapeLimit,readPressTape)?.sun)throw Error('Missing scene');
 return new Blob([bytes],{type:'image/png'});
}
async function pressSunScene(){
 const d=sunReel;
 if(!d||d.seeking||d.printing||mode!=='sunshow')return;
 const scene=d.shot;
 d.printing=true;holdSunFilm(true);
 clearTimeout(d.notice);
 show('sunNotice',true);setText('sunNotice','Printing the scene…');
 try{
    sunFilmFrame(0);
    const file=await sunScenePng(d);
    if(sunReel!==d)return;
    const a=document.createElement('a'),url=URL.createObjectURL(file);
    a.href=url;a.download='Deckle-The-Sun-Road-'+String(scene+1).padStart(2,'0')+'.png';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    setText('sunNotice','Open the PNG on the title screen to play this moment.');
 }catch{if(d===sunReel)setText('sunNotice','Couldn’t print this frame. Please try again.');}
 finally{
    d.printing=false;
    if(d===sunReel){
       $('sunStill').disabled=d.seeking;
       d.notice=setTimeout(()=>{if(sunReel===d)show('sunNotice',false);},4200);
    }
 }
}
$('sunStill').onclick=pressSunScene;
