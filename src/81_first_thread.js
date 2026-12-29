/* A live projection of the bank. Aiming the letter straight at the
   visible centre of a turn leaves the pilot on its outside. Show where
   the bank will end if they take their thumb off now. Never choose a
   side for the pilot. The projection has no access to the tape or score. */
function pilotThread(q,input,quiet=false){
 if(quiet||!q.open||q.next>=sparkMarks.length)return null;
 const i=q.next,t=q.t;
 const line=pilotLine(q,input),left=sparkMarks[i][0]-t;
 const {gap,lift,on,side,dir}=line;
 const age=i?t-sparkMarks[i-1][0]:t-q.opened;
 const rise=i===2?.56:i?.267:.955;
 const bank=ss(rise,rise+.698,age)*ss(.08,.397,left);
 // Just before the split, wait for the two flocks to clear one
 // another. Ease off the leash when the hand changes its mind.
 const fork=i===1?ss(.55,4.24,Math.abs(line.coast)):1;
 const open=i===0?ss(3.91,4.58,t):i===4?ss(19.145,18.36,t):i===5?ss(23.59,22.75,t):1;
 const show=side?bank*fork*open*ss(.342,.924,left):0;
 const pull=ss(1.434,7.52,Math.abs(gap));
 const urge=lift||on||!dir?0:dir*bank*(.762+.238*pull);
 // The gap closes continuously while the key is still down. Don't
 // celebrate a release until the hand actually comes off the tiller.
 const taut=ss(3.264,1.432,Math.abs(gap));
 return {i,line,show,side,left,since:-1,urge,taut,bow:clamp(gap*.147,-1,1),
    reach:i===1?side:sparkMarks[i][1]<0?-1:1};
}

/* The little loop of silver is earned by a bank followed by a release.
   Checking each accepted tick keeps short stick movements at 15 Hz
   audible. The loop lives only on this flight. */
function pilotListen(f,q,input){
 if(q.t<0&&!CALM&&!f.race&&!f.drill&&!f.board){
    f.wrist=damp(f.wrist||0,clamp(input.steer||0,-1,1),8.64,STEP);
 }
 const g=pilotThread(q,input,CALM||f.race||f.drill);
 f.thread=g;
 if(!g)return;
 const {i,line,show}=g,now=q.tick;
 if(!f.turn||f.turn.i!==i)f.turn={i,hand:0,cue:0,rest:0};
 const turn=f.turn;
 if(line.key){
    turn.hand=line.key;turn.rest=0;
 }else if(!turn.cue&&turn.hand&&line.on&&show>.23&&g.left>.47){
    if(++turn.rest===6){
       turn.cue=now;
       pilotNote(turn.hand);
    }
 }else turn.rest=0;
 g.since=turn.cue?(now-turn.cue)*STEP:-1;
}

/* A missed seal keeps the bank-and-release cue for the next bends.
   Give the wingbeat its own interval, even after several slips.
   Never present two simultaneous actions. */
function pilotLearning(q){
 // Choose the caption rail once per sentence. A slip half way
 // through "Vesper!" must not move the words under the player.
 const n=q.t<13?2:q.t<20.5?3:5,miss=q.marks.indexOf(0);
 return miss>=0&&miss<n;
}
function pilotLesson(q,g,answer){
 if(!g||g.i<2||answer||!pilotLearning(q))return 0;
 const t=q.t;
 if(g.i===2)return ss(8.867,9.145,t)*ss(12.736,12.458,t);
 if(g.i===3)return ss(13.178,13.42,t)*ss(16.597,16.37,t);
 if(g.i===4)return ss(16.955,17.192,t)*ss(18.722,18.498,t);
 return ss(20.818,21.084,t)*ss(23.734,23.521,t);
}
