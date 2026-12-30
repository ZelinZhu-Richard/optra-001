/* A Match for the Sky. Hold the first match through the flare. The
   live input desk can supply the same two Jump edges as two quick taps.
   No key state in the world, the journal or a replay. */
const matchLeap=90,matchSpread=34;
let matchHand=null;

function matchAtFlyleaf(){
 return isAdventure()&&trip.trial<0&&!STAT.done&&!STAT.glide&&
    (trip.focus==='lamp'||trip.focus==='none')&&P.matches>0&&
    !P.carry&&!P.burning&&!P.match&&!P.tired&&P.stam>2&&!P.fade&&!P.stun&&
    !lineRide.mask&&!onSilkLine()&&!trip.sling&&!thought.active&&
    horiz(P,GRATE)<6.5&&readyGrate()?.site===GRATE;
}
function matchGrip(hand){
 if(hand==null||mode!=='play'||matchHand||!matchAtFlyleaf())return;
 matchHand={hand,tick:-1,book:journal,struck:STAT.struck};
}
function matchLetGo(hand){
 if(matchHand&&matchHand.hand===hand&&matchHand.tick<matchLeap)matchHand=null;
}
function matchInput(){
 const a=matchHand;
 if(!a)return;
 // A manual action, a dropped controller or leaving the column
 // always wins. Once Tuck springs, releasing the button is enough.
 const holding=a.tick<matchLeap;
 if(mode!=='play'||journal!==a.book||P.fade||P.stun||P.tumble||
    IN.jump||IN.drop||IN.grab||IN.cast||IN.slash||IN.roll||IN.wing||
    IN.fan||IN.gust||IN.mora||trip.sling||thought.active||
    a.hand==='pad'&&(!padUI||holding&&!(controller.frame.held&PAD.x))){
    matchHand=null;return;
 }
 if(a.tick<0){
    if(IN.use&&matchAtFlyleaf())a.tick=0;
    else matchHand=null;
    return;
 }
 // Check the real strike. A rejected match or a different interaction
 // cannot leave a delayed jump in the input queue.
 if(IN.use||a.struck+1!==STAT.struck||!firstUpdraft()||
    (holding?P.state!=='ground':updraftStep(P)!==2)){
    matchHand=null;return;
 }
 a.tick++;
 if(a.tick===matchLeap)IN.jump=1;
 if(a.tick===matchLeap+matchSpread){
    IN.jump=1;matchHand=null;
 }
}
function matchPrompt(){
 const a=matchHand;
 if(!a||a.tick<0)return '';
 if(a.tick>=matchLeap)return '<span class="firstHelm">Unfolding…</span>';
 const cap=key('F','Light');
 $('taskHint').style.setProperty('--flare',Math.round(100*a.tick/matchLeap)+'%');
 return '<span class="firstHelm lightHold">Hold <kbd>'+cap+'</kbd> to fly</span>';
}
