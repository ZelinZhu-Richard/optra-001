/* A photograph from a rival, the opening flight or a player's race.
   It is a normal DZ2 letter. The crop and lens live only in the PNG.
   On return the viewer can still step, practise or race the original. */
function sunPrintOpen(d){
 if(!d?.viewer||d.still||d.printing||noPicture)return;
 morrowClearNotice(d);morrowHold(d);morrowBoardFrame(sparkFlight,0);
 closeDaybreak();
 const p=d.still={practice:!!d.viewer.study,sea:true,mode:0,z:1,x:.5,y:.5,points:new Map(),s:null};
 try{p.s=sunPrintStudio();}catch{}
 if(!p.s)p.mode=2;
 $('morrowBoard').classList.add('composing');
 show('morrowViewer',false);show('sunStudio',true);
 $('sunHead').firstElementChild.textContent=p.practice?'Practice photo':'Sun print';
 $('sunHead').lastElementChild.textContent=morrowTime(d.head.q.tick);
 sunPrintResize(p);
 morrowFocus($('sunPaper'));
}
function sunPrintResize(p){
 p.points.clear();p.job=null;p.pick=null;
 sunPrintDry(p);
 p.box=sunPrintFrame(camera.aspect,TOUCHY||Q.small||p.hd,renderer.capabilities.maxTextureSize);
 const edge=$('sunEdge');
 edge.style.width=p.box.w*100+'%';edge.style.height=p.box.h*100+'%';
 sunPrintAim(p,p.x,p.y,p.z);
 sunPrintUpdate(p);
}
function sunPrintExit(d,lost=false){
 const p=d.still;
 if(!p)return;
 clearTimeout(p.timer);p.job=null;sunPrintDispose(p);
 d.still=null;d.dirty=true;
 show('sunStudio',false);show('morrowViewer',true);
 $('morrowBoard').classList.remove('composing');
 if(!lost){morrowFocus($('sunFrame'));morrowBoardFrame(sparkFlight,0);}
}
function sunPrintLabel(p){
 const hd=p.box.width<3840&&p.box.height<3840;
 const back=$('sunBack'),lens=$('sunLens'),save=$('sunPaper');
 back.lastElementChild.textContent=p.job?'Cancel':'Back';
 show('sunDials',!p.job);show('sunGuide',!p.job);show('sunProgress',!!p.job);
 show('sunReset',!p.job);show('sunLens',!!p.s);
 save.lastElementChild.textContent=hd?'Save HD':'Save 4K';
 save.title=(p.practice?'Save a photo only · ':'Save a playable ')+p.box.width+' × '+p.box.height+' PNG · S';
 const title=['Dawn',p.focus?(p.focus<90?p.focus.toFixed(1)+' m':'Far'):'Focus','Clear'][p.mode];
 lens.lastElementChild.textContent=title;
 lens.setAttribute('aria-label','Lens · '+(p.mode===1?'Portrait · ':'')+title+'. Change lens');
 const u=$('sunZoom');
 u.value=p.z;u.setAttribute('aria-valuetext',p.z.toFixed(2)+' times');
 setText('sunPowers',p.z.toFixed(1)+'×');
 const gesture=touchUI?'Pinch to zoom':padUI?'LB / RB zoom':'Scroll to zoom';
 const focus=p.s?(padUI?' · Y to focus':touchUI?' · Tap to focus':' · Click to focus'):'';
 setText('sunGuide',(p.practice?'Photo only · ':'')+gesture+(padUI?' · Right stick to frame':' · Drag to frame')+focus);
}
function sunPrintUpdate(p,keep=false){
 if(!keep){p.pick=null;show('sunSpot',false);}
 p.changed=true;
 sunPrintLabel(p);
}
function sunPrintTarget(p,x=.5,y=.5){
 if(!p.s||p.job)return;
 if(Math.abs(x-.5)>.5*p.box.w||Math.abs(y-.5)>.5*p.box.h)return;
 p.pick={x,y};p.mode=1;
 const spot=$('sunSpot');
 spot.style.left=x*100+'%';spot.style.top=y*100+'%';show('sunSpot',true);
 clearTimeout(p.timer);p.timer=setTimeout(()=>show('sunSpot',false),1050);
 sunPrintUpdate(p,true);
}
function sunPrintLens(p){
 if(!p.s||p.job)return;
 if(!p.mode)sunPrintTarget(p);
 else{p.mode=(p.mode+1)%3;p.focus=0;sunPrintUpdate(p);}
}
function sunPrintCancel(d){
 const p=d.still;
 if(!p.job){sunPrintExit(d);return;}
 p.job=null;sunPrintDry(p);sunPrintUpdate(p);morrowFocus($('sunPaper'));
}
function sunPrintBegin(d,deliver=sunPrintDownload){
 const p=d.still;
 if(!p||p.job||noPicture)return;
 const run=p.practice?null:morrowCard(d),tick=d.head.q.tick,tape=run&&morrowPack(run,tick);
 if(!p.practice&&!tape){morrowNotice(d,'Choose a later moment.');return;}
 p.points.clear();morrowClearNotice(d);sunPrintDry(p);
 const {width,height}=p.box;
 p.job={deliver,run,tick,tape,width,height,hd:Math.max(width,height)<3840};
 sunPrintUpdate(p,true);
 show('sunSpot',false);setText('sunProgress','Opening shutter…');
 morrowFocus($('sunBack'));
}
function sunPrintDownload(file,tick,practice=false){
 const name=(practice?'Deckle-Practice-':'Deckle-Dawn-')+tick+'.png';
 const alt=practice?'A photograph of your practice catch':'A playable photograph from Race the Dawn';
 offerStill(file,name,alt);
}
function offerStill(file,name,alt){
 const a=document.createElement('a'),url=URL.createObjectURL(file);
 a.href=url;a.download=name;
 const picture=$('imageCard'),view=$('imageView'),old=picture.alt;
 picture.src=url;picture.alt=alt;
 view.addEventListener('close',()=>{
    if(picture.src===url){picture.removeAttribute('src');picture.alt=old;}
    URL.revokeObjectURL(url);
 },{once:true});
 view.showModal();document.body.append(a);a.click();a.remove();
}
function sunPrintFail(d,p){
 if(d.still!==p)return;
 const hd=p.job&&!p.job.hd;
 if(p.job)sunPrintCancel(d);
 else if(p.s){sunPrintDispose(p);p.mode=2;p.focus=0;sunPrintUpdate(p);}
 else{sunPrintExit(d);morrowNotice(d,p.practice?'Couldn’t save this photo. Try another moment.':'Try the race PNG instead.');return;}
 if(hd){p.hd=true;sunPrintResize(p);}
 morrowNotice(d,hd?'Couldn’t develop that size. Try Save HD.':p.practice?
    (p.s?'Try the clear lens.':'Couldn’t save this photo. Try another moment.'):'Try the clear lens or the race PNG.');
}
function sunPrintFinish(d,p){
 const job=p.job;
 job.encoding=true;
 setText('sunProgress','Developing '+job.width+' × '+job.height+'…');
 const page=sunPrintDevelop(p);
 sunPrintDry(p);
 page.toBlob(async image=>{
    const here=()=>!noPicture&&sparkFlight?.board===d&&d.still===p&&p.job===job;
    if(!here())return;
    try{
       if(!image)throw Error('No print');
       if(p.practice)job.deliver(image,job.tick,true);
       else{
          const data=new Uint8Array(await image.arrayBuffer());
          if(!here())return;
          const bytes=sunPrintSeal(data,job.tape,job.run,job.tick);
          if(!bytes)throw Error('Unreadable print');
          job.deliver(new Blob([bytes],{type:'image/png'}),job.tick);
       }
       p.job=null;sunPrintUpdate(p);
       if(!$('imageView').open)morrowFocus($('sunPaper'));
    }catch{if(here())sunPrintFail(d,p);}
 },'image/png');
}
function sunPrintFrameStep(d){
 const p=d.still;
 if(!p||noPicture||p.job?.encoding)return;
 try{
    if(p.changed)sunPrintProject(p);
    const b=p.plate;
    if(!b||b.count>=b.total)return;
    sunPrintRay(p);
    if(!p.job)return;
    if(b.count===b.total)sunPrintFinish(d,p);
    else setText('sunProgress','Exposure '+b.count+' of '+b.total+' · '+b.width+' × '+b.height);
 }catch{sunPrintFail(d,p);}
}
function sunPrintKeys(p,x,y,ratio){
 if(p.job)return;
 const a=p.x,b=p.y,z=p.z;
 sunPrintAim(p,a+x/z,b+y/z,z*ratio);
 if(a!==p.x||b!==p.y||z!==p.z)sunPrintUpdate(p);
}
function sunPrintKey(d,e){
 const p=d.still,k=e.code;
 if($('imageView').open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(k==='Tab')morrowNav(e.shiftKey?-1:1,true);
 else if(e.repeat&&['Escape','KeyS','KeyL','KeyF','KeyR'].includes(k))return;
 else if(k==='Escape')sunPrintCancel(d);
 else if(p.job)return;
 else if(k==='KeyS')sunPrintBegin(d);
 else if(k==='KeyL')sunPrintLens(p);
 else if(k==='KeyF')sunPrintTarget(p);
 else if(k==='KeyR')$('sunReset').click();
 else if(k==='Equal'||k==='NumpadAdd'||k==='Minus'||k==='NumpadSubtract')
    sunPrintKeys(p,0,0,k==='Equal'||k==='NumpadAdd'?1.106:1/1.106);
 else if(k.startsWith('Arrow')&&e.target!==$('sunZoom')){
    const a=e.shiftKey?.009:.05;
    sunPrintKeys(p,(+(k==='ArrowRight')-(k==='ArrowLeft'))*a,(+(k==='ArrowDown')-(k==='ArrowUp'))*a,1);
 }else return;
 e.preventDefault();
}
function sunPrintPad(d,f,dt){
 const p=d.still;
 if($('imageView').open){if(f.tap&(PAD.b|PAD.a))$('imageView').close();return;}
 if(f.tap&PAD.b||p.job&&f.tap&PAD.a){sunPrintCancel(d);return;}
 if(p.job)return;
 if(f.tap&PAD.x){sunPrintLens(p);return;}
 if(f.tap&PAD.y){sunPrintTarget(p);return;}
 if(f.tap&PAD.a){
    const b=document.activeElement;
    if($('sunStudio').contains(b)&&b.matches('button'))b.click();
    else sunPrintBegin(d);
    return;
 }
 let z=f.tap&PAD.lb?1/1.2:f.tap&PAD.rb?1.2:1;
 if(f.nav){
    if(document.activeElement===$('sunZoom')&&['left','right'].includes(f.nav))z=f.nav==='left'?1/1.1:1.1;
    else morrowNav(f.nav);
 }
 const speed=.719*Math.min(.08,dt);
 sunPrintKeys(p,(f.rx||0)*speed,(f.ry||0)*speed,z);
}
function sunPrintPoint(e){
 const p=sparkFlight?.board?.still;
 if(!p||p.job)return;
 const floor=$('sunGround'),r=floor.getBoundingClientRect();
 const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 if(e.type==='wheel'){
    if(e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    sunPrintPull(p,x,y,p.z*Math.exp(-clamp(e.deltaY*(e.deltaMode?.028:.0014),-.205,.205)));
    sunPrintUpdate(p);return;
 }
 const id=e.pointerId,v=p.points.get(id);
 if(e.type==='pointerdown'){
    if(e.button!==0||p.points.size>=2)return;
    floor.setPointerCapture(id);
    for(const h of p.points.values())h.drag=true;
    p.points.set(id,{x,y,x0:x,y0:y,drag:p.points.size>0});
 }else if(!v)return;
 else if(e.type!=='pointermove'){
    p.points.delete(id);
    if(e.type==='pointerup'&&!v.drag)sunPrintTarget(p,x,y);
 }else{
    if(!v.drag&&Math.hypot((x-v.x0)*r.width,(y-v.y0)*r.height)<6)return;
    v.drag=true;
    let z=p.z,a=v.x,b=v.y,c=x,h=y;
    for(const other of p.points.values())if(other!==v){
       const dist=(u,t)=>Math.max(9,Math.hypot((u-other.x)*r.width,(t-other.y)*r.height));
       z=clamp(z*dist(x,y)/dist(v.x,v.y),1,3.5);
       a=(a+other.x)*.5;b=(b+other.y)*.5;c=(x+other.x)*.5;h=(y+other.y)*.5;
    }
    sunPrintAim(p,p.x+(a-.5)/p.z-(c-.5)/z,p.y+(b-.5)/p.z-(h-.5)/z,z);
    v.x=x;v.y=y;sunPrintUpdate(p);
 }
}
$('sunFrame').onclick=()=>sunPrintOpen(sparkFlight?.board);
$('sunPaper').onclick=()=>sunPrintBegin(sparkFlight.board);
$('sunBack').onclick=()=>sunPrintCancel(sparkFlight.board);
$('sunReset').onclick=()=>{
 const p=sparkFlight.board.still;
 if(p.job)return;
 sunPrintAim(p,.5,.5,1);p.focus=0;p.mode=p.s?0:2;
 sunPrintUpdate(p);
};
$('sunZoom').oninput=e=>{
 const p=sparkFlight?.board?.still;
 if(!p||p.job)return;
 sunPrintAim(p,p.x,p.y,+e.target.value);sunPrintUpdate(p);
};
$('sunLens').onclick=()=>sunPrintLens(sparkFlight.board.still);
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','wheel'])
 $('sunGround').addEventListener(type,sunPrintPoint,{passive:false});
