/* First impression gives a new crew time to see one real opening.
   Hints and the camera can be disabled independently. The cue never
   queues a command, changes a tick, or chooses a target for the player. */
function crewTandemHint(d,q){
 const u=d.overlay,badge=$('crPrompt'),prev=u.lesson;
 const b=d.part==='play'&&d.book.cues&&!d.post&&crewTandemReady(q);
 if(!b||u.priority>3&&d.age<u.end){
    if(prev?.active){
       prev.active=false;
       if(u.last===prev.text){u.end=0;badge.hidden=true;}
       badge.classList.remove('crSignNow');
    }
    return;
 }
 const word=padUI?'D-pad '+['↑','→','↓','←'][q.front]:touchUI?'Tap '+crewBio(crewLead(q)).name:'Z';
 const label=word+'  ·  Call '+crewBio(b).name;
 const lesson=u.lesson||(u.lesson={left:.64});
 if(!lesson.active||lesson.text!==label||u.last!==label||badge.hidden){
    crewSay(d,label,.17,3);
    if(u.last!==label)return;
    badge.classList.add('crSignNow');lesson.active=true;lesson.text=label;
    if(!lesson.spoken){
       lesson.spoken=true;
       crewLiveWords(d,word+' to attack with '+crewBio(b).name+'.');
    }
 }else u.end=d.age+.17;
}
function crewTandemTempo(d,q,calm,dt=0){
 const lesson=d.overlay?.lesson;
 // Menus advance the desk clock. Count just the frames spent playing.
 if(!lesson||d.part!=='play')return 1;
 lesson.left=Math.max(0,lesson.left-dt);
 if(!lesson.active||calm||!d.book.cues||!d.book.cinema||d.post||q.foldTrial||q.alba)return 1;
 return 1-.692*ss(0,.182,lesson.left);
}
