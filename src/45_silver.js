/* A stationary forecast tells us when ink will reach the boots. A
   travelling player can meet it sooner or ride a dive past the end of
   their grace. Check a single press with the actual stick direction on
   a private frame, including the queue, ring edge and all live ink. */
function silverRead(d){
 const read=duelDanger(d);
 if(!read?.now)return read;
 const trial=duelPicture(d),{p}=trial;
 const fan=INK_MOVES[read.move].shape==='fan';
 orderDuel(trial,'roll');
 let rolling=false;
 for(let n=0;n<176;n++){
    duelStep(trial);
    if(trial.record.damage>d.record.damage||trial.outcome)break;
    if(p.action==='roll'&&p.swings>d.p.swings)rolling=true;
    // A fan can follow a backwards roll. Include time for the last
    // quill to pass before advertising that direction.
    if(rolling&&(fan?trial.time>=d.time+.874:p.age>=SWORD_MOVES.roll.span-DUEL_DT)){
       return {...read,exact:trial.record.perfect>d.record.perfect};
    }
    if(!rolling&&!trial.input.press)break;
 }
 return {...read,now:false,exact:false};
}

/* Vesper's first exchanges after the thread. The timing lesson ends
   when the player opens the seal or after four attacks. The regular
   counter, mend and finisher prompts keep their usual priority. */
function threadLesson(d,read,answer){
 const {p,b,input,record}=d;
 if(d.index||d.outcome||b.phase||b.cycle>4||record.stagger||d.real>19)return '';
 if(read?.now)return 'silver';
 if(read?.queued||p.stun>0||p.hurt>0||p.action==='mend'||p.action==='gale'||b.state==='stagger')return '';
 if(answer)return answer==='close'?'chase':answer==='cut'?'riposte':'';
 if(p.reward>0||d.answerUntil>d.real)return '';
 if(b.state==='rest'&&!b.cycle)return 'wait';
 if(b.state==='wind'||b.state==='strike'){
    if(read&&!read.can)return '';
    if(input.held&&b.state==='wind'&&b.duration-b.age>.416)return 'release';
    if(p.action)return '';
    if(b.state==='wind'&&b.move==='feathers'&&(!read||!read.now)){
       if(input.y<.7&&b.duration-b.age>.32)return 'forward';
       if(input.y>=.7&&b.duration-b.age>.21)return 'wait';
    }
    if(read||b.state==='wind'&&b.move==='stoop'&&
       (b.age<b.duration-.52||onStripe(p.x-b.fromX,p.z-b.fromZ,b.angle,b.reach,INK_MOVES.stoop.width+.16)))return 'wait';
    return '';
 }
 if(p.action&&p.action!=='roll')return '';
 if(b.state==='recover'&&b.age<b.duration-.39&&p.hp<=50&&p.heals)return 'mend';
 if(betweenDuelists(d)-d.card.radius>3.02)return 'close';
 if(b.state==='rest'||b.duration-b.age<.24)return '';
 if(p.ink===100&&!record.gales)return 'gust';
 return b.cycle>=2&&record.hits>1&&b.duration-b.age>.65?'heavy':'cut';
}

/* The two halves of the cue meet only on a verified frame. */
function threadGap(d,read){
 if(read?.now)return 0;
 if(read)return .095+.42*ss(.252,.53,read.left);
 const b=d.b;
 if(b.state==='wind')return .53+.47*ss(.453,b.duration,b.duration-b.age);
 return 1;
}
