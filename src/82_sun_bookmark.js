/* Practice is local to this visit. Leave the adventure's save,
   recovery slot and postcard untouched, even on a return flight. */
function returnRows(icon){
 if(!roadBookmarks())return '';
 const w=roadPage();
 const title=w?.type==='sunrose'?'Rejoin at flower '+(w.i+1):w?'Return to '+w.title.replace(/^The /,'the '):'';
 const row=(q,text,note,race=false)=>'<button data-return-stamp="'+q.id+'"'+(race?' data-swift':'')+'>'+icon(q.icon||'☀',q.ink)+
    '<span>'+text+'</span><b>'+note+' →</b></button>';
 const first=w?row(w,title,'Practice'):'';
 const clock=journal.road?.time;
 const race=swiftBook()?.best?row(noonDial,'Race your best',solarTime(clock),true):'';
 return race+first+row(noonDial,race?'Fly without a rival':'Fly from the start','Keep stamps');
}
function returnToPrint(id,race=false){
 if(mode!=='pause'||openPage!=='atlas'||!backToStamp(id,race))return;
 resume();
 CAM.bearing=null;CAM.idle=1;CAM.dist=CAM.want=6.6;
 CAM.yaw=IN.cam;CAM.pitch=IN.pitch;
 moveCamera(1);draw(0);solarHud();
 const at=id===noonDial.id?'Sundial':mapGoal(id)?.title;
 setText('solarVoice',race?'Race your best. The silver swift leaves on the first shot.':at+'. '+(trip.road?.petal?'Practice resumed. Start at the sundial for a time.':'Your stamps are safe.'));
 if(AC&&!muted)sfx('fold');
}
