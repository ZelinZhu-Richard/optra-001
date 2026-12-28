/* The pin is a gift for carrying the four replies. It is never
   part of an older journey or a visit with empty hands. */
const moraKey=()=>touchUI?'Mora':padUI?'RT + Y':'O';
$('callMora').onclick=()=>{
 if(mode==='play'&&canCallMora())IN.mora=1;
 canvas.focus({preventScroll:true});
};
function moraCallButton(){
 const showPin=canCallMora();
 show('callMora',!!showPin);
 if(!showPin)return;
 $('callMora').classList.toggle('small',!touchUI&&!highFeet()&&distanceTo(P,noonDial)>=19);
 show('moraCallKey',!touchUI);
 setText('moraCallName',touchUI?'Mora':'Call Mora');
 setText('moraCallKey',moraKey());
}
function roamGuide(goal){
 const jump=touchUI?'Beat':padUI?'A':'Space';
 const auto=touchUI?(freeMora()?.leg?'Steer':'Guide'):padUI?'Y':'E',glide=touchUI?'Glide':padUI?'B':'Q';
 const steer=touchUI?'Use the stick to bank, climb or dive.':padUI?'Use the left stick to bank, climb or dive.':'Bank with A / D. Climb or dive with W / S.';
 const autoOn=!!freeMora()?.leg;
 if(nacreOpen()&&goal===nacreSite)return nacreGuide();
 const next=autoOn?'Move your pin to change course. Take the reins':
    goal&&goal===moraMarked()?'Circle your pin':goal?'Guide to '+goal.title.replace(/^The /,'the '):'Guide to a landing or circle a map pin';
 const call=freeMora()?'':'Call her under open sky with '+moraKey()+'. ';
 return call+steer+' '+jump+' gives a burst of speed. '+next+' with '+auto+'. '+glide+' opens your letter.';
}
function roamHud(r){
 const w=r.leg?moraSight(r):moraPort();
 const pin=r.leg?moraWatching(r):!!moraMarked();
 const length=Math.round(distanceTo(P,moraBerth(w))),height=Math.round(P.y);
 const boost=touchUI?'Beat':padUI?'A':'Space',guide=touchUI?'Guide':padUI?'Y':'E';
 const turn=touchUI?'Stick':padUI?'Left stick':'A / D';
 const name=w.title.replace(/^The /,'the ');
 const ready=r.beat<0?1:sat((r.tick-r.beat)/131);
 document.body.classList.add('moraPilot','highTask');
 document.body.classList.remove('onMora','atSupper','supperStory','starDinner','inQuay','inTower','inMora','moraFilm');
 for(const id of ['airNote','chimeGate','solarDraw','highFace','moraTitle','moraMeasure','pSolar','solarStamps','highMarks','solarWin','solarBeat','pDrop'])show(id,false);
 show('solarHint',true);show('highExit',true);
 setText('highExit',touchUI?'Glide':(padUI?'B':'Q')+'  ·  Glide');
 if(r.nacre)return nacreHud(r.nacre);
 setText('solarName',r.leg?w.title:'Mora  ·  Free flight');
 setText('solarTime',r.leg===4?'Circling  ·  '+height+' m up':r.leg?length+' m  ·  '+['','Climbing','Crossing','Landing'][r.leg]:
    height+' m up  ·  '+Math.round(Math.hypot(P.speed,P.vy))+' m/s');
 $('moraCharge').style.setProperty('--fill',ready*100+'%');
 $('moraCharge').classList.toggle('lit',ready===1);
 setText('moraCourse',boost+'  ·  '+(r.pearl?'Pearl wake':ready===1?moraPlunge(r)?'Pearl ready':'Wingbeat':'Resting'));
 if(touchUI){
    show('pGrab',true);setText('pGrab',r.leg?'Steer':'Guide');
    show('pJump',true);setText('pJump','Beat');
 }
 let key=guide,cue='Guide to '+name;
 if(nacreOpen()&&!r.leg&&!r.warn){cue=nacreInvite();}
 else if(r.leg===4&&nacreOpen()){key=null;cue='Nacre  ·  Distress call';}
 else if(r.leg===4){key=touchUI?'Glide':padUI?'B':'Q';cue='Glide to your pin';}
 else if(r.leg){if(touchUI)key='Steer';cue='Take the reins';}
 else if(r.warn){key=null;cue='Fly out from under the roof';}
 else if(Math.hypot(P.x,P.z)>199){key=null;cue='Turning back towards land';}
 else if(moraOutOfReach()){key=null;cue='Pin is beyond the coast';}
 else if(pin){cue='Circle your pin';}
 else if(r.pearl&&r.tick-r.beat<126){key=touchUI?'↑':padUI?'LS ↑':'W';cue='Pearl wake  ·  Pull up';}
 else if(ready===1&&moraPlunge(r)){key=boost;cue='Ride a pearl wake';}
 else if(r.tick<396){key=turn;cue=touchUI||padUI?'Turn, climb or dive':'Turn  ·  W / S climb or dive';}
 else if(r.tick<782&&r.beat<0){key=boost;cue='Beat for speed';}
 else if(r.tick<1260&&!nacreLog()?.wins){key=touchUI?'Map':padUI?'View':'M';cue='Find Nacre on the map';}
 show('solarKey',!!key);
 if(key)setText('solarKey',key);
 setText('solarCue',cue);
}
