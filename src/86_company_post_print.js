/* Photographs made at the chapter desk remember the scene. A print
   from the pause or results screen remembers every move up to the shot. */
function crewLastPaper(d,edge=2048){
 const p=d.post,m=p.m,view=d.view,l=p.play,i=m.i;
 const a=clamp(d.pw/d.ph,.544,2.11),tall=a<.925;
 const w=Math.round(edge*Math.min(1,a)),h=Math.round(edge*Math.min(1,1/a));
 const lip=Math.round(w*.026),band=Math.round(w*(tall?.208:.104));
 const cv=document.createElement('canvas');cv.width=w+lip*2;cv.height=h+band+lip;
 const g=cv.getContext('2d',{alpha:false});
 const size=renderer.getSize(new THREE.Vector2()),ratio=renderer.getPixelRatio();
 const sheet=g.createLinearGradient(0,0,w,h+band);
 sheet.addColorStop(0,'#ffeac3');sheet.addColorStop(.5,'#fff4db');sheet.addColorStop(1,'#f6e2b8');
 g.fillStyle=sheet;g.fillRect(0,0,cv.width,cv.height);
 try{
    renderer.setSize(w/ratio,h/ratio,false);
    if(l)crewFXTick(d,d.q,0,w/h);
    else crewLastProject(p.run,m,w/h,CALM);
    g.drawImage(renderer.domElement,lip,lip,w,h);
 }finally{
    renderer.setSize(size.x,size.y,false);d.dirty=true;
 }
 g.strokeStyle='#af814f';g.lineWidth=w*.001;g.strokeRect(lip,lip,w,h);
 g.save();g.translate(lip,h+lip);
 const unit=band*.01,ix=tall?w*.742:w*.825;
 const film=CREW_LAST_REEL[i],live=l?.age>0;
 const time=crewLastClock(live?l.age:m.tick,true);
 const line=(text,x,k,n,type,width,ink,weight='700')=>{
    g.font=weight+' '+n*unit+'px '+type+',serif';g.fillStyle=ink;
    g.fillText(text,x,k*unit,width);
 };
 line('DECKLE   /   THE LAST POST    ·    '+time,0,30,11,'Body',ix*.933,'#a43924');
 line(film.place,0,71,28.2,'Deck',ix*.56,'#142d3b','600');
 const sx=ix*.984;
 g.textAlign='right';
 line(live?crewBio(crewLead(d.q)).name+'’s take':film.title,sx,46,17.36,'Book',ix*.353,'#1c3b4c','italic 600');
 line('DROP ON THE TITLE TO PLAY',sx,69,9.49,'Body',ix*.382,'#2b5258');
 g.strokeStyle='#a27a51';g.lineWidth=1.41;g.beginPath();
 const stampX=ix+(w-ix)*.64;
 for(let j=0;j<4;j++){
    for(let n=0;n<68;n++){
       const x=ix+(w-ix)*(.1+.0121*n),y=(32+j*9)*unit+2.764*unit*Math.sin(n*.157);
       if(!n)g.moveTo(x,y);else g.lineTo(x,y);
    }
 }
 g.stroke();printSeal(g,stampX,band*.517,band*.362,i);g.restore();
 return cv;
}
async function crewLastPng(d,edge){
 const {m,play}=d.post;
 const tape=crewLastPack(m.tick,play?.age?play:null);
 if(!tape)throw Error('Unknown projection');
 const sheet=crewLastPaper(d,edge);
 const image=await new Promise(done=>sheet.toBlob(done,'image/png'));
 if(!image||image.size+tape.length+12>cardPngLimit)throw Error('Oversize print');
 const bytes=stampPng(new Uint8Array(await image.arrayBuffer()),tape);
 const item=readPaperPng(bytes,CREW_LAST_BYTES,readPressTape)?.post;
 if(!item||item.tick!==m.tick||item.age!==(play?.age||0))throw Error('Bad print');
 return bytes;
}
async function crewLastSave(d){
 const p=d.post;
 if(!p.pane||p.printing)return;
 p.printing=true;
 const note=$('crPage').querySelector('.postOutput');
 note.textContent='Making a playable photograph…';
 try{
    const bytes=await crewLastPng(d,TOUCHY?1536:2048);
    if(d!==companyDesk)return;
    const file=new Blob([bytes],{type:'image/png'}),url=URL.createObjectURL(file);
    const link=document.createElement('a');
    link.download='Deckle-The-Last-Post-0'+(p.m.i+1)+'-'+(p.play?.age?'take':'still')+'.png';
    link.href=url;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    note.textContent='Drop the original PNG on the title screen to play it.';
 }catch{note.textContent='Couldn’t make the print. Try another frame.';}
 finally{p.printing=false;d.dirty=true;}
}
