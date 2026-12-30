/* Pass the quill. Record only duel controls, outside duelStep. A
   held button, a queued swing and a second signature can all happen
   on the same tick. Keep their order even at low frame rates. */
const quillSteps=300*120,quillMaxTaps=16;
const quillKeys=['clear','cut','heavy','roll','mend','gale',
   'Sen','Miri','Orris','sign','diveL','diveR','pairL','pairR','backL','backR'];
const quillHolds=['','cut','heavy'];
function quillBlank(){
 return {ticks:0,runs:[],taps:null};
}
function quillEdge(a,key){
 if(!a?.pen||a.study||a.d.outcome)return;
 const taps=a.pen.taps??=[];
 // Invalid or very long input should cost only the playable copy.
 if(taps.length>=quillMaxTaps||!quillKeys.includes(key)){a.pen=null;return;}
 taps.push(key);
}
function quillFrame(a){
 const book=a.pen;
 if(!book)return;
 if(book.ticks>=quillSteps){a.pen=null;return;}
 const {x,y,held}=a.d.input,{runs,taps}=book,last=runs.at(-1);
 book.ticks++;
 if(!taps&&last&&last.x===x&&last.y===y&&last.held===held)last.until++;
 else runs.push({until:book.ticks,x,y,held,taps});
 book.taps=null;
}
// A friend can keep a better finish and mail that one. Copy up to
// the branch, including a tap on the FIRST tick of a shortened hold.
function quillPrefix(book,ticks){
 const pen=quillBlank();
 for(const cmd of book.runs){
    if(pen.ticks>=ticks)break;
    pen.ticks=Math.min(cmd.until,ticks);
    pen.runs.push({...cmd,until:pen.ticks});
 }
 return pen;
}
function quillPress(d,key){
 if(key==='clear'){loosenGrip(d);return true;}
 const i=quillKeys.indexOf(key);
 if(i<=0)return false;
 if(i<=5){orderDuel(d,key);return true;}
 // The only player actions sensitive to a held cut are available
 // after it is released. Its final state is sampled just before step.
 d.input.held='';
 if(i<9)return partnerCall(d,i-5);
 if(i===9)return partnerSign(d);
 const side=i%2?1:-1;
 if(i<12)return starDiveCall(d,side);
 if(i<14)return rallyCall(d,side);
 return parryCall(d,side);
}
// The first sender chooses the opening exposure of their final
// strip. Every reply starts on that same tick, even if its own
// final strip starts earlier or later.
function quillGate(ticks){return Math.max(0,2*Math.ceil(ticks/2)-364);}
function quillWorker(item){
 const {index,level,dawn}=item;
 const d=dawn?morrowTether(dawn.roll,dawn):newDuel(index,level);
 const tape=[duelPicture(d)];
 const start=item.start;
 return {d,tape,item,at:0,run:0,start,before:start?null:tape.slice(),marks:[{tick:0,hp:d.b.hp}]};
}
// Validate a bounded number of commands per turn. Only a replay
// which wins on the exact final tick can reach the live court.
function quillAdvance(work,limit=480){
 const {d,item,tape}=work,{ticks,runs}=item.pen;
 const end=Math.min(ticks,work.at+limit);
 for(;work.at<end;work.at++){
    const cmd=runs[work.run];
    if(d.outcome||!cmd)return -1;
    if(!work.at||runs[work.run-1]?.until===work.at){
       if(cmd.taps)for(const k of cmd.taps)if(!quillPress(d,k))return -1;
    }
    const input=d.input;
    input.x=cmd.x;input.y=cmd.y;input.held=cmd.held;
    duelStep(d);
    // Keep a strip leading into the handoff too. A faster winner
    // can send their own full three seconds back to the sender.
    const n=work.at+1;
    if((n>=work.start-364&&n<=work.start||n>=ticks-364)&&(n%2===0||d.outcome))takePicture(tape,d);
    if(n===work.start)work.before=tape.slice();
    if(d.b.hp!==work.marks.at(-1).hp)work.marks.push({tick:n,hp:d.b.hp});
    if(n===cmd.until)work.run++;
 }
 if(work.at<ticks)return 0;
 return d.outcome==='won'&&work.run===runs.length&&item.at<tape.length&&
    work.before&&Math.round(work.before.at(-1).real*120)===work.start&&
    item.check===quillResult(d)?1:-1;
}
function quillResult(d){
 // A cross-platform check of discrete outcomes without storing a score.
 const {hits,perfect,damage,stagger,cuts,gales}=d.record;
 const values=[d.next,d.p.hp,d.p.heals,d.p.swings,d.b.phase,d.b.cycle,
    hits,perfect,damage,stagger,cuts,gales,d.dives?.gold||0,d.returns?.silver||0,
    d.deliveries?.gold||0,d.pair?.gold||0];
 let sum=0;
 for(const value of values)sum=(Math.imul(sum,65599)+value)>>>0;
 return sum;
}
function quillRace({item,tape,before,marks}){
 const first=before.at(-1),end=tape.at(-1),start=item.start;
 return {item,tape,before,start,marks,length:Math.round(end.real*120)-start,damage:first.record.damage};
}
function quillAttempt(race){
 const {before,start,item}=race;
 const d=duelPicture(before.at(-1));
 loosenGrip(d);
 const pen=quillPrefix(item.pen,start);
 const practice={d,pen,tape:before.slice()};
 quillEdge(practice,'clear');
 return practice;
}
function quillRival(race,tick){
 const list=race.marks;
 let a=0,b=list.length;
 while(a+1<b){
    const i=(a+b)>>1;
    if(list[i].tick>tick)b=i;else a=i;
 }
 return list[a].hp;
}
function quillScore(race,d){
 const ticks=Math.round(d.real*120)-race.start;
 const lead=race.length-ticks,hurt=d.record.damage-race.damage;
 return {ticks,lead,hurt,won:d.outcome==='won',ahead:d.outcome==='won'&&lead>0};
}
