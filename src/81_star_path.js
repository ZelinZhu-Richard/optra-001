/* A suggestion while walking, never a new pin. The journal can
   explicitly mark the start of the route with the old guardian pin. */
function starOffer(fish,bind){
 if(!hasGift('kite')||P.state!=='ground'||P.carry||P.tired||P.burning||
    P.match>0||P.tumble||P.stun>0||P.fade||trip.cut||P.on||trip.high?.game||
    activeDelivery()||nearWild()||atCarbonSignal()||atLineStop()||pickupTarget()||
    readyGrate()||firstUpdraft()||!canUseSilk())return;
 const anchor=watchPoints[0],d=distanceTo(P,anchor);
 const sign=trip.focus==='court0'||trip.focus==='silk0';
 if(d>24||!sign&&!['lamp','none'].includes(trip.focus))return;
 const perch=nearestGuardian()===0;
 if(!sign&&!perch&&(d>12.5||journal.wick?.coast||nearLaunch()))return;
 const cap='Saffron  ·  3 kites',obj='Follow Vesper',icon='◇';
 const rest=perch?' &nbsp; '+bind('E','Duel',touchHints()&&!padUI?'Again':'Rematch'):'';
 if(fish?.key===0){
    return {cap,obj,icon,target:fishPin(fish),call:bind('X','Cast','Catch the first kite')+rest};
 }
 if(d<9){
    const point=fishPin(skyfish[0]),aim=angDiff(CAM.yaw,Math.atan2(P.x-point.x,P.z-point.z));
    const call=Math.abs(aim)>1.285?(padUI?'LS  ·  Face the kite':key('G  ·  Face the kite','Turn to the kite')):P.stam<8?'Rest to cast again':'Walk toward the kite';
    return {cap,obj,icon,target:point,call:call+rest};
 }
 return {cap,obj,icon,target:anchor,call:'Walk to her post on the beach'};
}
function starTicketButton(){
 if(!hasGift('kite')||passage||airborneShoal||starBlocked()||onSilkLine())return '';
 const v=journal.wick?.coast,o=v?v.best+' / 4 in one flight':'Flyleaf Beach';
 const blurb=v?.gold===15?'Four gold cuts  ·  Mark the first kite':'Mark Vesper’s post and catch three kites';
 return `<button class="wakePass starCall" data-hawk-post>
   <svg viewBox="0 0 72 62" aria-hidden="true">
     <circle fill="#ffd68a" cx="33" cy="29" r="26"/>
     <path fill="#923341" d="M2 54 15 32 18 42 27 29 36 49 57 29 70 57Z"/>
     <path fill="#2b1b35" d="M7 2 20 14 15 24 51 4 45 25 60 53 11 60 0 55 20 43 25 28Z"/>
     <path fill="#f13d17" d="M25 8 46 8 55 19 52 36 44 43 28 43 20 36 17 19Z"/>
     <path fill="#ffe490" d="M23 6H48V11H23ZM27 42H45V46H27ZM35 12 39 21 50 22 42 29 44 39 35 33 26 39 28 29 21 22 32 21Z"/>
     <path fill="#ee5c2c" d="M35 46V51L31 59H40L37 51V46Z"/>
   </svg>
   <span><small>${o} · Vesper</small><b>The Hawk and the Star</b><span>${blurb}</span></span>
   <svg><use href="#iArrow"/></svg>
 </button>`;
}
function starBlocked(){
 return !!(trip.sling||trip.stair||trip.north||trip.star||trip.noon||freeMora()||caravan.call||caravan.rider||islandCompany);
}

function starAtArch(){
 if(!canUseGifts()||P.on||P.carry||P.tired||P.burning||P.fade||P.stun>0||
    P.match>0||P.tumble>0||lineRide.id>=0||wildEngaged()||P.state!=='ground'||
    starBlocked()||passage||airborneShoal||pickupTarget()||nearWild()||
    !['lamp','none','court0','court1','silk0','parcel'].includes(trip.focus))return false;
 const post=horiz(P,guardiansHome[1]),arch=horiz(P,DOGEAR);
 if(post>11.5&&arch>24.64)return false;
 if(!hasGift('seal'))return post<12&&(trip.focus==='court1'||!!journal.wick?.coast);
 return !completed('parcel')&&(!!journal.wick?.coast||trip.focus==='parcel'||post<9||arch<19)&&!activeDelivery();
}
function starDoorWord(bind){
 if(!starAtArch())return;
 const mark=watchPoints[1],shrine=nearestGuardian()===1;
 const cap='The Dog-Ear',icon='★';
 if(!hasGift('seal')){
    return {cap:'Carmine',obj:shrine?'The Wax Warden':journal.wick?.coast?.lit?'Follow the lanterns':'Find the Wax Warden',icon,
       target:shrine?null:mark,call:shrine?bind('E','Duel','Free Carmine'):'Reach the red seal'};
 }
 const path=starParcelPath();
 if(!path)return;
 const {stage,target}=path;
 if(stage==='cut'){
    const canCut=quillTarget()?.rope===ROPES[0];
    const close=horiz(P,target)<16;
    const aim=padUI?'LS':touchHints()?'Look':'G';
    const call=trip.cut?'':canCut?bind('J','Cut',touchHints()&&!padUI?'The red string':'Cut the red string'):
       close?aim+'  ·  Face the hanging letter':'Walk toward the red arch';
    return {cap,obj:canCut?'Quillcut':'Follow Carmine',icon,target:canCut?null:target,call};
 }
 const snip=duelPosts[1].warden?.snip;
 if(!CALM&&stage==='find'&&snip?.book===journal&&clock>=snip.at&&clock-snip.at<1.041){
    return {cap,obj:'Special handling',icon,target:null,call:''};
 }
 let obj='Special handling',call='Walk over the fallen letter';
 if(stage==='through'){obj='Under the arch';call='Go between the pillars';}
 else if(stage==='door'){obj='The lantern maker';call='Follow Carmine to the door';}
 return {cap,obj,icon,target,call};
}
