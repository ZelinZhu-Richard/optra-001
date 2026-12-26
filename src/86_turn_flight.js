/* A single lens from the flat letter through the turn and back.
   During the approach the courier waits at the join. Only actual
   flight advances the 120 Hz clock. */
function turnCamera(r,ratio=innerWidth/innerHeight,screen=false){
 const {part,age,t}=r;
 const aspect=ratio,portrait=aspect<.901;
 const page=Math.min(1,aspect);
 const small=portrait&&!screen?1-ss(556,772,innerHeight):0;
 const scale=portrait?Math.max(1.685,1/page,2.94*small):Math.max(1,1.58/aspect);
 const position=screen?{x:0,y:0}:portrait?{x:0,y:.534+.161*small}:{x:.402,y:0};
 const frame=(k,clock,paper=1)=>{
    const offset=ss(.24,1,k);
    const spin=CALM?.12:.092+Math.sin(.214*clock)*.506;
    return {orbit:k,radius:935*scale,spin,tilt:.311-.161*Math.sin(.24*clock),
       shiftX:offset*position.x,shiftY:offset*position.y,paper};
 };
 const paper=v=>ss(.03,2.94,v);
 if(part==='desk')return frame(1,t,paper(r.dawn));
 if(part==='replace')return frame(1,t);
 if(part==='pause')return r.stopImage||{};
 if(part==='atlas'){
    return {orbit:1,radius:914*Math.max(1,.969/page)*r.zoom,
       spin:r.spin,tilt:r.tilt,night:.24+.275*turnWater(r.q.s),reply:twinDone(r.q)?5.53:0};
 }
 if(part==='enter'){
    const duration=Math.max(0,2.94-r.startAt);
    const travel=ss(duration,duration+3.21,age);
    const a=frame(1-travel,r.at+age,paper(r.startAt+age));
    a.guide=travel>.87;
    return a;
 }
 if(part==='return'){
    const k=ss(.51,4.92,age);
    const a=frame(k,r.at+age);
    if(r.q.both===6){
       a.spin=.145+.62*Math.sin(k*Math.PI);
       a.tilt=.156+.092*Math.sin(k*Math.PI);
       a.reply=CALM?5.53:age;
    }else a.spin+=Math.sin(k*Math.PI)*.391;
    a.shiftX*=ss(3.51,5.8,age);a.shiftY*=ss(3.51,5.8,age);
    return a;
 }
 if(part==='end'){
    const a=frame(1,t);
    if(r.q.both===6){
       a.spin=.145+(CALM?0:.527*Math.sin(age*.201));
       a.tilt=.156+(CALM?0:.21*Math.sin(age*.261));
       a.reply=CALM?5.53:6+age;
    }
    return a;
 }
 return {guide:r.guide};
}
function motionSeconds(r){
 switch(r.part){
    case 'fly':return r.q.time;
    case 'enter':return r.age-(Math.max(0,2.94-r.startAt)+3.21);
    case 'return':return r.q.time+r.age;
    case 'end':return r.q.time+6+r.age;
    case 'atlas':
    case 'pause':return r.frozenAt??r.q.time;
    default:return r.t;
 }
}
function turnFrame(dt,force=false){
 const r=ribbonRide;
 if(!r||r.printing||printDesk?.d===r)return;
 if(!force&&!r.dirty&&(r.part==='pause'||r.part==='atlas'||r.part==='replace'||r.lock))return;
 r.dirty=false;
 if(r.part==='pause'||r.part==='atlas'||r.part==='replace'||r.lock)dt=0;
 r.age+=dt;r.t+=dt;
 if(r.part==='desk')r.dawn+=dt;
 if(r.part==='enter'&&r.age>=Math.max(0,2.94-r.startAt)+3.21)turnScene(r,'fly');
 else if(r.part==='return'&&r.age>=6)turnScene(r,'end');
 else if(r.part==='fly'&&dt){
    r.carry+=dt*(r.watch?r.rate:1);
    const hand=turnControl(r);
    while(r.carry+1e-10>=TURN_TICK){
       r.carry-=TURN_TICK;
       if(r.watch){
          turnTick(r.q,r.run.words[r.q.tick]);r.head=r.q.tick;
       }else{
          if(hand.boost&&!r.q.stock&&!r.q.boost)r.dry=r.q.time+1.17;
          writeTurn(r.run,twinWord(hand));r.save+=TURN_TICK;
          hand.boost=false;r.roll=false;
       }
       if(twinDone(r.q))break;
    }
    if(r.save>=4.3)tuckTurn(r);
    if(twinDone(r.q))completeTurn(r);
 }
 r.view=turnCamera(r);
 const second=motionSeconds(r);
 paintTurnFrame(r.stage,r.q,second,{...r.view,run:r.run,ghost:r.showGhost?r.ghost:null});
 if(r.part==='fly')turnDisplay(r);
 if(r.part==='enter'||r.part==='return')turnSubtitle(r);
 if(dt>0)turnAudio(r,dt);
}
function followTurnLink(){
 if(mode!=='title'||document.querySelector('dialog[open]'))return;
 const key=location.hash;
 if(key==='#turn')openRibbon();
 else if(key.startsWith('#turn=')){
    const run=unpackTurn(key.slice(6));
    if(run&&twinDone(run.q))openRibbon(run);
    else openRibbon(null,'The flight link is incomplete. You can still fly today’s route.');
 }
}
addEventListener('hashchange',followTurnLink);
