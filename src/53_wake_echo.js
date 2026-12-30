/* The spark rescued on the last approach rides with the courier. In
   this practice flight alone, call it into a returned quill or wave.
   The clock starts at contact, including the hold at the tip. */
function wakeEcho(silver){
 return {silver,used:-1,rank:0,count:0,perfect:0,knots:0,gain:0,at:-256};
}
function wakeTwinLights(q){
 return !!(q.echo?.silver&&q.echo.knots===7&&q.marks===3&&!q.damage);
}
function wakeEchoAge(q){
 const l=q.last;
 if(!q.echo||q.state!=='ride'||!l||l.grade<1||!wakeQuill(l)||
    q.echo.used===l.when||q.charge>=wakeNeed(q))return -1;
 // A quick volley is still the player's next parry. Never borrow
 // its timing window, even when the bank needs only one point.
 const h=wakeHit(q);
 if(h&&h.d<=wakeRules[q.level].beat+6)return -1;
 const age=q.at-l.when;
 return age>=0&&age<=77?age:-1;
}
function wakeEchoRank(age){
 return age>=36&&age<=62?2:age>=19&&age<=77?1:0;
}
function wakeEchoTap(q,emit){
 const e=q.echo,rank=wakeEchoRank(wakeEchoAge(q));
 if(!rank)return false;
 e.used=q.last.when;e.at=q.at;e.rank=rank;e.count++;
 if(rank===2){e.perfect++;e.knots|=1<<q.phase;}
 e.gain=Math.min(rank,wakeNeed(q)-q.charge);
 emit('echo',rank);
 wakeGain(q,rank,emit);
 return true;
}
function wakeEchoStep(q,input={},emit=()=>{}){
 // No synthetic button stays down. A physical dive gets precedence,
 // including Space while a full bank is about to land.
 if(input.beat&&!input.dive&&wakeEchoTap(q,emit))input={...input,beat:false};
 wakeStep(q,input,emit);
}
