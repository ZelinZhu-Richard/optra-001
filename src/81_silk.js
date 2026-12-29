/* Give a clear cast priority over advice about the current, but
   never displace a real kite. Touch needs a moving stick to dive. */
function saffronCallout(f,bind){
 if(f)return;
 const l=saffronPost();
 if(!l)return;
 const reach=saffronHook(CAM.yaw),touch=touchHints()&&!padUI;
 const cap='The fourth cast',obj='Star letter',icon='★';
 if(reach)return {cap,obj,icon,target:null,
    call:bind('X','Hook',touch?'Catch the Star':'Hook the Star letter')};
 const x=l.x-P.x,z=l.z-P.z,d=Math.hypot(x,z);
 if(d>57||d<2.594||-Math.sin(CAM.yaw)*x-Math.cos(CAM.yaw)*z<.487*d||
    x*P.vx+z*P.vz< -2||P.feathered||hasEmbers())return;
 if(P.y>l.y+7.52&&P.y<l.y+38.45&&P.airT>0&&P.airT<4.1&&d<51){
    return {cap,obj,icon,target:null,call:bind('Shift','Dive',touch?'Move and dive':'Dive to the arch')};
 }
}

/* The next fish is a suggestion while exploring and the only marker
   during a swing. The pinned destination remains exactly as it was. */
function silkGuide(f,bind){
 const q=lineRide,held=skyfish[q.id],wake=P.air.silk>.23&&P.state==='glide'&&P.air.run>=0;
 const n=held?.r??f?.r??(wake?P.air.run:q.group),run=silkRuns[n];
 const pinned=trip.focus==='silk'+n;
 if(!canUseSilk()||firstUpdraft())return;
 const at=P.state==='ground'&&silkPoints.find(p=>distanceTo(P,p)<4.5&&journal.silk&1<<p.run);
 if(at&&!held&&!P.carry&&!P.match&&!activeDelivery())return {cap:at.title,obj:'Wind restored',target:null,icon:'◆',call:bind('Space','Jump','Jump, then glide into the current')};
 if(!run)return;
 if(held){
   if(starCatch())return {target:null,icon:'★',cap:'The Dog-Ear',obj:'Vesper is here',
      call:bind('E','Ride',touchHints()&&!padUI?'To the arch':'Ride Vesper')+' &nbsp; '+bind('Space','Open','Glide')};
   const count=(q.mask&1)+(q.mask>>1&1)+(q.mask>>2&1);
   const cap=run.name+' run   ·   '+count+' / 3';
   const obj=q.mask===7?'Wind restored':Math.round(Math.hypot(P.vx,P.vy,P.vz))+' m/s';
   const third=q.id===2&&q.mask===7;
   const call=f?bind('X','Next','Catch the next kite'):!q.lit?bind('Shift','Reel','Reel faster'):
     bind('Space','Open',sweetArc()?third?'Gold! Glide now':'Glide now for speed':
       third?'Glide · gold for speed':'Release and glide');
   return {cap,obj,call,target:f?fishPin(f):null,icon:'◇'};
 }
 const cast=saffronCallout(f,bind);
 if(cast)return cast;
 if(q.group===n&&q.carry>0&&P.state==='air')
   return {cap:run.name+' run',obj:'',call:bind('Space','Open','Unfold your letter'),target:null,icon:'◇'};
 if(wake&&!(q.mask&&q.mask!==7&&f)){
   return {cap:'Silk current',obj:run.name+' run',call:Math.hypot(IN.x,IN.y)>.15?
     key('Let go of the keys to ride the wind','Release the stick to ride the wind'):'',
     target:null,icon:'◇'};
 }
 if(f&&(pinned||q.mask!==0||P.state==='ground'&&!readyGrate()&&!activeDelivery()&&nearestGuardian()<0&&
     trip.focus!=='road'&&!(journal.silk&1<<n)&&!nearGate()&&(!said.firstKite||P.y<20)&&['lamp','none'].includes(trip.focus))){
   if(!pinned&&q.mask===0&&P.state==='ground'&&said.firstKite&&horiz(P,silkPoints[n])>10)return;
   return {cap:run.name+' run',obj:'Catch three kites',target:fishPin(f),
     icon:'◇',call:bind('X','Cast',q.mask?'Catch the next kite':touchHints()?'Catch a kite':'Cast your line')};
 }
}
function fishPin(f){
 const e=eyeAt(f);e.y-=4.63;e.socket=true;
 return e;
}
function silkPads(f){
 const held=onSilkLine(),hook=!held&&!f&&saffronHook(CAM.yaw);
 const showCast=!!f||!!hook||held&&lineRide.mask!==7;
 const board=held&&starCatch();
 $('pGrab').classList.toggle('takeHawk',board);
 show('pCast',showCast);
 if(showCast){
    setText('pCast',hook?'Hook':held?'Next':'Cast');
    $('pCast').classList.toggle('lit',!!f||!!hook);
 }
 if(held){
    show('pUse',false);show('pGrab',board);show('pDrop',true);show('pGift',false);
    if(board)setText('pGrab','Ride');
    setText('pDrop','Let go');setText('pRun','Reel');setText('pJump','Open');
 }
}
onSilk=(e,f)=>{
 if(mode==='postcard'&&cardDesk.seeking)return;
 if(e==='cast'){
    sfx('spool');
    if(mode==='play'){
       said.firstKite=1;CAM.bearing=null;
       $('say').classList.remove('on');sayT=0;sayLast='';
    }
 }else if(e==='chime'||e==='mend'||e==='school'){
    sfx('ringKite',undefined,0,0,f.i);
    const p=eyeAt(f);puff(p.x,p.y,p.z,9,'star');
    puff(P.x,P.y+.66,P.z,e==='mend'?25:10,'star');
    if(e==='mend'&&mode==='play'){
       if(trip.focus==='silk'+f.r)trip.focus=STAT.done?'none':'lamp';
       saveRun();
    }
 }else if(e==='snag'){
    sfx('spool');
    if(mode==='play'&&!CALM)saffronReel(f);
 }else if(e==='arc')sfx('flare');
 else if(e==='release')sfx('snap');
 else if(e==='miss'&&mode==='play'&&!onSilkLine()&&P.fade<=0&&sayT<=0){
   const message=P.carry||P.match>0?'Free your hands to cast':P.tired||P.stam<8?'Rest before casting again':
      P.burning>0?'Put out the fire first':'Face a kite and get within 46 m';
   say(message,2.21);
 }
};

function silkInstructions(r){
 const start=silkRuns[r].where,end=['the Dog-Ear','the Spindle','the summit'][r];
 if(journal.silk&1<<r)return 'A wind current now runs from '+start+' to '+end+'. At the diamond, jump and glide. Let go of the controls to ride the current.';
 return 'From '+start+', follow the carp toward '+end+'. '+key('Press X','Tap Cast')+' for each kite. Link all three without landing to restore the wind.';
}

function saffronAddress(){
 if(mode!=='play'||trip.focus!=='parcel'||!(journal.silk&1)||!inBag('parcel')||
   !canUseGifts()||hasGift('seal')||!canUseSilk()||P.carry||P.tired||P.match||P.on||
   P.fade||P.stun>0||P.burning||P.tumble>0||trip.cut||starBlocked()||
   (P.state!=='ground'&&P.state!=='glide')||horiz(P,DOGEAR)>53||activeDelivery()||
   nearestGuardian()>=0||wildEngaged()||nearWild()||pickupTarget())return;
 return starParcelPath();
}
function saffronDelivery(bind){
 const path=saffronAddress();
 if(!path)return;
 const {stage,target}=path,door=stage==='door';
 const d=horiz(P,target),looking=Math.abs(angDiff(Math.atan2(P.x-target.x,P.z-target.z),CAM.yaw));
 const obj=door?'The lantern maker':'Between the pillars';
 const touch=touchHints()&&!padUI;
 let call='';
 if(saffronReelTime()<0&&lineRide.carry<=0){
    if(d>4.23&&looking>.876)call=bind('G','Look',door?(touch?'The door':'Face the lantern maker'):'Face the arch');
    else if(P.state==='ground')call=CALM?door?'Walk to the lantern maker':'Walk between the pillars':'Follow the carp';
    else if(P.y-target.y>11&&!IN.sprint&&!hasEmbers()&&!P.feathered)call=bind('Shift','Dive',touch?'Move and dive':'Dive toward the lanterns');
    else if(d>5.7)call=bind('W','Move',door?'Glide to the door':'Glide between the pillars');
 }
 return {target,cap:'Special handling',obj,icon:'★',call};
}
