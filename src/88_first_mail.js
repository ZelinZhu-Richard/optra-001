/* The front page can take an order while the graphics driver warms.
   Nothing here starts a journey, touches a save or advances a clock.
   The last explicit selection wins and can still be withdrawn. */
function openingAddress(id,race=false){
 switch(id){
  case 'begin': return 'Mount Quire';
  case 'folioDoor': return 'World atlas';
  case 'companyDoor': return 'The Drowned Press';
  case 'minuteDoor': return 'The Last Post';
  case 'turnDoor': return 'The Endless Letter';
  case 'matinee': return 'Film studio';
  case 'wingsDoor': return 'Beat the wings';
  case 'noonDoor': return 'The Lion at Noon';
  case 'openCards': return 'Postcards';
  case 'titleFiles': return 'Saved journeys';
  case 'importOld': return 'Your journey';
  case 'goInfo': return race?'Daily ascent':'Mount Quire';
  default: return '';
 }
}
function openingOrders(){
 let choice=null,closed=false;
 return {
   get chosen(){return choice;},
   offer(id,race=false){
     if(closed)return false;
     const title=openingAddress(id,race);
     if(!title)return false;
     choice={id,title,race};
     return true;
   },
   drop(file){
     if(closed||!file)return false;
     choice={file,title:'Your recording'};
     return true;
   },
   cancel(){choice=null;},
   take(){
      if(closed)return null;
      const last=choice;
      closed=true;choice=null;
      return last;
   }
 };
}
/* Compile only the meshes in the opening view, leaving the hierarchy
   intact. Three normally asks the driver to finish each program just
   before its first draw. Dispatch the work together before waiting on
   any program. Hide the occasional slow read behind the printed cover. */
function openingMaterials(scene,camera,frustum){
 const selected=[];
 scene.traverseVisible(node=>{
    if(!node.material||!node.layers.test(camera.layers))return;
    if(node.frustumCulled&&!(node.isSprite?frustum.intersectsSprite(node):frustum.intersectsObject(node)))return;
    if(Array.isArray(node.material)?node.material.every(m=>!m.visible):!node.material.visible)return;
    selected.push(node);
 });
 const visit=fn=>selected.forEach(fn);
 return {traverse:visit,traverseVisible:visit};
}
async function prepareFirstInk(entries,control){
 let from=control.now();
 for(let i=0;i<entries.length;i++){
    if(control.stop())return;
    entries[i].getUniforms();
    if(i+1<entries.length&&control.now()-from>=11){
       control.progress((i+1)/entries.length);
       await control.pass();
       from=control.now();
    }
 }
}
async function warmIsland(paper){
 if(DEV||HOLD.on||paper.otherShore()||noPicture)return;
 coverCamera(0);
 draw(0,true);
 placeTrees();placeIsles();
 scene.updateMatrixWorld();
 const matrix=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const frustum=new THREE.Frustum().setFromProjectionMatrix(matrix);
 const subject=openingMaterials(scene,camera,frustum);
 // Three keys each program by the output color space. Compile for the
 // same target as the first frame, including the direct-light fallback.
 const level=bindDaybreak(canvas.width,canvas.height);
 try{
    renderer.compile(subject,camera,scene);
 }finally{
    if(level)renderer.setRenderTarget(null);
 }
 const programs=renderer.info.programs.slice();
 await prepareFirstInk(programs,{
    stop:()=>paper.otherShore()||noPicture,
    now:()=>performance.now(),
    progress:part=>paper.tell(.28+part*.68),
    pass:()=>new Promise(resolve=>setTimeout(resolve,0))
 });
}
function openFrontPage(){
 const orders=openingOrders(),ctl=new AbortController(),watch={capture:true,signal:ctl.signal};
 const plate=$('firstMail'),back=$('unqueue'),status=$('firstNote'),line=$('foldRule');
 const offered=()=>orders.chosen?.id?$(orders.chosen.id):null;
 const direct=()=>location.hash==='#press'||location.hash==='#bellwater'||location.hash==='#thread';
 const otherShore=()=>orders.chosen?orders.chosen.id==='companyDoor'||orders.chosen.title==='Bellwater':direct();
 function tell(ratio){
    if(ratio!==undefined)line.style.transform='scaleX('+ratio.toFixed(3)+')';
    back.hidden=!orders.chosen;
    const text=orders.chosen?.title||(direct()?(location.hash==='#press'?'The Drowned Press':location.hash==='#thread'?'The Red Thread':'Bellwater'):'Folding the island…');
    if(status.textContent!==text)status.textContent=text;
 }
 function cancel(){
    offered()?.classList.remove('onOrder');
    orders.cancel();tell();
 }
 function stop(e){e.preventDefault();e.stopImmediatePropagation();}
 function order(e){
    const btn=e.target.closest?.('button');
    if(!btn)return;
    const id=btn.id;
    if(id==='unqueue'){
       stop(e);const a=offered();cancel();
       (a?.closest('#title')?a:$('begin')).focus({preventScroll:true});return;
    }
    if(id==='daily'||id==='guide'||id==='morePaths'||id==='frontBack'){cancel();return;}
    if(!openingAddress(id))return;
    stop(e);
    const race=id==='goInfo'&&!$('racing').hidden;
    cancel();
    if($('info').open)$('info').close();
    orders.offer(id,race);
    if(id==='begin'||id==='goInfo'&&!race){
       const place=$('weatherPlace').textContent;
       if(place==='Bellwater'||place==='The Underprint')orders.chosen.title=place;
    }
    if(id!=='titleFiles')startSound();
    btn.classList.add('onOrder');tell();
 }
 addEventListener('click',order,watch);
 addEventListener('keydown',e=>{
    if(e.code==='Escape'&&orders.chosen){stop(e);cancel();}
 },watch);
 // Do not let a location change start a scene between camera setup
 // and link completion. The ordinary entry points read the latest hash.
 addEventListener('hashchange',e=>{e.stopImmediatePropagation();cancel();},watch);
 addEventListener('drop',e=>{
    if(!e.dataTransfer?.files?.length||!e.target.closest?.('#title'))return;
    stop(e);cancel();titleDrags=0;titlePaper('');
    orders.drop(e.dataTransfer.files[0]);tell();
 },watch);
 document.body.classList.add('takingMail');
 plate.hidden=false;tell(.06);
 return {
    otherShore,tell,
    finish(){
       ctl.abort();
       offered()?.classList.remove('onOrder');
       const route=orders.take();
       document.body.classList.remove('takingMail');plate.hidden=true;
       return route;
    }
 };
}
