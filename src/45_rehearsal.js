/* One more fold. Follow the player's last inputs up to the exact moment
   they press Dodge. From there, run a separate copy of the fight. The
   original loss, its tape, rewards and clock always belong to the duel. */
function foldPlan(tape,fold){
 const end=tape.at(-1);
 if(end?.outcome!=='lost')return null;
 if(fold)return {tape,fold};
 // When Attack was held there may be no idle frame anywhere on the
 // recording. Let the last swing finish, then leave the quill at rest.
 // Teach the pause only if the same blow still lands, at the same beat,
 // and the normal review can prove an escape through it.
 for(let k=tape.length-2;k>=0;k--){
    const at=tape[k],after=tape[k+1];
    if(at.real<end.real-1.58)break;
    if(at.p.swings>=after.p.swings||!after.p.action||after.p.action==='roll')continue;
    const d=duelPicture(at),run=tape.slice(0,k+1);
    loosenGrip(d);
    while(!d.outcome&&d.real<end.real+.23){
       duelStep(d);takePicture(run,d);
    }
    if(d.outcome!=='lost'||d.real<end.real-.31||d.record.lastMove!==end.record.lastMove)continue;
    const chance=findFold(run);
    if(chance&&chance.when>at.real)return {tape:run,fold:chance,wait:at.real};
 }
 return null;
}
function foldRollStep(d){
 duelStep(d);
 if(d.p.action==='roll'||!d.input.press)d.input.x=d.input.y=0;
}
// A waiting player sees silver only at tested input frames. Search outward
// from the centre of the proposed dodge in case two hazards overlap.
function foldInterval(tape,fold){
 const end=tape.at(-1).real+.42;
 const index=tape.findIndex(f=>f.real===fold.when);
 const edge=step=>{
    let at=fold.when;
    for(let i=index+step;tape[i]&&Math.abs(tape[i].real-fold.when)<=.226;i+=step){
       const d=duelPicture(tape[i]),{damage}=d.record;
       const from=d.next;
       const s={d,fold,phase:'lead'};
       foldAttempt(s,'roll',fold.move.x,fold.move.y);
       while(!d.outcome&&d.real<end&&d.record.damage===damage)foldRollStep(d);
       if(d.record.damage!==damage||!d.events.some(e=>e.id>from&&e.type==='roll'))break;
       at=tape[i].real;
    }
    return at;
 };
 return [edge(-1),edge(1)];
}
function foldPractice(tape,fold,timed=false){
 const last=tape.at(-1);
 if(!fold||last?.outcome!=='lost')return null;
 const anchor=inkFrameAt(tape,fold.when);
 if(anchor.real!==fold.when||anchor.outcome)return null;
 const start=timed?inkFrameAt(tape,fold.when-1.45):anchor;
 const d=duelPicture(start),gate=timed?foldInterval(tape,fold):[fold.when,fold.when];
 return {tape,fold,timed,last,d,gate,phase:timed?'lead':'held',start:start.real,at:start.real,age:0,
    played:d.next,action:'',delay:0,from:0,damage:0,perfect:false,reply:'',steps:0,reason:'',hit:0};
}
function foldAttempt(s,key,x=0,y=0){
 if(!s)return false;
 const d=s.d;
 if(s.phase==='reply'&&key===s.reply){
    loosenGrip(d);orderDuel(d,key);
    s.phase='strike';s.age=0;s.from=d.next;
    return true;
 }
 if((s.phase!=='held'&&s.phase!=='lead')||key!=='roll')return false;
 // The guided pass offers a one-button illustration. A stick or a
 // direction key always takes precedence. At speed use duel inputs,
 // including the usual backwards roll if the stick is centred.
 if(s.phase==='held'&&Math.hypot(x,y)<.2)({x,y}=s.fold.move);
 s.delay=d.real-s.fold.when;s.enter=d.real;
 s.damage=d.record.damage;s.folds=d.record.perfect;
 s.from=d.next;s.action=d.p.action;s.age=0;s.phase='roll';
 loosenGrip(d);d.input.x=x;d.input.y=y;
 orderDuel(d,'roll');
 return true;
}
function foldPracticeEnd(s,reason){
 s.phase='print';s.age=0;s.reason=reason;
}
function foldPracticeReply(s){
 const d=s.d;
 s.perfect=d.record.perfect>s.folds;
 if(!s.perfect||!d.p.reward||d.outcome)return foldPracticeEnd(s,'clear');
 // A pass can carry the guardian out of reach. Only step in if a real
 // approach followed by a single press reaches safely within the bonus.
 const q=duelPicture(d);
 for(let i=0;i<=82&&q.p.reward>0&&!q.outcome;i++){
    if(q.record.damage!==s.damage)break;
    if(i%4===0){
       const key=counterCue(q,duelDanger(q));
       if(key==='cut'||key==='gale'||key==='heavy'){
          s.reply=key;s.steps=i;s.phase=i?'approach':'reply';s.age=0;
          return;
       }
    }
    q.input.y=1;duelStep(q);
 }
 foldPracticeEnd(s,'clear');
}
function foldPracticeStep(s){
 if(s.phase==='held'||s.phase==='reply'||s.phase==='done')return;
 s.age+=DUEL_DT;
 if(s.phase==='lead'){
    s.at+=DUEL_DT;
    const frame=inkFrameAt(s.tape,s.at+.000001);
    if(frame.real!==s.d.real)s.d=duelPicture(frame);
    if(s.d.outcome)foldPracticeEnd(s,'late');
    return;
 }
 if(s.phase==='print'){
    if(s.age>=.74)s.phase='done';
    return;
 }
 const d=s.d;
 if(s.phase==='approach')d.input.y=1;
 if(s.phase==='roll')foldRollStep(d);else duelStep(d);
 if(s.phase==='approach'){
    if(--s.steps===0){s.phase='reply';s.age=0;loosenGrip(d);}
    return;
 }
 if(s.phase==='strike'){
    const hit=d.events.findLast(e=>e.id>s.from&&counterStrokes.has(e));
    if(hit){s.hit=Number(hit.text);foldPracticeEnd(s,'answer');}
    else if(d.outcome||s.age>1.37)foldPracticeEnd(s,'clear');
    return;
 }
 if(d.record.damage!==s.damage||d.outcome==='lost'){
    const pressed=s.fold.when+s.delay;
    const miss=s.action&&s.action!=='roll'&&pressed<s.gate[0]?'busy':pressed<s.gate[0]?'early':pressed>s.gate[1]?'late':'aim';
    foldPracticeEnd(s,miss);return;
 }
 if(d.outcome||d.real>=s.last.real+.42)foldPracticeReply(s);
}
