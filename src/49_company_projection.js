/* A reel is addressed in wall ticks (120 per second). The pairs on
   each track are [wall tick, input tick]. A held note can stretch a
   few frames over the cut without changing the combat simulation. */
const CREW_LAST_REEL=[
 {place:'Mount Quire',title:'One question',quote:'Is anyone still there?',
  track:[[0,0],[282,197],[464,339],[744,701],[1070,941],[1260,993]]},
 {place:'Starling Sound',title:'The blue hour',quote:'I heard you where the sea turns blue.',
  track:[[0,2537],[298,2901],[467,2982],[883,3611],[1031,3653],[1320,4081]]},
 {place:'The Drowned Press',title:'A bell in the dark',quote:'I heard you in the bell around his neck.',
  track:[[0,0],[119,24],[277,144],[496,490],[813,924],[1046,1116],[1233,1269],[1380,1328]]},
 {place:'Bellwater',title:'The borrowed stag',quote:'We rode out to catch the post.',
  track:[[0,0],[282,257],[413,314],[817,932],[1038,1187],[1320,1442]]},
 {place:'The Walking Archive',title:'Fifty-seven answers',quote:'Fifty-seven letters. Every one addressed to you.',
  track:[[0,0],[213,238],[472,737],[674,923],[1001,1537],[1212,1810],[1320,1928]]},
 {place:'Needle Point',title:'The Red Thread',quote:'We tied the answers to a string of kites.',
  track:[[0,3264],[259,3604],[408,3661],[777,4230],[1049,4681],[1228,4754],[1320,4887]]},
 {place:'Night Mail',title:'The last word',quote:'The Index wanted the last word.',
  track:[[0,273],[272,668],[508,1491],[645,1543],[923,2239],[1062,2631],[1141,2689],[1309,3131],[1409,3357],[1500,3508]]},
 {place:'The Grand Press',title:'The reply',quote:'So I rang once for every voice.',
  track:[[0,0],[305,196],[593,528],[824,658],[1380,658]]}
];
const CREW_LAST_TIMES=CREW_LAST_REEL.reduce((a,b)=>[...a,a[a.length-1]+b.track[b.track.length-1][0]],[0]);
const CREW_LAST_END=CREW_LAST_TIMES[CREW_LAST_REEL.length];

function crewLastTime(i,t){
 const frames=CREW_LAST_REEL[i].track;
 if(t<=0)return frames[0][1];
 for(let k=1;k<frames.length;k++){
    const [next,to]=frames[k];
    if(t>next)continue;
    const [at,from]=frames[k-1];
    return Math.round(lerp(from,to,(t-at)/(next-at)));
 }
 return frames[frames.length-1][1];
}
function crewLastSplice(raw){
 const tick=clamp(Math.round(raw),0,CREW_LAST_END);
 let i=0;
 while(i<7&&tick>=CREW_LAST_TIMES[i+1])i++;
 const t=tick-CREW_LAST_TIMES[i];
 return {tick,i,t,duration:CREW_LAST_TIMES[i+1]-CREW_LAST_TIMES[i],input:crewLastTime(i,t)};
}
function crewLastRoll(i,island){
 const q=crewLastField(i,island);
 return {i,q,through:0,signature:0,answer:0};
}
function crewLastWind(run,to,onCue){
 const {q,i}=run;
 // The leading part of a scene can be skipped visually. Only the
 // last half second needs the full stream of painted strokes.
 const sample=q.onSample;
 try{
    if(to-run.through>73)q.onSample=null;
    while(run.through<to&&!q.outcome&&!q.transfer&&!q.port?.dialog&&!q.carbon?.dialog){
       if(to-run.through===73)q.onSample=sample;
       crewLastTick(i,q,crewLastPilot(i,q));
       run.through++;
       if(onCue)onCue(q,run.through);
       else q.events.length=0;
    }
 }finally{q.onSample=sample;}
 return q;
}

/* A handoff lands on the projected input. Beyond the last decision
   (the stag's freeing chord, for example) the print has a pickup
   mark. The entire final animation is still available to watch. */
const CREW_LAST_TAKES=[
 {task:'Roll through the sea gate',key:'evade',late:842,again:539,limit:44,par:11},
 {task:'Answer a singer',key:'use',late:Infinity,again:0,limit:36,par:15},
 {task:'Break the two bonds and free Aster',key:'cut',late:890,again:522,limit:142,par:21},
 {task:'Break four clasps and board Octavo',key:'cut',late:1175,again:515,limit:133,par:25},
 {task:'Outduel Orla on the moving deck',key:'cut',late:1581,again:1061,limit:132,par:28},
 {task:'Free the twenty kites',key:'cut',late:4538,again:3831,limit:117,par:26},
 {task:'Bring down the Index',key:'cut',late:2825,again:2093,limit:155,par:39},
 {task:'Fold your glider and land by the bell',key:'jump',late:474,again:123,limit:26,par:8}
];
function crewLastOffer(i,through,full=false){
 const shot=CREW_LAST_TAKES[i],start=crewLastTime(i,0);
 return full?start:through>=shot.late?shot.again:Math.max(start,through);
}
function crewLastBegin(run,guide=true){
 const {i,q,through}=run,a=crewLead(q);
 // Clear queued buttons from the projectionist, never an action
 // already in flight. No part of a combatant's animation is cancelled.
 crewLastReset(q);
 if(q.pod)q.pod.view=0;
 const play={i,q,from:through,guide,age:0,strikes:0,roll:Infinity,began:q.t,loose:0,
    strip:[],head:0,used:0,reset:false,folds:0,result:'',grade:0,why:'',door:0,wait:0,aim:a.yaw,hurt:q.stats.taken};
 return play;
}
function crewLastHelp(play,input){
 const {q,i}=play,k=CREW_KEY;
 const cmd={...input,tap:input.tap|0,held:input.held|0};
 // The montage has no map transition, camp, outfit or return flight.
 // A button that would open another world stays with this challenge.
 let restrict=k.copy|k.mount|k.ride;
 if(i!==0||q.plane)restrict|=k.fly;
 if(i===0||i===1)restrict|=k.aim;
 cmd.tap&=~restrict;cmd.held&=~restrict;
 if(!play.guide)return cmd;
 if(!q.plane&&(i===2||i===3||i===4||i===5||i===7)){
    if(!cmd.x&&!cmd.y){
       const plan=crewLastPilot(i,q);
       if(plan.yaw!=null){
          cmd.yaw=plan.yaw;
          cmd.y=plan.y||0;
       }
    }
    if(i===2){
       const s=q.hart;
       if(!s.ready&&s.pending<0&&s.mask&1<<q.front&&!q.tagCool&&!(cmd.tap&0xfff00)){
          const free=CREW_TAGS.findIndex((tag,j)=>!(s.mask&1<<j)&&q.heroes[j].hp);
          if(free>=0)cmd.tap|=CREW_TAGS[free];
       }
       if(q.assist&&!q.tagCool&&s.pending<0&&cmd.held&k.handoff)cmd.tap|=k.handoff;
       if(s.ready&&!s.flight&&cmd.held&k.chorus)cmd.tap|=k.chorus;
    }
    if(i===3&&q.archive.seal===15&&!q.archive.line&&cmd.held&k.use)cmd.tap|=k.use;
 }
 if(i===0&&q.plane&&!cmd.x&&!cmd.y)cmd.y=1;
 return cmd;
}
function crewLastDecide(play,win,why=''){
 const {i,q,from}=play;
 const first=from===crewLastTime(i,0);
 const onTime=play.age<=CREW_LAST_TAKES[i].par*120;
 const fine=i===0?play.roll<55:i===1?q.pod.reply?.gold:
    i===7?play.folds===1&&play.door<=12:onTime;
 play.why=why;
 play.grade=win?(fine&&first?2:1):0;
 play.result=win?'won':'lost';
 return play.result;
}
function crewLastVerdict(play){
 const {i,q,age,strikes}=play;
 const a=crewLead(q),k=CREW_KEY;
 const finish=(win,why='')=>crewLastDecide(play,win,why);
 if(i===0&&q.transfer){
    if(!Number.isFinite(play.roll))return finish(false,'Roll just before the brass ring.');
    return finish(true);
 }
 if(i===1&&q.pod?.reply?.at>play.began)return finish(true);
 if(i===2&&q.outcome==='won'&&strikes&k.chorus)return finish(true);
 if(i===3&&q.archive?.seal===15&&!q.archive.line&&crewArchiveHere(q)&&strikes&k.use)return finish(true);
 if(i===4&&q.port?.dialog?.kind==='birthday'&&strikes)return finish(true);
 if(i===5&&q.outcome==='won'&&strikes)return finish(true);
 if(i===6&&q.plane?.sky.mission?.finish&&strikes)return finish(true);
 if(i===7){
    if(a.ground&&q.port.log.bells===255&&play.folds)return finish(true);
    if(a.ground)play.wait++;else play.wait=0;
    if(play.wait>24||a.y<37)return finish(false,'Fold over the gold landing. Aim toward the little bell.');
 }
 if(i===6&&!q.plane?.sky.mission||i===3&&q.archive.mode==='idle')return finish(false,'Stay close to your mark.');
 if(q.outcome||q.transfer||q.port?.dialog||q.carbon?.dialog)return finish(false,'Take the last exchange again.');
 if(age>=CREW_LAST_TAKES[i].limit*120)return finish(false,'The mail has moved on.');
 return '';
}
function crewLastPlay(play,input={}){
 if(play.result)return play.result;
 const {i,q}=play,a=crewLead(q),k=CREW_KEY;
 const cmd=crewLastHelp(play,input);
 const f=q.plane,was=f?.roll,soar=a.glide;
 play.strikes|=(input.tap|input.held)&(k.cut|k.heavy|k.use|k.chorus|k.burst|k.skill|k.handoff|k.evade|k.jump);
 crewLastTick(i,q,cmd);
 play.age++;
 if(i===0&&f?.runway&&f.roll&&!was)play.roll=Math.min(play.roll,crewAirDistance(a,f.runway));
 if(i===7&&soar&&!a.glide&&play.strikes&k.jump){
    play.folds++;play.door=crewGap(a,q.field.stops[7]);
 }
 return crewLastVerdict(play);
}
