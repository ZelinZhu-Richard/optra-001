/* The race print. The illustration is only ink. Another copy of the
   game reads the controls, builds its own models and awards the points. */
function morrowPrint(run){
 const sheet=document.createElement('canvas');
 const tall=canvas.height>canvas.width;
 const w=sheet.width=tall?1160:1800,pad=39,top=94;
 const k=Math.min((w-pad*2)/canvas.width,(tall?2480:1715)/canvas.height);
 const h=Math.round(k*canvas.height),width=Math.round(k*canvas.width),x0=(w-width)/2;
 const base=top+h,bottom=sheet.height=base+(tall?392:327);
 const ctx=sheet.getContext('2d',{alpha:false});
 const cream='#fff1d5',navy='#152843',plum='#5c3563',rose='#b13d34',gold='#ffbe62';
 function text(s,x,y,f,ink=navy,cap=w,align='left'){
    ctx.fillStyle=ink;ctx.textAlign=align;ctx.textBaseline='middle';
    ctx.font=f;ctx.fillText(s,x,y,cap);
 }
 function ring(x,y,r,ink,line,dash=[]){
    ctx.strokeStyle=ink;ctx.lineWidth=line;ctx.setLineDash(dash);ctx.beginPath();
    ctx.arc(x,y,r,0,TAU);ctx.stroke();ctx.setLineDash([]);
 }
 function star(x,y,size,points,ink){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
    ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(-size,-size,2*size,2*size);
    if(points){
       ctx.fillStyle=ink;ctx.beginPath();
       ctx.moveTo(-size,-size);ctx.lineTo(-size,size);ctx.lineTo(size,size);
       if(points===2)ctx.lineTo(size,-size);
       ctx.fill();
    }
    ctx.restore();
 }
 ctx.fillStyle=cream;ctx.fillRect(0,0,w,bottom);
 for(let i=-1;i*66<w;i++){
    ctx.fillStyle=[navy,rose,plum][(i+3)%3];
    const x=i*66;
    for(const y of [0,bottom-15]){
       ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+34,y);ctx.lineTo(x+17,y+15);ctx.lineTo(x-17,y+15);ctx.fill();
    }
 }
 const lane=run.last.side<0?'BLUE CHOIR':'SUN FLEET';
 text('D E C K L E     /     A I R   M A I L',pad,55,'700 29px Body',rose,425);
 text('MOUNT QUIRE    /    '+lane+'    /    FLYLEAF BEACH',w-pad,55,'700 25px Body',navy,w-553,'right');
 ctx.drawImage(canvas,x0,top,width,h);
 ctx.strokeStyle=navy;ctx.lineWidth=3;ctx.strokeRect(x0,top,width,h);
 // Punch a seven-stop score line. Half a diamond is a rim.
 const xx=pad+15,yy=base+(tall?196:185);
 text('Race the Dawn',xx-4,base+88,'italic 600 '+(tall?97:110)+'px Book',plum,tall?658:741);
 const stars=morrowStars(run);
 for(let i=0;i<7;i++)star(xx+20+i*55+(i===6?16:0),yy,14,stars[i],i===6?rose:navy);
 text('STAR SIX',xx+432,yy,'700 23px Body',rose);
 text(morrowTime(run.time),xx+561,yy-1,'700 39px Body',navy,203);
 const line=tall?base+263:base+245;
 text('Open the original PNG in Deckle to race this flight.',xx,line+19,'600 '+(tall?35:34)+'px Body',navy,w-376);
 // A perforated postal seal with an independent inner score ring.
 ctx.save();ctx.translate(w-(tall?181:217),base+(tall?176:154));ctx.rotate(-.128);
 if(tall)ctx.scale(.874,.874);
 ctx.fillStyle=plum;ctx.beginPath();ctx.arc(0,0,121,0,TAU);ctx.fill();
 ring(0,0,120,plum,14,[8,6]);ring(0,0,111,gold,3);ring(0,0,102,cream,2,[2,7]);
 text('F L I G H T',0,-68,'700 19px Body',gold,136,'center');
 text(String(run.score),0,-7,'600 106px Book',cream,149,'center');
 text('OF  14',0,69,'700 21px Body',gold,113,'center');
 for(const side of [-1,1])star(side*84,-4,4,2,gold);
 ctx.restore();
 if(!tall){
    ctx.save();ctx.translate(w-472,base+132);ctx.rotate(-.15);
    for(let i=0;i<4;i++){
       const y=i*19;
       ctx.strokeStyle=plum;ctx.lineWidth=3.4;
       ctx.beginPath();ctx.moveTo(-112,y);
       ctx.bezierCurveTo(-71,y-27,-42,y+25,0,y);
       ctx.bezierCurveTo(54,y-27,84,y+25,117,y);ctx.stroke();
    }
    ctx.restore();
 }
 return sheet;
}
async function morrowPng(d){
 const run=morrowCard(d);
 morrowHold(d);
 d.dirty=true;morrowBoardFrame(sparkFlight,0);
 const data=morrowPack(run,d.viewer?d.head.q.tick:run.shutter);
 const page=morrowPrint(run);
 const img=await new Promise(done=>page.toBlob(done,'image/png'));
 if(!img||!data)throw Error('No print');
 const bytes=stampPng(new Uint8Array(await img.arrayBuffer()),data);
 const check=readPaperPng(bytes,morrowBytes,readPressTape)?.dawn;
 if(!check||check.score!==run.score||check.time!==run.time)throw Error('Unplayable print');
 return new Blob([bytes],{type:'image/png'});
}
async function morrowSend(d){
 if(!d||d.printing||d.viewer?.study)return;
 d.printing=true;
 morrowNotice(d,'Printing a playable PNG…');
 const run=morrowCard(d);
 try{
    const file=await morrowPng(d);
    if(sparkFlight?.board!==d||run!==morrowCard(d))return;
    const a=document.createElement('a'),url=URL.createObjectURL(file);
    a.href=url;a.download='Deckle-Race-the-Dawn-'+run.score+'pts-'+run.time+'.png';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    morrowNotice(d,'Share the original PNG. Open it on Deckle’s title screen to race.');
 }catch{morrowNotice(d,'Couldn’t print this flight. Please try again.');}
 finally{d.printing=false;}
}
function morrowAddress(run){
 if(run===morrowCards.film)return '#under-her-wing';
 const code=morrowCode(run);
 return code?'#dawn-'+code:'';
}
async function morrowCopyLink(d){
 if(!d||!/^https?:$/.test(location.protocol))return;
 const hash=morrowAddress(morrowCard(d));if(!hash)return;
 const link=location.origin+location.pathname+hash;
 try{
    await navigator.clipboard.writeText(link);
    morrowNotice(d,hash==='#under-her-wing'?'Copied a link to Tuck’s catch.':'Race link copied. It includes this flight’s controls.');
 }catch{morrowNotice(d,'Couldn’t copy a link here. Share the race PNG instead.');}
}
$('morrowStill').onclick=$('morrowPrint').onclick=()=>morrowSend(sparkFlight?.board);
$('morrowLink').onclick=()=>morrowCopyLink(sparkFlight?.board);
