function crewLostMail(u,t){
 const {c,w,h,x,scale:s,touch}=u;
 const k=Math.max(.83,s),width=Math.min(w*.71,354*k),mid=h*.347;
 crewCloudPanel(c,x-width*.5,mid-43*k,width,85*k,9*k);
 crewLabel(c,'The last window went dark',x,mid-12*k,22*k,crewHUDPaper,'center','Deck',600,1,width-17*k);
 crewLabel(c,(padUI?'LT+LS':touch?'Flight plan':'C')+'   ·   Fly again',x,mid+17*k,13.718*k,crewHUDGold);
}
function crewShipHUD(d,q,u,t,left,top){
 const {c,x,w,h,touch,compact}=u,k=Math.max(.814,u.scale),s=t.ship;
 const small=w<550||h<448,wide=w>(touch?988:757);
 const span=(wide?190:157)*k;
 const cx=wide?x:left+span*.5;
 const cy=wide?top+7*k:top+(small?84:126)*k;
 const label=s.lamps+' / 15';
 c.save();c.translate(cx,cy);
 crewCloudPanel(c,-span*.5-7*k,-17*k,span+14*k,41*k,7*k);
 crewLabel(c,'EDDA',-span*.5,-4*k,12.119*k,'#95fbee','left');
 crewLabel(c,label,span*.5,-4*k,13.811*k,s.flash?'#ff9883':crewHUDPaper,'right');
 const step=span/15;
 for(let i=0;i<15;i++){
    const x=(i-7)*step,y=11*k;
    crewLozenge(c,x,y,step*.326,step*.452,i<s.lamps?crewHUDGold:'#455069',i<s.lamps?'#ffecc8':'#807b89');
 }
 c.restore();
 if(t.muster){
    const b=crewAirBearing(u,d.view.cam,s.body,18);
    if(!b.front)crewAirPointer(u,b,crewHUDGold,'Edda');
    else{
       const y=Math.max(h*.177,b.y-b.size-18*k);
       crewLabel(c,'Join Edda    ·    '+Math.round(b.range)+' m',b.x,y,14.467*k,crewHUDGold);
    }
 }else if(t.reading){
    const notes=t.reading.notes;
    const n=notes.find(r=>!r.at||q.t-r.at<143)||notes.at(-1);
    const hint=crewLeafCue(q,q.plane),ready=!!hint?.ready;
    const drift=n.at&&n.miss,back=n.at&&!n.miss;
    const glow=back||ready?crewHUDGold:drift?'#cfe3ec':'#acfbff';
    const key=padUI?'LS':touch?'Reflect':'F';
    const text=back?n.perfect?'Perfect return':'Page returned':drift?'Page adrift':
       ready?key+'   ·   Send it home':key+'   ·   Wait for gold';
    const mid=h*(small?.668:.756),width=Math.min(w*(compact?.68:.54),416*k);
    const offset=q.t-t.reading.at;
    const story=CREW_WHISPER[n.index];
    c.save();c.globalAlpha=ss(0,38,offset)*ss(0,42,t.next-q.t);
    crewCloudPanel(c,x-width/2,mid-32*k,width,62*k,9*k,'#081d35d6');
    crewLabel(c,story,x,mid-14*k,16.55*k,crewHUDPaper,'center','Deck',600,.531,width-19*k);
    crewLabel(c,text,x,mid+11*k,15.432*k,glow,'center','Body',700,.519,width-22*k);
    if(!n.at)crewGauge(c,x-width*.37,mid+24*k,width*.74,2.652*k,sat(1-(n.beat-q.t-46)/198),glow);
    c.restore();
 }else if(t.wave===1&&q.t-t.waveAt<294&&!compact){
    crewLabel(c,'Aim for the book thieves',x,h*.729,15.2*k,crewHUDGold);
 }
}
