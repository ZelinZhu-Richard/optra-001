/* A visit always keeps a shore in reserve. That shore still owns
   the old map and any journey parked there. */
function crewPleatOpen(d){
 if(!d||d.q||d.part!=='hub'&&!d.airShow)return;
 if(d.airShow)crewAirChoose(d);
 const home=crewAirArrival(d.book);
 const log=d.origin==='title'?saved()?.book:journal;
 const q=crewPleatExpress(home,!!log?.ray?.wins);
 if(!q)return;
 d.haven=home;
 crewSoundChange(d,q);
}
function crewPleatSwitch(d,q){
 const s=q.pleat;
 q.pleatSwitch=null;
 const stamp=d.overlay.cursor;
 crewResetHUD(d);d.overlay.cursor=stamp;
 d.view.eye=crewLens(crewLead(q));
 $('crMap').setAttribute('aria-label',s?'Pleat harbour chart':'Starling Sound');
 crewChange(d,'play');
}
function crewPleatCommand(d,word,n){
 const q=d.q,s=q?.pleat;
 if(word==='pleat'){crewPleatOpen(d);return true;}
 if(word==='seatown'){
    if(d.part==='rest'&&q?.pod&&crewPleatRoute(q))crewUnpause(d);
    return true;
 }
 if(!s)return false;
 if(word==='atlas'){
    if(d.part==='play')crewRest(d);else if(d.part==='rest')crewUnpause(d);
    return true;
 }
 if(d.part!=='rest')return false;
 switch(word){
    case 'findpearl':{
       const b=q.book.pleat;
       if(b.pin>=5)b.pin=-1;
       else crewPleatSeek(q);
       crewStore(d);
       crewChange(d,'rest','findpearl');
       return true;
    }
    case 'pleatpin':
       if(n>=0&&n<=4){
          const b=q.book.pleat;
          b.pin=b.pin===n?-1:n;
          crewStore(d);
          crewChange(d,'rest','pleatpin-'+n);
       }
       return true;
    case 'pleathome':
       // Leave from any state, even an unfinished challenge or a
       // fall. Reuse the inbound airframe at the origin's marker.
       if(!d.haven||!s.inbound||!s.voyage)return true;
       crewStore(d);
       q.plane=s.inbound;q.pod=s.voyage;q.pleat=null;
       crewSoundHome(d);
       return true;
    case 'harbourexit':
       crewPleatRelease(q);
       crewUnpause(d);return true;
    case 'harbourretry':
       if(s.active)crewPleatTry(q,s.active);
       crewUnpause(d);return true;
    case 'pleatback':
       if(!s.arrival&&!s.active&&!s.threat)crewPleatRescue(q,'map');
       crewUnpause(d);return true;
    case 'pleatgo':
       if(crewPleatLaunch(q))crewPleatSwitch(d,q);
       crewUnpause(d);return true;
 }
 return false;
}
