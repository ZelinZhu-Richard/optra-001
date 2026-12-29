/* Watch the hawk on the line, then the cord on the lamp. The large
   band, gold centre and release cue read the same ticks as the input.
   Spoken cues change on intent. They do not count down every frame. */
let starDressed=false;
function starUndress(){
 document.body.classList.remove('starBack');delete $('pGrab').dataset.starCue;
 show('starWrit',false);show('starLead',false);
 starDressed=false;
}
function starWords(q,g){
 const prev=q.marks.at(-1),press=touchHints()&&!padUI?'':key('E','Cut')+'   ';
 const steer=padUI?'Left stick':touchHints()?'Steer':'A / D';
 if(prev&&q.tick-prev.at<103){
    if(prev.grade===2)return 'Perfect cut';
    if(prev.grade)return 'Lantern free';
    return prev.wide?'Bring the wing to the mark':'Cut when the knot glows';
 }
 if(!g)return starCount(q.lit)+' of 4 lanterns home';
 const wait=g.at-q.tick,delta=g.lane-q.lane,gap=Math.abs(delta);
 if(wait<=starEarly&&q.beat>=g.at-starEarly&&gap<=2.71)return 'Blade drawn';
 if(gap>1.184&&!(gap<=2.71&&wait<starEarly))return steer+'   '+(delta<0?'←  Left':'Right  →');
 if(starWindow(q)&&starReady(q))return press+'Cut now';
 if(wait<starEarly+44&&q.beat+96>g.at+starLate)return 'Too soon';
 if(wait<150)return 'Get ready to cut';
 if(!q.next&&q.tick<192)return 'Free the four lanterns';
 return press+'Cut when the knot glows';
}
function starGuide(q){
 if(!starDressed){
    starDressed=true;
    document.body.classList.add('starBack');
    for(const id of ['region','say','note'])$(id).classList.remove('on');
    show('marker',false);
    sayT=regionClock=regionTime=0;sayLast='';markerPoint=null;
    hideWildHud();wickPutAway();
    show('starWrit',true);show('starLead',true);
 }
 if(touchUI){
    $('pGrab').classList.remove('takeHawk');
    show('pGrab',true);setText('pGrab','Cut');
    show('pJump',true);setText('pJump','Glide');
 }
 prevRegion=niceRegion();
 const g=starLights[q.next],box=$('starThread'),lead=$('starLead');
 const label=$('starCount'),n=starCount(q.lit);
 const near=!!g&&Math.abs(q.lane-g.lane)<=2.71;
 const edge=near&&starWindow(q)&&starReady(q),cue=edge?(edge===2?'gold':'cut'):'';
 if(lead.dataset.cue!==cue)lead.dataset.cue=cue;
 if($('pGrab').dataset.starCue!==cue)$('pGrab').dataset.starCue=cue;
 setText('starWord',starWords(q,g));
 setText('starVerse',q.tick<234?'The Hawk and the Star':q.tick>=1916?'The Dog-Ear':'');
 setText('starBail',touchHints()&&!padUI?'':key('Space','Glide')+'   Glide away');
 label.setAttribute('aria-label',n+' of 4 lights');
 for(let j=0;j<4;j++){
    const mark=q.marks[j],slot=label.children[j];
    const kind=mark?mark.grade===2?'pure':mark.grade?'free':'lost':q.next===j?'target':'';
    if(slot.className!==kind)slot.className=kind;
 }
 box.hidden=!g||q.tick<215;
 if(!box.hidden){
    const at=x=>((x+6)/12*100).toFixed(2)+'%';
    box.style.setProperty('--pin',at(g.lane));
    box.style.setProperty('--cutLeft',100*Math.max(0,2.71-6-g.lane)/5.42+'%');
    box.style.setProperty('--cutRight',100*Math.max(0,2.71-6+g.lane)/5.42+'%');
    box.style.setProperty('--hawk',at(q.lane));
    box.classList.toggle('aimed',near);
 }
}

function starLanding(){
 const e=starEscort?.end;
 return e?.ground&&e.book===journal&&P.state==='air'&&clock-e.clock<.64;
}
function starArrival(){
 if(starDressed)starUndress();
 updateMarker(null,'',0);
 if(callKey){callKey='';$('taskHint').textContent='';}
 if(objectiveKey){objectiveKey='';$('objective').textContent='';}
 if(touchUI){
    show('pGrab',false);setText('pJump','Open');
    show('pDrop',false);show('pUse',false);show('pRun',false);
 }
}
