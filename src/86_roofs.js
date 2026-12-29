/* Three pages for the smallest reader. The next instrument supplies
   its own story once the courier has walked up to it. */
const roofWords={
 bell:['“Can a bell sing underwater?”','“Drop it in,” said Blot.','The whole bay rang.'],
 glass:['A wave stole the moon.','Blot held up a mirror.','Now there were two.'],
 rook:['The wind lost a feather.','Blot blew it a kiss.','It flew home.'],
 hush:['“One more page?”','Edda opened the sky.','A star fell into bed.'],
 lamp:['“How bright is home?”','Blot closed both eyes.','“I still see it.”']
};
function roofTitle(id){return 'Ride Edda to '+roofStop(id).name;}
function roofGuide(p,btn){
 const w=p.runner,home=w.on===roofDesk&&p.stamp===3;
 const early=p.tick<roofMount,goal=roofTarget(p),a=roofBooks[goal];
 const ground=w.on>=0,able=!p.leaving&&!early&&!w.hop&&!w.catch;
 const last=p.last,spoken=last&&last.age<222;
 const q=roofCall(p);
 const face=p.to+'/'+p.stamp+'/'+p.marks;
 if(face!==p.face){
    p.face=face;
    $('watchProgress').innerHTML=p.letters.map((_,i)=>'<i class="'+(i<p.stamp?'filled':i===p.stamp?'now':'')+
       (p.marks&(1<<i)?' prize caught':'')+'"></i>').join('');
 }
 setText('watchLabel',p.post.name);
 setText('watchTime',p.leaving?p.marks===7?'3 gold stamps':'Arriving':p.stamp+' of 3 pages');
 setText('watchPrize',spoken?roofWords[p.to][last.stamp-1]:early?'The Rooftop Express':p.marks===7&&p.leaving?'Blot dreams of flying':'');
 $('marker').hidden=true;
 if(touchUI){
    for(const id of ['pDrop','pRun','pGift'])show(id,false);
    show('pGrab',able&&ground);setText('pGrab',home?'Land':'Ribbon');
    show('pUse',!p.leaving&&!early);setText('pUse',p.far?'Close':'View');
    show('pJump',!!q||able&&(ground||!w.used));setText('pJump',ground&&!p.leaving?'Jump':'Beat');
 }
 if(p.leaving){
    if(p.launch)return 'A letter for '+p.post.name;
    if(p.boost>144)return 'Edda answers';
    if(q){
       const active=q.open?' roofSilver':'';
       const f=CALM?1:1+1.26*ss(roofSilver,0,q.at);
       $('taskHint').style.setProperty('--tideBeat',f.toFixed(3));
       return '<span class="roofPulse'+active+'">'+btn('E','Beat',q.open?'Beat now':'Beat on silver')+'</span>';
    }
    return p.marks===7?'All three in gold':'Edda carries you in';
 }
 if(early)return p.tick<202?'Find three pages for Blot':'Jump onto each page for gold';
 if(w.catch)return 'The binding caught you';
 if(w.hop)return '';
 if(home)return btn('E','Land','Glide to '+p.post.name);
 if(!ground)return w.used?'':btn('Space','Beat','Beat again for height');
 const aim=roofLink(p)||a;
 let where=aim.z<w.z-1?'Turn back':aim.x-w.x>2?'Jump left':aim.x-w.x< -2?'Jump right':'Jump ahead';
 if(p.stamp===3)where='Reach the compass';
 if(touchHints())return btn('Jump','Jump',where.replace('Jump ',''))+'  ·  '+btn('E','Ribbon','Help');
 return btn('Space','Jump',where)+'  ·  '+btn('E','Ribbon','Ribbon')+'  ·  '+btn('F','View','View');
}
function roofResponse(event,p){
 if(event==='board'){
    p.camera??={...CAM};
    afterDark=18;saveRun();return;
 }
 if(event==='shore'){
    clearHands();resetGuidance();stepAccum=0;
    switchTo('play');
    Object.assign(CAM,{yaw:P.yaw,pitch:-.327,fov:58,dist:6.6,want:6.6,idle:0,cliff:0,
       tx:P.x,ty:P.y+1.45,tz:P.z});
    IN.cam=P.yaw;
    moveCamera(.061);guidance(.016);saveRun();
    sfx('pick');
    if(p.to==='lamp')say('Back at the light.',3.4);
    else say('You made it to '+p.post.name+'.',2.6);
    return;
 }
 hillVoices(()=>{
    if(event==='lift'||event==='dive')libraryVoice(false,.76);
    if(event==='beat'||event==='jump')sfx('jump');
    if(event==='inhale')sfx('pick');
    if(event==='answer'){libraryVoice(false,.83);sfx('open');}
    if(event==='release'||event==='hook'||event==='catch')sfx('open');
    if(event==='compass'||event==='window')sfx('pick');
    if(event==='read'){
       sfx('pick');libraryVoice(true,p.last.gold?.551:.326);
    }
 });
}
callPrints.set('roofs',{
 crest:librarySeal,headline:'Edda',play:'Go',retry:'Start again',
 pause:()=>key('Move with WASD. Space jumps. Tap again in the air to beat your wings. Land on the shining book for gold, or take the ribbon with E. F changes view.',
    'Steer with the stick. Jump, then beat again in the air. Land on the shining book for gold, or take the ribbon. View pulls back.'),
 goal:'Find three pages, then reach the brass compass.',how:()=>'',
 cue:p=>p.post.name+' · '+p.stamp+' of 3 pages',guide:roofGuide,
 launch:p=>{
    Object.assign(CAM,{yaw:P.yaw,pitch:-.29,dist:9,want:6.6,idle:0,cliff:0});
    IN.cam=P.yaw;letter.open=0;
 },
 view:p=>roofCamera(p,0),event:roofResponse
});
$('roofPhoto').onclick=enterPhoto;
$('roofNext').onclick=()=>{
 if(mode!=='callCard'||!roofFromPost(passage))return;
 roofBoard();
};
function roofWordAt(bind){
 if(!roofLight()||!northFree()||P.state!=='ground'||P.on||P.carry||P.tired||
    P.fade||P.stun>0||P.burning||P.match||activeDelivery()||nearWild()||streetTalker())return;
 if(horiz(P,roofLamp)>21.83||Math.abs(P.y-LAMP.y)>7.91||pickupTarget())return;
 const cap='The Rooftop Express',icon='✦',obj=roofTitle(roofNext('lamp'));
 if(roofFromLamp())return {target:null,cap,icon,obj,call:bind('E','Ride','Board the library')};
 return {target:roofMoor('lamp'),cap,icon,obj,call:'Follow the gold bookmark'};
}
// This choice can come straight from the wick. Keep the camera on
// the player's side of the flame until both are clear of the shrine.
let roofWalk=false;
function roofLead(dt){
 const q=roofWalk;
 if(!q.guide)return;
 if(CAM.bearing||Math.abs(angDiff(CAM.yaw,q.yaw))>.001||Math.abs(IN.x)>.209||IN.y<-.14||
    horiz(P,roofLamp)<2.182||P.state==='climb'){
    q.guide=false;return;
 }
 if(IN.y>.04){
    CAM.yaw=roofDoorTurn(q,P,LAMP,roofLamp,dt,CALM);
    CAM.idle=0;
 }
}
function roofExitDistance(){
 const d=Math.hypot(CAM.tx-LAMP.x,CAM.tz-LAMP.z);
 if(d>=14||P.fade||P.state==='glide'||Math.abs(P.y-LAMP.y)>6){
    roofWalk=false;
    return Infinity;
 }
 return Math.max(.163,d-1.918);
}
$('roofEnd').onclick=()=>{
 if(mode!=='end'||$('roofEnd').hidden||!roofLight())return;
 afterDark=18;resetGuidance();resume();
 const a=roofMoor('lamp');
 if(horiz(P,a)<1||horiz(P,LAMP)>11.9){lookToward(a);return;}
 roofWalk=roofDoor(P,LAMP,a);
 const yaw=roofWalk.yaw;
 Object.assign(CAM,{yaw,pitch:-.223,tx:P.x,ty:P.y+1.45,tz:P.z,idle:0});
 IN.cam=yaw;CAM.dist=Math.min(CAM.want,roofExitDistance());
 moveCamera(.016);draw(0);guidance(.016);
};
