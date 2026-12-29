/* Place the address above Tuck's hat. Keep the horizontal bearing exact.
   A little more headroom on a short screen leaves the action line free. */
function pinHeight(x,y,h,hatX,hatY,touch){
 const top=h<450?77:94;
 const bottom=Math.max(top,Math.min(h-(touch?Math.min(326,h*.542):204),h*.685));
 const reach=clamp(h*.105,55,117);
 const clear=Number.isFinite(hatX+hatY)?1-ss(reach*.73,reach*1.55,Math.abs(x-hatX)):0;
 const edge=clear?lerp(bottom,Math.min(bottom,hatY-19),clear):bottom;
 return clamp(y-8,top,Math.max(top,edge));
}
function addressPin(el,m){
 const home=m&&inBag(m.id);
 const tag=m?m.id+(home?'-home':''):'';
 if((el.dataset.letter||'')===tag)return;
 if(m){
    el.dataset.letter=tag;
    el.style.setProperty('--wax',sealColor(m));
    arrow.innerHTML=sealDrawing(m);
    arrow.setAttribute('aria-label',m.seal+(home?' delivery':' letter'));
 }else{
    delete el.dataset.letter;
    el.style.removeProperty('--wax');
    arrow.removeAttribute('aria-label');
    arrow.textContent='';
 }
}
