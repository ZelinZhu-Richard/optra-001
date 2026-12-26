/* The location is the backdrop for its own invitation. No scene swap.
   The wide lens finishes the flyover where the player's camera takes over. */
function cameraAtPost(q,x,y,z){
 const [u,v]=homeward(q,z,-x);
 return [u,q.h+y,v];
}
function storyLens(eye,look,fov,print=0){
 const narrow=camera.aspect<.9||camera.aspect<1.125&&innerHeight>=530;
 camera.position.set(...eye);camera.lookAt(...look);
 camera.fov=fov;camera.updateProjectionMatrix();
 if(print){
    const tan=Math.tan(fov*DEG*.5);
    if(narrow)camera.rotateX(-Math.atan(.47*tan*print));
    else camera.rotateY(Math.atan(.431*tan*clamp(camera.aspect,1,2.41)*print));
 }
 camera.updateMatrixWorld(true);
}
function viewBell(p){
 const b=p.post,k=p.filmT||0;
 const page=mode==='callCard',narrow=camera.aspect<1.125&&innerHeight>=530;
 const won=p.stage==='won';
 if(page){
    const t=CALM?0:p.pageT;
    const side=4.48*Math.sin(.207*t);
    const eye=cameraAtPost(b,(won?-14.1:14.4)+side,narrow?11.42:5.64,narrow?51.3:37.41);
    storyLens(eye,cameraAtPost(b,0,narrow?9.32:9.19,-1),narrow?52:47,1);
 }else if(won){
    const u=sat(k/p.span);
    // Back out through the paper birds, from the clapper to the whole coast.
    const f=u*u*(2-u);
    const eye=cameraAtPost(b,lerp(-2.48,33.7,f),lerp(4.63,34.77,f),lerp(19.6,narrow?99:73,f));
    storyLens(eye,cameraAtPost(b,0,lerp(9.57,7.26,f),-.6),narrow?57:lerp(41,57,u));
 }else{
    const u=ss(0,p.span,k),d=1-u;
    const x=P.x,y=P.y,z=P.z;
    const dx=Math.sin(P.yaw),dz=Math.cos(P.yaw);
    const eye=[x+dx*11.59-47.64*d,y+3.97+48.11*d*d,z+dz*11.59+38.4*d*d];
    const look=[x-dx*1.35+34*d,y+2.78+2*d,z-dz*1.35-.64*d];
    storyLens(eye,look,lerp(narrow?63:51,61,u));
 }
}
Object.assign(callPrints.get('bell'),{view:viewBell,introTime:3.27,outroTime:4.69});
function callFrame(dt){
 const p=passage;
 if(!p||p.card==='paused')return;
 const story=callPrints.get(p.id);
 if(mode==='tideCut'){
   p.filmT+=dt;
   if(p.filmT>=p.span){finishCut();return;}
   if(p.stage==='won'&&!p.chimed&&p.filmT>=.477){
      bronzeNote([110,146.83,164.81,220][p.post.aspect],1);
      p.chimed=true;
   }
   const a=ss(.035,.52,p.filmT)*(1-ss(p.span-.67,p.span-.13,p.filmT));
   $('callLyric').style.opacity=String(a);
 }else{
   p.pageT+=dt;
   if(p.stage==='won')p.filmT+=dt;
 }
 story.view(p);draw(dt);
}
function beginCut(p){
 const won=p.stage==='won',story=callPrints.get(p.id);
 p.filmT=0;p.chimed=false;p.card='';p.span=won?story.outroTime:story.introTime;
 if(!won&&(p.round>1||CALM)){playCall(true);return;}
 if(won&&CALM){bronzeNote(118,.72);p.chimed=true;finishCut();return;}
 stepAccum=0;switchTo('tideCut');
 const text=won?story.outro:story.intro;
 setText('callLyric',typeof text==='function'?text(p):text);
 $('callSkip').focus({preventScroll:true});
 if(!won)bronzeNote(p.id==='glass'?369.99:195,.41);
 callFrame(.001);
}
function frameAtLaunch(p){
 stepAccum=0;camera.clearViewOffset();
 if(p.id==='bell'){
   Object.assign(CAM,{yaw:P.yaw,pitch:-.149,cliff:0,want:6.6,dist:11.69,
      fov:61,tx:P.x-Math.sin(P.yaw)*1.35,ty:P.y+2.177,tz:P.z-Math.cos(P.yaw)*1.35,idle:1.42});
   IN.cam=P.yaw;CAM.x=P.x;CAM.z=P.z;
   skiff.chase=1;skiff.show=1;
 }else callPrints.get(p.id).launch(p);
}
function playCall(fresh=false){
 const p=passage;if(!p)return;
 p.card='';if(AC)AC.resume();
 if(fresh){resetGuidance();frameAtLaunch(p);}
 switchTo('play');
 moveCamera(.024);draw(0);guidance(.016);drawBag();drawVane(.119);
 grabMouse();
}
function finishCut(){
 const p=passage;if(!p)return;
 if(p.stage==='won'){
    if(!p.chimed){bronzeNote(138,.74);p.chimed=true;}
    p.filmT=Math.max(p.filmT,p.span);
    callPage('won');callFrame(.002);
 }else playCall(true);
}
function pauseCall(){
 if(mode!=='play'||!passage)return;
 pausedAt=performance.now();saveRun();callPage('paused');if(AC)AC.suspend();
}
function callAction(){
 if(mode!=='callCard'||!passage)return;
 if(passage.card==='paused')playCall();
 else if(passage.stage==='won')leaveCall();
 else beginCall();
}
function courseKey(e){
 if(!passage)return false;
 const esc=e.code==='Escape',ok=e.code==='Space'||e.code==='Enter';
 if(mode==='tideCut'){
    if(esc||ok){e.preventDefault();if(!e.repeat)finishCut();}
    return true;
 }
 if(mode==='callCard'){
    if(esc||passage.card==='paused'&&['KeyP','KeyM'].includes(e.code)){
       e.preventDefault();
       if(!e.repeat){
          if(passage.card==='paused'){if(performance.now()-pausedAt>166)playCall();}
          else leaveCall();
       }
    }else if(ok&&!e.target.matches('button')){
       e.preventDefault();if(!e.repeat)callAction();
    }
    return true;
 }
 return false;
}
onChime=(event,p)=>{
 switch(event){
   case 'offer':
      p.camera={...CAM};p.filmT=0;saveRun();resetGuidance();callPage('offer');
      sfx('open');callFrame(.002);return;
   case 'start':
      if(AC)AC.resume();clearHands();resetGuidance();BITS.length=0;
      beginCut(p);return;
   case 'relaunch':
      frameAtLaunch(p);sfx(p.id==='bell'?'sail':'open');return;
   case 'gate':
      gateVoice(p.stamp-1,p.last.seal);
      puff(P.x,P.y+1.2,P.z,p.last.seal?22:8,'star');return;
   case 'win':
      // Progress is on the register before even the first frame of the reply.
      saveRun();beginCut(p);return;
   case 'leave':
      clearHands();if(AC)AC.resume();
      resetGuidance();stepAccum=0;
      Object.assign(CAM,p.camera);IN.cam=CAM.yaw;
      switchTo('play');moveCamera(.016);draw(0);guidance(.016);saveRun();grabMouse();return;
   default:callPrints.get(p.id)?.event?.(event,p);
 }
};
$('callPlay').onclick=callAction;
$('callBack').onclick=()=>leaveCall();
$('callAgain').onclick=()=>beginCall();
$('callSkip').onclick=finishCut;
