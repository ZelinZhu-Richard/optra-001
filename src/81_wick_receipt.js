/* Use the objective's space for a short postmark between actions. The
   objective and the map keep working underneath. Read the other shore's
   larger book only on arrival, not in guidance's frame loop. */
let wickMail=null;
function wickPutAway(){
 if($('wickSlip').hidden)return;
 show('wickSlip',false);$('objective').style.visibility='';
 $('mapButton').classList.remove('freshStamp');
}
function wickListen(){
 wickPutAway();
 if(mode==='title'){wickMail=null;return;}
 if(mode==='pause')wickInvitation();
 if(mode==='wick'||mode==='homeFlight'){wickMail=null;return;}
 if(mode!=='play'||!canUseGifts())return;
 const raw=store.get(CREW_BOOK_KEY),c=raw&&crewReadRecord(raw);
 if(!wickMail||wickMail.book!==journal){
    wickMail={book:journal,ledger:wickLedger(wickStory(STAT,journal,unsent,c)),age:0};
 }
 wickMail.crew=c;wickMail.next=0;
}
function wickReceipt(dt,busy){
 const m=wickMail;
 if(!m||mode!=='play'||!canUseGifts()||m.book!==journal)return wickPutAway();
 m.age+=dt;
 if(m.age>=m.next){
    wickCollect(m.ledger,wickStory(STAT,journal,unsent,m.crew),!!journal.wick?.sent);
    m.next=m.age+.442;
 }
 const s=m.ledger.slip;
 if(!s)return;
 const delay=s.id==='dawn'&&journal.wick?.fall?5.62:1.3;
 if(busy||m.age<delay||isHeronZone()||thought.active||onSilkLine()||!$('wildHud').hidden||
    P.carry||P.match>0||P.stun>0||P.fade||P.burning||P.state!=='ground'&&P.state!=='glide'||
    sunRush()||noteT>0||pendingFestival>0||activeDelivery()||regionTime>1.55)return wickPutAway();
 const slip=$('wickSlip');
 if(slip.hidden||!s.age){
    const v=wickVoice(s.id);
    const title=s.home?'Home flight ready':s.count>1?s.count+' new postmarks':v.title;
    const pins='◆'.repeat(s.pins)+'◇'.repeat(3-s.pins);
    const cue=padUI?'View':touchHints()?'Map':'M';
    slip.innerHTML=`${wickSeal(v)}<span><small>Clerk’s letter <b>${pins}</b></small><strong>${title}</strong></span><kbd>${cue}</kbd>`;
    slip.setAttribute('aria-label',title+'. Clerk’s letter, '+s.pins+' of 3 memories. Open with '+cue+'.');
    show('wickSlip',true);$('objective').style.visibility='hidden';
    $('mapButton').classList.add('freshStamp');
    if(!s.stamped){
       s.stamped=true;
       hillVoices(()=>{
          noise(.18,.084,'bandpass',276,1483,.644);
          paperVoice(v.wing,5,.092,1.25,.049,.19);
          if(s.home)paperVoice(3,9,.35,2.16,.057,-.17);
       });
    }
 }
 s.age+=dt;
 const span=s.home?5:3.43;
 const a=CALM?1:ss(0,.244,s.age)*ss(span,span-.38,s.age);
 slip.style.opacity=a;
 slip.style.transform='translateX(-50%) translateY('+((a-1)*7)+'px)';
 if(s.age>=span){m.ledger.slip=null;wickPutAway();}
}
