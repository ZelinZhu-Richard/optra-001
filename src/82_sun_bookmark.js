/* Practice is local to this visit. Leave the adventure's save,
   recovery slot and postcard untouched, even on a return flight. */
function returnRows(icon){
 if(!roadBookmarks())return '';
 const w=roadPage();
 const title=w?.type==='sunrose'?'Rejoin at flower '+(w.i+1):w?'Return to '+w.title.replace(/^The /,'the '):'';
 const row=(q,text,note)=>'<button data-return-stamp="'+q.id+'">'+icon(q.icon||'☀',q.ink)+
    '<span>'+text+'</span><b>'+note+' →</b></button>';
 const first=w?row(w,title,'Practice'):'';
 const clock=journal.road?.time;
 return first+row(noonDial,'Fly from the start',clock?'Best '+solarTime(clock):'Keep stamps');
}
function returnToPrint(id){
 if(mode!=='pause'||openPage!=='atlas'||!backToStamp(id))return;
 resume();
 CAM.bearing=null;CAM.idle=1;CAM.dist=CAM.want=6.6;
 CAM.yaw=IN.cam;CAM.pitch=IN.pitch;
 moveCamera(1);draw(0);solarHud();
 const at=id===noonDial.id?'Sundial':mapGoal(id)?.title;
 setText('solarVoice',at+'. '+(trip.road?.petal?'Practice resumed. Start at the sundial for a time.':'Your stamps are safe.'));
 if(AC&&!muted)sfx('fold');
}
