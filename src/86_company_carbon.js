/* Combat on this shore is another way to move through Mount Quire.
   Only the group holding the party is disposable. Keep the island
   scene, save slot, compass, weather and camera ownership intact. */
// The island's tree shader has separate sight lines to the player and
// a subject. During a duel they follow the active lead and their target.
// The original courier remains at the checkpoint during a fitting.
function crewCarbonClearing(q,portrait,walkers){
 const a=crewLead(q);
 if(portrait)return {x:portrait.x,y:portrait.y+1.79,z:portrait.z,w:1.198};
 const foe=q.foldTrial?.foe||crewFind(q,q.focus||q.soft);
 if(foe&&(q.foldTrial||q.focus||q.carbon?.threat)){
    const w=q.foldTrial?1.012:.73;
    return {x:foe.x,y:foe.y+foe.height*.61,z:foe.z,w};
 }
 for(const p of crewBenches(q)){
    const gap=crewGap(a,p);
    if(gap<12&&Math.abs(a.y-p.y)<6)
       return {x:p.x,y:p.y+1.69,z:p.z,w:.856*ss(12,5,gap)};
 }
 if(walkers?.length&&!a.glide){
    let x=0,y=0,z=0,n=0;
    for(const {p} of walkers){
       if(p.glide||!p.fade)continue;
       x+=(p.x-a.x)*p.fade;z+=(p.z-a.z)*p.fade;
       y+=(p.y+p.height*.615-a.y)*p.fade;
       n+=p.fade;
    }
    if(n>.01)return {x:a.x+x/n,y:a.y+y/n,z:a.z+z/n,w:.568*ss(0,1.5,n)};
 }
 return null;
}
function crewCarbonView(v,q,dt,portrait=null,fold=null){
 const sc=v.sc,cam=v.cam;
 if(sc.parent!==scene)scene.add(sc);
 if(cam.view?.enabled){
    const w=cam.view;
    camera.setViewOffset(w.fullWidth,w.fullHeight,w.offsetX,w.offsetY,w.width,w.height);
 }else if(camera.view?.enabled)camera.clearViewOffset();
 camera.position.copy(cam.position);camera.quaternion.copy(cam.quaternion);
 camera.aspect=cam.aspect;camera.fov=cam.fov;camera.near=cam.near;camera.far=cam.far;
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 frameNo++;
 draw(dt,true,fold?.night??q.alba?.night);
 const a=crewLead(q);
 U.uMe.value.set(a.x,a.y,a.z);
 TK.root.visible=scarf.m.visible=tuckFoot.visible=false;
 const alba=q.alba,sky=skyDome.visible,rain=rainMesh.visible;
 if(alba){rainMesh.visible=false;crewAlbaSky(v,alba);}
 v.sky.tick.value=q.clock*CREW_DT;
 v.sky.direction.value.copy(U.uSun.value);v.sky.storm.value=alba?.storm??SKY.rain;v.sky.night.value=U.uDusk.value;
 try{
 if(fold)crewNinthLight(v,q,fold);
 else if(v.chapter)crewCarbonLights(v,q);
 else crewFX(v,q);
 crewExpose(v,q,{bloom:fold?.265:.231,blur:fold?.326:.183+.64*(v.eye.cut||0),fade:fold?fold.fade:v.coastFade||0,
    clearing:crewCarbonClearing(q,portrait,v.outingActors)});
 }finally{
    if(alba){v.firmament.visible=false;skyDome.visible=sky;rainMesh.visible=rain;}
 }
}
function callIslandCompany(continuing=false,sender=0){
 if(companyDesk||!['play','pause'].includes(mode)||!isAdventure())return;
 let reason=continuing?'':quireStopReason();
 if(reason){
    if(mode==='pause')resume();
    say(reason,3.4);return;
 }
 if(mode==='pause')switchTo('play');
 const d=openCompany(false,'island');if(!d)return;
 d.lensHome={near:camera.near,far:camera.far};
 crewCarbonStart(d,false,sender);
}
function crewCarbonStart(d,recover,sender=0){
 const p=journal.carbon;
 if(recover){
    crewCarbonSave(d.q);
    quireLeave(d.q,true);
 }
 const pos={x:P.x,y:P.y,z:P.z,yaw:P.yaw};
 const q=crewCarbonBegin(quirePaper(true),d.book,p,pos,{clock:Math.round(clock/STEP),sender});
 d.q=q;quireLink(q);
 if(recover){
    crewLead(q).safety=367;q.vigor=100;
    q.heroes.forEach(a=>a.energy=Math.max(a.energy,44));
 }
 crewSilence(d);crewTakeStage(d,q.field);
 d.travelTab=0;d.stampID=0;
 crewReadyPortrait(d);crewResetHUD(d);crewStore(d);
 $('crMap').setAttribute('aria-label','Mount Quire and the Carbon Fleet');
 if(q.carbon.dialog)crewCarbonRead(d);
 else{
    crewChange(d,'play');
    if(recover)crewSay(d,'Back on your feet. Your colours are safe.',3.25);
    else if(sender)crewSay(d,crewCharacter(sender).name+' takes the lead. '+(padUI||touchUI?'Pause and choose Go solo to return to Tuck.':'Press H to return to Tuck.'),4.2);
    crewChime('port');
 }
}
function crewCarbonHome(d,confirmed=false){
 const q=d.q,c=q?.carbon;
 if(!c||mode!=='company')return;
 const a=crewLead(q);
 const danger=!!(c.threat||!a.hp||a.travel||!a.ground||a.swim||!quireLanding(a));
 if(!confirmed&&danger){
    if(d.part==='play')crewRest(d);
    d.retreat=true;crewChange(d,'rest','resume');return;
 }
 crewCarbonSave(q,false);crewKeepRecord(d,store);
 const here=quireLeave(q,danger);
 Object.assign(camera,d.lensHome);camera.clearViewOffset();
 Object.assign(CAM,{tx:P.x,ty:P.y+1.34,tz:P.z,yaw:P.yaw,pitch:.183,cliff:0,silk:0,idle:0,
    dist:6.66,want:6.66,fov:58,flyleaf:0,bearing:null,descent:0});
 IN.cam=P.yaw;IN.pitch=CAM.pitch;letter.open=0;
 d.q=null;
 d.returnNote=here?'Letters, matches and glider ready.':'Back at the last safe landing.';
 $('crMap').setAttribute('aria-label','Bellwater atlas');
 leaveCompany();
 if(!touchUI&&!padUI)grabMouse();
}
function crewCarbonRead(d){
 const q=d.q,scene=q.carbon.dialog;
 d.suspended=true;d.reading=0;d.dirty=true;d.introTime=0;
 crewSilence(d);crewChange(d,'mail');
 if(scene.kind==='rescue')crewChime('fall');
 else if(scene.kind==='seal')crewChime('victory');
 else crewCarbonFoley(d);
}
function crewCarbonNext(d,skip=false){
 const q=d.q,c=q.carbon,v=d.view;
 if(d.part!=='mail'||!c.dialog)return;
 const lines=crewCarbonLines(q,c.dialog);
 if(!skip&&d.reading+1<lines.length){
    d.reading++;d.introTime=0;
    crewCarbonFoley(d);
    crewChange(d,'mail');return;
 }
 if(c.dialog.kind==='rescue'){crewCarbonStart(d,true);return;}
 const repeat=c.dialog.memory?c.dialog.id:null;
 const invitation=c.dialog.kind==='call'&&c.dialog.sender;
 crewSilence(d);c.dialog=null;
 if(invitation)crewOutingWelcome(q,v.eye);
 d.reading=0;d.introTime=0;v.reel=null;v.eye.start=true;
 v.cam.clearViewOffset();v.coastFade=0;
 crewCarbonCloseFilm(v);
 if(repeat!==null){
    crewChange(d,'atlas','reread-'+repeat);
    const focus=$('crPage').querySelector('[data-cr="reread-'+repeat+'"]');
    focus?.scrollIntoView({block:'nearest'});
    return;
 }
 if(c.notices.length&&c.clear){
    c.dialog=c.notices.shift();crewCarbonRead(d);return;
 }
 if(d.launchAfterWelcome){
    d.launchAfterWelcome=false;
    d.suspended=true;crewChange(d,'rest');
    folioAirHere(d);return;
 }
 crewUnpause(d);
}
function crewCarbonAtlas(d){
 if(d.q?.carbon?.dialog?.memory){crewCarbonNext(d,true);return;}
 if(d.part==='atlas'){crewAtlasBack(d);return;}
 if(!['play','rest','mail'].includes(d.part)||d.q.outcome)return;
 d.backAtlas=d.part;d.suspended=true;
 d.travelTab=0;d.retreat=false;
 d.focusPoint=d.q.carbon.ledger.path;
 if(!(d.focusPoint>=0))d.focusPoint=crewCarbonRoute(d.q);
 if(d.focusPoint<0)d.focusPoint=0;
 crewSilence(d);crewStore(d);
 crewChange(d,'atlas');
}
function crewCarbonCommand(d,word,n){
 const q=d.q,c=q.carbon,p=c.ledger;
 switch(word){
    case 'atlas':crewCarbonAtlas(d);return true;
    case 'forward':crewCarbonNext(d);return true;
    case 'dismiss':crewCarbonNext(d,true);return true;
    case 'resume':d.retreat=false;return false;
    case 'island':crewCarbonHome(d);return true;
    case 'retreat':if(d.part==='rest'&&d.retreat)crewCarbonHome(d,true);return true;
    case 'reequip':
       if(d.part==='rest'&&!c.threat){
          d.trial=false;d.moves=false;d.returnCity=true;
          crewSelectHero(d,crewRole(q.ember||crewLead(q)));crewChange(d,'wardrobe');
       }
       return true;
    case 'chart':d.travelTab=n;crewChange(d,'atlas','chart-'+n);return true;
    case 'reread':{
       const page=crewFleetPage(p,n);
       if(d.part==='atlas'&&!c.dialog&&page){
          c.dialog=page;crewCarbonRead(d);
       }
       return true;
    }
    case 'station':
       d.focusPoint=n;d.travelTab=0;crewChange(d,'atlas','station-'+n);return true;
    case 'aim':
       if(d.part==='atlas'&&(n===15||crewCarbonAvailable(p,n))){
          d.book.foldPin=d.q.book.foldPin=-1;
          p.path=n===15?-1:n;
          crewStore(d);
          if(d.backAtlas==='mail'){
             const repeat=c.dialog.memory?c.dialog.id:null;
 const invitation=c.dialog.kind==='call'&&c.dialog.sender;
 crewSilence(d);c.dialog=null;
 if(invitation)crewOutingWelcome(q,v.eye);d.view.cam.clearViewOffset();d.view.eye.start=true;d.view.reel=null;
             crewCarbonCloseFilm(d.view);
          }
          crewUnpause(d);
       }
       return true;
    case 'stamp':
       if(d.part==='atlas'&&CREW_STAMPS[n]){d.stampID=n;crewChange(d,'atlas','stamp-'+n);}
       return true;
    case 'wearstamp':
       if(d.part==='atlas'&&crewWearStamp(q,n)){
          crewStore(d);crewChime('wear',q.front);crewChange(d,'atlas','stamp-'+n);
       }
       return true;
 }
 return false;
}
$('carbonGate').onclick=()=>callIslandCompany();
function crewCarbonFilm(d,q,dt,aspect){
 const v=d.view,c=q.carbon;
 const [,,shot]=crewCarbonLines(q,c.dialog)[d.reading];
 const still=CALM||!d.book.cinema;
 if(still&&!d.dirty)return;
 d.dirty=false;
 const t=still?4.61:d.introTime;
 crewCarbonShot(v,q,shot,t,aspect,d.age);
 v.coastFade=still?0:.207*ss(.371,0,t);
 crewCarbonView(v,q,dt);
}
