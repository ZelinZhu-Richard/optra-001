/* Fly the same dispatch. The rival never steers for the player, and a
   late tap, a skip or a rewind cannot be counted as a full race. */
function morrowStart(d,i,follow=null){
 if(i!==6)follow=null;
 const pilot=morrowPilot(d);
 const practice=Number.isInteger(i),run=morrowCard(d);
 const race={...pilot,meet:d};
 let drill=null;
 if(practice){
    const start=morrowTakeoff(run,i);
    drill={i,start,count:follow?0:1.65,result:null,follow};
    if(follow)race.rescue=true;
    race.run=run;race.name=d.finish?'Replay':pilot.name;
 }
 startSound();morrowHold(d);morrowLeave(d);
 sparkRelease();finShut();closeFolds();letter.open=0;letter.grp.visible=false;
 // The trail is only an array of wing joints. Bake it before the first
 // camera move, not the first time a rival comes up beside the letter.
 if(!follow&&!CALM&&sparkStage){
    const v=sparkStage.rival||(sparkStage.rival=morrowGlass(sparkStage.root));
    race.trail=morrowTrail(v,race);
 }
 const extra=drill?{race,drill,q:morrowSeek(run,drill.start).q,tape:null}:{race};
 if(drill){
    // Only inherit a reply that already happened. An imported winner's
    // future input cannot give the pilot a second companion in practice.
    if(i===6)drill.study=morrowStudy(extra.q);
    const note=replyRead(run);
    extra.reply=replyBook();
    if(note&&note.tick<=drill.start)extra.reply.note=note;
    const pin=eddaRead(run);
    extra.spout=eddaBook();
    if(pin&&pin.tick<=drill.start)extra.spout.note=pin;
 }
 sparkStart(true,false,extra);
 // Entering the race or a single-star practice was explicit.
 if(sparkFlight.paused)sparkPause(false);
}
function morrowFinish(f,skip){
 const d=f.race.meet;
 sparkRelease();finShut();hillQuiet();silenceWeather();
 closeFolds();letter.open=0;letter.grp.visible=false;
 if(f.drill){
    const v=d.viewer;
    sparkFlight={...f,board:d,drill:null,race:null,paused:false};
    morrowClothes(sparkFlight);
    const score=f.drill.result;
    const shot=score!==null&&!skip&&morrowStudyReady(f.drill.study)?f.drill.study:null;
    morrowReview(d,f.drill.i,shot ? .5 : v.rate,shot);
    if(shot)return;
    if(score!==null)morrowShowTrial(d,score);
    else morrowFocus($('morrowTry'));
    return;
 }
 if(!skip&&f.flight)d.finish={run:f.flight};
 sparkStart(true,false,{board:d});
 if(!skip&&f.flight){
    const victory=morrowCompare(f.flight,morrowPilot(d).run)>0;
    const last=f.flight.score;
    hillVoices(()=>{
       noise(.388,.049,'bandpass',1800,231,.643);
       const line=victory?[1,5,8,12]:[1,5,4];
       line.forEach((k,j)=>paperVoice(j,k,.093*j,j===line.length-1?2.47:.932,.074,j%2?.27:-.27));
       if(last===14)tine(scaleFor()(15),.08,.351,1.41);
    });
 }else if(!skip)morrowNotice(d,'The flight ended early. Fly again for a time.');
}
function morrowLap(f){
 const {race:r,q,drill}=f;
 if(drill?.follow){morrowRescueCue(q);return;}
 const on=q.t>=0&&(!sparkClose(q)||q.saveAge>1.63)&&q.t<34.37;
 show('morrowLap',on);
 if(!on)return;
 const i=q.next-1;
 const ours=morrowPoints(q),theirs=morrowLead(r.run,q.tick);
 const lap=$('morrowLap'),a=lap.children[0],b=lap.children[1],legend=lap.lastElementChild;
 const name=drill?'Replay':r.name;
 if(a.lastElementChild.textContent!==String(ours))a.lastElementChild.textContent=ours;
 if(b.firstElementChild.textContent!==name)b.firstElementChild.textContent=name;
 if(b.lastElementChild.textContent!==String(theirs))b.lastElementChild.textContent=theirs;
 const lead=ours===theirs?'level':ours>theirs?'you':'other';
 if(lap.dataset.lead!==lead){
    lap.dataset.lead=lead;
 }
 const label='You '+ours+' points. '+name+' '+theirs+'.';
 if(lap.getAttribute('aria-label')!==label)lap.setAttribute('aria-label',label);
 let split=drill?'Practice':q.t<4.66?'Most points wins':'';
 if(!drill&&i>=0&&r.stars?.[i]){
    const cut=r.run.splits[i].tick;
    if(q.tick>=cut&&q.tick-Math.max(r.stars[i],cut)<202){
       const gap=r.stars[i]-cut;
       split=gap===0?'Same time':morrowTime(Math.abs(gap))+(gap<0?' faster':' slower');
    }else if(q.next===6)split=morrowTime(r.stars[5])+' at star six';
 }
 if(legend.textContent!==split)legend.textContent=split;
}
function morrowGuideText(){
 const action=padUI?'Y':touchUI?'wing':'E';
 const dive=padUI?'Push up':touchUI?'Drag up':'Hold W';
 return dive+' to dive. '+(touchUI?'Tap the wing':'Press '+action)+' on silver for the high star.';
}
