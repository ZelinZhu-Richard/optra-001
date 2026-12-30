/* Album. The photograph is a new render at print resolution with a
   letterpress border. Opening a card reads only its limited control tape. */
let albumJob=0,albumUrl=null,albumData=null;
function printSeal(g,x,y,r,index){
 g.save();g.translate(x,y);g.rotate(-.18);
 g.strokeStyle=g.fillStyle='#b13d27';g.lineWidth=r*.034;
 for(const k of [1,.875]){
    g.beginPath();g.arc(0,0,k*r,0,TAU);g.stroke();
 }
 for(let i=0;i<32;i++){
    g.beginPath();g.moveTo(0,-.872*r);g.lineTo(0,-(i%4===0?.745:.812)*r);g.stroke();g.rotate(TAU/32);
 }
 g.save();g.scale(r/24,r/24);
 g.beginPath();g.moveTo(-16,0);
 if(index===4){
    g.lineTo(8,-12);g.lineTo(2,-2);g.lineTo(15,-6);g.lineTo(6,2);
    g.lineTo(1,3);g.lineTo(-7,11);g.lineTo(-5,3);
 }else{
    g.lineTo(16,-11);g.lineTo(4,11);g.lineTo(-1,4);
    g.lineTo(9,-5);g.lineTo(-5,2);
 }
 g.closePath();g.fill();
 g.restore();
 g.font='700 '+r*.316+'px Body,sans-serif';g.textAlign='center';g.fillText('0'+(index+1),0,r*.703);
 g.restore();
}
function printPicture(a){
 const cv=document.createElement('canvas'),g=cv.getContext('2d');
 const vertical=camera.aspect<.86;
 const aspect=clamp(camera.aspect,.69,1.9),w=vertical?1240:1800,h=Math.round(w/aspect);
 const fw=w+80,fh=h+201;
 cv.width=fw;cv.height=fh;
 g.fillStyle='#fff3d7';g.fillRect(0,0,fw,fh);
 airmail(g,fw,fh,13);
 const original=renderer.getSize(new THREE.Vector2()),ratio=renderer.getPixelRatio(),old=camera.aspect;
 try{
    renderer.setSize(w/ratio,h/ratio,false);
    camera.aspect=aspect;cardShot(a);renderWorld();
    g.drawImage(canvas,40,40,w,h);
 }finally{
    renderer.setSize(original.x,original.y,false);
    camera.aspect=old;cardShot(a);renderWorld();
 }
 g.strokeStyle='#af9062';g.lineWidth=1.35;g.strokeRect(40,40,w,h);
 const y=h+41;
 g.fillStyle='#9a412f';g.font='700 20px Body,sans-serif';
 g.fillText('Nº 0'+(1+a.index)+'     /     '+a.act.place.toUpperCase(),54,y+45);
 g.font='600 68px Book,Georgia,serif';g.fillStyle='#203748';g.fillText(a.act.name,50,y+114,w*.45);
 g.textAlign='right';g.font='600 63px Deck,Georgia,serif';g.fillText('Deckle',fw-200,y+72);
 g.font='700 17px Body,sans-serif';g.fillStyle='#95412f';g.fillText('T H E   L A S T   L I G H T',fw-199,y+106);
 printSeal(g,fw-111,y+74,56,a.index);
 g.textAlign='center';g.fillStyle='#253c47';g.font='italic 600 28px Book,serif';
 g.fillText(cardCue(a).value,fw*.55,y+63);
 g.font='600 18px Body,sans-serif';g.fillStyle='#6d5d47';g.fillText('PLAY IN DECKLE    ·    '+cardClockAt(a.tick),fw*.55,y+97);
 return cv;
}
function clearPrint(){
 albumJob++;albumData=null;clearShortFilm();
 if(albumUrl){
    const url=albumUrl;
    $('printPhoto').removeAttribute('src');albumUrl=null;
    setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
}
async function printCard(){
 if(mode!=='postcard'||$('printDesk').open)return;
 holdCard();clearPrint();
 const job=albumJob;
 const a=cardDesk.reel,stamp=a.tick;
 const bytes=packCard(a.index,a.words,stamp);
 const hosted=/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[::1\])/.test(location.hostname);
 show('printShare',hosted);show('printPhoto',false);$('printSave').disabled=true;
 setText('printLine','Folding the postcard…');$('printDesk').showModal();
 albumData=bytes;
 try{
    if(cardDesk.dirty)cardFrame(0);
    const pic=printPicture(a);
    const blob=await new Promise(resolve=>pic.toBlob(resolve,'image/png'));
    if(!blob||blob.size+bytes.length+12>cardPngLimit)throw Error();
    const image=stampPng(new Uint8Array(await blob.arrayBuffer()),bytes);
    if(job!==albumJob)return;
    if(!readCardPng(image))throw Error();
    albumUrl=URL.createObjectURL(new Blob([image],{type:'image/png'}));
    $('printPhoto').src=albumUrl;show('printPhoto',true);
    setText('printLine',a.act.name+'   ·   '+cardClockAt(stamp)+'   ·   '+bytes.length+' bytes of flight controls');
    $('printSave').disabled=false;
 }catch{
    if(job===albumJob)setText('printLine','Couldn’t print this frame. You can still open another postcard here.');
 }finally{
    if(job===albumJob)offerShortFilm(job);
 }
}
async function receiveCard(file){
 if(!file||mode!=='postcard'||shortFilm.job)return;
 const visit=cardDesk.reel;
 holdCard();
 const {film,turn,yesterday,folio,card:data}=await openDeckleMedia(file);
 if(mode!=='postcard'||visit!==cardDesk.reel)return;
 if(turn||film||yesterday||folio){
    if($('printDesk').open)$('printDesk').close();
    if(folio){
       returnCard();if(mode==='minute')leaveMinute();folioOpen(folio.page,false,folio);return;
    }
    if(yesterday){returnCard();openYesterday(yesterday);return;}
    if(turn){returnCard();openRibbon(turn);return;}
    returnCard();openCinema(newCinema(film,'shared'),false);return;
 }
 if(!data){
    if(!$('printDesk').open){
       clearPrint();show('printPhoto',false);show('printShare',false);
       $('printSave').disabled=true;$('printDesk').showModal();
    }
    setText('printLine',file.size>cardPngLimit&&file.type==='image/png'?'Choose an original postcard up to 16 MB.':
       'No playable flight found. Try the original Deckle PNG or MP4. Messaging apps sometimes remove the controls.');
    return;
 }
 if($('printDesk').open)$('printDesk').close();
 loadCard(data.index,data);
}
function followCardLink(){
 const hash=location.hash;
 const lesson=/^#reprise(?:-([1-6]))?$/.exec(hash);
 if(lesson&&mode==='title'&&!document.querySelector('dialog[open]')){
    borrowNoon();hourStudyOpen(lesson[1]?Number(lesson[1])-1:0);
    if(lesson[1]&&!CALM)hourStudyTake(false,true);
    return;
 }
 if((hash==='#under-her-wing'||hash==='#silver-feather')&&mode==='title'&&!document.querySelector('dialog[open]')){
    if(hash==='#silver-feather')morrowFeather();
    else morrowOpen(null,true);
    return;
 }
 if(/^#dawn(?:-|$)/.test(hash)&&mode==='title'&&!document.querySelector('dialog[open]')){
    const mail=hash==='#dawn'?null:morrowOpenCode(hash.slice(6));
    if(hash!=='#dawn'&&!mail){titlePaper('This race link is incomplete. Ask for the original PNG.');return;}
    morrowOpen(mail);return;
 }
 if(hash==='#firstlight'&&mode==='title'&&!document.querySelector('dialog[open]')){sparkTitle(false,true);return;}
 if(hash==='#sunfilm'&&mode==='title'&&!document.querySelector('dialog[open]')){startSunFilm(true);return;}
 if(hash==='#sunroad'&&mode==='title'&&!document.querySelector('dialog[open]')){startRoad(true);return;}
 if(hash==='#noon'&&mode==='title'&&!document.querySelector('dialog[open]')){borrowNoon();return;}
 if((hash==='#wings'||hash==='#wingrun')&&mode==='title'&&!document.querySelector('dialog[open]')){
    startWingbeat(true);
    if(hash==='#wingrun')launchWingRelay();
    return;
 }
 if(hash==='#hill'&&mode==='title'&&!document.querySelector('dialog[open]')){
    loadCard(postcardActs.findIndex(a=>a.id==='hill'),null,true);return;
 }
 if(!hash.startsWith('#postcard=')||mode!=='title'||document.querySelector('dialog[open]'))return;
 const data=readCardCode(hash.slice(10));
 if(data)loadCard(data.index,data,true);
}
addEventListener('hashchange',followCardLink);
$('cardPrint').onclick=printCard;
$('printClose').onclick=closeShortFilm;
$('printDesk').addEventListener('cancel',e=>{if(shortFilm.job){e.preventDefault();closeShortFilm();}});
$('printDesk').addEventListener('close',clearPrint);
$('printOpen').onclick=()=>{$('printFile').value='';$('printFile').click();};
$('printFile').onchange=e=>receiveCard(e.target.files?.[0]);
$('printSave').onclick=()=>{
 if(!albumUrl)return;
 const a=document.createElement('a'),r=cardDesk.reel;
 a.href=albumUrl;a.download='Deckle-'+r.act.id+'-'+r.tick+'.png';
 document.body.append(a);a.click();a.remove();
 setText('printLine','Look for '+a.download+' in your downloads.');
};
$('printShare').onclick=async()=>{
 if(!albumData)return;
 const job=albumJob,link=location.origin+location.pathname+'#postcard='+cardLinkCode(albumData);
 try{
    await navigator.clipboard.writeText(link);
    if(job===albumJob)setText('printLine','Flight link copied. It includes your controls and the selected frame.');
 }catch{if(job===albumJob)setText('printLine','Couldn’t copy in this browser. Save the PNG to share your flight.');}
};
let cardDrags=0;
$('postcards').addEventListener('dragenter',e=>{
 if(!e.dataTransfer?.types.includes('Files'))return;
 e.preventDefault();cardDrags++;show('cardDrop',true);holdCard();
});
$('postcards').addEventListener('dragleave',()=>{if(--cardDrags<=0){cardDrags=0;show('cardDrop',false);}});
$('postcards').addEventListener('dragover',e=>{e.preventDefault();});
$('postcards').addEventListener('drop',e=>{
 e.preventDefault();cardDrags=0;show('cardDrop',false);receiveCard(e.dataTransfer?.files[0]);
});
