/* One source, one live take. Retrying rebuilds from the same tick.
   A new fork can replace a take without retaining a tree of scenes. */
function crewAfterPose(w){
 return {reel:w.reel,reelTime:w.reelTime,angle:w.angle,tilt:w.tilt,lens:w.lens,rate:w.rate,tall:w.tall,zoom:w.zoom,plain:w.plain};
}
function crewAfterStart(d,again=false){
 const w=d.watch,last=d.retake;
 if(again?!last:!w)return;
 const base=again?last.base:d.q;
 const index=again?last.drill?.index:w.moment;
 const r=index==null?crewAfterRace(base,again?last.at:w.q?.real??w.at):crewMomentFork(base,index);
 if(!r)return;
 r.pose=again?last.pose:crewAfterPose(w);
 r.draw=last?.draw??true;r.tries=again?last.tries+1:1;
 r.original=last?.original||base;
 r.first=last?.first||{at:base.alba&&w?w.q?.real??r.at:r.at,pose:r.pose};
 crewSilence(d);crewDropHands(d);
 d.watch=null;d.retake=r;d.q=r.q;d.suspended=false;
 crewReadyPortrait(d);crewResetHUD(d);
 const eye=d.view.eye;
 eye.yaw=r.q.controls.yaw;eye.pitch=r.q.controls.pitch;
 if(r.q.alba){
    eye.start=true;eye.lastTurn=r.q.alba.bearing;eye.manual=0;
    d.crane.mode=r.q.alba.mode;
    d.crane.cut='';
 }
 d.overlay.cursor=r.q.serial;d.soundSerial=r.q.serial;
 if(!muted)startSound();
 crewChange(d,'play');
 crewLiveWords(d,'Practice. Move or attack to start. The blue figure shows the original fight.');
}
function crewAfterBack(d,first=false){
 const r=d.retake;
 if(!r)return;
 if(r.drill){crewMomentPage(d,r.drill.index);return;}
 crewSilence(d);crewDropHands(d);
 d.watch=null;d.suspended=false;
 d.q=first?r.original:r.base;
 if(d.q.alba){d.crane.mode=d.q.alba.mode;d.crane.cut='';show('crRain',false);}
 const m=first?r.first:r;
 d.retake=null;
 crewReadyPortrait(d);crewResetHUD(d);
 d.overlay.cursor=d.q.serial;d.soundSerial=d.q.serial;
 crewWatchOpen(d,{...m.pose,at:m.at,play:false},true);
}
function crewAfterWait(d,r,dt){
 if(!r.hold)return false;
 // A retake on the crane can begin halfway through a catch or a
 // warning. Freeze that exact opportunity until the first input.
 if(!r.drill&&!r.q.alba)r.hold=Math.max(0,r.hold-dt);
 const c=d.controls,stick=crewDevice(c),pad=padUI&&controller.frame;
 if(c.tap||stick.x||stick.y||stick.held||pad&&(Math.abs(pad.sx)+Math.abs(pad.sy)>.21))r.hold=0;
 if(!r.hold){d.carry=0;return false;}
 return true;
}
function crewAfterFrame(d,r,dt,aspect){
 const q=d.q;
 const waiting=crewAfterWait(d,r,dt);
 if(!waiting){
    crewDriveClock(d,q,dt);
    crewAudioFrame(d,q);
    crewAfterAdvance(r);
    if(r.drill?.over){crewMomentEnd(d,r);return;}
 }
 if(q.outcome){
    crewSilence(d);
    crewChime(q.outcome==='won'?'victory':'fall');
    crewChange(d,'result');
    return;
 }
 crewFXTick(d,q,dt,aspect);
 crewHUD(d,q,dt,aspect);
 d.dirty=false;
}
