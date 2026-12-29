/* A Light for Carmine. A nearby conversation, a held object and a
   chosen map pin all outrank the invitation on the porch. */
let wishDressed=false;
function wishOffer(bind){
 if(!wishReady())return;
 return {cap:'The lantern maker',obj:'A light for Carmine',call:bind('E','Ride',touchHints()&&!padUI?'To Carmine':'Ride the lantern'),target:null,icon:'✦'};
}
function wishCall(q){
 const i=q.next,n=q.tick;
 if(n<161)return 'Swing through three lights';
 if(i>0&&n-q.marks[i-1]<74){
    const lit=!!(q.lit&1<<(i-1));
    return lit?(q.lit===7?'All three alight':'Light caught'):i===3?'Keep going':'Try the next light';
 }
 if(i>=3)return n>1162?'The Wax Warden':starCount(q.lit)+' of 3 lights';
 const s=wishSide(q),arrow=s<0?'←  Left':'Right  →';
 const keys=padUI?'LS':touchHints()?'':s<0?'A':'D';
 if(q.angle*s>.662&&s*IN.x>=.67)return (keys?keys+'   ·   ':'')+'Hold '+(s<0?'left':'right');
 return keys?keys+'   '+arrow:s<0?'←   Swing left':'Swing right   →';
}
function wishUndress(){
 document.body.classList.remove('wishBack','starBack');
 show('starWrit',false);show('starLead',false);
 delete $('starLead').dataset.cue;
 wishDressed=false;
}
function wishGuide(q){
 if(!wishDressed){
    wishDressed=true;
    document.body.classList.add('wishBack','starBack');
    resetGuidance();hideWildHud();wickPutAway();markerPoint=null;
    show('starWrit',true);show('starLead',true);
    $('starThread').hidden=true;
 }
 if(touchUI){
    show('pGrab',false);show('pJump',true);show('pDrop',false);
    setText('pJump','Glide');
 }
 prevRegion=niceRegion();
 const bar=$('starCount'),n=q.next,t=q.tick;
 const got=n&&q.lit&1<<(n-1)&&t-q.marks[n-1]<74;
 const good=n<3&&t>155&&wishSide(q)*q.angle>.662;
 const cue=got?'gold':good?'cut':'',lead=$('starLead');
 if(lead.dataset.cue!==cue)lead.dataset.cue=cue;
 const label=starCount(q.lit)+' of 3 lights caught';
 if(bar.getAttribute('aria-label')!==label)bar.setAttribute('aria-label',label);
 for(let j=0;j<3;j++){
    const slot=bar.children[j],kind=q.lit&1<<j?'pure':j===n?'target':j<n?'lost':'';
    if(slot.className!==kind)slot.className=kind;
 }
 setText('starBail',touchHints()&&!padUI?'':key('Space','Glide')+'   Glide away');
 setText('starWord',wishCall(q));
 setText('starVerse',t<224?'A Light for Carmine':t>=1067&&t<1210?'The Dog-Ear':'');
}
