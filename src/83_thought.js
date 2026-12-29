/* The hand on the watch belongs to the device that started it.
   A focus loss, pause or lost touch always returns to the present. */
const thoughtHand={owner:null,view:null,at:-1,prior:{},air:{},hush:-1};
function thoughtKey(){
 return padUI?'RT + right stick press':touchHints()?'the little clock':'Y';
}
function thoughtBegin(owner){
 if(mode!=='play'||thought.active||!knowsThought()||moraMounted()||trip.stair||trip.north||trip.star||trip.sling||supperSitting())return;
 if(thoughtStart())thoughtHand.owner=owner;
 else if(!thoughtClear())say('Second Thought waits for empty hands and a clear path.',2.4);
 else say('Let the clock wind for a moment.',1.44);
}
function thoughtEnd(owner,cancel=false){
 if(!thought.active||owner!==thoughtHand.owner)return;
 if(cancel||mode!=='play')thoughtCancel();
 else thoughtChoose();
}
function thoughtLens(a){
 Object.assign(CAM,{yaw:a.cam,pitch:a.pitch,tx:a.x,ty:a.y+(a.state==='glide'?1.9:a.state==='swim'?1.3:1.45),
    tz:a.z,idle:0,flyleaf:0,bearing:null});
}
function thoughtSound(k){
 if(!AC||muted||AC.state!=='running')return;
 if(k==='start'){
    silenceWeather();tone(421,148,.373,.067,'sine',0,.53);
    noise(.52,.133,'bandpass',411,1809,.72);
 }else if(k==='met'){
    for(const [i,n] of [293.66,659.26,880,1174.66].entries())tine(n,.068,i*.089,1.887);
 }else if(k==='branch'){
    noise(.473,.113,'lowpass',1241,366,.69);
    tine(329.63,.074,0,1.729);tine(493.88,.071,.137,1.818);
 }else if(k==='tick'){
    noise(.056,.085,'bandpass',1910,1325,3.96);
    tine(thoughtHand.hush%2?659.25:493.88,.037,0,.484);
 }
}
onThought=(kind,a,frames)=>{
 const h=thoughtHand;
 if(kind==='start'){
    h.view={...CAM};h.at=-1;h.hush=0;
    handCamera.released=-10;
    document.body.classList.add('rewinding');
    show('timePull',true);
    show('pThought',true);
    setText('pullAction','Release to take a different path');
    setText('pullCancel',touchHints()?'Cancel':padUI?'B   Cancel':'Esc   Cancel');
    dragging=null;look.id=null;
    for(const k of ['fan','jump','use','grab','drop','wing','cast','roll','gust','slash'])IN[k]=0;
    thoughtSound(kind);
    return;
 }
 if(kind==='met'){
    say('Together again  ·  One pleat returned',2.44);thoughtSound(kind);
    return;
 }
 if(kind==='blocked'){
    say('That place has changed. Choose another moment.',3.7);return;
 }
 h.owner=null;
 document.body.classList.remove('rewinding');
 show('timePull',false);
 silenceWeather();
 if(kind==='cancel'&&h.view)Object.assign(CAM,h.view);
 if(kind==='branch'){
    facingPass=null;
    thoughtLens(a);closeFolds();
    stepAccum=0;POSE.ph=a.stride;POSE.cph=POSE.sq=0;
    letter.open=+(P.state==='glide');
    if(frames>187&&!said.second){
       said.second=1;
       say('Split up, then meet your copy for a pleat.',3.67);
    }
    thoughtSound(kind);
 }
 h.view=null;
};
function thoughtHud(){
 const visible=thoughtClear(),b=$('pThought');
 if(b.hidden===visible)b.hidden=!visible;
 if(!visible)return;
 const available=thoughtReady();
 b.classList.toggle('waiting',!available);
 const span=thought.cost?1-thought.cost/1.14:(thought.count-1)/720;
 $('thoughtArc').setAttribute('stroke-dasharray',Math.round(100*sat(span))+' 100');
}
function thoughtFrame(dt){
 const t=thought,h=thoughtHand;
 if(!thoughtClear()){thoughtCancel();return;}
 thoughtWind(dt);
 const a=thoughtCell(t.cursor);
 if(!a){thoughtCancel();return;}
 if(h.at!==t.cursor){
    h.at=t.cursor;
    const ratio=t.cursor/(t.count-1);
    $('timePull').style.setProperty('--at',((1-ratio)*100).toFixed(3)+'%');
    $('pullHand').style.transform='rotate('+(-t.cursor*.5)+'deg)';
    setText('pullBack','−'+(t.cursor/120).toFixed(2)+' s');
    setText('pullAction',t.cursor>4&&!thoughtFits(a)?
       thoughtCheck()<0?'Path blocked · rewind further':'Release to land at the nearest safe step':
       'Release to take a different path');
    const beat=Math.floor(t.cursor/47);
    if(h.hush!==beat){h.hush=beat;thoughtSound('tick');}
 }
 if(!muted&&AC)setLoop('wind',t.cursor<t.count-1?.177:.076,827-340*t.cursor/720);
 // Present the chosen sample to the renderer for this call only. Nothing
 // inspecting the live save after this stack unwinds can see a preview.
 thoughtPose(h.prior);
 const {air,squash,stam}=P;
 try{
    thoughtPose(P,a);P.squash=0;P.air=h.air;P.stam=a.stam;
    airAt(a.x,a.y+1.42,a.z,h.air);
    thoughtLens(a);
    if(CALM){CAM.pitch=h.view.pitch;CAM.yaw=h.view.yaw;}
    POSE.ph=a.stride-(a.speed>.4?dt*(3.6+a.speed*1.45):0);
    moveCamera(dt);
    draw(dt);
 }finally{
    thoughtPose(P,h.prior);
    P.air=air;P.stam=stam;P.squash=squash;
 }
}
{
 const b=$('pThought');
 b.addEventListener('pointerdown',e=>{
    if(e.button!==0||mode!=='play'||thought.active)return;
    e.preventDefault();thoughtBegin(e.pointerId);
    if(!thought.active)return;
    try{b.setPointerCapture(e.pointerId);}catch{}
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])
    b.addEventListener(event,e=>thoughtEnd(e.pointerId,event!=='pointerup'));
 $('pullCancel').onclick=()=>thoughtCancel();
}
