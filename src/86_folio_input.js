function folioPad(f,dt){
 const d=folioReader,s=d.s,p=f.tap;
 if(p&(PAD.lb|PAD.rb)){folioChange(p&PAD.rb?1:-1);return true;}
 if(p&PAD.y){$('foInspect').click();return true;}
 if(s.look&&p&(PAD.b|PAD.menu)){folioMode(d,false);padFocus($('foGo'));return true;}
 const x=f.rx,y=f.ry;
 const z=((f.held&PAD.rt?1:0)-(f.held&PAD.lt?1:0))*dt;
 if(x||y||z){folioLook(s,x*dt*2.296,y*dt*1.304,z);return true;}
 return false;
}
const FOLIO_LINKS=['quire','bellwater','archive','train','tide','ribbon','thread','sound','pleat'];
function folioDeepLink(){
 const {hash}=location;
 if(hash==='#atlas')folioOpen(0,true);
 else if(hash.startsWith('#atlas=')){
    const photo=folioReadLink(hash.slice(7));
    if(photo)folioOpen(photo.page,true,photo);
    else if(mode==='title'){
       titlePaper('This atlas link is incomplete.');
       titleDropTimer=setTimeout(()=>titlePaper(''),2910);
    }
 }
 else if(hash.startsWith('#atlas-')){
    const i=FOLIO_LINKS.indexOf(hash.slice(7));
    if(i>=0)folioOpen(i,true);
 }
}
addEventListener('hashchange',folioDeepLink);
addEventListener('keydown',e=>{
 const d=folioReader;
 if(!d||mode!=='folio'||e.metaKey||e.altKey||e.ctrlKey||document.querySelector('dialog[open]'))return;
 const s=d.s,k=e.code;
 if(k==='Escape'||d.routes&&k==='KeyM')folioBack(d);
 else if(s.look&&k==='Space')$('foPlay').click();
 else if(e.target===$('foTime'))return;
 else if(s.look&&(k==='ArrowRight'||k==='ArrowLeft')){
    s.frozen=true;s.time=Math.max(0,s.time+(k==='ArrowRight'?1:-1)*(e.shiftKey?1:1/30));
    folioClockUI(d);
 }
 else if(k==='ArrowRight'||k==='ArrowLeft')folioChange(k==='ArrowRight'?1:-1);
 else if(k==='KeyA'||k==='KeyD')folioLook(s,k==='KeyD'?.213:-.213,0);
 else if(k==='KeyW'||k==='KeyS')folioLook(s,0,k==='KeyW'?.11:-.11);
 else if(k==='Equal'||k==='Minus')folioLook(s,0,0,k==='Equal'?.076:-.076);
 else if(k==='KeyI')$('foInspect').click();
 else if(k==='Home')folioChoose(d,0);
 else if(k==='End')folioChoose(d,FOLIO_LEAVES-1);
 else if((k==='Enter'||k==='Space')&&e.target.tagName!=='BUTTON'){
   if(s.look)folioMode(d,false);
   else folioLaunch(false);
 }else return;
 e.preventDefault();e.stopImmediatePropagation();
},true);
{
 const el=$('foView');
 const span=d=>{
   if(d.pointers.size!==2)return 0;
   const [a,b]=d.pointers.values();
   return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
 };
 el.addEventListener('pointerdown',e=>{
    const d=folioReader;
    if(!d||e.button||e.target!==el||d.s.anim||d.pointers.size>=2)return;
    e.preventDefault();el.setPointerCapture(e.pointerId);
    d.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    d.s.hand={gap:span(d)};
 });
 el.addEventListener('pointermove',e=>{
    const d=folioReader;if(!d||!d.s.hand)return;
    const {s}=d,p=d.pointers.get(e.pointerId);
    if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;
    const gap=span(d);
    if(gap)folioLook(s,0,0,Math.log(gap/s.hand.gap));
    else folioLook(s,-dx*4.2/Math.max(310,d.w),dy*2.716/Math.max(380,d.h));
    s.hand.gap=gap;
 });
 const dropped=e=>{
    const d=folioReader;if(!d)return;
    d.pointers.delete(e.pointerId);
    if(!d.pointers.size)d.s.hand=null;
 };
 el.addEventListener('lostpointercapture',dropped);
 el.addEventListener('wheel',e=>{
    if(!folioReader||e.ctrlKey)return;
    e.preventDefault();
    folioLook(folioReader.s,0,0,clamp(-e.deltaY*(e.deltaMode===0?.00153:.045),-.28,.28));
 },{passive:false});
}
