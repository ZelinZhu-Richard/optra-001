/* On the map the broken red / blue line is a link, separate from
   Tuck's solid route. It never counts toward the distance walked. */
function facingPins(path,pin){
 const a=pageAddress('red-page'),b=pageAddress('blue-page');
 if(!a)return;
 if(b){
    const coords=[[a.x,a.z],[b.x,b.z]];
    path(coords,'#fff6ce9d',7);
    path(coords,a.ink,4,[5,17]);
    path(coords.slice().reverse(),b.ink,3,[1,15]);
 }
 for(const p of [a,b])if(p)pin(p.id,p,p.icon,p.ink);
}
function pageLead(q){
 const blue=q.id==='blue-page',other=pageAddress(blue?'red-page':'blue-page');
 if(!other)return 'Travel 12 metres from here. Press '+facingHand()+' to put the blue page in front of you.';
 return (q.sky?'Glide':'Step')+' through to '+cornerName(other)+
   (other.sky?', '+Math.round(other.y)+' metres up.':'.')+' The way back stays open.';
}
function facingRow(icon){
 const q=journal.pages;
 const label=q.far?Math.round(facingSpan(q.home,q.far))+' m':q.home?'Place blue':'Try a portal';
 return '<button data-fold="open">'+icon('↔','#a33024')+'<span>Facing Pages</span><b>'+label+'</b></button>';
}
function facingLegend(icon){
 const q=journal.pages,hand=facingHand();
 const btn=(op,i,text,tail)=>'<button data-fold="'+op+'">'+i+'<span>'+text+'</span><b>'+tail+'</b></button>';
 const a=pageAddress('red-page'),b=pageAddress('blue-page'),spot=pageAddress();
 setText('where','Facing Pages');
 setText('mission',spot?pageLead(spot):!a?
   'Face open land or sky. Press '+hand+' for red. Travel 12 metres and press again for blue. Step through either page.':
   !b?'Move 12 metres from red. Press '+hand+' on foot or in flight to open the other side.':
   'Walk, glide or throw a match through either page. Press '+hand+' to move blue.'+(padUI||touchHints()?'':' N closes both.'));
 let rows=btn('start',icon('↗','#326075'),'The Sky Post',ownsTrial(3)?'Fly again':'First flight');
 if(facingPrize()&&facingTransit()){
    rows+=btn('sky',icon('↟','#38608b'),a?'Send blue to Sky Post':'Open a page to Sky Post','46 m up');
 }
 for(const p of [a,b])if(p)rows+=pinRow(p.id,icon(p.icon,p.ink),p.title+(p.sky?'  ·  sky':''),spotMeters(p));
 if(facingTransit())rows+=btn('place',icon(a?'II':'I',a?'#205776':'#af3823'),
    b?'Move blue here':a?'Place blue here':'Place red here',hand);
 if(a)rows+=btn('close',icon('×','#922e21'),b?'Fold both away':'Fold red away',padUI||touchHints()?'Close':'N');
 if(q.walk||q.fly||q.sparks)rows+='<div class="pageTotals">'+q.walk+' on foot  ·  '+q.fly+' in flight  ·  '+q.sparks+' sparks'+
    (q.longest?'<br>Longest crossing  '+q.longest+' m':'')+'</div>';
 rows+=btn('trials',icon('✦','#135568'),'More challenges','Trials');
 rows+=btn('back',icon('←','#244757'),'Back to Journey','Map');
 $('legend').innerHTML=rows;
 setText('saveStatus','The Sky Post is a practice flight. Return to the same spot in your adventure afterward.');
}
function useFacingDesk(b){
 if(!facingBook()||mode!=='pause')return;
 switch(b.dataset.fold){
   case 'start':selectTrial(3);return;
   case 'trials':openJournal('trials');if(padUI)padFocus($('trials').querySelector('[data-launch="3"]'));return;
   case 'sky':resume();postInSky(CAM.yaw);return;
   case 'place':resume();turnFacing(false);return;
   case 'close':stampPage(true);saveRun();redrawChart();break;
   case 'back':selectLayer('quest');break;
   case 'open':selectLayer('facing');break;
   default:return;
 }
 const first=$('legend').querySelector('[data-fold]');
 if(padUI)padFocus(first);
 else first?.focus({preventScroll:true});
}
